# FoF App Execution Flow - Visual Documentation

This document provides a comprehensive visual guide to how the FoF (Feature on Feature) app works, from launch to UI rendering.

## Table of Contents
1. [High-Level Overview](#high-level-overview)
2. [Detailed Execution Flow](#detailed-execution-flow)
3. [Configuration Flow](#configuration-flow)
4. [Rendering Flow](#rendering-flow)
5. [Data Loading Flow](#data-loading-flow)
6. [Component Lifecycle](#component-lifecycle)

---

## High-Level Overview

```mermaid
flowchart TD
    A[App Launch] --> B[MainActivity/ViewController]
    B --> C[AppRoot Composable]
    C --> D[Create FeatureEngine]
    D --> E[Load JSON Envelope]
    E --> F[Parse & Validate Spec]
    F --> G[Extract Config]
    G --> H[Merge Configs]
    H --> I[Apply Theme]
    I --> J[Load Data Sources]
    J --> K[Create Binding Context]
    K --> L[Render Components]
    L --> M[Display UI]
    
    style A fill:#e1f5ff
    style M fill:#c8e6c9
    style G fill:#fff9c4
    style I fill:#fff9c4
```

---

## Detailed Execution Flow (Using meal_demo_with_config_envelope.json)

This section walks through the execution flow using **actual examples** from `meal_demo_with_config_envelope.json`.

### Phase 1: App Initialization

```mermaid
sequenceDiagram
    participant OS as Operating System
    participant MainActivity as MainActivity/ViewController
    participant AppRoot as AppRoot Composable
    participant Engine as FeatureEngine
    participant BytesStore as BytesStore
    
    OS->>MainActivity: Launch App
    MainActivity->>AppRoot: setContent { AppRoot() }
    AppRoot->>AppRoot: remember { NetworkConfig(allowedHosts: ["themealdb.com"]) }
    AppRoot->>AppRoot: remember { KtorHttpClientFactory.create() }
    AppRoot->>Engine: FeatureEngine(bytesStore, analytics, httpClient)
    AppRoot->>AppRoot: remember { defaultAppConfig() }
    AppRoot->>AppRoot: LaunchedEffect { engine.boot() }
    AppRoot->>BytesStore: read("fof/feature/meal_demo_with_config_envelope.json")
    Note over BytesStore: Reading JSON file:<br/>featureId: "meal-demo-with-config"<br/>specVersion: 1<br/>minEngineVersion: 1
    BytesStore-->>AppRoot: ByteArray (JSON content)
```

### Phase 2: JSON Loading & Parsing

**Example from JSON:**
- **featureId**: `"meal-demo-with-config"`
- **specVersion**: `1`
- **minEngineVersion**: `1`
- **checksumSha256**: `"a7317c2c16c0cd632796ed35f3f4a1793465ceb8c910f3653872260ec0d461e9"`

```mermaid
flowchart TD
    A[engine.boot called] --> B[BytesStore.read envelopePath]
    B --> C[Decode JSON to String]
    C --> D[SpecCodec.decodeEnvelope]
    D --> E{Parse FeatureEnvelope}
    E --> F[Extract payload]
    F --> G[Validate specVersion: 1 <= engineVersion: 1]
    G --> H[SpecValidator.validate]
    H --> I{Validation Errors?}
    I -->|Yes| J[Log errors, continue]
    I -->|No| K[Build internal maps]
    K --> L["screenById: {<br/>'homeScreen' → ScreenSpec,<br/>'detailScreen' → ScreenSpec<br/>}"]
    K --> M["routeToScreen: {<br/>'home' → 'homeScreen',<br/>'detail' → 'detailScreen'<br/>}"]
    K --> N["routeDefs: [<br/>RouteDef('home', '/', ['fof://home']),<br/>RouteDef('detail', '/meal/{id}', ['fof://meal/{id}'])<br/>]"]
    L --> O[Initialize NavStack]
    M --> O
    N --> O
    O --> P["enterRoute('home', {})"]
    
    style E fill:#fff9c4
    style H fill:#ffccbc
    style P fill:#c8e6c9
```

**Actual Data Structures Created:**
```kotlin
screenById = mapOf(
    "homeScreen" to ScreenSpec(
        id = "homeScreen",
        title = "Meals",
        dataSources = [DataSourceSpec(id = "search", type = "http.getJson", ...)],
        root = NodeSpec(type = "Column", id = "root", ...)
    ),
    "detailScreen" to ScreenSpec(...)
)

routeToScreen = mapOf(
    "home" to "homeScreen",
    "detail" to "detailScreen"
)
```

### Phase 3: Configuration Processing

**Example from JSON config section:**

```json
{
  "config": {
    "theme": {
      "primaryColor": "#FF6B35",
      "secondaryColor": "#F7931E",
      "backgroundColor": "#FFFBFE",
      "surfaceColor": "#FFFFFF"
    },
    "strings": {
      "searchPlaceholder": "Search for delicious meals...",
      "mealTitle": "Meals",
      "searchButton": "🔍 Search",
      ...
    },
    "styles": {
      "title": { "fontSize": 28, "fontWeight": "bold" },
      "button": { "elevation": 4, "padding": 12 },
      ...
    }
  }
}
```

```mermaid
flowchart LR
    A["payload.config<br/>(from JSON)"] --> B{Config Exists?}
    B -->|Yes| C[Extract FeatureConfig]
    B -->|No| D[Use Default Config]
    C --> E["Theme Colors<br/>primaryColor: #FF6B35<br/>secondaryColor: #F7931E<br/>backgroundColor: #FFFBFE<br/>surfaceColor: #FFFFFF"]
    C --> F["Strings<br/>searchPlaceholder: 'Search for...'<br/>mealTitle: 'Meals'<br/>searchButton: '🔍 Search'<br/>..."]
    C --> G["Styles<br/>title: {fontSize: 28, fontWeight: 'bold'}<br/>button: {elevation: 4, padding: 12}<br/>card: {elevation: 3, padding: 16}<br/>..."]
    
    E --> H[mergeFeatureThemeWithAppConfig]
    H --> I["Parse Hex Colors<br/>#FF6B35 → Color(0xFFFF6B35)<br/>#F7931E → Color(0xFFF7931E)"]
    I --> J["Update ColorScheme<br/>primary = Color(0xFFFF6B35)<br/>secondary = Color(0xFFF7931E)<br/>background = Color(0xFFFFFBFE)<br/>surface = Color(0xFFFFFFFF)"]
    J --> K[AppThemeProvider applies to MaterialTheme]
    
    F --> L["Build configMap<br/>{<br/>  'strings': {<br/>    'searchPlaceholder': 'Search for...',<br/>    'mealTitle': 'Meals',<br/>    ...<br/>  },<br/>  'theme': {<br/>    'primaryColor': '#FF6B35',<br/>    ...<br/>  }<br/>}"]
    G --> M[mergeFeatureConfigWithRenderer]
    M --> N["Update ComponentStyles<br/>buttonStyle.elevation = 4<br/>buttonStyle.padding = 12<br/>titleStyle.fontSize = 28<br/>..."]
    N --> O["Update StyleMappings<br/>textStyles['title'] = TextStyle(fontSize=28sp, fontWeight=Bold)<br/>..."]
    
    L --> P[BindingContext.config]
    O --> Q[RenderContext.config]
    
    style H fill:#fff9c4
    style M fill:#fff9c4
    style K fill:#c8e6c9
    style Q fill:#c8e6c9
```

**Actual Config Processing:**

1. **Theme Colors** → MaterialTheme ColorScheme:
   ```kotlin
   ColorScheme(
       primary = Color(0xFFFF6B35),      // Orange-red
       secondary = Color(0xFFF7931E),    // Orange
       background = Color(0xFFFFFBFE),    // Off-white
       surface = Color(0xFFFFFFFF)       // White
   )
   ```

2. **Strings** → BindingContext.config:
   ```kotlin
   configMap["strings"] = JsonObject(mapOf(
       "searchPlaceholder" to JsonPrimitive("Search for delicious meals..."),
       "mealTitle" to JsonPrimitive("Meals"),
       "searchButton" to JsonPrimitive("🔍 Search"),
       "backButton" to JsonPrimitive("← Back"),
       ...
   ))
   ```

3. **Styles** → RendererConfig:
   ```kotlin
   RendererConfig(
       componentStyles = ComponentStyles(
           buttonStyle = ButtonStyle(elevation = 4f, padding = 12f),
           cardStyle = CardStyle(elevation = 3f, padding = 16f),
           ...
       ),
       styleMappings = StyleMappings(
           textStyles = mapOf(
               "title" to TextStyle(fontSize = 28.sp, fontWeight = FontWeight.Bold),
               "subtitle" to TextStyle(fontSize = 20.sp, fontWeight = FontWeight.Medium),
               ...
           )
       )
   )
   ```

### Phase 4: Route Entry & Data Loading

**Example: Entering "home" route**

```mermaid
sequenceDiagram
    participant Engine as FeatureEngine
    participant NavStack as NavStack
    participant Resolver as BindingResolver
    participant Network as HttpClient
    participant DataStore as DataStore
    
    Engine->>NavStack: push(NavTarget("home", {}))
    NavStack->>Engine: enterRoute("home", {})
    Engine->>Engine: routeToScreen["home"] = "homeScreen"
    Engine->>Engine: screenById["homeScreen"] = ScreenSpec
    Note over Engine: Screen found:<br/>id: "homeScreen"<br/>title: "Meals"<br/>dataSources: [search]
    Engine->>DataStore: clear()
    loop For each DataSource in homeScreen
        Note over Engine: DataSource:<br/>id: "search"<br/>type: "http.getJson"<br/>path: "https://www.themealdb.com/api/json/v1/1/search.php?s=${state.search}"
        Engine->>Resolver: resolveStringOrJson("...${state.search}", binding)
        Note over Resolver: state.search = "" (empty initially)
        Resolver-->>Engine: "https://www.themealdb.com/api/json/v1/1/search.php?s="
        Engine->>Network: getBytes("https://www.themealdb.com/api/json/v1/1/search.php?s=")
        Network->>Network: Check allowedHosts: ["themealdb.com"] ✓
        Network->>Network: HTTP GET request
        Network-->>Engine: ByteArray (JSON response)
        Note over Engine: Response:<br/>{"meals": null} or<br/>{"meals": [{...}]}
        Engine->>Engine: parseToJsonElement()
        Engine->>DataStore: put("search", JsonElement)
    end
    Engine->>Engine: publish(EngineSnapshot)
    Engine-->>AppRoot: snapshot StateFlow emits
    Note over AppRoot: snapshot.routeId = "home"<br/>snapshot.screen.id = "homeScreen"<br/>snapshot.data["search"] = {...}
```

**Actual Data Source Processing:**

For `homeScreen`:
- **DataSource ID**: `"search"`
- **Type**: `"http.getJson"`
- **Path**: `"https://www.themealdb.com/api/json/v1/1/search.php?s=${state.search}"`
- **Resolved Path** (initially): `"https://www.themealdb.com/api/json/v1/1/search.php?s="` (empty search)
- **Response**: `{"meals": null}` or `{"meals": [{"idMeal": "52772", "strMeal": "Teriyaki Chicken Casserole", ...}]}`
- **Stored in**: `dataStore["search"]`

For `detailScreen` (when navigated):
- **DataSource ID**: `"detail"`
- **Type**: `"http.getJson"`
- **Path**: `"https://www.themealdb.com/api/json/v1/1/lookup.php?i=${params.id}"`
- **Resolved Path**: `"https://www.themealdb.com/api/json/v1/1/lookup.php?i=52772"` (example)
- **Response**: `{"meals": [{"idMeal": "52772", "strMeal": "Teriyaki Chicken Casserole", "strInstructions": "...", ...}]}`
- **Stored in**: `dataStore["detail"]`

### Phase 5: Binding Context Creation

**Example: Creating BindingContext for homeScreen**

```mermaid
flowchart TD
    A["EngineSnapshot<br/>routeId: 'home'<br/>screen: homeScreen<br/>state: {'search': ''}<br/>params: {}<br/>data: {'search': {...}}<br/>config: FeatureConfig"] --> B["Extract state<br/>{'search': JsonPrimitive('')}"]
    A --> C["Extract params<br/>{}"]
    A --> D["Extract data<br/>{'search': JsonObject({'meals': [...]})}"]
    A --> E["Extract config<br/>FeatureConfig"]
    
    B --> F["BindingContext.state<br/>{'search': ''}"]
    C --> G["BindingContext.params<br/>{}"]
    D --> H["BindingContext.data<br/>{'search': {meals: [...]}}"]
    E --> I["Convert FeatureConfig to JsonObject"]
    
    I --> J["strings: JsonObject<br/>{<br/>  'searchPlaceholder': 'Search for...',<br/>  'mealTitle': 'Meals',<br/>  'searchButton': '🔍 Search',<br/>  ...<br/>}"]
    I --> K["theme: JsonObject<br/>{<br/>  'primaryColor': '#FF6B35',<br/>  'secondaryColor': '#F7931E',<br/>  ...<br/>}"]
    I --> L["styles: JsonObject<br/>{<br/>  'title': {fontSize: 28, ...},<br/>  'button': {elevation: 4, ...},<br/>  ...<br/>}"]
    
    J --> M["configMap<br/>{<br/>  'strings': {...},<br/>  'theme': {...},<br/>  'styles': {...}<br/>}"]
    K --> M
    L --> M
    
    F --> N["BindingContext<br/>{<br/>  state: {'search': ''},<br/>  params: {},<br/>  data: {'search': {...}},<br/>  item: null,<br/>  config: {...}<br/>}"]
    G --> N
    H --> N
    M --> N
    
    N --> O[RenderContext.binding]
    
    style I fill:#fff9c4
    style N fill:#c8e6c9
```

**Actual BindingContext for homeScreen:**
```kotlin
BindingContext(
    state = mapOf(
        "search" to JsonPrimitive("")  // User's search query
    ),
    params = emptyMap(),  // No route params for home
    data = mapOf(
        "search" to JsonObject(mapOf(
            "meals" to JsonArray(listOf(
                JsonObject(mapOf(
                    "idMeal" to JsonPrimitive("52772"),
                    "strMeal" to JsonPrimitive("Teriyaki Chicken Casserole"),
                    "strMealThumb" to JsonPrimitive("https://..."),
                    ...
                )),
                ...
            ))
        ))
    ),
    item = null,  // Not in a list item context
    config = mapOf(
        "strings" to JsonObject(mapOf(
            "searchPlaceholder" to JsonPrimitive("Search for delicious meals..."),
            "mealTitle" to JsonPrimitive("Meals"),
            "searchButton" to JsonPrimitive("🔍 Search"),
            ...
        )),
        "theme" to JsonObject(...),
        "styles" to JsonObject(...)
    )
)
```

**BindingContext for LazyColumn item (inside itemTemplate):**
```kotlin
BindingContext(
    state = mapOf("search" to JsonPrimitive("chicken")),
    params = emptyMap(),
    data = mapOf("search" to JsonObject(...)),
    item = JsonObject(mapOf(  // ← Current list item
        "idMeal" to JsonPrimitive("52772"),
        "strMeal" to JsonPrimitive("Teriyaki Chicken Casserole"),
        "strMealThumb" to JsonPrimitive("https://..."),
        ...
    )),
    config = mapOf(...)  // Same config
)
```

### Phase 6: Component Rendering

**Example: Rendering homeScreen.root (Column with children)**

```mermaid
flowchart TD
    A["RenderNode called<br/>node: root (Column)<br/>ctx: RenderContext"] --> B{Node Type?}
    B -->|Column| C["DefaultRenderers.Column<br/>id: 'root'"]
    B -->|Text| E["DefaultRenderers.Text<br/>id: 'title'<br/>props: {text: '${config.strings.mealTitle}', style: 'title'}"]
    B -->|TextField| H["DefaultRenderers.TextField<br/>id: 'searchField'<br/>props: {stateKey: 'search', placeholder: '${config.strings.searchPlaceholder}'}"]
    B -->|Button| F["DefaultRenderers.Button<br/>id: 'searchBtn'<br/>props: {text: '${config.strings.searchButton}'}"]
    B -->|LazyColumn| I["DefaultRenderers.LazyColumn<br/>id: 'list'<br/>props: {items: '${data.search.meals}'}"]
    B -->|Card| G["DefaultRenderers.Card<br/>id: 'itemCard'<br/>(inside itemTemplate)"]
    B -->|Image| J["ComponentRegistry.Image<br/>id: 'thumb'<br/>props: {url: '${item.strMealThumb}', heightDp: 120}"]
    
    E --> L["Resolve: '${config.strings.mealTitle}'<br/>→ 'Meals'"]
    L --> M["Apply style: 'title'<br/>→ TextStyle(fontSize=28sp, fontWeight=Bold)"]
    M --> N["Render Text('Meals', style=titleStyle)"]
    
    H --> W["Resolve placeholder: '${config.strings.searchPlaceholder}'<br/>→ 'Search for delicious meals...'"]
    W --> X["Apply textFieldStyle<br/>padding=10dp, fontSize=18sp"]
    X --> Y["Render OutlinedTextField<br/>(placeholder='Search for...')"]
    
    F --> O["Resolve: '${config.strings.searchButton}'<br/>→ '🔍 Search'"]
    O --> P["Apply buttonStyle<br/>elevation=4dp, padding=12dp"]
    P --> Q["Render Button('🔍 Search')"]
    
    I --> Z["Resolve: '${data.search.meals}'<br/>→ JsonArray([{idMeal: '52772', ...}, ...])"]
    Z --> AA["For each item in meals array"]
    AA --> AB["Create item BindingContext<br/>item = {idMeal: '52772', strMeal: '...', ...}"]
    AB --> AC["Render itemTemplate (Card)"]
    AC --> AD["Render children: Image, Text"]
    
    G --> S["Apply cardStyle<br/>elevation=3dp, padding=16dp"]
    S --> T["Render Surface with elevation"]
    T --> U["Render children: Column → Image, Text"]
    
    J --> V["Resolve: '${item.strMealThumb}'<br/>→ 'https://www.themealdb.com/images/media/meals/...'"]
    V --> W2["Render AsyncImage(url)"]
    
    style L fill:#fff9c4
    style M fill:#fff9c4
    style P fill:#fff9c4
    style S fill:#fff9c4
    style Z fill:#fff9c4
```

**Actual Rendering Sequence for homeScreen:**

1. **RenderNode(root, ctx)** - Column node
   - Type: `"Column"`
   - ID: `"root"`
   - Children: `["title", "sp1", "searchField", "searchBtn", "divider1", "list"]`

2. **RenderNode(title, ctx)** - Text node
   - Props: `{text: "${config.strings.mealTitle}", style: "title"}`
   - Resolved: `text = "Meals"`, `style = TextStyle(fontSize=28sp, fontWeight=Bold)`
   - Renders: `Text("Meals", style=titleStyle)`

3. **RenderNode(searchField, ctx)** - TextField node
   - Props: `{stateKey: "search", placeholder: "${config.strings.searchPlaceholder}"}`
   - Resolved: `placeholder = "Search for delicious meals..."`
   - Renders: `OutlinedTextField(value=state["search"], placeholder="Search for...")`

4. **RenderNode(searchBtn, ctx)** - Button node
   - Props: `{text: "${config.strings.searchButton}"}`
   - Actions: `{onTap: {type: "refresh", params: {dataSourceId: "search"}}}`
   - Resolved: `text = "🔍 Search"`
   - Style: `elevation=4dp, padding=12dp`
   - Renders: `Button("🔍 Search", onClick={...})`

5. **RenderNode(list, ctx)** - LazyColumn node
   - Props: `{items: "${data.search.meals}"}`
   - Resolved: `items = JsonArray([{idMeal: "52772", ...}, ...])`
   - ItemTemplate: Card with Image and Text
   - For each meal:
     - Create `BindingContext(item = meal)`
     - Render `itemTemplate` (Card)
       - Render Image: `url = "${item.strMealThumb}"` → `"https://..."`
       - Render Text: `text = "${item.strMeal}"` → `"Teriyaki Chicken Casserole"`

**Example Binding Resolutions:**

| Expression | Resolved Value | Context |
|-----------|---------------|---------|
| `${config.strings.mealTitle}` | `"Meals"` | Root context |
| `${config.strings.searchPlaceholder}` | `"Search for delicious meals..."` | Root context |
| `${config.strings.searchButton}` | `"🔍 Search"` | Root context |
| `${data.search.meals}` | `JsonArray([{...}, ...])` | Root context |
| `${item.strMealThumb}` | `"https://www.themealdb.com/..."` | Item context (in LazyColumn) |
| `${item.strMeal}` | `"Teriyaki Chicken Casserole"` | Item context |
| `${item.idMeal}` | `"52772"` | Item context (used in navigation) |
| `${data.detail.meals[0].strMeal}` | `"Teriyaki Chicken Casserole"` | Detail screen context |
| `${params.id}` | `"52772"` | Detail screen context |

### Phase 7: Binding Resolution

**Examples from homeScreen JSON:**

```mermaid
flowchart TD
    A["Binding Expression<br/>from JSON props"] --> B{Expression Type?}
    B -->|"${config.strings.mealTitle}"| G["Resolve from config map<br/>config['strings']['mealTitle']"]
    B -->|"${config.strings.searchPlaceholder}"| G2["Resolve from config map<br/>config['strings']['searchPlaceholder']"]
    B -->|"${data.search.meals}"| E["Resolve from data map<br/>data['search']['meals']"]
    B -->|"${item.strMealThumb}"| F["Resolve from item<br/>item['strMealThumb']"]
    B -->|"${item.idMeal}"| F2["Resolve from item<br/>item['idMeal']"]
    B -->|"${data.detail.meals[0].strMeal}"| E2["Resolve from data map<br/>data['detail']['meals'][0]['strMeal']"]
    B -->|"${params.id}"| D["Resolve from params map<br/>params['id']"]
    B -->|"${state.search}"| C["Resolve from state map<br/>state['search']"]
    
    C --> I[BindingResolver.resolveExpr]
    D --> I
    E --> I
    E2 --> I
    F --> I
    F2 --> I
    G --> I
    G2 --> I
    
    I --> J{Path has dots/indices?}
    J -->|Yes| K["Tokenize path<br/>'strings.mealTitle' → ['strings', 'mealTitle']<br/>'meals[0].strMeal' → ['meals', 0, 'strMeal']"]
    J -->|No| L["Direct lookup<br/>'search' → state['search']"]
    
    K --> M["getByPath(base, path)<br/>Navigate through JsonObject/JsonArray"]
    L --> M
    
    M --> N["Return JsonElement<br/>JsonPrimitive('Meals')<br/>JsonArray([...])<br/>JsonObject({...})"]
    
    style I fill:#fff9c4
    style M fill:#c8e6c9
```

**Actual Binding Resolution Examples:**

1. **`${config.strings.mealTitle}`** (from title Text node)
   ```
   Expression: "${config.strings.mealTitle}"
   → resolveExpr("config.strings.mealTitle", ctx)
   → Split: root="config", rest="strings.mealTitle"
   → Split: section="strings", path="mealTitle"
   → ctx.config["strings"] = JsonObject({...})
   → getByPath(JsonObject, "mealTitle")
   → Result: JsonPrimitive("Meals")
   → Final: "Meals"
   ```

2. **`${data.search.meals}`** (from LazyColumn items prop)
   ```
   Expression: "${data.search.meals}"
   → resolveExpr("data.search.meals", ctx)
   → Split: root="data", rest="search.meals"
   → Split: ds="search", path="meals"
   → ctx.data["search"] = JsonObject({"meals": [...]})
   → getByPath(JsonObject, "meals")
   → Result: JsonArray([{idMeal: "52772", ...}, ...])
   → Final: Array of meal objects
   ```

3. **`${item.strMealThumb}`** (from Image in itemTemplate)
   ```
   Expression: "${item.strMealThumb}"
   → resolveExpr("item.strMealThumb", ctx)
   → root="item", rest="strMealThumb"
   → ctx.item = JsonObject({idMeal: "52772", strMealThumb: "https://...", ...})
   → getByPath(JsonObject, "strMealThumb")
   → Result: JsonPrimitive("https://www.themealdb.com/images/media/meals/...")
   → Final: "https://www.themealdb.com/images/media/meals/..."
   ```

4. **`${data.detail.meals[0].strMeal}`** (from detailScreen title)
   ```
   Expression: "${data.detail.meals[0].strMeal}"
   → resolveExpr("data.detail.meals[0].strMeal", ctx)
   → Split: root="data", rest="detail.meals[0].strMeal"
   → Split: ds="detail", path="meals[0].strMeal"
   → ctx.data["detail"] = JsonObject({"meals": [...]})
   → Tokenize: ["meals", 0, "strMeal"]
   → getByPath(JsonObject, ["meals", 0, "strMeal"])
   → Result: JsonPrimitive("Teriyaki Chicken Casserole")
   → Final: "Teriyaki Chicken Casserole"
   ```

5. **`${state.search}`** (from DataSource path resolution)
   ```
   Expression: "https://...?s=${state.search}"
   → resolveStringOrJson("...${state.search}", ctx)
   → Interpolate: "${state.search}" → resolveExpr("state.search", ctx)
   → Split: root="state", rest="search"
   → ctx.state["search"] = JsonPrimitive("chicken")
   → Result: "https://...?s=chicken"
   ```

---

## Configuration Flow

### Three-Layer Configuration System

```mermaid
graph TB
    subgraph "Layer 1: App-Level Config"
        A1[AppConfig]
        A2[defaultAppConfig]
        A3[Theme: ColorScheme]
        A4[Strings: StringResources]
        A5[Typography: TypographyConfig]
        A1 --> A2
        A2 --> A3
        A2 --> A4
        A2 --> A5
    end
    
    subgraph "Layer 2: Renderer-Level Config"
        R1[RendererConfig]
        R2[defaultRendererConfig]
        R3[ComponentStyles]
        R4[StyleMappings]
        R1 --> R2
        R2 --> R3
        R2 --> R4
    end
    
    subgraph "Layer 3: Spec-Level Config"
        S1[FeatureConfig]
        S2[FeatureTheme]
        S3[FeatureStrings]
        S4[ComponentStyles]
        S1 --> S2
        S1 --> S3
        S1 --> S4
    end
    
    S2 -->|mergeFeatureThemeWithAppConfig| A3
    S3 -->|Build configMap| BC[BindingContext.config]
    S4 -->|mergeFeatureConfigWithRenderer| R3
    S4 -->|mergeFeatureConfigWithRenderer| R4
    
    A3 -->|AppThemeProvider| MT[MaterialTheme]
    R3 -->|RenderContext.config| RC[RenderContext]
    R4 -->|RenderContext.config| RC
    
    style S1 fill:#fff9c4
    style A1 fill:#e1f5ff
    style R1 fill:#f3e5f5
```

---

## Rendering Flow

### Complete Rendering Pipeline

```mermaid
flowchart TD
    A[AppRoot receives snapshot] --> B[snap == null?]
    B -->|Yes| C[Show Loading Text]
    B -->|No| D[Extract EngineSnapshot]
    
    D --> E[Get featureConfig from engine]
    E --> F[Build configMap]
    F --> G[Create BindingContext]
    
    G --> H[Create RenderContext]
    H --> I[binding: BindingContext]
    H --> J[config: RendererConfig]
    H --> K[onAction: callback]
    H --> L[onImpression: callback]
    
    I --> M[RenderNode screen.root]
    J --> M
    K --> M
    L --> M
    
    M --> N{Node Type?}
    N -->|Container| O[Render children recursively]
    N -->|Leaf| P[Render component]
    
    O --> Q[For each child]
    Q --> M
    
    P --> R[Apply styles from config]
    R --> S[Resolve bindings]
    S --> T[Render Compose UI]
    
    T --> U[Display on Screen]
    
    style F fill:#fff9c4
    style G fill:#fff9c4
    style J fill:#fff9c4
    style T fill:#c8e6c9
```

---

## Data Loading Flow

### Data Source Resolution & Loading

```mermaid
sequenceDiagram
    participant Screen as ScreenSpec
    participant Engine as FeatureEngine
    participant Resolver as BindingResolver
    participant DataSource as DataSource
    participant Network as HttpClient
    participant Asset as AssetJsonDataSource
    participant DataStore as DataStore
    
    Screen->>Engine: dataSources.forEach
    Engine->>Engine: Create BindingContext
    Engine->>Resolver: resolveStringOrJson(ds.path, ctx)
    Resolver->>Resolver: Replace ${state.key}, ${params.key}, etc.
    Resolver-->>Engine: Resolved path/URL
    
    alt DataSource type: asset
        Engine->>Asset: load(resolvedPath)
        Asset->>BytesStore: read(path)
        BytesStore-->>Asset: ByteArray
        Asset->>Asset: parseToJsonElement()
        Asset-->>Engine: JsonElement
    else DataSource type: http.getJson
        Engine->>Network: getBytes(url, config)
        Network->>Network: Check allowedHosts
        Network->>Network: Make HTTP request
        Network-->>Engine: ByteArray
        Engine->>Engine: parseToJsonElement()
    end
    
    Engine->>DataStore: put(ds.id, jsonData)
    DataStore-->>Engine: Data stored
    Engine->>Engine: publish(snapshot)
```

---

## Component Lifecycle

### Component Rendering & Interaction

```mermaid
stateDiagram-v2
    [*] --> ComponentCreated: RenderNode called
    ComponentCreated --> PropsResolved: Resolve bindings
    PropsResolved --> StylesApplied: Apply config styles
    StylesApplied --> ComposableRendered: Render Compose UI
    
    ComposableRendered --> UserInteraction: User taps/clicks
    ComposableRendered --> ImpressionTracked: onImpression called
    
    UserInteraction --> ActionResolved: Resolve action bindings
    ActionResolved --> ActionDispatched: engine.dispatch()
    ActionDispatched --> StateUpdated: Engine handles action
    StateUpdated --> SnapshotPublished: publish()
    SnapshotPublished --> ComponentCreated: Re-render
    
    ImpressionTracked --> AnalyticsTracked: analytics.track()
    AnalyticsTracked --> ComposableRendered
    
    ComposableRendered --> [*]: Component unmounted
```

---

## Key Data Structures

### EngineSnapshot Structure

```mermaid
classDiagram
    class EngineSnapshot {
        +String routeId
        +ScreenSpec screen
        +Map~String,JsonElement~ params
        +Map~String,JsonElement~ state
        +Map~String,JsonElement~ data
        +FeatureConfig? config
    }
    
    class ScreenSpec {
        +String id
        +String? title
        +List~DataSourceSpec~ dataSources
        +NodeSpec root
    }
    
    class BindingContext {
        +Map~String,JsonElement~ state
        +Map~String,JsonElement~ params
        +Map~String,JsonElement~ data
        +JsonElement? item
        +Map~String,JsonElement~ config
    }
    
    class RenderContext {
        +BindingContext binding
        +Function onAction
        +Function onImpression
        +RendererConfig config
    }
    
    EngineSnapshot --> ScreenSpec
    EngineSnapshot --> BindingContext
    BindingContext --> RenderContext
```

---

---

## Step-by-Step Execution Timeline

### T0: App Launch
```
MainActivity.onCreate()
  └─> setContent { AppRoot(bytesStore, deepLink) }
```

### T1: AppRoot Initialization (Lines 30-46)
```
AppRoot Composable
  ├─> remember { NetworkConfig(...) }          // Line 32-36
  ├─> remember { KtorHttpClientFactory.create() } // Line 38
  ├─> remember { FeatureEngine(...) }           // Line 39-45
  └─> remember { defaultAppConfig() }          // Line 64
```

### T2: Component Registration (Line 61)
```
LaunchedEffect(Unit) {
  ComponentRegistry.registerDefaults()
    ├─> Register Column, Row, Text, Button, Card, etc.
    └─> Register platform-specific (Image on Android)
}
```

### T3: Engine Boot (Lines 49-57)
```
LaunchedEffect(Unit) {
  engine.boot("fof/feature/meal_demo_with_config_envelope.json", "home")
    ├─> BytesStore.read(envelopePath)          // Read JSON file
    ├─> SpecCodec.decodeEnvelope(text)         // Parse JSON
    ├─> SpecValidator.validate(envelope)       // Validate structure
    ├─> Build screenById, routeToScreen maps  // Index screens & routes
    ├─> Initialize NavStack                    // Navigation stack
    └─> enterRoute("home", emptyMap())         // Enter initial route
}
```

### T4: Enter Route & Load Data (FeatureEngine.kt:71-125)
```
enterRoute("home", {})
  ├─> Find screen by routeId
  │   └─> screen = screenById["homeScreen"]
  │       └─> ScreenSpec(
  │           id: "homeScreen",
  │           title: "Meals",
  │           dataSources: [
  │             DataSourceSpec(
  │               id: "search",
  │               type: "http.getJson",
  │               path: "https://...?s=${state.search}"
  │             )
  │           ],
  │           root: NodeSpec(type: "Column", id: "root", ...)
  │         )
  ├─> dataStore.clear()                        // Clear previous data
  ├─> For each DataSource in screen:
  │   └─> DataSource: id="search", type="http.getJson"
  │       ├─> Resolve path with bindings
  │       │   └─> "https://...?s=${state.search}"
  │       │       └─> state.search = "" (empty initially)
  │       │       └─> Resolved: "https://www.themealdb.com/api/json/v1/1/search.php?s="
  │       ├─> HttpClient.getBytes(url)
  │       │   ├─> Check allowedHosts: ["themealdb.com"] ✓
  │       │   └─> HTTP GET request
  │       │       └─> Response: {"meals": null} or {"meals": [...]}
  │       ├─> Parse JSON response
  │       │   └─> JsonObject({"meals": JsonArray([...])})
  │       └─> dataStore["search"] = JsonObject(...)
  └─> publish(EngineSnapshot)                 // Emit to StateFlow
      └─> snapshot = EngineSnapshot(
          routeId: "home",
          screen: homeScreen,
          params: {},
          state: {"search": ""},
          data: {"search": {...}},
          config: FeatureConfig(...)
        )
```

### T5: Snapshot Collection (Line 59)
```
val snap by engine.snapshot.collectAsState()
  └─> When snapshot changes, recompose AppRoot
```

### T6: Config Extraction & Merging (Lines 67-79)
```
remember(snap) {
  featureConfig = engine.getFeatureConfig()    // Extract from envelope
    └─> FeatureConfig(
        theme: FeatureTheme(
          primaryColor: "#FF6B35",
          secondaryColor: "#F7931E",
          backgroundColor: "#FFFBFE",
          surfaceColor: "#FFFFFF"
        ),
        strings: {
          "searchPlaceholder": "Search for delicious meals...",
          "mealTitle": "Meals",
          "searchButton": "🔍 Search",
          "backButton": "← Back",
          ...
        },
        styles: {
          "title": {fontSize: 28, fontWeight: "bold"},
          "subtitle": {fontSize: 20, fontWeight: "medium"},
          "button": {elevation: 4, padding: 12},
          "card": {elevation: 3, padding: 16},
          "textField": {padding: 10, fontSize: 18}
        }
      )
}

remember(featureConfig, baseAppConfig) {
  appConfig = mergeFeatureThemeWithAppConfig(...) // Merge theme colors
    ├─> Parse hex colors
    │   ├─> "#FF6B35" → Color(0xFFFF6B35)
    │   ├─> "#F7931E" → Color(0xFFF7931E)
    │   ├─> "#FFFBFE" → Color(0xFFFFFBFE)
    │   └─> "#FFFFFF" → Color(0xFFFFFFFF)
    └─> Update ColorScheme
        ├─> primary = Color(0xFFFF6B35)
        ├─> secondary = Color(0xFFF7931E)
        ├─> background = Color(0xFFFFFBFE)
        └─> surface = Color(0xFFFFFFFF)
}

remember(featureConfig) {
  rendererConfig = mergeFeatureConfigWithRenderer(...) // Merge styles
    ├─> Merge text styles
    │   ├─> "title" → TextStyle(fontSize=28sp, fontWeight=Bold)
    │   └─> "subtitle" → TextStyle(fontSize=20sp, fontWeight=Medium)
    ├─> Merge component styles
    │   ├─> buttonStyle → ButtonStyle(elevation=4f, padding=12f)
    │   ├─> cardStyle → CardStyle(elevation=3f, padding=16f)
    │   └─> textFieldStyle → TextFieldStyle(padding=10f)
    └─> Update StyleMappings
        └─> textStyles["title"] = TextStyle(...)
```

### T7: Config Map Building (Lines 90-134)
```
remember(s) {
  configMap = buildConfigMap(featureConfig)
    ├─> strings → JsonObject {
    │     "searchPlaceholder": JsonPrimitive("Search for delicious meals..."),
    │     "mealTitle": JsonPrimitive("Meals"),
    │     "searchButton": JsonPrimitive("🔍 Search"),
    │     "backButton": JsonPrimitive("← Back"),
    │     "loading": JsonPrimitive("Loading meals..."),
    │     "error": JsonPrimitive("Oops! Failed to load meals"),
    │     "noResults": JsonPrimitive("No meals found. Try a different search!"),
    │     "mealDetail": JsonPrimitive("Meal Details")
    │   }
    ├─> theme → JsonObject {
    │     "primaryColor": JsonPrimitive("#FF6B35"),
    │     "secondaryColor": JsonPrimitive("#F7931E"),
    │     "backgroundColor": JsonPrimitive("#FFFBFE"),
    │     "surfaceColor": JsonPrimitive("#FFFFFF")
    │   }
    └─> styles → JsonObject {
          "title": JsonObject {
            "fontSize": JsonPrimitive(28),
            "fontWeight": JsonPrimitive("bold")
          },
          "subtitle": JsonObject {
            "fontSize": JsonPrimitive(20),
            "fontWeight": JsonPrimitive("medium")
          },
          "button": JsonObject {
            "elevation": JsonPrimitive(4),
            "padding": JsonPrimitive(12),
            "fontSize": JsonPrimitive(20),
            "fontWeight": JsonPrimitive("bold")
          },
          "card": JsonObject {
            "elevation": JsonPrimitive(3),
            "padding": JsonPrimitive(16),
            "color": JsonPrimitive("#FF6B35")
          },
          "textField": JsonObject {
            "padding": JsonPrimitive(10),
            "fontSize": JsonPrimitive(18)
          }
        }
}
```

### T8: Binding Context Creation (Lines 136-142)
```
BindingContext(
  state = s.state,        // Engine state (e.g., search query)
  params = s.params,     // Route params (e.g., meal id)
  data = s.data,         // DataSource results
  item = null,            // Current list item (if in LazyColumn)
  config = configMap      // Feature config for bindings
)
```

### T9: Render Context Creation (Lines 155-163)
```
RenderContext(
  binding = binding,              // BindingContext for resolving ${...}
  onAction = { action, ctx ->    // Action handler
    Resolve bindings in action params
    engine.dispatch(EngineAction(...))
  },
  onImpression = { node ->        // Analytics handler
    engine.dispatch(EngineAction("track", ...))
  },
  config = rendererConfig         // Merged styles for components
)
```

### T10: Component Rendering (Line 155)
```
RenderNode(screen.root, renderContext)
  └─> screen.root = NodeSpec(type: "Column", id: "root", children: [...])
      └─> ComponentRegistry.get("Column")
          └─> DefaultRenderers.Column(node, ctx)
              ├─> Apply columnStyle.padding = 16dp
              └─> For each child: RenderNode(child, renderContext)
                  ├─> child[0]: Text (id: "title")
                  │   ├─> Resolve props.text: "${config.strings.mealTitle}" → "Meals"
                  │   ├─> Resolve props.style: "title"
                  │   ├─> Apply style: TextStyle(fontSize=28sp, fontWeight=Bold)
                  │   └─> Render: Text("Meals", style=titleStyle)
                  ├─> child[1]: Spacer (id: "sp1", heightDp: 8)
                  ├─> child[2]: TextField (id: "searchField")
                  │   ├─> Resolve placeholder: "${config.strings.searchPlaceholder}" → "Search for..."
                  │   ├─> Apply textFieldStyle: padding=10dp, fontSize=18sp
                  │   └─> Render: OutlinedTextField(placeholder="Search for...")
                  ├─> child[3]: Button (id: "searchBtn")
                  │   ├─> Resolve text: "${config.strings.searchButton}" → "🔍 Search"
                  │   ├─> Apply buttonStyle: elevation=4dp, padding=12dp
                  │   ├─> Setup onTap action: {type: "refresh", params: {dataSourceId: "search"}}
                  │   └─> Render: Button("🔍 Search", onClick={...})
                  └─> child[4]: LazyColumn (id: "list")
                      ├─> Resolve items: "${data.search.meals}" → JsonArray([...])
                      └─> For each item in meals:
                          ├─> Create item BindingContext(item = meal)
                          └─> Render itemTemplate (Card)
                              ├─> Card: Apply cardStyle (elevation=3dp, padding=16dp)
                              └─> Card children:
                                  ├─> Column
                                  └─> Column children:
                                      ├─> Image: url="${item.strMealThumb}" → "https://..."
                                      └─> Text: text="${item.strMeal}", style="subtitle"
```

### T11: Material Theme Application (Line 81)
```
AppThemeProvider(config = appConfig) {
  MaterialTheme(
    colorScheme = appConfig.theme.colorScheme,  // Merged colors
    typography = MaterialTheme.typography,      // With custom fonts if any
    shapes = MaterialTheme.shapes
  ) {
    Surface { /* Rendered UI */ }
  }
}
```

---

## JSON Structure Flow

### Input JSON (meal_demo_with_config_envelope.json)
```json
{
  "specVersion": 1,
  "minEngineVersion": 1,
  "featureId": "meal-demo-with-config",
  "checksumSha256": "a7317c2c16c0cd632796ed35f3f4a1793465ceb8c910f3653872260ec0d461e9",
  "payload": {
    "config": {
      "theme": {
        "primaryColor": "#FF6B35",
        "secondaryColor": "#F7931E",
        "backgroundColor": "#FFFBFE",
        "surfaceColor": "#FFFFFF"
      },
      "strings": {
        "searchPlaceholder": "Search for delicious meals...",
        "mealTitle": "Meals",
        "searchButton": "🔍 Search",
        ...
      },
      "styles": {
        "title": {"fontSize": 28, "fontWeight": "bold"},
        "button": {"elevation": 4, "padding": 12},
        ...
      }
    },
    "routes": [
      {
        "id": "home",
        "screenId": "homeScreen",
        "path": "/",
        "deepLinks": ["fof://home"]
      },
      {
        "id": "detail",
        "screenId": "detailScreen",
        "path": "/meal/{id}",
        "deepLinks": ["fof://meal/{id}"]
      }
    ],
    "screens": [
      {
        "id": "homeScreen",
        "title": "Meals",
        "dataSources": [
          {
            "id": "search",
            "type": "http.getJson",
            "path": "https://www.themealdb.com/api/json/v1/1/search.php?s=${state.search}"
          }
        ],
        "root": {
          "id": "root",
          "type": "Column",
          "children": [
            {
              "id": "title",
              "type": "Text",
              "props": {
                "text": "${config.strings.mealTitle}",
                "style": "title"
              }
            },
            {
              "id": "searchField",
              "type": "TextField",
              "props": {
                "stateKey": "search",
                "placeholder": "${config.strings.searchPlaceholder}"
              }
            },
            {
              "id": "list",
              "type": "LazyColumn",
              "props": {
                "items": "${data.search.meals}"
              },
              "itemTemplate": {
                "type": "Card",
                "children": [
                  {
                    "type": "Image",
                    "props": {
                      "url": "${item.strMealThumb}",
                      "heightDp": 120
                    }
                  },
                  {
                    "type": "Text",
                    "props": {
                      "text": "${item.strMeal}",
                      "style": "subtitle"
                    }
                  }
                ]
              }
            }
          ]
        }
      },
      {
        "id": "detailScreen",
        ...
      }
    ]
  }
}
```

### Transformation Flow
```
FeatureEnvelope
  ├─> payload.config → FeatureConfig
  │   ├─> theme → FeatureTheme → ColorScheme (via ThemeMerger)
  │   ├─> strings → Map<String, String> → configMap["strings"]
  │   └─> styles → Map<String, ComponentStyle> → RendererConfig
  │
  ├─> payload.routes → RouteDef[] → NavStack
  │
  ├─> payload.screens → ScreenSpec[]
  │   ├─> dataSources → Loaded → dataStore
  │   └─> root → NodeSpec → RenderNode → Compose UI
  │
  └─> All combined → EngineSnapshot → AppRoot → UI
```

---

## Summary

The FoF app follows this execution flow:

1. **Launch**: App starts, MainActivity creates AppRoot
2. **Initialize**: FeatureEngine, NetworkConfig, HttpClient created
3. **Load**: JSON envelope loaded from assets
4. **Parse**: Envelope parsed, validated, internal structures built
5. **Config**: Feature config extracted and merged with app/renderer configs
6. **Theme**: Colors and styles applied to MaterialTheme
7. **Route**: Initial route entered, navigation stack initialized
8. **Data**: Data sources loaded (asset or HTTP)
9. **Bind**: Binding context created with state, params, data, config
10. **Render**: Components rendered recursively using RenderNode
11. **Display**: UI displayed on screen

Each step builds upon the previous, creating a reactive system where changes to state, data, or config automatically trigger re-renders through Compose's state management.

---

## Key Files Reference

| Phase | File | Key Functions |
|-------|------|---------------|
| Launch | `MainActivity.kt` | `onCreate()`, `setContent()` |
| Root | `AppRoot.kt` | `AppRoot()`, config merging, rendering |
| Engine | `FeatureEngine.kt` | `boot()`, `enterRoute()`, `publish()` |
| Config | `ThemeMerger.kt` | `mergeFeatureThemeWithAppConfig()` |
| Config | `ConfigMerger.kt` | `mergeFeatureConfigWithRenderer()` |
| Binding | `BindingResolver.kt` | `resolveStringOrJson()`, `resolveExpr()` |
| Rendering | `DefaultRenderers.kt` | `Text()`, `Button()`, `Card()`, etc. |
| Rendering | `RenderNode.kt` | `RenderNode()`, component registry lookup |

