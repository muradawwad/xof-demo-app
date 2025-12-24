package com.fof.demoapp.config

import android.content.Context
import android.content.SharedPreferences

/**
 * Android implementation of Figma config helpers.
 * 
 * You can get the context from your Activity or use a DI framework.
 * For now, this is a placeholder that you'll need to implement based on your setup.
 */

// Global context holder (not ideal, but works for demo)
// In production, use dependency injection
// Set this in MainActivity.onCreate() or use a DI framework
var figmaConfigContext: Context? = null

actual fun getFigmaFileKey(): String? {
    // Option 1: From BuildConfig (recommended for file key)
    // return BuildConfig.FIGMA_FILE_KEY
    
    // Option 2: From SharedPreferences
    val context = figmaConfigContext ?: return null
    val prefs = context.getSharedPreferences("fof_config", Context.MODE_PRIVATE)
    return prefs.getString("figma_file_key", null)
    
    // Option 3: From environment variable
    // return System.getenv("FIGMA_FILE_KEY")
}

actual fun getFigmaToken(): String? {
    // Option 1: From Secure Storage (recommended for tokens)
    val context = figmaConfigContext ?: return null
    val prefs = context.getSharedPreferences("fof_config", Context.MODE_PRIVATE)
    return prefs.getString("figma_token", null)
    
    // Option 2: From BuildConfig (not recommended - tokens shouldn't be in code)
    // return BuildConfig.FIGMA_TOKEN
    
    // Option 3: From environment variable
    // return System.getenv("FIGMA_TOKEN")
    
    // Option 4: From Android Keystore (most secure)
    // return KeyStoreHelper.getToken("figma_token")
}

actual fun isFigmaIntegrationEnabled(): Boolean {
    // Option 1: From BuildConfig feature flag
    // return BuildConfig.ENABLE_FIGMA_INTEGRATION
    
    // Option 2: From SharedPreferences
    val context = figmaConfigContext ?: return false
    val prefs = context.getSharedPreferences("fof_config", Context.MODE_PRIVATE)
    return prefs.getBoolean("figma_enabled", false)
    
    // Option 3: Always enabled (for development)
    // return true
}

/**
 * Helper to set Figma configuration (for testing or user settings)
 */
fun setFigmaConfig(context: Context, fileKey: String?, token: String?, enabled: Boolean = true) {
    val prefs = context.getSharedPreferences("fof_config", Context.MODE_PRIVATE)
    prefs.edit().apply {
        if (fileKey != null) putString("figma_file_key", fileKey)
        if (token != null) putString("figma_token", token)
        putBoolean("figma_enabled", enabled)
    }.apply()
}

