package com.xof.demoapp

import com.xof.network.HttpClient
import com.xof.network.NetworkConfig

/**
 * Platform-specific HTTP client factory.
 * Uses Ktor on Android, URLSession on iOS.
 */
expect object PlatformHttpClient {
    fun create(config: NetworkConfig): HttpClient
}


