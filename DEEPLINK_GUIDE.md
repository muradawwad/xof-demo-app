# Deep Link Guide for XoF

This document explains how deep linking works in the XoF (Feature on Feature) project, from URL to screen navigation.

## Table of Contents
1. [Overview](#overview)
2. [Deep Link Flow](#deep-link-flow)
3. [Configuration](#configuration)
4. [Platform Setup](#platform-setup)
5. [Examples](#examples)
6. [Troubleshooting](#troubleshooting)

---

## Overview

Deep links allow external apps, websites, or notifications to open specific screens in your XoF app with parameters. The system supports:

- **Custom URL schemes** (e.g., `xof://meal/52772`)
- **Parameter extraction** (e.g., `{id}` → `52772`)
- **Query parameters** (e.g., `xof://meal/52772?category=pasta`)
- **Multiple patterns per route** (e.g., `xof://meal/{id}` and `xof://food/{id}`)

### Example Deep Links

```
xof://home                    → Opens home screen
xof://meal/52772              → Opens detail screen with id=52772
xof://meal/52772?category=pasta → Opens detail screen with id=52772 and category=pasta
```

---

## Deep Link Flow

### Complete Flow Diagram (Using meal_demo_with_config_envelope.json)

```mermaid
sequenceDiagram
    participant External as External App/Website
    participant OS as Operating System
    participant MainActivity as MainActivity
    participant AppRoot as AppRoot
    participant Engine as FeatureEngine
    participant Resolver as DeepLinkResolver
    participant NavStack as NavStack
    participant API as TheMealDB API
    
    External->>OS: Open URL: xof://meal/52772
    Note over External,OS: User clicks link or<br/>notification opens app
    OS->>MainActivity: Intent(ACTION_VIEW, Uri.parse("xof://meal/52772"))
    MainActivity->>MainActivity: extractDeepLink(intent)
    Note over MainActivity: Returns: "xof://meal/52772"
    MainActivity->>AppRoot: AppRoot(deepLink="xof://meal/52772")
    AppRoot->>Engine: engine.boot("meal_demo_with_config_envelope.json", "home")
    Engine->>Engine: Load routes from JSON:<br/>routes = [<br/>  {id: "home", deepLinks: ["xof://home"]},<br/>  {id: "detail", deepLinks: ["xof://meal/{id}"]}<br/>]
    Engine->>Engine: Build routeDefs with deepLinks
    Note over Engine: routeDefs = [<br/>  RouteDef("home", "/", ["xof://home"]),<br/>  RouteDef("detail", "/meal/{id}", ["xof://meal/{id}"])<br/>]
    AppRoot->>Engine: engine.handleDeepLink("xof://meal/52772")
    Engine->>Resolver: DeepLinkResolver.resolve("xof://meal/52772", routeDefs)
    Resolver->>Resolver: Try pattern "xof://home" → No match
    Resolver->>Resolver: Try pattern "xof://meal/{id}" → Match!
    Resolver->>Resolver: Extract params: {id: "52772"}
    Resolver-->>Engine: NavTarget(routeId="detail", params={id: "52772"})
    Engine->>NavStack: navigate("detail", {id: JsonPrimitive("52772")})
    NavStack->>NavStack: Push NavTarget("detail", {id: "52772"})
    NavStack->>Engine: enterRoute("detail", {id: "52772"})
    Engine->>Engine: routeToScreen["detail"] = "detailScreen"
    Engine->>Engine: screenById["detailScreen"] = ScreenSpec
    Engine->>Engine: dataStore.clear()
    Engine->>Engine: Resolve dataSource path:<br/>"https://...?i=${params.id}"<br/>→ "https://...?i=52772"
    Engine->>API: HTTP GET .../lookup.php?i=52772
    API-->>Engine: JSON response with meal data
    Engine->>Engine: dataStore["detail"] = JsonObject(...)
    Engine->>Engine: publish(EngineSnapshot)
    Engine-->>AppRoot: Snapshot with detailScreen
    AppRoot->>AppRoot: Render detailScreen with meal data
```

### Step-by-Step Process

#### Step 1: Platform Receives Deep Link

**Android:**
```kotlin
// MainActivity.kt
override fun onCreate(savedInstanceState: Bundle?) {
    val deepLink = extractDeepLink(intent)  // Extract from Intent
    AppRoot(bytesStore = AndroidAssetsBytesStore(this), deepLink = deepLink)
}

private fun extractDeepLink(intent: Intent?): String? {
    val data: Uri? = intent?.data
    return data?.toString()  // Returns "xof://meal/52772"
}
```

**iOS:**
```swift
// Similar process in iOS - extract from URL
```

#### Step 2: Intent Filter Configuration (Android)

```xml
<!-- AndroidManifest.xml -->
<intent-filter>
    <action android:name="android.intent.action.VIEW"/>
    <category android:name="android.intent.category.DEFAULT"/>
    <category android:name="android.intent.category.BROWSABLE"/>
    <data android:scheme="xof"/>  <!-- Handles xof:// URLs -->
</intent-filter>
```

This tells Android that your app can handle URLs starting with `xof://`.

#### Step 3: AppRoot Receives Deep Link

```kotlin
// AppRoot.kt
@Composable
fun AppRoot(bytesStore: BytesStore, deepLink: String? = null) {
    // ... engine setup ...
    
    LaunchedEffect(Unit) {
        try {
            engine.boot(envelopePath = "...", initialRouteId = "home")
            deepLink?.let { engine.handleDeepLink(it) }  // Handle deep link after boot
        } catch (t: Throwable) {
            bootError = t.message ?: t.toString()
        }
    }
}
```

**Important:** The deep link is handled **after** the engine boots, ensuring routes are loaded.

#### Step 4: Engine Handles Deep Link

```kotlin
// FeatureEngine.kt
fun handleDeepLink(url: String) {
    val resolved = DeepLinkResolver.resolve(url, routeDefs) ?: return
    navigate(resolved.routeId, resolved.params.mapValues { JsonPrimitive(it.value) })
}
```

#### Step 5: DeepLinkResolver Matches Pattern

```kotlin
// DeepLinkResolver.kt
fun resolve(url: String, routes: List<RouteDef>): NavTarget? {
    val (path, query) = splitQuery(url)  // Split URL and query params
    val candidates = routes.flatMap { r -> r.deepLinks.map { it to r.id } }
    
    for ((pattern, routeId) in candidates) {
        val match = matchPattern(pattern, path) ?: continue  // Try to match pattern
        val params = match.toMutableMap()
        params.putAll(query)  // Merge query params
        return NavTarget(routeId, params)
    }
    return null
}
```

**Pattern Matching Example:**
```
Pattern: "xof://meal/{id}"
URL:     "xof://meal/52772"
         ↓
Match: {id: "52772"}
```

#### Step 6: Navigation

```kotlin
// FeatureEngine.kt
private fun navigate(routeId: String, params: Map<String, JsonElement>) {
    nav.push(NavTarget(routeId, params.mapValues { 
        (it.value as? JsonPrimitive)?.content ?: it.value.toString() 
    }))
    enterRoute(routeId, params)
}
```

#### Step 7: Enter Route and Load Data

```kotlin
// FeatureEngine.kt
private fun enterRoute(routeId: String, params: Map<String, JsonElement>) {
    scope.launch {
        val screenId = routeToScreen[routeId] ?: error("Unknown routeId '$routeId'")
        val screen = screenById[screenId] ?: error("Unknown screenId '$screenId'")

        dataStore.clear()
        screen.dataSources.forEach { ds -> 
            refreshDataSource(ds.id, screen, params)  // Use params in data source paths
        }
        publish(routeId, screen, params)
    }
}
```

**Data Source Resolution:**
```json
{
  "id": "detail",
  "type": "http.getJson",
  "path": "https://...?i=${params.id}"  // params.id = "52772"
}
```

---

## Configuration

### JSON Configuration

Deep links are defined in the feature envelope JSON:

```json
{
  "payload": {
    "routes": [
      {
        "id": "home",
        "screenId": "homeScreen",
        "path": "/",
        "deepLinks": [
          "xof://home"
        ]
      },
      {
        "id": "detail",
        "screenId": "detailScreen",
        "path": "/meal/{id}",
        "deepLinks": [
          "xof://meal/{id}"
        ]
      }
    ]
  }
}
```

### Deep Link Pattern Syntax

1. **Static segments**: Must match exactly
   ```
   xof://home  → Matches "xof://home" only
   ```

2. **Parameter placeholders**: `{paramName}`
   ```
   xof://meal/{id}  → Matches "xof://meal/52772" with id="52772"
   ```

3. **Multiple segments**: `/` separated
   ```
   xof://feature/meal/{id}  → Matches "xof://feature/meal/52772"
   ```

4. **Query parameters**: Supported but extracted separately
   ```
   xof://meal/52772?category=pasta  → id="52772", category="pasta"
   ```

### Pattern Matching Rules

- **Exact match required**: All static segments must match
- **Parameter extraction**: `{param}` captures the segment value
- **Segment count must match**: Pattern and URL must have same number of segments
- **Case sensitive**: Matching is case-sensitive

**Examples:**

| Pattern | URL | Match? | Params |
|---------|-----|--------|--------|
| `xof://home` | `xof://home` | ✅ | `{}` |
| `xof://home` | `xof://Home` | ❌ | - |
| `xof://meal/{id}` | `xof://meal/52772` | ✅ | `{id: "52772"}` |
| `xof://meal/{id}` | `xof://meal/52772/extra` | ❌ | - |
| `xof://meal/{id}` | `xof://food/52772` | ❌ | - |
| `xof://meal/{id}` | `xof://meal/52772?category=pasta` | ✅ | `{id: "52772", category: "pasta"}` |

---

## Platform Setup

### Android

#### 1. AndroidManifest.xml

```xml
<activity
    android:name=".MainActivity"
    android:exported="true">
    <!-- Main launcher -->
    <intent-filter>
        <action android:name="android.intent.action.MAIN"/>
        <category android:name="android.intent.category.LAUNCHER"/>
    </intent-filter>

    <!-- Deep link handler -->
    <intent-filter>
        <action android:name="android.intent.action.VIEW"/>
        <category android:name="android.intent.category.DEFAULT"/>
        <category android:name="android.intent.category.BROWSABLE"/>
        <data android:scheme="xof"/>
    </intent-filter>
</activity>
```

**Key points:**
- `android:exported="true"` - Allows external apps to launch your activity
- `android.intent.action.VIEW` - Handles VIEW intents (URLs)
- `android.intent.category.BROWSABLE` - Allows opening from browsers
- `android:scheme="xof"` - Handles `xof://` URLs

#### 2. MainActivity.kt

```kotlin
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val deepLink = extractDeepLink(intent)
        setContent {
            AppRoot(bytesStore = AndroidAssetsBytesStore(this), deepLink = deepLink)
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        // Handle deep link when app is already running
        val deepLink = extractDeepLink(intent)
        setContent {
            AppRoot(bytesStore = AndroidAssetsBytesStore(this), deepLink = deepLink)
        }
    }

    private fun extractDeepLink(intent: Intent?): String? {
        val data: Uri? = intent?.data
        return data?.toString()  // Returns full URL: "xof://meal/52772"
    }
}
```

**Important:** Handle both `onCreate` (app not running) and `onNewIntent` (app already running).

### iOS

For iOS, you would configure URL schemes in `Info.plist`:

```xml
<key>CFBundleURLTypes</key>
<array>
    <dict>
        <key>CFBundleURLSchemes</key>
        <array>
            <string>xof</string>
        </array>
    </dict>
</array>
```

And handle in your iOS app delegate or SwiftUI app.

---

## Examples

### Example 1: Simple Deep Link

**URL:** `xof://home`

**JSON Configuration:**
```json
{
  "routes": [
    {
      "id": "home",
      "screenId": "homeScreen",
      "path": "/",
      "deepLinks": ["xof://home"]
    }
  ]
}
```

**Flow:**
1. User clicks link or app receives `xof://home`
2. Android opens MainActivity with Intent containing URI
3. MainActivity extracts `"xof://home"`
4. AppRoot passes to `engine.handleDeepLink("xof://home")`
5. DeepLinkResolver matches pattern `"xof://home"`
6. Engine navigates to `routeId="home"`
7. Home screen is displayed

### Example 2: Deep Link with Parameter (Real Example from meal_demo_with_config_envelope.json)

**URL:** `xof://meal/52772`

**JSON Configuration (from meal_demo_with_config_envelope.json):**
```json
{
  "routes": [
    {
      "id": "detail",
      "screenId": "detailScreen",
      "path": "/meal/{id}",
      "deepLinks": ["xof://meal/{id}"]
    }
  ],
  "screens": [
    {
      "id": "detailScreen",
      "title": "Meal Detail",
      "dataSources": [
        {
          "id": "detail",
          "type": "http.getJson",
          "path": "https://www.themealdb.com/api/json/v1/1/lookup.php?i=${params.id}"
        }
      ],
      "root": {
        "id": "detailRoot",
        "type": "Column",
        "children": [
          {
            "type": "Text",
            "props": {
              "text": "${data.detail.meals[0].strMeal}"
            }
          }
        ]
      }
    }
  ]
}
```

**Detailed Flow:**

1. **User clicks link or notification:** `xof://meal/52772`
   - Could be from browser, another app, push notification, etc.

2. **Android OS receives intent:**
   ```kotlin
   Intent(
       action = ACTION_VIEW,
       data = Uri.parse("xof://meal/52772")
   )
   ```

3. **MainActivity.onCreate() extracts deep link:**
   ```kotlin
   private fun extractDeepLink(intent: Intent?): String? {
       val data: Uri? = intent?.data
       return data?.toString()  // Returns "xof://meal/52772"
   }
   ```

4. **AppRoot receives deep link:**
   ```kotlin
   AppRoot(bytesStore = AndroidAssetsBytesStore(this), deepLink = "xof://meal/52772")
   ```

5. **Engine boots and loads routes:**
   ```kotlin
   engine.boot("meal_demo_with_config_envelope.json", "home")
   // Loads routes:
   // routeDefs = [
   //   RouteDef("home", "/", ["xof://home"]),
   //   RouteDef("detail", "/meal/{id}", ["xof://meal/{id}"])
   // ]
   ```

6. **AppRoot calls handleDeepLink:**
   ```kotlin
   deepLink?.let { engine.handleDeepLink("xof://meal/52772") }
   ```

7. **DeepLinkResolver matches pattern:**
   ```kotlin
   // DeepLinkResolver.resolve("xof://meal/52772", routeDefs)
   // Pattern: "xof://meal/{id}"
   // URL:     "xof://meal/52772"
   // 
   // Split pattern: ["xof:", "", "meal", "{id}"]
   // Split URL:      ["xof:", "", "meal", "52772"]
   // 
   // Match:
   //   "xof:" == "xof:" ✓
   //   "" == "" ✓
   //   "meal" == "meal" ✓
   //   "{id}" → Extract "52772" as id parameter
   // 
   // Result: NavTarget(routeId="detail", params={id: "52772"})
   ```

8. **Engine navigates:**
   ```kotlin
   navigate("detail", {id: JsonPrimitive("52772")})
   ```

9. **NavStack pushes new target:**
   ```kotlin
   nav.push(NavTarget("detail", {id: "52772"}))
   ```

10. **Engine enters route:**
    ```kotlin
    enterRoute("detail", {id: JsonPrimitive("52772")})
    // routeToScreen["detail"] = "detailScreen"
    // screenById["detailScreen"] = ScreenSpec(...)
    ```

11. **Data source path resolved:**
    ```kotlin
    // Original: "https://...?i=${params.id}"
    // BindingContext: {params: {id: JsonPrimitive("52772")}}
    // Resolved: "https://www.themealdb.com/api/json/v1/1/lookup.php?i=52772"
    ```

12. **API called:**
    ```kotlin
    HttpClient.getBytes("https://...?i=52772")
    // Response: {"meals": [{"idMeal": "52772", "strMeal": "Teriyaki Chicken Casserole", ...}]}
    ```

13. **Data stored:**
    ```kotlin
    dataStore["detail"] = JsonObject({"meals": [...]})
    ```

14. **Snapshot published:**
    ```kotlin
    EngineSnapshot(
        routeId = "detail",
        screen = detailScreen,
        params = {id: "52772"},
        data = {"detail": {...}}
    )
    ```

15. **Screen rendered:**
    - Text component displays: `${data.detail.meals[0].strMeal}` → "Teriyaki Chicken Casserole"
    - Image component displays: `${data.detail.meals[0].strMealThumb}` → Meal image
    - Instructions displayed from API response

### Example 3: Deep Link with Query Parameters

**URL:** `xof://meal/52772?category=pasta&source=notification`

**Flow:**
1. DeepLinkResolver splits URL: `path="xof://meal/52772"`, `query={category: "pasta", source: "notification"}`
2. Pattern matches: `{id: "52772"}`
3. Params merged: `{id: "52772", category: "pasta", source: "notification"}`
4. All params available in `BindingContext.params`
5. Can be used in data sources: `${params.category}`, `${params.source}`

### Example 4: Testing Deep Links

**From ADB (Android):**
```bash
# Open home screen
adb shell am start -a android.intent.action.VIEW -d "xof://home" com.xof.demoapp

# Open meal detail (from meal_demo_with_config_envelope.json)
adb shell am start -a android.intent.action.VIEW -d "xof://meal/52772" com.xof.demoapp

# Test with different meal IDs
adb shell am start -a android.intent.action.VIEW -d "xof://meal/52773" com.xof.demoapp
adb shell am start -a android.intent.action.VIEW -d "xof://meal/52774" com.xof.demoapp

# With query parameters (if your route supports them)
adb shell am start -a android.intent.action.VIEW -d "xof://meal/52772?category=pasta" com.xof.demoapp
```

**From Browser (HTML):**
```html
<a href="xof://meal/52772">Open Teriyaki Chicken Casserole</a>
```

**From Another Android App:**
```kotlin
val intent = Intent(Intent.ACTION_VIEW, Uri.parse("xof://meal/52772"))
startActivity(intent)
```

**From Command Line (macOS/Linux):**
```bash
# Using xdg-open (Linux) or open (macOS)
xdg-open "xof://meal/52772"  # Linux
open "xof://meal/52772"      # macOS
```

**Testing in Android Studio:**
1. Run app in debugger
2. In Logcat, filter for "Deep link"
3. Use ADB command to trigger deep link
4. Watch logs to see resolution process

---

## Deep Link Resolution Algorithm

### Pattern Matching Logic

```kotlin
private fun matchPattern(pattern: String, actual: String): Map<String, String>? {
    // Split into segments
    val pSeg = pattern.trim().split('/').filter { it.isNotBlank() }
    val aSeg = actual.trim().split('/').filter { it.isNotBlank() }
    
    // Segment count must match
    if (pSeg.size != aSeg.size) return null
    
    val params = mutableMapOf<String, String>()
    for (i in pSeg.indices) {
        val p = pSeg[i]  // Pattern segment
        val a = aSeg[i]  // Actual segment
        
        if (p.startsWith("{") && p.endsWith("}")) {
            // Parameter placeholder: {id} → extract value
            val key = p.substring(1, p.length - 1)
            params[key] = a
        } else if (p != a) {
            // Static segment must match exactly
            return null
        }
    }
    return params
}
```

### Query Parameter Parsing

```kotlin
private fun splitQuery(url: String): Pair<String, Map<String, String>> {
    val idx = url.indexOf('?')
    if (idx == -1) return url to emptyMap()
    
    val base = url.substring(0, idx)  // "xof://meal/52772"
    val q = url.substring(idx + 1)    // "category=pasta&source=notification"
    
    val params = q.split('&').mapNotNull {
        val kv = it.split('=', limit = 2)
        if (kv.size == 2) kv[0] to decode(kv[1]) else null
    }.toMap()
    
    return base to params
}
```

---

## Using Deep Link Parameters

### In Data Sources

Parameters are available in data source paths via `${params.key}`:

```json
{
  "dataSources": [
    {
      "id": "detail",
      "type": "http.getJson",
      "path": "https://api.example.com/meal/${params.id}"
    }
  ]
}
```

### In Component Props

Parameters can be used in component text and bindings:

```json
{
  "type": "Text",
  "props": {
    "text": "Meal ID: ${params.id}"
  }
}
```

### In Actions

Parameters are available when actions are triggered:

```json
{
  "actions": {
    "onTap": {
      "type": "navigate",
      "params": {
        "routeId": "detail",
        "params": {
          "id": "${params.id}"
        }
      }
    }
  }
}
```

---

## Troubleshooting

### Common Issues

#### 1. Deep Link Not Opening App

**Symptoms:** Clicking link doesn't open app

**Solutions:**
- Check AndroidManifest.xml has correct intent-filter
- Verify `android:exported="true"` on activity
- Check URL scheme matches: `xof://` not `https://`
- Test with ADB: `adb shell am start -a android.intent.action.VIEW -d "xof://home" com.xof.demoapp`

#### 2. Deep Link Opens Wrong Screen

**Symptoms:** App opens but shows wrong screen

**Solutions:**
- Check deep link pattern matches URL exactly
- Verify route ID in JSON matches pattern
- Check segment count matches (pattern vs URL)
- Ensure pattern is in `deepLinks` array

#### 3. Parameters Not Extracted

**Symptoms:** Screen opens but params are empty

**Solutions:**
- Verify pattern uses `{paramName}` syntax
- Check parameter name matches what you're using
- Ensure URL has the parameter value
- Check `BindingContext.params` contains the value

#### 4. Deep Link Handled Before Engine Boots

**Symptoms:** Deep link ignored or error

**Solutions:**
- Ensure `engine.handleDeepLink()` is called **after** `engine.boot()`
- Check boot completes successfully
- Add error handling for boot failures

#### 5. Query Parameters Not Working

**Symptoms:** Path params work but query params don't

**Solutions:**
- Verify query parameter format: `?key=value&key2=value2`
- Check URL encoding (spaces, special chars)
- Ensure query params are merged with path params

### Debug Tips

1. **Log the deep link URL:**
   ```kotlin
   private fun extractDeepLink(intent: Intent?): String? {
       val data: Uri? = intent?.data
       val url = data?.toString()
       println("🔗 Deep link received: $url")
       return url
   }
   ```

2. **Log resolution result:**
   ```kotlin
   fun handleDeepLink(url: String) {
       println("🔗 Handling deep link: $url")
       val resolved = DeepLinkResolver.resolve(url, routeDefs)
       println("🔗 Resolved to: $resolved")
       resolved?.let { navigate(it.routeId, it.params.mapValues { JsonPrimitive(it.value) }) }
   }
   ```

3. **Check route definitions:**
   ```kotlin
   println("🔗 Available routes: ${routeDefs.map { it.deepLinks }}")
   ```

---

## Advanced: Multiple Deep Link Patterns

You can define multiple deep link patterns for the same route:

```json
{
  "routes": [
    {
      "id": "detail",
      "screenId": "detailScreen",
      "path": "/meal/{id}",
      "deepLinks": [
        "xof://meal/{id}",
        "xof://food/{id}",
        "xof://recipe/{id}"
      ]
    }
  ]
}
```

All three patterns will route to the same screen, providing flexibility for different use cases.

---

## Visual Flow Diagram

### Deep Link Resolution Process

```mermaid
flowchart TD
    A["External Trigger<br/>xof://meal/52772"] --> B[Android OS Intent]
    B --> C[MainActivity.onCreate]
    C --> D["extractDeepLink<br/>Returns: 'xof://meal/52772'"]
    D --> E[AppRoot receives deepLink]
    E --> F[Engine.boot loads routes]
    F --> G["routeDefs = [<br/>  RouteDef('home', '/', ['xof://home']),<br/>  RouteDef('detail', '/meal/{id}', ['xof://meal/{id}'])<br/>]"]
    G --> H[engine.handleDeepLink]
    H --> I[DeepLinkResolver.resolve]
    I --> J{Match Pattern?}
    J -->|Try 'xof://home'| K[No match]
    J -->|Try 'xof://meal/{id}'| L[Match!]
    L --> M["Extract params:<br/>{id: '52772'}"]
    M --> N["Return NavTarget<br/>(routeId='detail', params={id: '52772'})"]
    N --> O[Engine.navigate]
    O --> P[NavStack.push]
    P --> Q[enterRoute 'detail']
    Q --> R["Resolve dataSource path:<br/>'...?i=${params.id}'<br/>→ '...?i=52772'"]
    R --> S[HTTP GET API]
    S --> T[Store data in dataStore]
    T --> U[Publish EngineSnapshot]
    U --> V[Render detailScreen]
    
    style A fill:#e1f5ff
    style L fill:#c8e6c9
    style M fill:#fff9c4
    style V fill:#c8e6c9
```

### Pattern Matching Algorithm

```mermaid
flowchart TD
    A["URL: xof://meal/52772<br/>Pattern: xof://meal/{id}"] --> B[Split by '/']
    B --> C["URL segments: ['xof:', '', 'meal', '52772']<br/>Pattern segments: ['xof:', '', 'meal', '{id}']"]
    C --> D{Segment count match?}
    D -->|No| E[Return null]
    D -->|Yes| F[Compare each segment]
    F --> G["Segment 0: 'xof:' == 'xof:' ✓"]
    G --> H["Segment 1: '' == '' ✓"]
    H --> I["Segment 2: 'meal' == 'meal' ✓"]
    I --> J["Segment 3: '{id}' is placeholder"]
    J --> K["Extract: params['id'] = '52772'"]
    K --> L["Return: {id: '52772'}"]
    
    style A fill:#e1f5ff
    style K fill:#fff9c4
    style L fill:#c8e6c9
```

## Summary

Deep linking in XoF works through:

1. **Platform layer** (Android/iOS) - Receives URL via Intent/URL scheme and extracts it
2. **App layer** (MainActivity/AppRoot) - Passes URL string to engine
3. **Engine layer** (FeatureEngine) - Handles deep link after boot completes
4. **Navigation layer** (DeepLinkResolver) - Matches URL against patterns and extracts params
5. **Route layer** (NavStack) - Navigates to target screen with params
6. **Data layer** - Uses params to resolve data source paths and load data
7. **Render layer** - Displays screen with loaded data

### Key Features

- ✅ **Declarative configuration** - All deep links defined in JSON
- ✅ **Pattern matching** - Supports `{param}` placeholders
- ✅ **Query parameters** - Supports `?key=value` syntax
- ✅ **Multiple patterns** - One route can have multiple deep link patterns
- ✅ **Parameter binding** - Params available in data sources and component props
- ✅ **Platform agnostic** - Works on Android and iOS (with platform setup)

### Example from meal_demo_with_config_envelope.json

```json
{
  "routes": [
    {
      "id": "home",
      "deepLinks": ["xof://home"]
    },
    {
      "id": "detail",
      "deepLinks": ["xof://meal/{id}"]
    }
  ]
}
```

**Supported URLs:**
- `xof://home` → Opens home screen
- `xof://meal/52772` → Opens detail screen with id=52772
- `xof://meal/52773` → Opens detail screen with id=52773
- `xof://meal/52772?category=pasta` → Opens detail screen with id=52772 and category=pasta

The system is flexible, supporting multiple patterns, parameters, and query strings, all configured declaratively in JSON without code changes.

