#!/bin/bash

# Kotlin Multiplatform Mobile (KMM) iOS Setup Script
# This script automates the iOS setup using CocoaPods integration

set -e

echo "🍎 Kotlin Multiplatform Mobile iOS Setup"
echo "========================================"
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

# Check for CocoaPods
if ! command -v pod &> /dev/null; then
    echo "⚠️  CocoaPods not found. Installing..."
    sudo gem install cocoapods
fi

echo "✅ macOS detected"
echo "✅ Xcode found"
echo "✅ CocoaPods found"
echo ""

# Step 1: Build the framework
echo "🔨 Step 1: Building iOS framework..."
./gradlew :composeApp:linkDebugFrameworkIosSimulatorArm64

FRAMEWORK_PATH="composeApp/build/bin/iosSimulatorArm64/debugFramework/ComposeApp.framework"

if [ ! -d "$FRAMEWORK_PATH" ]; then
    echo "❌ Error: Framework not found at $FRAMEWORK_PATH"
    exit 1
fi

echo "✅ Framework built successfully!"
echo ""

# Step 2: Generate CocoaPods files
echo "📦 Step 2: Generating CocoaPods configuration..."
./gradlew :composeApp:podspec

echo "✅ CocoaPods files generated!"
echo ""

# Step 3: Check if Xcode project exists
IOS_APP_DIR="composeApp/iosApp"
XCWORKSPACE="$IOS_APP_DIR/XoFDemoApp.xcworkspace"
XCPROJECT="$IOS_APP_DIR/XoFDemoApp.xcodeproj"

if [ -d "$XCWORKSPACE" ] || [ -d "$XCPROJECT" ]; then
    echo "📱 Step 3: Xcode project found!"
    echo ""
    
    # Step 4: Install pods
    echo "📦 Step 4: Installing CocoaPods dependencies..."
    cd "$IOS_APP_DIR"
    pod install
    cd ../..
    
    echo ""
    echo "✅ CocoaPods installed successfully!"
    echo ""
    echo "📱 Next Steps:"
    echo "=============="
    echo ""
    echo "1. Open the workspace in Xcode:"
    echo "   open $XCWORKSPACE"
    echo ""
    echo "2. Select a simulator (e.g., iPhone 15)"
    echo ""
    echo "3. Click Run (⌘R)"
    echo ""
    echo "🎉 Your iOS app is ready to run!"
else
    echo "📱 Step 3: Xcode project not found"
    echo ""
    echo "📋 Manual Setup Required:"
    echo "========================"
    echo ""
    echo "1. Open Xcode"
    echo "2. File → New → Project"
    echo "3. iOS → App"
    echo "4. Configure:"
    echo "   - Product Name: XoFDemoApp"
    echo "   - Team: Your Apple Developer Team"
    echo "   - Organization Identifier: com.xof"
    echo "   - Interface: SwiftUI"
    echo "   - Language: Swift"
    echo "   - Save location: $IOS_APP_DIR"
    echo ""
    echo "5. After creating the project, run this script again:"
    echo "   ./setup-ios-kmm.sh"
    echo ""
    echo "Or manually install CocoaPods:"
    echo "   cd $IOS_APP_DIR"
    echo "   pod install"
    echo "   open XoFDemoApp.xcworkspace"
fi

echo ""
echo "📖 For detailed instructions, see KMM_SETUP.md"


