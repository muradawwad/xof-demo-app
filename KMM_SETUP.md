# Kotlin Multiplatform Mobile (KMM) Setup Guide

This guide shows how to use the Kotlin Multiplatform Mobile plugin and CocoaPods integration for easier iOS development.

## What We've Set Up

### 1. CocoaPods Plugin
Added the `kotlin("native.cocoapods")` plugin to `composeApp/build.gradle.kts`:

```kotlin
plugins {
    // ... other plugins
    kotlin("native.cocoapods") version "2.1.20"
}

kotlin {
    // ... iOS targets
    
    cocoapods {
        summary = "FoF Demo App Shared Framework"
        homepage = "https://github.com/your-org/fof"
        version = "1.0"
        ios.deploymentTarget = "15.0"
        framework {
            baseName = "ComposeApp"
            isStatic = true
        }
    }
}
```

### 2. Podfile
Created a `Podfile` in `composeApp/iosApp/` that references the framework.

## Setup Steps

### Step 1: Generate CocoaPods Files

```bash
cd /Users/muradawwad/Downloads/fof-full/fof-demo-app
./gradlew :composeApp:podInstall
```

This will:
- Generate the framework
- Create CocoaPods configuration files
- Set up the Podfile structure

### Step 2: Create Xcode Project

1. **Open Xcode**
2. **File → New → Project**
3. **iOS → App**
4. **Configure:**
   - Product Name: `FoFDemoApp`
   - Team: Your Apple Developer Team
   - Organization Identifier: `com.fof`
   - Interface: **SwiftUI**
   - Language: **Swift**
   - Storage: None
5. **Save location:** `composeApp/iosApp/`

### Step 3: Install CocoaPods

```bash
cd composeApp/iosApp
pod install
```

This will:
- Install the ComposeApp framework as a CocoaPod
- Create `FoFDemoApp.xcworkspace`

### Step 4: Open Workspace (Not Project!)

**Important:** Always open the `.xcworkspace` file, not the `.xcodeproj`:

```bash
open composeApp/iosApp/FoFDemoApp.xcworkspace
```

Or in Xcode: **File → Open** → Select `FoFDemoApp.xcworkspace`

### Step 5: Use Swift Files

The Swift files are already created in `composeApp/iosApp/FoFDemoApp/`:
- `ContentView.swift` - Main app entry point
- `ComposeView.swift` - SwiftUI wrapper for Compose

Copy these into your Xcode project or use them as reference.

### Step 6: Run!

1. Select a simulator (e.g., iPhone 15)
2. Click **Run** (⌘R)
3. App should launch! 🎉

## Workflow

### After Kotlin Code Changes

1. **Rebuild the framework:**
   ```bash
   ./gradlew :composeApp:linkDebugFrameworkIosSimulatorArm64
   ```

2. **Update CocoaPods:**
   ```bash
   cd composeApp/iosApp
   pod install
   ```

3. **Xcode will auto-detect changes** and rebuild

### Alternative: Use Gradle Task

You can create a combined task:

```bash
./gradlew :composeApp:linkDebugFrameworkIosSimulatorArm64 :composeApp:podInstall
```

## Benefits of CocoaPods Integration

1. **Automatic Framework Linking** - No manual framework search paths
2. **Version Management** - CocoaPods handles framework versions
3. **Easier Updates** - Just run `pod install` after framework rebuilds
4. **Team Collaboration** - Podfile is version-controlled

## Troubleshooting

### Issue: "No such module 'ComposeApp'"

**Solution:**
- Ensure you opened `.xcworkspace`, not `.xcodeproj`
- Run `pod install` again
- Clean build folder in Xcode: Product → Clean Build Folder

### Issue: Framework not found

**Solution:**
- Rebuild framework: `./gradlew :composeApp:linkDebugFrameworkIosSimulatorArm64`
- Run `pod install` again
- Check that framework path in Podfile is correct

### Issue: Pod install fails

**Solution:**
- Ensure CocoaPods is installed: `sudo gem install cocoapods`
- Check that framework was built successfully
- Verify Podfile syntax

## Manual Setup (Alternative)

If you prefer not to use CocoaPods, you can still manually link the framework:

1. Build framework: `./gradlew :composeApp:linkDebugFrameworkIosSimulatorArm64`
2. Drag `ComposeApp.framework` into Xcode
3. Add to "Frameworks, Libraries, and Embedded Content"
4. Set Framework Search Paths

See `IOS_SETUP_GUIDE.md` for manual setup instructions.

## Next Steps

1. ✅ Framework builds successfully
2. ✅ CocoaPods plugin configured
3. ⏭️ Create Xcode project
4. ⏭️ Run `pod install`
5. ⏭️ Open workspace and run!

The framework is ready - now just create the Xcode project and link it! 🚀


