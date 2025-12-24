package com.fof.demoapp.config

/**
 * Platform-specific helpers for getting Figma configuration.
 * 
 * Implementations should provide:
 * - Figma file key (from BuildConfig, preferences, or environment)
 * - Figma API token (from secure storage, BuildConfig, or environment)
 */
expect fun getFigmaFileKey(): String?

expect fun getFigmaToken(): String?

/**
 * Check if Figma integration should be enabled.
 * Can be controlled via build config, feature flags, or user preferences.
 */
expect fun isFigmaIntegrationEnabled(): Boolean


