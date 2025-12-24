package com.fof.demoapp

import com.fof.network.HttpClient
import com.fof.network.NetworkConfig
import com.fof.network.ktor.KtorHttpClientFactory

actual object PlatformHttpClient {
    actual fun create(config: NetworkConfig): HttpClient {
        return KtorHttpClientFactory.create(config)
    }
}


