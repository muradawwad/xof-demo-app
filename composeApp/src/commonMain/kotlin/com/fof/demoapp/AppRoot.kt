package com.fof.demoapp

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import com.fof.engine.analytics.ConsoleAnalyticsClient
import com.fof.engine.core.FeatureEngine
import com.fof.engine.data.BytesStore
import com.fof.engine.runtime.BindingContext
import com.fof.engine.runtime.BindingResolver
import com.fof.engine.runtime.EngineAction
import com.fof.engine.spec.ActionSpec
import com.fof.engine.spec.NodeSpec
import com.fof.network.NetworkConfig
import com.fof.network.ktor.KtorHttpClientFactory
import com.fof.renderer.compose.ComponentRegistry
import com.fof.renderer.compose.RenderContext
import com.fof.renderer.compose.RenderNode
import kotlinx.coroutines.launch
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive

@Composable
fun AppRoot(bytesStore: BytesStore, deepLink: String? = null) {
    // Engine lives in common
    val networkConfig = remember {
        NetworkConfig(
            allowedHosts = setOf("www.themealdb.com", "themealdb.com"),
            enableLogging = true
        )
    }
    val httpClient = remember { KtorHttpClientFactory.create(networkConfig) }
    val engine = remember(bytesStore, httpClient) {
        FeatureEngine(
            bytesStore = bytesStore,
            analytics = ConsoleAnalyticsClient(),
            httpClient = httpClient,
            networkConfig = networkConfig
        )
    }
    var bootError by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(Unit) {
        try {
            engine.boot(envelopePath = "fof/feature/meal_demo_envelope.json", initialRouteId = "home")
            deepLink?.let { engine.handleDeepLink(it) }
        } catch (t: Throwable) {
            bootError = t.message ?: t.toString()
        }
    }

    val snap by engine.snapshot.collectAsState()

    LaunchedEffect(Unit) { ComponentRegistry.registerDefaults() }

    MaterialTheme {
        Surface {
            when {
                bootError != null -> Text("Spec boot failed: $bootError")
                snap == null -> Text("Loading feature…")
                else -> {
                    val s = snap!!
                    val binding = BindingContext(
                        state = s.state,
                        params = s.params,
                        data = s.data,
                        item = null
                    )
                    val onAction: (ActionSpec, BindingContext) -> Unit = { a, ctxBinding ->
                        // Resolve bindings inside action params (e.g., ${item.idMeal})
                        val resolved = BindingResolver.resolveJson(JsonObject(a.params), ctxBinding)
                        val params = (resolved as? JsonObject)?.toMap() ?: a.params
                        engine.dispatch(EngineAction(a.type, params))
                    }
                    val onImpression: (NodeSpec) -> Unit = { n ->
                        val ev = n.analytics?.onImpression
                        if (!ev.isNullOrBlank()) {
                            engine.dispatch(EngineAction("track", mapOf("name" to JsonPrimitive(ev), "props" to JsonObject(emptyMap()))))
                        }
                    }
                    RenderNode(
                        node = s.screen.root,
                        ctx = RenderContext(binding = binding, onAction = onAction, onImpression = onImpression)
                    )
                }
            }
        }
    }
}
