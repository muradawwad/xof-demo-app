# fof-renderer-compose – module guide

A minimal renderer layer that turns Engine `NodeSpec` trees into Compose UI. It is intentionally small: a registry, a render context, a handful of default renderers, and platform hooks for images.

## What it does
- Exposes a `ComponentRegistry` to map `type` strings from the spec to composable renderers.
- Provides default renderers for common UI primitives (Column, Row, Text, Button, TextField, Card, LazyColumn, Spacer, Divider).
- Supplies a `RenderContext` that carries the current `BindingContext`, an `onAction` callback, and an `onImpression` callback so components can dispatch actions or analytics.
- Adds platform-specific components via `registerPlatformDefaults()` (expect/actual): Android registers an `Image` renderer using Coil; iOS and JVM currently no-op.

## Key types
- `ComponentRegistry`
  - `register(type, renderer)` and `resolve(type)`.
  - `registerDefaults()` wires default components and then calls `registerPlatformDefaults()` to add platform extras.
- `RenderContext`
  - `binding: BindingContext` (state, params, data, item for interpolation).
  - `onAction: (ActionSpec, BindingContext) -> Unit` (caller resolves bindings and dispatches to the engine).
  - `onImpression: (NodeSpec) -> Unit` for analytics.
- `DefaultRenderers`
  - `Column`, `Row`: layout wrappers.
  - `Text`: resolves `${...}` via `BindingResolver` and applies simple style mapping (`title`, `subtitle`, default body).
  - `Button`: resolves label; forwards `onTap` to `onAction`.
  - `TextField`: two-way binding to `stateKey`; emits `setState` actions on change.
  - `Card`: clickable surface wrapping children; forwards `onTap`.
  - `LazyColumn`: resolves `items` binding; passes `item` into child binding for templates.
  - `Spacer`, `Divider`: basic spacing/divider.
- Platform images (Android)
  - File: `src/androidMain/kotlin/com/fof/renderer/compose/ComponentRegistry.android.kt`.
  - Registers `Image` using `coil-compose` (`io.coil-kt:coil-compose:2.7.0`).
  - Props: `url` or `src` (string, binding-resolved), optional `heightDp`, `contentDescription`.
  - iOS/JVM actuals are present but no-op (safe for expect/actual).

## How actions and bindings flow
- Renderers do not mutate engine state directly. Instead, they call `onAction(ActionSpec, BindingContext)`.
- The app-level handler (in `AppRoot`) resolves action params with `BindingResolver` using the provided binding (so `${item.id}` works in lists) and dispatches an `EngineAction` to the engine.
- Impressions are forwarded similarly via `onImpression`.

## Adding a new component type
1. Choose a `type` string (e.g., `"Badge"`).
2. Register it in `ComponentRegistry.registerDefaults()` or via a feature-time registration before rendering.
3. Implement a renderer `(node, ctx) -> Unit`. Resolve any bound props with `BindingResolver.resolveJson(...)` using `ctx.binding`.
4. If it is platform-specific, add it inside the appropriate `registerPlatformDefaults()` actual (Android/iOS/JVM).

## Dependencies and expectations
- Compose runtime/foundation/material3/ui are provided by the module.
- Android image support depends on Coil (already declared).
- `registerPlatformDefaults()` must have actuals for each target; no-op is acceptable when there is nothing to add.

## Troubleshooting
- “Expected registerPlatformDefaults has no actual declaration…”: ensure the actual files exist under `androidMain`, `iosMain`, and `jvmMain`.
- Images not showing on Android: verify `url` resolves to a non-empty string and Coil dependency is present; host/network must permit loading that URL in the app.
- Binding not resolving: confirm the prop is a `JsonPrimitive` string with `${...}` and that the data is present in `BindingContext` roots (`state`, `params`, `data.<ds>`, `item`).

