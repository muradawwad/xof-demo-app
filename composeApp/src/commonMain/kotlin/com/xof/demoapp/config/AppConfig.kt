package com.xof.demoapp.config

import androidx.compose.material3.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.unit.sp

/**
 * App-level configuration containing theme, strings, typography, and fonts.
 * This is the base configuration that applies to the entire app.
 */
data class AppConfig(
    val theme: AppTheme,
    val strings: StringResources,
    val typography: TypographyConfig,
    val fonts: FontConfig
)

/**
 * Theme configuration for the app.
 */
data class AppTheme(
    val colorScheme: ColorScheme,
    val shapes: Shapes? = null, // Will use MaterialTheme.shapes if null
    val useDarkTheme: Boolean = false
)

/**
 * Typography configuration.
 */
data class TypographyConfig(
    val fontFamily: FontFamily? = null,
    val defaultStyle: TextStyle? = null // Will use MaterialTheme.typography.bodyLarge if null
)

/**
 * Font configuration.
 */
data class FontConfig(
    val defaultFont: String? = null,
    val customFonts: Map<String, String> = emptyMap()
)

/**
 * String resources for the app.
 */
data class StringResources(
    val appName: String = "XoF App",
    val loading: String = "Loading...",
    val error: String = "An error occurred",
    val bootError: String = "Spec boot failed",
    val retry: String = "Retry",
    val cancel: String = "Cancel",
    val ok: String = "OK"
)

/**
 * Default app configuration.
 * Can be loaded from assets, preferences, or environment.
 */
fun defaultAppConfig(): AppConfig = AppConfig(
    theme = AppTheme(
        colorScheme = lightColorScheme(
            primary = Color(0xFF6200EE),
            secondary = Color(0xFF03DAC6),
            tertiary = Color(0xFF3700B3),
            error = Color(0xFFB00020),
            background = Color(0xFFFFFBFE),
            surface = Color(0xFFFFFBFE),
            onPrimary = Color(0xFFFFFFFF),
            onSecondary = Color(0xFF000000),
            onTertiary = Color(0xFFFFFFFF),
            onError = Color(0xFFFFFFFF),
            onBackground = Color(0xFF1C1B1F),
            onSurface = Color(0xFF1C1B1F)
        )
    ),
    strings = StringResources(),
    typography = TypographyConfig(),
    fonts = FontConfig()
)

/**
 * Dark theme configuration.
 */
fun darkAppConfig(): AppConfig = AppConfig(
    theme = AppTheme(
        colorScheme = darkColorScheme(
            primary = Color(0xFFBB86FC),
            secondary = Color(0xFF03DAC6),
            tertiary = Color(0xFF3700B3),
            error = Color(0xFFCF6679),
            background = Color(0xFF121212),
            surface = Color(0xFF121212),
            onPrimary = Color(0xFF000000),
            onSecondary = Color(0xFF000000),
            onTertiary = Color(0xFFFFFFFF),
            onError = Color(0xFF000000),
            onBackground = Color(0xFFE6E1E5),
            onSurface = Color(0xFFE6E1E5)
        ),
        useDarkTheme = true
    ),
    strings = StringResources(),
    typography = TypographyConfig(),
    fonts = FontConfig()
)

