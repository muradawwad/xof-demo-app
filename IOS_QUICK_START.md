# iOS Quick Start - Why You Can't Run iOS

## The Problem

**You can't run iOS because there's no Xcode project!**

Unlike Android (which generates an APK you can install directly), iOS apps **require an Xcode project** to build and run. Kotlin Multiplatform doesn't auto-generate this - you need to create it manually.

## Quick Answer

1. **Build the framework:**
   ```bash
   ./gradlew :composeApp:linkDebugFrameworkIosSimulatorArm64
   ```

2. **Create Xcode project:**
   - Open Xcode
   - File → New → Project → iOS App
   - Name: `FoFDemoApp`
   - Save to: `composeApp/iosApp/`

3. **Add framework:**
   - Drag `ComposeApp.framework` into Xcode
   - Check "Copy items if needed"

4. **Use Swift files:**
   - Copy `ContentView.swift` and `ComposeView.swift` from `composeApp/iosApp/FoFDemoApp/`
   - (I've already created these for you!)

5. **Run in Xcode!**

## Detailed Guide

See **[IOS_SETUP_GUIDE.md](./IOS_SETUP_GUIDE.md)** for complete step-by-step instructions.

## Current Status

✅ **What you have:**
- iOS Kotlin code (`src/iosMain/`)
- iOS resources (JSON files)
- Build configuration

❌ **What's missing:**
- Xcode project (`.xcodeproj`)
- Swift wrapper files (I've created templates)
- Framework linked to Xcode

## Why This Happens

Kotlin Multiplatform with Compose:
- **Android**: Generates APK directly → Can run immediately
- **iOS**: Generates framework → Needs Xcode project to run

This is an iOS/macOS requirement, not a Kotlin limitation.

## Build Error Fix

If you see build errors with `fof-network-ktor`, you might need to exclude it for iOS or use a different network client. The framework build should work once dependencies are resolved.

See the full guide for troubleshooting!


