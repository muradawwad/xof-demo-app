package com.xof.demoapp.config

import androidx.compose.material3.ColorScheme
import androidx.compose.ui.graphics.Color
import com.xof.engine.spec.FeatureConfig
import com.xof.engine.spec.FeatureTheme

/**
 * Merges feature theme colors with app config theme.
 * Feature theme colors take precedence over app config.
 */
fun mergeFeatureThemeWithAppConfig(
    appConfig: AppConfig,
    featureConfig: FeatureConfig?
): AppConfig {
    if (featureConfig?.theme == null) return appConfig
    
    val featureTheme = featureConfig.theme
    val currentColorScheme = appConfig.theme.colorScheme
    
    // Parse hex colors to Color objects (works on both Android and iOS)
    fun parseColor(hex: String?): Color? {
        if (hex == null || hex.isBlank()) return null
        return try {
            // Remove # if present
            val cleanHex = hex.removePrefix("#")
            // Parse as long and convert to Color
            val colorLong = cleanHex.toLong(16)
            // Handle 6-digit hex (RGB) or 8-digit hex (ARGB)
            if (cleanHex.length == 6) {
                Color(0xFF000000L or colorLong)
            } else {
                Color(colorLong)
            }
        } catch (e: Exception) {
            null
        }
    }
    
    // Merge colors: feature theme overrides app config
    val mergedColorScheme = currentColorScheme.copy(
        primary = parseColor(featureTheme?.primaryColor) ?: currentColorScheme.primary,
        secondary = parseColor(featureTheme?.secondaryColor) ?: currentColorScheme.secondary,
        background = parseColor(featureTheme?.backgroundColor) ?: currentColorScheme.background,
        surface = parseColor(featureTheme?.surfaceColor) ?: currentColorScheme.surface
    )
    
    return appConfig.copy(
        theme = appConfig.theme.copy(
            colorScheme = mergedColorScheme
        )
    )
}

