# Configuration JSON Guide

## ✅ Existing JSON Files - No Updates Required

**Good news!** Your existing feature envelope JSON files (`meal_demo_envelope.json`) **do NOT need to be updated**. 

The `config` field in `FeatureSpec` is **optional** (`config: FeatureConfig? = null`), so:
- ✅ Existing JSON files will continue to work
- ✅ The engine will handle missing config gracefully
- ✅ No breaking changes to existing features

## 📝 Optional: Adding Config to Feature Envelopes

If you want to add feature-specific configuration to your envelopes, you can optionally add a `config` section. Here's how:

### Example: Adding Config to meal_demo_envelope.json

```json
{
  "specVersion": 1,
  "minEngineVersion": 1,
  "featureId": "meal-demo",
  "checksumSha256": "...",  // ⚠️ MUST RECOMPUTE after adding config
  "signature": "",
  "payload": {
    "config": {
      "theme": {
        "primaryColor": "#6200EE",
        "secondaryColor": "#03DAC6",
        "backgroundColor": "#FFFBFE",
        "surfaceColor": "#FFFBFE"
      },
      "strings": {
        "searchPlaceholder": "Search meals...",
        "noResults": "No meals found",
        "loading": "Loading meals...",
        "error": "Failed to load meals"
      },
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
        }
      }
    },
    "routes": [...],
    "screens": [...]
  }
}
```

### Config Field Structure

#### Theme Configuration
```json
"theme": {
  "primaryColor": "#6200EE",      // Hex color string
  "secondaryColor": "#03DAC6",    // Hex color string
  "backgroundColor": "#FFFBFE",   // Hex color string
  "surfaceColor": "#FFFBFE"       // Hex color string
}
```

#### Strings Configuration
```json
"strings": {
  "key1": "Value 1",
  "key2": "Value 2",
  "searchPlaceholder": "Search...",
  "noResults": "No results found"
}
```

**Usage in components:**
```json
{
  "type": "TextField",
  "props": {
    "placeholder": "${config.strings.searchPlaceholder}"
  }
}
```

#### Styles Configuration
```json
"styles": {
  "title": {
    "fontSize": 28,           // Integer (sp units)
    "fontWeight": "bold",     // String: "thin", "light", "normal", "medium", "bold", etc.
    "color": "#000000"        // Hex color string (optional)
  },
  "button": {
    "elevation": 4,           // Float (dp units)
    "padding": 12            // Float (dp units)
  },
  "card": {
    "elevation": 3,
    "padding": 16
  },
  "textField": {
    "padding": 8
  }
}
```

### Supported Font Weights
- `"thin"` or `"100"`
- `"extralight"` or `"200"`
- `"light"` or `"300"`
- `"normal"` or `"regular"` or `"400"`
- `"medium"` or `"500"`
- `"semibold"` or `"600"`
- `"bold"` or `"700"`
- `"extrabold"` or `"800"`
- `"black"` or `"900"`

## ⚠️ Important: Checksum Recalculation

**If you add or modify the `config` field, you MUST recompute the `checksumSha256`!**

The checksum is computed from the `payload` JSON, so any changes require a new checksum.

### How to Recompute Checksum

You can use the web spec builder or compute it programmatically:

```kotlin
import com.xof.engine.spec.SpecCodec

val envelope = // ... load your envelope
val checksum = SpecCodec.computeChecksum(envelope.payload)
val updatedEnvelope = envelope.copy(checksumSha256 = checksum)
```

Or use the web spec builder's export feature which automatically computes checksums.

## 📋 Current Status

### Existing Files (No Changes Needed)
- ✅ `composeApp/src/androidMain/assets/xof/feature/meal_demo_envelope.json`
- ✅ `composeApp/src/iosMain/resources/xof/feature/meal_demo_envelope.json`

These files work as-is. The `config` field is completely optional.

### When to Add Config

Add `config` to your feature envelopes when you want:
- **Feature-specific theming** (different colors per feature)
- **Feature-specific strings** (localized or feature-specific text)
- **Feature-specific component styles** (custom button/card styles)

### When NOT to Add Config

Don't add `config` if:
- You're happy with app-level defaults
- You want consistent styling across all features
- You prefer to manage strings at the app level

## 🎯 Best Practices

1. **Start without config**: Use app-level and renderer-level configs first
2. **Add config only when needed**: When you need feature-specific overrides
3. **Keep it minimal**: Only override what's necessary
4. **Always recompute checksum**: After any payload changes
5. **Test thoroughly**: Ensure config merges correctly with app/renderer configs

## 🔄 Configuration Resolution

When config is present, it merges with renderer config:

1. **Renderer defaults** (lowest priority)
2. **Feature config** (overrides renderer)
3. **Node props** (highest priority - direct component props)

Example:
- Renderer default: `button.elevation = 2`
- Feature config: `button.elevation = 4`
- Result: Button uses elevation 4
- Node prop: `{"elevation": 6}` (if supported)
- Result: Button uses elevation 6

---

**Summary**: Your existing JSON files are fine! Config is optional and only needed if you want feature-specific customization.


