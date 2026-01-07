# composeApp Demo Application Documentation

## Overview

The `composeApp` module is a demo application that demonstrates the XoF engine in action. It loads a feature specification from bundled assets and renders it using Compose Multiplatform.

## Purpose

This demo app:
- Shows how to integrate the XoF engine
- Demonstrates feature specification loading
- Provides examples of UI rendering
- Shows deep link handling
- Demonstrates live API integration

## Project Structure

```
composeApp/
├── src/
│   ├── commonMain/
│   │   └── kotlin/com/xof/demoapp/
│   │       └── AppRoot.kt          # Main app composable
│   ├── androidMain/
│   │   ├── kotlin/com/xof/demoapp/
│   │   │   ├── MainActivity.kt    # Android entry point
│   │   │   └── AndroidAssetsBytesStore.kt
│   │   └── assets/
│   │       └── xof/feature/
│   │           └── meal_demo_envelope.json
│   └── iosMain/
│       ├── kotlin/com/xof/demoapp/
│       │   ├── MainViewController.kt
│       │   └── IosBundleBytesStore.kt
│       └── resources/
│           └── xof/feature/
│               └── meal_demo_envelope.json
```

## Key Components

### AppRoot

**Location**: `src/commonMain/kotlin/com/xof/demoapp/AppRoot.kt`

Main composable that sets up and uses the FeatureEngine.

#### Setup Process

1. **Network Configuration**:
```kotlin
val networkConfig = remember {
    NetworkConfig(
        allowedHosts = setOf("www.themealdb.com", "themealdb.com"),
        enableLogging = true
    )
}
```

2. **HTTP Client Creation**:
```kotlin
val httpClient = remember { KtorHttpClientFactory.create(networkConfig) }
```

3. **Engine Initialization**:
```kotlin
val engine = remember(bytesStore, httpClient) {
    FeatureEngine(
        bytesStore = bytesStore,
        analytics = ConsoleAnalyticsClient(),
        httpClient = httpClient,
        networkConfig = networkConfig
    )
}
```

4. **Engine Boot**:
```kotlin
LaunchedEffect(Unit) {
    try {
        engine.boot(
            envelopePath = "xof/feature/meal_demo_envelope.json",
            initialRouteId = "home"
        )
        deepLink?.let { engine.handleDeepLink(it) }
    } catch (t: Throwable) {
        bootError = t.message ?: t.toString()
    }
}
```

5. **Snapshot Observation**:
```kotlin
val snap by engine.snapshot.collectAsState()
```

6. **UI Rendering**:
```kotlin
snap?.let { snapshot ->
    RenderNode(
        node = snapshot.screen.root,
        ctx = RenderContext(
            binding = BindingContext(
                state = snapshot.state,
                params = snapshot.params,
                data = snapshot.data
            ),
            onAction = { action, binding ->
                // Resolve bindings and dispatch action
                val resolved = BindingResolver.resolveJson(
                    JsonObject(action.params),
                    binding
                )
                engine.dispatch(EngineAction(
                    action.type,
                    (resolved as? JsonObject)?.toMap() ?: action.params
                ))
            }
        )
    )
}
```

### Platform-Specific Implementations

#### Android

**MainActivity.kt**: Android entry point
- Sets up Compose
- Creates AndroidAssetsBytesStore
- Calls AppRoot

**AndroidAssetsBytesStore.kt**: Reads from Android assets folder

#### iOS

**MainViewController.kt**: iOS entry point
- Sets up Compose
- Creates IosBundleBytesStore
- Calls AppRoot

**IosBundleBytesStore.kt**: Reads from iOS bundle resources

## Feature Envelope

The demo uses `meal_demo_envelope.json` which includes:

- **Routes**: Home and detail routes
- **Screens**: Home screen with search, detail screen with meal info
- **Data Sources**: HTTP data sources pointing to TheMealDB API
- **UI Components**: Text, Button, TextField, Card, LazyColumn, Image

## Deep Links

The app supports deep links:

```bash
# Android
adb shell am start -a android.intent.action.VIEW -d "xof://meal/52772" com.xof.demoapp

# iOS
# Configure URL scheme in Info.plist
```

## Running the App

### Android

```bash
./gradlew :composeApp:assembleDebug
adb install composeApp/build/outputs/apk/debug/composeApp-debug.apk
```

### iOS

Open in Xcode and run on simulator or device.

## Dependencies

- `xof-engine-core`: FeatureEngine
- `xof-renderer-compose`: UI rendering
- `xof-network-ktor`: HTTP client
- `compose`: Compose Multiplatform
- `compose.material3`: Material 3 components

## Customization

To create your own feature:

1. **Create Feature Envelope**: Define routes, screens, and UI in JSON
2. **Add to Assets**: Place envelope in `assets/xof/feature/` (Android) or `resources/xof/feature/` (iOS)
3. **Update Boot Path**: Change `envelopePath` in AppRoot
4. **Configure Network**: Update `allowedHosts` for your APIs

## Example Feature Envelope

See `composeApp/src/androidMain/assets/xof/feature/meal_demo_envelope.json` for a complete example.

## Best Practices

1. **Error Handling**: Always handle boot errors
2. **Network Security**: Use allowlist for production
3. **Binding Resolution**: Resolve bindings in action params
4. **State Management**: Use engine state for form inputs
5. **Analytics**: Implement custom AnalyticsClient for production

---

*Last updated: Based on XoF Engine v1.0*


