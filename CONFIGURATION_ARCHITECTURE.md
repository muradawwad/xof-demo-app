# FoF Configuration Architecture

## Overview

This document outlines where and how to handle different types of app configuration (strings, styles, themes, fonts, etc.) in the FoF architecture.

## Configuration Layers

The FoF architecture uses a **three-layer configuration approach**:

1. **App-Level Config** (App-specific, platform-aware)
2. **Renderer-Level Config** (Rendering defaults, theme system)
3. **Spec-Level Config** (Feature-specific overrides)

```
┌─────────────────────────────────────┐
│   App-Level Config                  │  ← App-specific settings
│   (composeApp or fof-app-config)     │     - App theme
│                                      │     - App-wide strings
│                                      │     - Platform fonts
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│   Renderer-Level Config             │  ← Rendering defaults
│   (fof-renderer-compose)            │     - Component styles
│                                      │     - Default typography
│                                      │     - Color schemes
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│   Spec-Level Config                 │  ← Feature overrides
│   (Feature Envelope)                │     - Feature-specific styles
│                                      │     - Feature strings
│                                      │     - Component overrides
└─────────────────────────────────────┘
```

## 1. App-Level Configuration

**Location**: `composeApp/src/commonMain/kotlin/com/fof/demoapp/config/` (or new `fof-app-config` module)

### Purpose
- App-wide theme configuration
- Platform-specific resources (fonts, images)
- App-level string resources
- Global styling defaults

### Implementation

#### Create AppConfig.kt

```kotlin
package com.fof.demoapp.config

import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

data class AppConfig(
    val theme: AppTheme,
    val strings: StringResources,
    val typography: TypographyConfig,
    val fonts: FontConfig
)

data class AppTheme(
    val colorScheme: ColorScheme,
    val shapes: Shapes = MaterialTheme.shapes,
    val useDarkTheme: Boolean = false
)

data class TypographyConfig(
    val fontFamily: androidx.compose.ui.text.font.FontFamily? = null,
    val defaultStyle: TextStyle = MaterialTheme.typography.bodyLarge
)

data class FontConfig(
    val defaultFont: String? = null,
    val customFonts: Map<String, String> = emptyMap()
)

// String resources
data class StringResources(
    val appName: String = "FoF App",
    val loading: String = "Loading...",
    val error: String = "An error occurred",
    // Add more as needed
)

// Default app config
fun defaultAppConfig(): AppConfig = AppConfig(
    theme = AppTheme(
        colorScheme = lightColorScheme(
            primary = Color(0xFF6200EE),
            secondary = Color(0xFF03DAC6),
            // ... other colors
        )
    ),
    strings = StringResources(),
    typography = TypographyConfig(),
    fonts = FontConfig()
)
```

#### Create ThemeProvider.kt

```kotlin
package com.fof.demoapp.config

import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.compositionLocalOf

val LocalAppConfig = compositionLocalOf<AppConfig> { 
    error("AppConfig not provided") 
}

@Composable
fun AppThemeProvider(
    config: AppConfig,
    content: @Composable () -> Unit
) {
    CompositionLocalProvider(LocalAppConfig provides config) {
        MaterialTheme(
            colorScheme = config.theme.colorScheme,
            typography = MaterialTheme.typography.copy(
                // Override typography with config
                bodyLarge = config.typography.defaultStyle
            ),
            shapes = config.theme.shapes
        ) {
            content()
        }
    }
}

@Composable
fun appConfig(): AppConfig = LocalAppConfig.current
```

#### Update AppRoot.kt

```kotlin
@Composable
fun AppRoot(bytesStore: BytesStore, deepLink: String? = null) {
    // Load app config (could be from assets, preferences, etc.)
    val appConfig = remember { loadAppConfig() }
    
    // ... engine setup ...
    
    AppThemeProvider(config = appConfig) {
        Surface {
            // ... existing rendering code ...
        }
    }
}

fun loadAppConfig(): AppConfig {
    // Load from assets, preferences, or return default
    return defaultAppConfig()
}
```

## 2. Renderer-Level Configuration

**Location**: `fof-renderer-compose/src/commonMain/kotlin/com/fof/renderer/compose/config/`

### Purpose
- Default component styles
- Renderer-specific theme overrides
- Component style mappings
- Default typography styles

### Implementation

#### Create RendererConfig.kt

```kotlin
package com.fof.renderer.compose.config

import androidx.compose.material3.Typography
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.sp

data class RendererConfig(
    val componentStyles: ComponentStyles = ComponentStyles(),
    val defaultSpacing: SpacingConfig = SpacingConfig(),
    val styleMappings: StyleMappings = StyleMappings()
)

data class ComponentStyles(
    val buttonStyle: ButtonStyle = ButtonStyle(),
    val cardStyle: CardStyle = CardStyle(),
    val textFieldStyle: TextFieldStyle = TextFieldStyle()
)

data class ButtonStyle(
    val defaultElevation: Float = 2f,
    val padding: Float = 8f
)

data class CardStyle(
    val defaultElevation: Float = 2f,
    val padding: Float = 12f
)

data class TextFieldStyle(
    val padding: Float = 8f
)

data class SpacingConfig(
    val defaultPadding: Float = 16f,
    val defaultSpacing: Float = 8f
)

data class StyleMappings(
    val textStyles: Map<String, TextStyle> = mapOf(
        "title" to TextStyle(fontSize = 24.sp, fontWeight = FontWeight.Bold),
        "subtitle" to TextStyle(fontSize = 18.sp, fontWeight = FontWeight.Medium),
        "body" to TextStyle(fontSize = 16.sp)
    )
)

// Default renderer config
fun defaultRendererConfig(): RendererConfig = RendererConfig()
```

#### Update RenderContext.kt

```kotlin
data class RenderContext(
    val binding: BindingContext,
    val onAction: (ActionSpec, BindingContext) -> Unit,
    val onImpression: (NodeSpec) -> Unit = {},
    val config: RendererConfig = defaultRendererConfig()  // Add config
)
```

#### Update DefaultRenderers.kt

```kotlin
@Composable
fun Text(node: NodeSpec, ctx: RenderContext) {
    ctx.onImpression(node)
    val text = node.props["text"]?.let { BindingResolver.resolveJson(it, ctx.binding) }
    val str = (text as? JsonPrimitive)?.content ?: text?.toString() ?: ""
    
    // Use config for style mapping
    val styleName = (node.props["style"] as? JsonPrimitive)?.contentOrNull ?: "body"
    val textStyle = ctx.config.styleMappings.textStyles[styleName] 
        ?: MaterialTheme.typography.bodyLarge
    
    Text(str, style = textStyle, modifier = Modifier.padding(vertical = 6.dp))
}
```

## 3. Spec-Level Configuration

**Location**: Feature Envelope JSON

### Purpose
- Feature-specific theme overrides
- Feature-specific strings
- Component-level style overrides

### Implementation

#### Extend FeatureEnvelope

```json
{
  "specVersion": 1,
  "minEngineVersion": 1,
  "featureId": "meal-demo",
  "checksumSha256": "...",
  "payload": {
    "config": {
      "theme": {
        "primaryColor": "#6200EE",
        "secondaryColor": "#03DAC6"
      },
      "strings": {
        "searchPlaceholder": "Search meals...",
        "noResults": "No meals found"
      },
      "styles": {
        "title": {
          "fontSize": 28,
          "fontWeight": "bold"
        }
      }
    },
    "routes": [...],
    "screens": [...]
  }
}
```

#### Add to SpecModels.kt

```kotlin
@Serializable
data class FeatureEnvelope(
    val specVersion: Int,
    val minEngineVersion: Int,
    val featureId: String,
    val checksumSha256: String,
    val signature: String? = null,
    val payload: FeatureSpec
)

@Serializable
data class FeatureSpec(
    val config: FeatureConfig? = null,  // Add config
    val routes: List<RouteSpec>,
    val screens: List<ScreenSpec>
)

@Serializable
data class FeatureConfig(
    val theme: FeatureTheme? = null,
    val strings: Map<String, String> = emptyMap(),
    val styles: Map<String, ComponentStyle> = emptyMap()
)

@Serializable
data class FeatureTheme(
    val primaryColor: String? = null,
    val secondaryColor: String? = null
)

@Serializable
data class ComponentStyle(
    val fontSize: Int? = null,
    val fontWeight: String? = null,
    val color: String? = null
)
```

## Configuration Resolution Order

Configuration is resolved with the following priority (highest to lowest):

1. **Node Props** (highest priority)
   - Direct props on components override everything
   - Example: `{"text": "Hello", "style": "custom"}`

2. **Spec Config**
   - Feature-specific overrides
   - Example: Feature-level style definitions

3. **Renderer Config**
   - Default renderer styles
   - Example: Default button style

4. **App Config** (lowest priority)
   - App-wide defaults
   - Example: App theme colors

## Implementation Recommendations

### Strings

**App-Level**: Use Compose Resources for app-wide strings
```kotlin
// composeApp/src/commonMain/composeResources/values/strings.xml
<string name="app_name">FoF App</string>
<string name="loading">Loading...</string>
```

**Spec-Level**: Use bindings for feature strings
```json
{
  "type": "Text",
  "props": {
    "text": "${config.strings.searchPlaceholder}"
  }
}
```

### Themes

**App-Level**: Define in AppConfig
```kotlin
val appConfig = AppConfig(
    theme = AppTheme(
        colorScheme = lightColorScheme(...)
    )
)
```

**Spec-Level**: Override in feature config
```json
{
  "config": {
    "theme": {
      "primaryColor": "#FF0000"
    }
  }
}
```

### Fonts

**App-Level**: Use Compose Resources
```kotlin
// Add fonts to composeResources/font/
// Reference in AppConfig
val fontConfig = FontConfig(
    defaultFont = "Roboto",
    customFonts = mapOf("heading" to "Montserrat")
)
```

**Spec-Level**: Reference in component styles
```json
{
  "styles": {
    "title": {
      "fontFamily": "Montserrat"
    }
  }
}
```

### Styles

**Renderer-Level**: Default component styles
```kotlin
val rendererConfig = RendererConfig(
    componentStyles = ComponentStyles(
        buttonStyle = ButtonStyle(
            defaultElevation = 4f,
            padding = 12f
        )
    )
)
```

**Spec-Level**: Feature-specific overrides
```json
{
  "config": {
    "styles": {
      "button": {
        "elevation": 6,
        "padding": 16
      }
    }
  }
}
```

## Migration Path

1. **Phase 1**: Create AppConfig and AppThemeProvider
   - Move hardcoded MaterialTheme to AppConfig
   - Update AppRoot to use AppThemeProvider

2. **Phase 2**: Add RendererConfig
   - Extract style mappings to RendererConfig
   - Update DefaultRenderers to use config

3. **Phase 3**: Add Spec Config
   - Extend FeatureEnvelope with config
   - Implement config resolution in engine

4. **Phase 4**: Add String Resources
   - Set up Compose Resources
   - Migrate hardcoded strings

## Example: Complete Configuration Flow

```kotlin
// 1. App loads app config
val appConfig = loadAppConfig()  // From assets/preferences

// 2. Engine loads feature envelope with spec config
val envelope = engine.boot("feature.json")
val specConfig = envelope.payload.config

// 3. Renderer creates renderer config
val rendererConfig = defaultRendererConfig()

// 4. Merge configs (spec overrides renderer, renderer overrides app)
val mergedConfig = mergeConfigs(appConfig, rendererConfig, specConfig)

// 5. Apply in UI
AppThemeProvider(config = mergedConfig) {
    RenderNode(node, RenderContext(..., config = mergedConfig))
}
```

## Best Practices

1. **App Config**: Platform-specific, rarely changes
2. **Renderer Config**: Defaults, can be customized per app
3. **Spec Config**: Feature-specific, changes with features
4. **Resolution**: Always merge from app → renderer → spec
5. **Fallbacks**: Always provide defaults for missing config
6. **Type Safety**: Use data classes, not raw maps
7. **Validation**: Validate config on load

---

*This architecture provides flexibility while maintaining clear separation of concerns.*


