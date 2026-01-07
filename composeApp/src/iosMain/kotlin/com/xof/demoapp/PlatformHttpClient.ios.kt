package com.xof.demoapp

import com.xof.network.HttpClient
import com.xof.network.NetworkConfig
import com.xof.network.urlsession.UrlSessionHttpClient

actual object PlatformHttpClient {
    actual fun create(config: NetworkConfig): HttpClient {
        // UrlSessionHttpClient implements HttpClient with execute(request, config)
        return UrlSessionHttpClient()
    }
}

