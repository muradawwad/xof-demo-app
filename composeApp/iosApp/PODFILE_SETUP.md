# Podfile Setup Instructions

## Error: "Could not automatically select an Xcode project"

This error occurs because CocoaPods needs an Xcode project to link the framework to. You need to create the Xcode project first.

## Solution: Create Xcode Project First

### Step 1: Create Xcode Project

1. **Open Xcode**
2. **File → New → Project**
3. **iOS → App**
4. **Configure:**
   - Product Name: `XoFDemoApp`
   - Team: Your Apple Developer Team (or "None" for simulator)
   - Organization Identifier: `com.xof`
   - Interface: **SwiftUI**
   - Language: **Swift**
   - Storage: None
5. **Save location:** `composeApp/iosApp/` (same directory as Podfile)
6. **Click Create**

### Step 2: Update Podfile

After creating the project, uncomment the project line in the Podfile:

```ruby
# Change this:
# project 'XoFDemoApp.xcodeproj'

# To this:
project 'XoFDemoApp.xcodeproj'
```

Or if your project has a different name, update it accordingly.

### Step 3: Install Pods

```bash
cd composeApp/iosApp
pod install
```

### Step 4: Open Workspace

**Important:** Always open the `.xcworkspace` file, not the `.xcodeproj`:

```bash
open composeApp/iosApp/XoFDemoApp.xcworkspace
```

## Alternative: Manual Framework Linking

If you prefer not to use CocoaPods, you can manually link the framework:

1. Build the framework:
   ```bash
   ./gradlew :composeApp:linkDebugFrameworkIosSimulatorArm64
   ```

2. In Xcode:
   - Drag `composeApp/build/bin/iosSimulatorArm64/debugFramework/ComposeApp.framework` into your project
   - Check "Copy items if needed"
   - Add to target: `XoFDemoApp`

3. In Build Settings:
   - Add Framework Search Path: `$(SRCROOT)/../build/bin/iosSimulatorArm64/debugFramework`
   - Add Other Linker Flags: `-framework ComposeApp`

See `IOS_SETUP_GUIDE.md` for detailed manual setup instructions.

## Quick Fix Script

After creating the Xcode project, you can run:

```bash
cd composeApp/iosApp
# Uncomment the project line in Podfile first, then:
pod install
open XoFDemoApp.xcworkspace
```


