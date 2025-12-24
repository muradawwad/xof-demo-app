# FoF Component Props Reference

This document lists all available component types in the FoF (Feature on Feature) engine, along with their valid props, types, and values.

## Table of Contents

- [Text](#text)
- [Button](#button)
- [TextField](#textfield)
- [Column](#column)
- [Row](#row)
- [Card](#card)
- [LazyColumn](#lazycolumn)
- [Spacer](#spacer)
- [Divider](#divider)
- [Image](#image)

---

## Text

Displays text content with optional styling.

### Props

| Prop Name | Type | Required | Description | Valid Values |
|-----------|------|----------|-------------|--------------|
| `text` | `string` | No | The text content to display. Can use bindings like `${data.title}` or `${item.name}` | Any string or binding expression |
| `style` | `string` | No | Text style variant | `"title"`, `"subtitle"`, or default (body) |

### Example

```json
{
  "text": "Hello World",
  "style": "title"
}
```

With binding:
```json
{
  "text": "${data.mealName}",
  "style": "subtitle"
}
```

---

## Button

A clickable button component.

### Props

| Prop Name | Type | Required | Description | Valid Values |
|-----------|------|----------|-------------|--------------|
| `text` | `string` | No | Button label text. Can use bindings like `${item.name}` | Any string or binding expression |

### Actions

- `onTap`: Action to execute when button is clicked

### Example

```json
{
  "text": "Click Me",
  "actions": {
    "onTap": {
      "type": "navigate",
      "params": { "routeId": "detail" }
    }
  }
}
```

---

## TextField

An input field for text entry that stores values in state.

### Props

| Prop Name | Type | Required | Description | Valid Values |
|-----------|------|----------|-------------|--------------|
| `stateKey` | `string` | **Yes** | The key to store the input value in state. This is required for the component to function. | Any string (e.g., `"search"`, `"email"`, `"username"`) |
| `placeholder` | `string` | No | Placeholder text shown when field is empty | Any string |

### Example

```json
{
  "stateKey": "search",
  "placeholder": "Enter search term..."
}
```

**Note**: The value entered in the TextField will be stored in the engine's state under the key specified by `stateKey`. You can reference this value using `${state.search}` in other components.

---

## Column

A vertical layout container that arranges children in a column.

### Props

| Prop Name | Type | Required | Description | Valid Values |
|-----------|------|----------|-------------|--------------|
| *(none)* | - | - | Column has no props. It only contains children components. | - |

### Children

Column can contain any number of child components.

### Example

```json
{
  "type": "Column",
  "props": {},
  "children": [
    { "type": "Text", "props": { "text": "First" } },
    { "type": "Text", "props": { "text": "Second" } }
  ]
}
```

---

## Row

A horizontal layout container that arranges children in a row.

### Props

| Prop Name | Type | Required | Description | Valid Values |
|-----------|------|----------|-------------|--------------|
| *(none)* | - | - | Row has no props. It only contains children components. | - |

### Children

Row can contain any number of child components.

### Example

```json
{
  "type": "Row",
  "props": {},
  "children": [
    { "type": "Text", "props": { "text": "Left" } },
    { "type": "Text", "props": { "text": "Right" } }
  ]
}
```

---

## Card

A container component with elevation/shadow that can contain other components.

### Props

| Prop Name | Type | Required | Description | Valid Values |
|-----------|------|----------|-------------|--------------|
| *(none)* | - | - | Card has no props. It only contains children components. | - |

### Children

Card can contain any number of child components.

### Actions

- `onTap`: Action to execute when card is clicked (makes the card clickable)

### Example

```json
{
  "type": "Card",
  "props": {},
  "children": [
    { "type": "Text", "props": { "text": "Card Content" } }
  ],
  "actions": {
    "onTap": {
      "type": "navigate",
      "params": { "routeId": "detail" }
    }
  }
}
```

---

## LazyColumn

A scrollable list that renders items from a data source.

### Props

| Prop Name | Type | Required | Description | Valid Values |
|-----------|------|----------|-------------|--------------|
| `items` | `string` | **Yes** | Binding expression pointing to array data. This is required. | Binding expression like `"${data.meals}"` or `"${data.list.items}"` |

### Item Template

LazyColumn requires an `itemTemplate` that defines how each item in the list should be rendered.

### Example

```json
{
  "type": "LazyColumn",
  "props": {
    "items": "${data.meals}"
  },
  "itemTemplate": {
    "type": "Card",
    "children": [
      {
        "type": "Text",
        "props": {
          "text": "${item.strMeal}"
        }
      }
    ]
  }
}
```

**Note**: Inside the `itemTemplate`, you can reference the current item using `${item.propertyName}`.

---

## Spacer

Adds vertical spacing between components.

### Props

| Prop Name | Type | Required | Description | Valid Values |
|-----------|------|----------|-------------|--------------|
| `heightDp` | `number` | No | Height in density-independent pixels. Default is 8. | Any number >= 0 |

### Example

```json
{
  "type": "Spacer",
  "props": {
    "heightDp": 16
  }
}
```

---

## Divider

A horizontal divider line.

### Props

| Prop Name | Type | Required | Description | Valid Values |
|-----------|------|----------|-------------|--------------|
| *(none)* | - | - | Divider has no props. | - |

### Example

```json
{
  "type": "Divider",
  "props": {}
}
```

---

## Image

Displays an image from a URL.

### Props

| Prop Name | Type | Required | Description | Valid Values |
|-----------|------|----------|-------------|--------------|
| `url` | `string` | No* | Image URL. Can use bindings like `${item.imageUrl}`. Alternative to `src`. | Any valid URL string or binding expression |
| `src` | `string` | No* | Image source URL (alternative to `url`). Can use bindings. | Any valid URL string or binding expression |
| `heightDp` | `number` | No | Image height in density-independent pixels. Default is 120. | Any number >= 0 |
| `contentDescription` | `string` | No | Accessibility description for the image. | Any string |

**Note**: Either `url` or `src` should be provided (at least one is recommended for the image to display).

### Example

```json
{
  "type": "Image",
  "props": {
    "url": "https://example.com/image.jpg",
    "heightDp": 200,
    "contentDescription": "Product image"
  }
}
```

With binding:
```json
{
  "type": "Image",
  "props": {
    "url": "${item.strMealThumb}",
    "heightDp": 120
  }
}
```

---

## Binding Expressions

Many props support binding expressions that reference data from the engine's context:

### Available Contexts

- `${state.key}` - Access state values (e.g., `${state.search}`)
- `${data.sourceId.field}` - Access data source results (e.g., `${data.search.meals}`)
- `${params.key}` - Access route parameters (e.g., `${params.id}`)
- `${item.field}` - Access current item in LazyColumn (e.g., `${item.name}`)

### Examples

```json
{
  "text": "${data.detail.meals[0].strMeal}",
  "style": "title"
}
```

```json
{
  "url": "${item.strMealThumb}",
  "heightDp": 120
}
```

---

## Common Patterns

### Required Props Validation

The engine will fail if:
- `TextField` is missing `stateKey`
- `LazyColumn` is missing `items`

### Invalid Props

Props that are not listed above for each component will be **ignored** by the engine. They won't cause errors, but they also won't have any effect.

### Type Validation

- String props accept any string or binding expressions
- Number props must be valid numbers (integers or floats)
- Boolean props accept `true` or `false`
- Enum props (like `style`) only accept the specified values

---

## Quick Reference Table

| Component | Required Props | Optional Props | Can Have Children |
|-----------|---------------|----------------|-------------------|
| Text | - | `text`, `style` | No |
| Button | - | `text` | No |
| TextField | `stateKey` | `placeholder` | No |
| Column | - | - | Yes |
| Row | - | - | Yes |
| Card | - | - | Yes |
| LazyColumn | `items` | - | Yes (via `itemTemplate`) |
| Spacer | - | `heightDp` | No |
| Divider | - | - | No |
| Image | - | `url`/`src`, `heightDp`, `contentDescription` | No |

---

## Implementation Details

### Android/iOS Rendering

- **Android**: Uses Jetpack Compose with Material3 components
- **iOS**: Uses Compose Multiplatform (same codebase)
- **Image Loading**: 
  - Android: Uses Coil library for image loading
  - iOS: Platform-specific implementation (to be implemented)

### Component Registration

Components are registered in `fof-renderer-compose` module:
- Default components: `DefaultRenderers.kt`
- Platform-specific components: `ComponentRegistry.android.kt`, `ComponentRegistry.ios.kt`

### Data Binding

The engine uses `BindingResolver` to resolve binding expressions at runtime:
- State bindings: `${state.key}` → `binding.state[key]`
- Data bindings: `${data.source.field}` → `binding.data["source"]["field"]`
- Item bindings: `${item.field}` → `binding.item["field"]` (in LazyColumn templates)

---

*Last updated: Based on FoF Engine v1.0*


