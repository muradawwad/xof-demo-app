package com.fof.demoapp.config

import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.compositionLocalOf

/**
 * CompositionLocal for accessing AppConfig throughout the app.
 */
val LocalAppConfig = compositionLocalOf<AppConfig> { 
    error("AppConfig not provided. Wrap your app with AppThemeProvider.")
}

/**
 * Provides AppConfig to the composition tree.
 * Wraps MaterialTheme with app-specific configuration.
 */
@Composable
fun AppThemeProvider(
    config: AppConfig,
    content: @Composable () -> Unit
) {
    CompositionLocalProvider(LocalAppConfig provides config) {
        MaterialTheme(
            colorScheme = config.theme.colorScheme,
            typography = MaterialTheme.typography.copy(
                // Apply custom typography if provided
                bodyLarge = config.typography.defaultStyle 
                    ?: MaterialTheme.typography.bodyLarge.copy(
                        fontFamily = config.typography.fontFamily ?: MaterialTheme.typography.bodyLarge.fontFamily
                    )
            ),
            shapes = config.theme.shapes ?: MaterialTheme.shapes
        ) {
            content()
        }
    }
}

/**
 * Access the current AppConfig from composition.
 */
@Composable
fun appConfig(): AppConfig = LocalAppConfig.current

