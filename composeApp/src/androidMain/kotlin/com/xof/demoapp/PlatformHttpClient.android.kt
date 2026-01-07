package com.xof.demoapp

import com.xof.network.HttpClient
import com.xof.network.NetworkConfig
import com.xof.network.ktor.KtorHttpClientFactory

actual object PlatformHttpClient {
    actual fun create(config: NetworkConfig): HttpClient {
        return KtorHttpClientFactory.create(config)
    }
}


