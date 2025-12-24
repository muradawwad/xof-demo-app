# FOF Demo App – Technical Overview

This document captures the current architecture, data flow, network integration, renderer layer, and operational requirements for the Meals demo.

## Architecture
- **composeApp (KMP app)**: Entry (`AppRoot`) boots a JSON feature envelope and renders via Compose.
- **fof-engine-\***: Core (nav/state), runtime (bindings/actions), spec (envelope models/validation).
- **fof-renderer-compose**: Minimal Compose renderer + platform image support.
- **fof-network-\***: Network abstractions (`HttpClient`, `HttpRequest/Response`, `NetworkConfig`) and Ktor implementation.

## Data Flow (Meals)
1. `AppRoot` boots `fof/feature/meal_demo_envelope.json`.
2. Engine decodes envelope, validates (now logs validation errors instead of failing).
3. `home` screen loads `search` data source: `https://www.themealdb.com/api/json/v1/1/search.php?s=${state.search}`.
4. List renders meals; tap navigates to `detail` with `id`.
5. `detail` screen loads `lookup.php?i=${params.id}`; renders hero image, title, instructions.
6. Actions resolve params through `BindingResolver` using the triggering component’s binding (so `${item.idMeal}` works).

## Key Components
- **AppRoot (`composeApp/src/commonMain/.../AppRoot.kt`)**
  - Creates `FeatureEngine(bytesStore, analytics, httpClient=KtorHttpClientFactory.create(networkConfig), networkConfig)`.
  - `networkConfig` allowlist: `themealdb.com`, logging enabled.
  - Registers renderers; routes `onAction` through `BindingResolver` then dispatches `EngineAction`.
  - Impressions forwarded to analytics.
- **Engine (`fof-engine-core/.../FeatureEngine.kt`)**
  - Boots envelope; validates via `SpecValidator` (logs errors, does not abort).
  - Data sources: `asset` (bundled JSON), `http.getJson` (HTTP fetch → JSON parse).
  - Maintains `EngineSnapshot` (state, params, data, screen) as `StateFlow`.
- **Bindings & Actions**
  - `BindingContext` holds `state`, `params`, `data`, `item`.
  - `BindingResolver` resolves `${...}` from roots (`state`, `params`, `data.<ds>`, `item`).
  - Actions: `setState`, `refresh`, `navigate/back`, `track`, plus custom dispatched via `EngineAction(type, params)`.
- **Renderer (`fof-renderer-compose`)**
  - Defaults: `Column`, `Row`, `Text`, `Button`, `TextField`, `Card`, `LazyColumn`, `Spacer`, `Divider`.
  - Platform actuals:
    - Android (`src/androidMain/.../ComponentRegistry.android.kt`): `Image` via Coil (`coil-compose`), props `url/src`, optional `heightDp`, `contentDescription`.
    - iOS: no-op (can extend later).
    - JVM: no-op fallback.
  - `RenderContext` carries `binding`, `onAction(ActionSpec, BindingContext)`, `onImpression`.
  - `LazyColumn` passes `item` into child binding for item templates.
- **Network**
  - Abstraction in `fof-network-api`; Ktor impl in `fof-network-ktor`.
  - `NetworkConfig.allowedHosts` enforces host allowlist; update if backend changes.

## Envelope (Meals) – structure
Files:
- Android: `composeApp/src/androidMain/assets/fof/feature/meal_demo_envelope.json`
- iOS: `composeApp/src/iosMain/resources/fof/feature/meal_demo_envelope.json`

Content highlights:
- Routes: `home (/)`, `detail (/meal/{id})`.
- `homeScreen`:
  - Data source `search`: `http.getJson` search endpoint.
  - UI: title, search field/button (refresh), list of meals with thumbnail + name.
  - Item tap → navigate `detail` with `id=${item.idMeal}`.
- `detailScreen`:
  - Data source `detail`: lookup by `id`.
  - UI: back, hero image (`strMealThumb`), title, instructions.
- Checksum (current payload): `bd16d0d8fce40e9a3ee6894c8f10f836fc1808001a481d7656dfb9574b218f03`.

## Operational Requirements
- **JDK 17+** and `JAVA_HOME` set.
- **Android SDK** via `sdk.dir`/`ANDROID_HOME`.
- **Gradle/AGP**: Wrapper Gradle 8.7; AGP 8.6.1 across modules.
- **AndroidX**: `android.useAndroidX=true` set in gradle.properties for all modules (including network libs).
- **Host allowlist**: Update `NetworkConfig.allowedHosts` + envelope URLs if changing backend.

## Recomputing Envelope Checksum
After editing envelope payload, run (adjust path if needed):
```bash
python3 - <<'PY'
import json, hashlib, pathlib
paths = [
    'composeApp/src/androidMain/assets/fof/feature/meal_demo_envelope.json',
    'composeApp/src/iosMain/resources/fof/feature/meal_demo_envelope.json'
]
for p in paths:
    obj = json.loads(pathlib.Path(p).read_text())
    s = json.dumps(obj['payload'], separators=(',', ':'), ensure_ascii=False)
    obj['checksumSha256'] = hashlib.sha256(s.encode()).hexdigest()
    pathlib.Path(p).write_text(json.dumps(obj, separators=(',', ':'), ensure_ascii=False))
    print(p, obj['checksumSha256'])
PY
```

## Troubleshooting
- **Spec invalid message**: now logged (does not abort). Check logcat for `Spec validation error: <path>: <message>`.
- **Images not loading (Android)**: ensure Coil dep present (`io.coil-kt:coil-compose:2.7.0`), allowlist includes host, and URL binding resolves.
- **Detail shows null/empty**: verify action params resolve (`BindingResolver`), and TheMealDB returns data for `id`.
- **Network host change**: update `networkConfig.allowedHosts` in `AppRoot` and envelope URLs.


