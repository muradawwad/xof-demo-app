package com.fof.demoapp

import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import com.fof.demoapp.config.AppThemeProvider
import com.fof.demoapp.config.appConfig
import com.fof.demoapp.config.defaultAppConfig
import com.fof.demoapp.config.mergeFeatureThemeWithAppConfig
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
import com.fof.renderer.compose.config.defaultRendererConfig
import com.fof.renderer.compose.config.mergeFeatureConfigWithRenderer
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
//            meal_demo_with_config_envelope
            engine.boot(envelopePath = "fof/feature/meal_demo_with_config_envelope.json", initialRouteId = "home")
            deepLink?.let { engine.handleDeepLink(it) }
        } catch (t: Throwable) {
            bootError = t.message ?: t.toString()
        }
    }

    val snap by engine.snapshot.collectAsState()

    LaunchedEffect(Unit) { ComponentRegistry.registerDefaults() }

    // Load app configuration
    val baseAppConfig = remember { defaultAppConfig() }
    
    // Get feature config from engine (will be null until engine boots)
    val featureConfig = remember(snap) { 
        if (snap != null) engine.getFeatureConfig() else null 
    }
    
    // Merge feature theme with app config
    val appConfig = remember(featureConfig, baseAppConfig) {
        mergeFeatureThemeWithAppConfig(baseAppConfig, featureConfig)
    }
    
    // Merge feature styles with renderer config
    val rendererConfig = remember(featureConfig) {
        mergeFeatureConfigWithRenderer(featureConfig, defaultRendererConfig())
    }

    AppThemeProvider(config = appConfig) {
        Surface {
            when {
                bootError != null -> Text("${appConfig.strings.bootError}: $bootError")
                snap == null -> Text(appConfig.strings.loading)
                else -> {
                    val s = snap!!
                    // Get config from feature envelope and convert to binding format
                    // Use remember to ensure it's computed correctly and reactively
                    val configMap = remember(s) {
                        val featureConfig = engine.getFeatureConfig()
                        val map = mutableMapOf<String, kotlinx.serialization.json.JsonElement>()
                        
                        featureConfig?.let { config ->
                            // Add strings as a JSON object
                            val stringsMap = mutableMapOf<String, kotlinx.serialization.json.JsonElement>()
                            config.strings.entries.forEach { (key, value) ->
                                stringsMap[key] = kotlinx.serialization.json.JsonPrimitive(value)
                            }
                            if (stringsMap.isNotEmpty()) {
                                map["strings"] = kotlinx.serialization.json.JsonObject(stringsMap)
                            }
                            
                            // Add theme as a JSON object
                            config.theme?.let { theme ->
                                val themeMap = mutableMapOf<String, kotlinx.serialization.json.JsonElement>()
                                theme.primaryColor?.let { themeMap["primaryColor"] = kotlinx.serialization.json.JsonPrimitive(it) }
                                theme.secondaryColor?.let { themeMap["secondaryColor"] = kotlinx.serialization.json.JsonPrimitive(it) }
                                theme.backgroundColor?.let { themeMap["backgroundColor"] = kotlinx.serialization.json.JsonPrimitive(it) }
                                theme.surfaceColor?.let { themeMap["surfaceColor"] = kotlinx.serialization.json.JsonPrimitive(it) }
                                if (themeMap.isNotEmpty()) {
                                    map["theme"] = kotlinx.serialization.json.JsonObject(themeMap)
                                }
                            }
                            
                            // Add styles as a JSON object
                            val stylesMap = mutableMapOf<String, kotlinx.serialization.json.JsonElement>()
                            config.styles.entries.forEach { (styleName, style) ->
                                val styleMap = mutableMapOf<String, kotlinx.serialization.json.JsonElement>()
                                style.fontSize?.let { styleMap["fontSize"] = kotlinx.serialization.json.JsonPrimitive(it) }
                                style.fontWeight?.let { styleMap["fontWeight"] = kotlinx.serialization.json.JsonPrimitive(it) }
                                style.color?.let { styleMap["color"] = kotlinx.serialization.json.JsonPrimitive(it) }
                                style.padding?.let { styleMap["padding"] = kotlinx.serialization.json.JsonPrimitive(it) }
                                style.elevation?.let { styleMap["elevation"] = kotlinx.serialization.json.JsonPrimitive(it) }
                                if (styleMap.isNotEmpty()) {
                                    stylesMap[styleName] = kotlinx.serialization.json.JsonObject(styleMap)
                                }
                            }
                            if (stylesMap.isNotEmpty()) {
                                map["styles"] = kotlinx.serialization.json.JsonObject(stylesMap)
                            }
                        }
                        map
                    }
                    
                    val binding = BindingContext(
                        state = s.state,
                        params = s.params,
                        data = s.data,
                        item = null,
                        config = configMap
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
                        ctx = RenderContext(
                            binding = binding, 
                            onAction = onAction, 
                            onImpression = onImpression,
                            config = rendererConfig
                        )
                    )
                }
            }
        }
    }
}
