package com.fof.demoapp

import com.fof.network.HttpClient
import com.fof.network.NetworkConfig

/**
 * Platform-specific HTTP client factory.
 * Uses Ktor on Android, URLSession on iOS.
 */
expect object PlatformHttpClient {
    fun create(config: NetworkConfig): HttpClient
}


