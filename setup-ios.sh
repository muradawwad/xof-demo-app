#!/bin/bash

# iOS Setup Script for FoF Demo App
# This script helps set up the iOS app for running

set -e

echo "🍎 FoF iOS Setup"
echo "=================="
echo ""

# Check if we're on macOS
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo "❌ Error: iOS development requires macOS"
    exit 1
fi

# Check for Xcode
if ! command -v xcodebuild &> /dev/null; then
    echo "❌ Error: Xcode not found. Please install Xcode from the App Store"
    exit 1
fi

echo "✅ macOS detected"
echo "✅ Xcode found"
echo ""

# Build the framework
echo "🔨 Building iOS framework..."
./gradlew :composeApp:linkDebugFrameworkIosSimulatorArm64

FRAMEWORK_PATH="composeApp/build/bin/iosSimulatorArm64/debugFramework/ComposeApp.framework"

if [ ! -d "$FRAMEWORK_PATH" ]; then
    echo "❌ Error: Framework not found at $FRAMEWORK_PATH"
    exit 1
fi

echo "✅ Framework built successfully!"
echo ""
echo "📱 Next Steps:"
echo "=============="
echo ""
echo "1. Open Xcode"
echo "2. Create a new iOS App project:"
echo "   - Product Name: FoFDemoApp"
echo "   - Team: Your Apple Developer Team"
echo "   - Organization Identifier: com.fof"
echo "   - Interface: SwiftUI"
echo "   - Language: Swift"
echo "   - Save to: composeApp/iosApp/"
echo ""
echo "3. Add the framework to your Xcode project:"
echo "   - Drag $FRAMEWORK_PATH into Xcode"
echo "   - Check 'Copy items if needed'"
echo "   - Add to target: FoFDemoApp"
echo ""
echo "4. Replace ContentView.swift with the one in:"
echo "   composeApp/iosApp/FoFDemoApp/ContentView.swift"
echo ""
echo "5. Add ComposeView.swift from:"
echo "   composeApp/iosApp/FoFDemoApp/ComposeView.swift"
echo ""
echo "6. Update Info.plist (see composeApp/iosApp/FoFDemoApp/Info.plist)"
echo ""
echo "7. Build and run in Xcode!"
echo ""
echo "📖 For detailed instructions, see IOS_SETUP_GUIDE.md"


