# Figma Integration for Mobile (Kotlin)

This guide explains how to fetch and use Figma design tokens directly in the mobile app (Kotlin Multiplatform).

## Table of Contents
1. [Overview](#overview)
2. [Option 1: Runtime Fetching](#option-1-runtime-fetching)
3. [Option 2: Build-Time Sync](#option-2-build-time-sync)
4. [Option 3: Pre-bundled Config](#option-3-pre-bundled-config)
5. [Implementation](#implementation)

---

## Overview

There are three approaches to use Figma tokens in the mobile app:

1. **Runtime Fetching** - Fetch tokens from Figma API when app starts
2. **Build-Time Sync** - Sync tokens during build, bundle as asset
3. **Pre-bundled Config** - Manually sync and include in assets

Each approach has trade-offs:

| Approach | Pros | Cons |
|----------|------|------|
| Runtime | Always up-to-date, no rebuild needed | Requires network, slower startup |
| Build-Time | Fast startup, versioned with app | Requires rebuild for updates |
| Pre-bundled | Fastest, no dependencies | Manual process |

---

## Option 1: Runtime Fetching

Fetch Figma tokens when the app starts and merge with app config.

### Implementation

```kotlin
// composeApp/src/commonMain/kotlin/com/fof/demoapp/config/FigmaConfigLoader.kt

package com.fof.demoapp.config

import com.fof.network.HttpClient
import com.fof.network.NetworkConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.*

/**
 * Fetch Figma variables and convert to AppConfig
 */
class FigmaConfigLoader(
    private val httpClient: HttpClient,
    private val networkConfig: NetworkConfig
) {
    companion object {
        private const val FIGMA_API_BASE = "https://api.figma.com/v1"
    }

    /**
     * Fetch variables from Figma file
     */
    suspend fun fetchVariables(
        fileKey: String,
        token: String
    ): List<FigmaVariable> = withContext(Dispatchers.Default) {
        val url = "$FIGMA_API_BASE/files/$fileKey/variables/local"
        val bytes = httpClient.getBytes(
            url = url,
            config = networkConfig.copy(
                defaultHeaders = mapOf("X-Figma-Token" to token)
            )
        )
        val json = Json { ignoreUnknownKeys = true }
        val response = json.decodeFromString<FigmaVariablesResponse>(bytes.decodeToString())
        response.meta.variables.values.toList()
    }

    /**
     * Convert Figma variables to AppConfig
     */
    fun convertToAppConfig(variables: List<FigmaVariable>): AppConfig {
        val theme = convertColorsToTheme(variables)
        val typography = convertTypography(variables)
        
        return AppConfig(
            theme = AppTheme(
                colorScheme = theme,
                shapes = null,
                useDarkTheme = false
            ),
            strings = StringResources(), // Could also come from Figma
            typography = typography,
            fonts = FontConfig()
        )
    }

    private fun convertColorsToTheme(variables: List<FigmaVariable>): ColorScheme {
        val colorVars = variables.filter { it.type == "COLOR" }
        var primary = Color(0xFF6200EE)
        var secondary = Color(0xFF03DAC6)
        var background = Color(0xFFFFFBFE)
        var surface = Color(0xFFFFFBFE)

        for (variable in colorVars) {
            val name = variable.name.lowercase()
            val value = variable.valuesByMode.values.firstOrNull() as? Map<*, *> ?: continue
            val color = figmaColorToColor(value)

            when {
                name.contains("primary") && !name.contains("on") -> primary = color
                name.contains("secondary") && !name.contains("on") -> secondary = color
                name.contains("background") -> background = color
                name.contains("surface") -> surface = color
            }
        }

        return lightColorScheme(
            primary = primary,
            secondary = secondary,
            background = background,
            surface = surface
        )
    }

    private fun convertTypography(variables: List<FigmaVariable>): TypographyConfig {
        // Extract font family and default style from Figma variables
        // This is a simplified example
        return TypographyConfig()
    }

    private fun figmaColorToColor(color: Map<*, *>): Color {
        val r = ((color["r"] as? Number)?.toDouble() ?: 0.0) * 255
        val g = ((color["g"] as? Number)?.toDouble() ?: 0.0) * 255
        val b = ((color["b"] as? Number)?.toDouble() ?: 0.0) * 255
        val a = ((color["a"] as? Number)?.toDouble() ?: 1.0) * 255

        return Color(
            (a.toInt() shl 24) or
            (r.toInt() shl 16) or
            (g.toInt() shl 8) or
            b.toInt()
        )
    }
}

@Serializable
data class FigmaVariablesResponse(
    val meta: FigmaVariablesMeta
)

@Serializable
data class FigmaVariablesMeta(
    val variables: Map<String, FigmaVariable>
)

@Serializable
data class FigmaVariable(
    val id: String,
    val name: String,
    val type: String,
    val valuesByMode: Map<String, JsonElement>
)
```

### Usage in AppRoot

```kotlin
// composeApp/src/commonMain/kotlin/com/fof/demoapp/AppRoot.kt

@Composable
fun AppRoot(bytesStore: BytesStore, deepLink: String? = null) {
    val networkConfig = remember {
        NetworkConfig(
            allowedHosts = setOf("api.figma.com", "www.themealdb.com", "themealdb.com"),
            enableLogging = true
        )
    }
    val httpClient = remember { KtorHttpClientFactory.create(networkConfig) }
    
    // Figma config loader
    val figmaLoader = remember { FigmaConfigLoader(httpClient, networkConfig) }
    
    // Load base config
    val baseAppConfig = remember { defaultAppConfig() }
    
    // Load Figma config (optional, can be disabled)
    var figmaConfig by remember { mutableStateOf<AppConfig?>(null) }
    var figmaLoading by remember { mutableStateOf(false) }
    
    LaunchedEffect(Unit) {
        // Only fetch if enabled (could be from settings/preferences)
        val figmaFileKey = getFigmaFileKey() // From BuildConfig, preferences, etc.
        val figmaToken = getFigmaToken() // From BuildConfig, secure storage, etc.
        
        if (figmaFileKey != null && figmaToken != null) {
            figmaLoading = true
            try {
                val variables = figmaLoader.fetchVariables(figmaFileKey, figmaToken)
                figmaConfig = figmaLoader.convertToAppConfig(variables)
            } catch (e: Exception) {
                println("Failed to load Figma config: ${e.message}")
                // Fall back to base config
            } finally {
                figmaLoading = false
            }
        }
    }
    
    // Merge Figma config with base config (Figma takes precedence)
    val appConfig = remember(figmaConfig, baseAppConfig) {
        figmaConfig ?: baseAppConfig
    }
    
    // ... rest of AppRoot
}

// Helper functions (could be from BuildConfig, SharedPreferences, etc.)
expect fun getFigmaFileKey(): String?
expect fun getFigmaToken(): String?
```

### Platform-Specific Implementation

**Android:**
```kotlin
// composeApp/src/androidMain/kotlin/com/fof/demoapp/PlatformConfig.kt

package com.fof.demoapp

import android.content.Context
import android.content.SharedPreferences

actual fun getFigmaFileKey(): String? {
    // Option 1: From BuildConfig
    // return BuildConfig.FIGMA_FILE_KEY
    
    // Option 2: From SharedPreferences
    val prefs = getSharedPreferences()
    return prefs.getString("figma_file_key", null)
    
    // Option 3: From environment variable
    // return System.getenv("FIGMA_FILE_KEY")
}

actual fun getFigmaToken(): String? {
    // Option 1: From BuildConfig (not recommended for tokens)
    // return BuildConfig.FIGMA_TOKEN
    
    // Option 2: From Secure Storage (recommended)
    val prefs = getSharedPreferences()
    return prefs.getString("figma_token", null)
    
    // Option 3: From environment variable
    // return System.getenv("FIGMA_TOKEN")
}

private fun getSharedPreferences(): SharedPreferences {
    // Get context - you'd need to pass this or use a DI framework
    // For now, this is a placeholder
    return TODO("Get SharedPreferences from Context")
}
```

**iOS:**
```kotlin
// composeApp/src/iosMain/kotlin/com/fof/demoapp/PlatformConfig.kt

package com.fof.demoapp

import platform.Foundation.NSUserDefaults

actual fun getFigmaFileKey(): String? {
    val defaults = NSUserDefaults.standardUserDefaults
    return defaults.stringForKey("figma_file_key")
}

actual fun getFigmaToken(): String? {
    val defaults = NSUserDefaults.standardUserDefaults
    return defaults.stringForKey("figma_token")
}
```

---

## Option 2: Build-Time Sync

Sync Figma tokens during build and bundle as an asset.

### Build Script

```kotlin
// scripts/sync-figma-config.kt

import kotlinx.serialization.json.*
import java.io.File
import java.net.HttpURLConnection
import java.net.URL

fun main() {
    val fileKey = System.getenv("FIGMA_FILE_KEY") ?: error("FIGMA_FILE_KEY not set")
    val token = System.getenv("FIGMA_TOKEN") ?: error("FIGMA_TOKEN not set")
    
    println("Fetching Figma variables...")
    val variables = fetchFigmaVariables(fileKey, token)
    
    println("Converting to AppConfig...")
    val config = convertToAppConfig(variables)
    
    val outputFile = File("composeApp/src/androidMain/assets/fof/config/figma_config.json")
    outputFile.parentFile.mkdirs()
    outputFile.writeText(Json { prettyPrint = true }.encodeToString(config))
    
    println("✅ Config written to ${outputFile.absolutePath}")
}

fun fetchFigmaVariables(fileKey: String, token: String): List<Map<String, Any>> {
    val url = URL("https://api.figma.com/v1/files/$fileKey/variables/local")
    val connection = url.openConnection() as HttpURLConnection
    connection.setRequestProperty("X-Figma-Token", token)
    connection.connect()
    
    val response = connection.inputStream.bufferedReader().readText()
    val json = Json { ignoreUnknownKeys = true }
    val data = json.parseToJsonElement(response).jsonObject
    
    return data["meta"]?.jsonObject?.get("variables")?.jsonObject?.values
        ?.map { it.jsonObject.toMap() } ?: emptyList()
}

fun convertToAppConfig(variables: List<Map<String, Any>>): Map<String, Any> {
    // Convert variables to config format
    // Similar to web converter logic
    return mapOf(
        "theme" to mapOf(
            "primaryColor" to extractColor(variables, "primary"),
            "secondaryColor" to extractColor(variables, "secondary"),
            // ...
        ),
        "styles" to mapOf(
            // ...
        )
    )
}

fun extractColor(variables: List<Map<String, Any>>, name: String): String {
    // Find color variable and convert to hex
    // ...
    return "#FF6B35"
}
```

### Gradle Task

```kotlin
// composeApp/build.gradle.kts

tasks.register("syncFigmaConfig") {
    group = "fof"
    description = "Sync Figma design tokens to app config"
    
    doLast {
        val fileKey = project.findProperty("figma.fileKey") as? String
            ?: System.getenv("FIGMA_FILE_KEY")
        val token = project.findProperty("figma.token") as? String
            ?: System.getenv("FIGMA_TOKEN")
        
        if (fileKey == null || token == null) {
            throw GradleException("FIGMA_FILE_KEY and FIGMA_TOKEN must be set")
        }
        
        exec {
            commandLine(
                "kotlin",
                "-script",
                "../scripts/sync-figma-config.kt"
            )
            environment("FIGMA_FILE_KEY", fileKey)
            environment("FIGMA_TOKEN", token)
        }
    }
}

// Make assemble depend on sync
tasks.named("assembleDebug") {
    dependsOn("syncFigmaConfig")
}
```

### Loading in App

```kotlin
// composeApp/src/commonMain/kotlin/com/fof/demoapp/config/AppConfigLoader.kt

suspend fun loadAppConfigFromAssets(bytesStore: BytesStore): AppConfig {
    return try {
        // Try to load Figma config first
        val figmaConfigBytes = bytesStore.read("fof/config/figma_config.json")
        val json = Json { ignoreUnknownKeys = true }
        val configData = json.parseToJsonElement(figmaConfigBytes.decodeToString()).jsonObject
        
        // Convert JSON to AppConfig
        convertJsonToAppConfig(configData)
    } catch (e: Exception) {
        // Fall back to default
        println("Figma config not found, using default: ${e.message}")
        defaultAppConfig()
    }
}
```

---

## Option 3: Pre-bundled Config

Manually sync Figma tokens and include in assets (current approach with meal_demo_with_config_envelope.json).

### Workflow

1. **Use Web Builder** to import Figma tokens
2. **Export JSON** from web builder
3. **Copy to assets** folder
4. **App loads** from bundled JSON

This is the simplest approach and what you're already doing with `meal_demo_with_config_envelope.json`.

---

## Recommended Approach

For production apps, I recommend:

1. **Development**: Use Option 1 (Runtime) for quick iteration
2. **Production**: Use Option 2 (Build-Time) for performance
3. **Fallback**: Always have Option 3 (Pre-bundled) as backup

### Hybrid Approach

```kotlin
@Composable
fun AppRoot(bytesStore: BytesStore, deepLink: String? = null) {
    // Try to load from assets first (fast, always available)
    val bundledConfig = remember {
        try {
            loadAppConfigFromAssets(bytesStore)
        } catch (e: Exception) {
            defaultAppConfig()
        }
    }
    
    // Optionally fetch from Figma in background (for updates)
    var figmaConfig by remember { mutableStateOf<AppConfig?>(null) }
    
    LaunchedEffect(Unit) {
        if (shouldFetchFigmaConfig()) { // From settings
            try {
                val loader = FigmaConfigLoader(httpClient, networkConfig)
                val variables = loader.fetchVariables(fileKey, token)
                figmaConfig = loader.convertToAppConfig(variables)
            } catch (e: Exception) {
                // Silent fail, use bundled config
            }
        }
    }
    
    // Use Figma config if available, otherwise bundled
    val appConfig = remember(figmaConfig, bundledConfig) {
        figmaConfig ?: bundledConfig
    }
    
    // ... rest of AppRoot
}
```

---

## Security Considerations

1. **Never commit tokens** to version control
2. **Use secure storage** (Android Keystore, iOS Keychain) for tokens
3. **Consider token rotation** - tokens can be revoked
4. **Rate limiting** - Figma API has rate limits
5. **Caching** - Cache fetched tokens to avoid excessive API calls

---

## Next Steps

1. Choose your approach (recommended: Option 2 for production)
2. Implement the Figma API client
3. Add build script or runtime loading
4. Test with your Figma file
5. Set up CI/CD for automatic syncing


