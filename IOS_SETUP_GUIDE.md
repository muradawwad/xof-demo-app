# iOS Setup Guide for FoF App

This guide explains how to set up and run the iOS version of the FoF app.

## Why iOS Setup is Needed

Unlike Android (which generates an APK directly), iOS apps require:
1. **Xcode project** - To build and run the app
2. **Framework build** - Kotlin framework must be built first
3. **Xcode configuration** - To link the framework and run on simulator/device

## Prerequisites

- **macOS** (required for iOS development)
- **Xcode** (latest version recommended, 15.0+)
- **Xcode Command Line Tools**: `xcode-select --install`
- **CocoaPods** (optional, for dependency management): `sudo gem install cocoapods`

## Current Status

Your project has:
- ✅ iOS targets configured in `build.gradle.kts` (iosX64, iosArm64, iosSimulatorArm64)
- ✅ iOS source code (`src/iosMain/kotlin/`)
- ✅ iOS resources (`src/iosMain/resources/`)
- ❌ **Missing Xcode project** (needed to run the app)

## Solution: Create Xcode Project

There are two approaches:

### Option 1: Use Kotlin Multiplatform Mobile Plugin (Recommended)

The Kotlin Multiplatform Mobile plugin can generate an Xcode project automatically.

#### Step 1: Add iOS App Target to build.gradle.kts

```kotlin
// composeApp/build.gradle.kts

plugins {
    kotlin("multiplatform") version "2.1.20"
    id("com.android.application") version "8.6.1"
    id("org.jetbrains.compose") version "1.9.3"
    id("org.jetbrains.kotlin.plugin.compose") version "2.1.20"
    kotlin("plugin.serialization") version "2.1.20"
}

kotlin {
    androidTarget()
    
    // iOS targets
    iosX64()
    iosArm64()
    iosSimulatorArm64()
    
    // Add iOS app framework configuration
    iosX64 {
        binaries {
            framework {
                baseName = "ComposeApp"
                isStatic = true
            }
        }
    }
    
    iosArm64 {
        binaries {
            framework {
                baseName = "ComposeApp"
                isStatic = true
            }
        }
    }
    
    iosSimulatorArm64 {
        binaries {
            framework {
                baseName = "ComposeApp"
                isStatic = true
            }
        }
    }

    sourceSets {
        // ... existing sourceSets ...
    }
}
```

#### Step 2: Build the Framework

```bash
cd /Users/muradawwad/Downloads/fof-full/fof-demo-app
./gradlew :composeApp:linkDebugFrameworkIosSimulatorArm64
```

This creates the framework at:
```
composeApp/build/bin/iosSimulatorArm64/debugFramework/ComposeApp.framework
```

#### Step 3: Create Xcode Project Manually

Since Kotlin Multiplatform doesn't auto-generate Xcode projects for Compose apps yet, you need to create one manually:

1. **Open Xcode**
2. **File → New → Project**
3. **Choose "App"** (iOS)
4. **Configure:**
   - Product Name: `FoFDemoApp`
   - Team: Your Apple Developer Team
   - Organization Identifier: `com.fof`
   - Interface: **SwiftUI** (we'll replace this)
   - Language: **Swift**
   - Storage: None
5. **Save** to a new directory (e.g., `composeApp/iosApp/`)

#### Step 4: Configure Xcode Project

1. **Add Framework to Project:**
   - Drag `ComposeApp.framework` into Xcode project
   - Check "Copy items if needed"
   - Add to target: `FoFDemoApp`

2. **Update Build Settings:**
   - **Framework Search Paths**: Add path to framework
   - **Other Linker Flags**: Add `-framework ComposeApp`

3. **Create Bridging Header** (if needed):
   - Add new file: `FoFDemoApp-Bridging-Header.h`
   - Content:
   ```objc
   #import <ComposeApp/ComposeApp.h>
   ```

4. **Update Info.plist:**
   - Add any required permissions (network, etc.)

#### Step 5: Create Swift Entry Point

Replace the default `ContentView.swift` with:

```swift
// iosApp/FoFDemoApp/ContentView.swift

import SwiftUI
import ComposeApp

struct ContentView: View {
    var body: some View {
        ComposeView()
            .ignoresSafeArea(.all, edges: .bottom)
    }
}

@main
struct FoFDemoApp: App {
    var body: some Scene {
        WindowGroup {
            ContentView()
        }
    }
}
```

#### Step 6: Create ComposeView Wrapper

```swift
// iosApp/FoFDemoApp/ComposeView.swift

import SwiftUI
import ComposeApp

struct ComposeView: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> UIViewController {
        MainViewControllerKt.MainViewController()
    }
    
    func updateUIViewController(_ uiViewController: UIViewController, context: Context) {}
}
```

### Option 2: Use CocoaPods (Alternative)

This approach uses CocoaPods to manage the framework dependency.

#### Step 1: Create Podfile

```ruby
# composeApp/iosApp/Podfile

platform :ios, '15.0'
use_frameworks!

target 'FoFDemoApp' do
  pod 'ComposeApp', :path => '../build/bin/iosSimulatorArm64/debugFramework'
end
```

#### Step 2: Install Pods

```bash
cd composeApp/iosApp
pod install
```

#### Step 3: Open Workspace

```bash
open FoFDemoApp.xcworkspace
```

## Quick Setup Script

I'll create a helper script to automate some of this:

```bash
#!/bin/bash
# setup-ios.sh

echo "🔨 Building iOS framework..."
./gradlew :composeApp:linkDebugFrameworkIosSimulatorArm64

echo "✅ Framework built at: composeApp/build/bin/iosSimulatorArm64/debugFramework/ComposeApp.framework"
echo ""
echo "📱 Next steps:"
echo "1. Open Xcode"
echo "2. Create new iOS App project"
echo "3. Add ComposeApp.framework to the project"
echo "4. Create SwiftUI wrapper (see IOS_SETUP_GUIDE.md)"
echo "5. Run on simulator"
```

## Troubleshooting

### Issue: "No such module 'ComposeApp'"

**Solution:**
- Ensure framework is built: `./gradlew :composeApp:linkDebugFrameworkIosSimulatorArm64`
- Check Framework Search Paths in Xcode
- Clean build folder: Product → Clean Build Folder

### Issue: "Framework not found"

**Solution:**
- Verify framework path in Build Settings
- Ensure framework is added to "Frameworks, Libraries, and Embedded Content"
- Check that framework architecture matches simulator/device

### Issue: "Undefined symbols"

**Solution:**
- Add `-framework ComposeApp` to Other Linker Flags
- Ensure all dependencies are linked
- Check that framework is static (not dynamic)

### Issue: "Cannot find MainViewController"

**Solution:**
- Ensure `MainViewController.kt` is in `iosMain` source set
- Rebuild framework after code changes
- Check that function is exported: `@OptIn(ExperimentalForeignApi::class)`

## Current Limitations

1. **No Auto-Generated Xcode Project**: Kotlin Multiplatform doesn't auto-generate Xcode projects for Compose apps (unlike Android which generates APKs directly)

2. **Manual Setup Required**: You need to create the Xcode project manually and link the framework

3. **Framework Rebuild**: After Kotlin code changes, you need to rebuild the framework and potentially restart Xcode

## Recommended Workflow

1. **Develop in Kotlin**: Make changes in `commonMain` or `iosMain`
2. **Build Framework**: `./gradlew :composeApp:linkDebugFrameworkIosSimulatorArm64`
3. **Xcode Auto-Reloads**: Xcode should detect framework changes
4. **Run in Xcode**: Build and run on simulator/device

## Alternative: Use Android Studio with iOS Simulator

Android Studio (with iOS plugin) can help manage the iOS build, but you still need Xcode for running.

## Quick Start (Step-by-Step)

### Step 1: Build the Framework

```bash
cd /Users/muradawwad/Downloads/fof-full/fof-demo-app
./gradlew :composeApp:linkDebugFrameworkIosSimulatorArm64
```

This creates the framework at:
```
composeApp/build/bin/iosSimulatorArm64/debugFramework/ComposeApp.framework
```

### Step 2: Create Xcode Project

1. **Open Xcode**
2. **File → New → Project**
3. **iOS → App**
4. **Configure:**
   - Product Name: `FoFDemoApp`
   - Team: Select your team (or "None" for simulator only)
   - Organization Identifier: `com.fof`
   - Interface: **SwiftUI**
   - Language: **Swift**
   - Storage: None
5. **Save location:** `composeApp/iosApp/`
6. **Click Create**

### Step 3: Add Framework to Xcode

1. In Xcode, right-click on the project in navigator
2. **Add Files to "FoFDemoApp"...**
3. Navigate to: `composeApp/build/bin/iosSimulatorArm64/debugFramework/`
4. Select `ComposeApp.framework`
5. Check:
   - ✅ Copy items if needed
   - ✅ Add to targets: FoFDemoApp
6. Click **Add**

### Step 4: Configure Build Settings

1. Select project in navigator
2. Select **FoFDemoApp** target
3. Go to **Build Settings** tab
4. Search for **Framework Search Paths**
5. Add: `$(SRCROOT)/../build/bin/iosSimulatorArm64/debugFramework`
6. Search for **Other Linker Flags**
7. Add: `-framework ComposeApp`

### Step 5: Replace Swift Files

I've created the Swift files for you. Copy them:

1. **Replace `ContentView.swift`** with:
   ```swift
   import SwiftUI
   import ComposeApp

   struct ContentView: View {
       var body: some View {
           ComposeView()
               .ignoresSafeArea(.all, edges: .bottom)
       }
   }

   @main
   struct FoFDemoApp: App {
       var body: some Scene {
           WindowGroup {
               ContentView()
           }
       }
   }
   ```

2. **Add new file `ComposeView.swift`:**
   ```swift
   import SwiftUI
   import ComposeApp

   struct ComposeView: UIViewControllerRepresentable {
       func makeUIViewController(context: Context) -> UIViewController {
           MainViewControllerKt.MainViewController()
       }
       
       func updateUIViewController(_ uiViewController: UIViewController, context: Context) {}
   }
   ```

### Step 6: Update Info.plist

Add network permissions (for API calls):

```xml
<key>NSAppTransportSecurity</key>
<dict>
    <key>NSAllowsArbitraryLoads</key>
    <true/>
</dict>
```

### Step 7: Run!

1. Select a simulator (e.g., iPhone 15)
2. Click **Run** (⌘R)
3. App should launch!

## Automated Setup Script

I've created a helper script:

```bash
./setup-ios.sh
```

This will:
- Build the iOS framework
- Show you the next steps
- Guide you through Xcode setup

## Next Steps

1. **Build the framework** using the Gradle command above
2. **Create Xcode project** following the steps above
3. **Link the framework** to your Xcode project
4. **Use the Swift files** I've created
5. **Run on simulator** or device

The Swift files are already created in `composeApp/iosApp/FoFDemoApp/` - just copy them to your Xcode project!

