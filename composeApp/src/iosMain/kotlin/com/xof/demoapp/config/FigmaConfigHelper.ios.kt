package com.xof.demoapp.config

import platform.Foundation.NSUserDefaults

/**
 * iOS implementation of Figma config helpers.
 */
actual fun getFigmaFileKey(): String? {
    val defaults = NSUserDefaults.standardUserDefaults
    return defaults.stringForKey("figma_file_key")
}

actual fun getFigmaToken(): String? {
    val defaults = NSUserDefaults.standardUserDefaults
    return defaults.stringForKey("figma_token")
    
    // For production, use Keychain instead:
    // return KeychainHelper.getToken("figma_token")
}

actual fun isFigmaIntegrationEnabled(): Boolean {
    val defaults = NSUserDefaults.standardUserDefaults
    return defaults.boolForKey("figma_enabled")
}

/**
 * Helper to set Figma configuration (for testing or user settings)
 */
fun setFigmaConfig(fileKey: String?, token: String?, enabled: Boolean = true) {
    val defaults = NSUserDefaults.standardUserDefaults
    if (fileKey != null) defaults.setObject(fileKey, forKey = "figma_file_key")
    if (token != null) defaults.setObject(token, forKey = "figma_token")
    defaults.setBool(enabled, forKey = "figma_enabled")
}


