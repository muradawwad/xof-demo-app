package com.fof.demoapp

import com.fof.network.HttpClient
import com.fof.network.NetworkConfig
import com.fof.network.urlsession.UrlSessionHttpClient

actual object PlatformHttpClient {
    actual fun create(config: NetworkConfig): HttpClient {
        // UrlSessionHttpClient implements HttpClient with execute(request, config)
        return UrlSessionHttpClient()
    }
}

