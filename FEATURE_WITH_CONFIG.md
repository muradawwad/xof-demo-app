# Feature Envelope with Config - Example

## ✅ Created Files

A new feature envelope with configuration has been created:

- **Android**: `composeApp/src/androidMain/assets/xof/feature/meal_demo_with_config_envelope.json`
- **iOS**: `composeApp/src/iosMain/resources/xof/feature/meal_demo_with_config_envelope.json`

## 📋 What's Included

### 1. Config Section

The envelope includes a complete `config` section with:

#### Theme Configuration
```json
"theme": {
  "primaryColor": "#FF6B35",
  "secondaryColor": "#F7931E",
  "backgroundColor": "#FFFBFE",
  "surfaceColor": "#FFFFFF"
}
```

#### Strings Configuration
```json
"strings": {
  "searchPlaceholder": "Search for delicious meals...",
  "noResults": "No meals found. Try a different search!",
  "loading": "Loading meals...",
  "error": "Oops! Failed to load meals",
  "backButton": "← Back",
  "searchButton": "🔍 Search",
  "mealTitle": "Meals",
  "mealDetail": "Meal Details"
}
```

#### Styles Configuration
```json
"styles": {
  "title": {
    "fontSize": 28,
    "fontWeight": "bold"
  },
  "subtitle": {
    "fontSize": 20,
    "fontWeight": "medium"
  },
  "button": {
    "elevation": 4,
    "padding": 12
  },
  "card": {
    "elevation": 3,
    "padding": 16
  },
  "textField": {
    "padding": 10
  }
}
```

### 2. Usage of Config in Components

The feature demonstrates using config strings in components:

```json
{
  "type": "Text",
  "props": {
    "text": "${config.strings.mealTitle}",
    "style": "title"
  }
}
```

```json
{
  "type": "TextField",
  "props": {
    "stateKey": "search",
    "placeholder": "${config.strings.searchPlaceholder}"
  }
}
```

```json
{
  "type": "Button",
  "props": {
    "text": "${config.strings.searchButton}"
  }
}
```

## 🔧 How to Use

### Option 1: Update AppRoot to use the new envelope

```kotlin
engine.boot(
    envelopePath = "xof/feature/meal_demo_with_config_envelope.json",
    initialRouteId = "home"
)
```

### Option 2: Use in Web Spec Builder

1. Import the JSON file into the web spec builder
2. The config section will be displayed and editable
3. Export to get a properly checksummed version

## ⚠️ Checksum Note

The checksum was computed using Python's JSON serialization. For production use, you should:

1. **Use the Web Spec Builder** - It uses the actual Kotlin serialization
2. **Or verify the checksum** - The engine will validate it on boot

If the checksum doesn't match, the engine will log a validation error but still boot (for development).

## 🎨 Config Features Demonstrated

1. **Theme Colors**: Custom primary/secondary colors
2. **Feature Strings**: All text comes from config
3. **Component Styles**: Custom button, card, and text field styles
4. **Text Styles**: Custom title and subtitle font sizes/weights

## 📝 Differences from Original

Compared to `meal_demo_envelope.json`:

- ✅ Added `config` section
- ✅ Uses `${config.strings.*}` bindings instead of hardcoded text
- ✅ Custom theme colors
- ✅ Custom component styles
- ✅ Different feature ID: `meal-demo-with-config`

## 🔄 Next Steps

1. **Test the envelope**: Update AppRoot to load this envelope
2. **Verify checksum**: Ensure it validates correctly
3. **Customize config**: Modify theme, strings, or styles as needed
4. **Use in production**: Once verified, use for feature-specific customization

---

**Note**: The checksum may need to be recomputed using Kotlin's actual serialization if there are any validation issues. Use the web spec builder for the most accurate checksum computation.


