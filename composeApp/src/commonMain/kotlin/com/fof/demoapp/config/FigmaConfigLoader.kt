package com.fof.demoapp.config

import androidx.compose.material3.*
import androidx.compose.ui.graphics.Color
import com.fof.network.HttpClient
import com.fof.network.NetworkConfig
import com.fof.network.getBytes
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.*

/**
 * Fetches Figma design tokens and converts them to AppConfig.
 * 
 * Usage:
 * ```kotlin
 * val loader = FigmaConfigLoader(httpClient, networkConfig)
 * val variables = loader.fetchVariables(fileKey, token)
 * val appConfig = loader.convertToAppConfig(variables)
 * ```
 */
class FigmaConfigLoader(
    private val httpClient: HttpClient,
    private val networkConfig: NetworkConfig
) {
    companion object {
        private const val FIGMA_API_BASE = "https://api.figma.com/v1"
        private val json = Json { ignoreUnknownKeys = true }
    }

    /**
     * Fetch variables (design tokens) from a Figma file.
     * 
     * @param fileKey The Figma file key (extract from URL: figma.com/file/{fileKey}/...)
     * @param token Your Figma personal access token
     * @return List of Figma variables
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
        
        val response = json.decodeFromString<FigmaVariablesResponse>(bytes.decodeToString())
        response.meta.variables.values.toList()
    }

    /**
     * Convert Figma variables to AppConfig.
     * Maps colors to ColorScheme and extracts typography settings.
     */
    fun convertToAppConfig(variables: List<FigmaVariable>): AppConfig {
        val colorScheme = convertColorsToColorScheme(variables)
        val typography = convertTypography(variables)
        
        return AppConfig(
            theme = AppTheme(
                colorScheme = colorScheme,
                shapes = null,
                useDarkTheme = false
            ),
            strings = StringResources(), // Could be extended to fetch from Figma text layers
            typography = typography,
            fonts = FontConfig()
        )
    }

    private fun convertColorsToColorScheme(variables: List<FigmaVariable>): ColorScheme {
        val colorVars = variables.filter { it.type == "COLOR" }
        
        var primary = Color(0xFF6200EE) // Default
        var secondary = Color(0xFF03DAC6)
        var background = Color(0xFFFFFBFE)
        var surface = Color(0xFFFFFBFE)
        var error = Color(0xFFB00020)

        for (variable in colorVars) {
            val name = variable.name.lowercase()
            val modeKey = variable.valuesByMode.keys.firstOrNull() ?: continue
            val value = variable.valuesByMode[modeKey]
            
            val color = value?.let { parseFigmaColor(it) } ?: continue

            when {
                name.contains("primary") && !name.contains("on") -> primary = color
                name.contains("secondary") && !name.contains("on") -> secondary = color
                name.contains("background") -> background = color
                name.contains("surface") -> surface = color
                name.contains("error") -> error = color
            }
        }

        return lightColorScheme(
            primary = primary,
            secondary = secondary,
            background = background,
            surface = surface,
            error = error
        )
    }

    private fun convertTypography(variables: List<FigmaVariable>): TypographyConfig {
        // Extract font size and weight from variables
        // This is a simplified example - you could extract more typography settings
        val fontSizeVars = variables.filter { 
            it.type == "FLOAT" && 
            (it.name.lowercase().contains("fontsize") || it.name.lowercase().contains("size"))
        }
        
        // For now, return default typography
        // You could extract font family, line height, etc. from Figma variables
        return TypographyConfig()
    }

    /**
     * Parse Figma color format to Compose Color.
     * Figma colors are RGBA: { "r": 1.0, "g": 0.42, "b": 0.21, "a": 1.0 }
     */
    private fun parseFigmaColor(value: JsonElement): Color? {
        val obj = value.jsonObject
        val r = (obj["r"]?.jsonPrimitive?.double ?: return null) * 255
        val g = (obj["g"]?.jsonPrimitive?.double ?: return null) * 255
        val b = (obj["b"]?.jsonPrimitive?.double ?: return null) * 255
        val a = (obj["a"]?.jsonPrimitive?.double ?: 1.0) * 255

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


