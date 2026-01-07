#!/bin/bash

# Helper script to create Xcode project and set up CocoaPods

set -e

echo "📱 Xcode Project Setup Helper"
echo "=============================="
echo ""

# Check if Xcode project already exists
if [ -d "XoFDemoApp.xcodeproj" ] || [ -d "XoFDemoApp.xcworkspace" ]; then
    echo "✅ Xcode project already exists!"
    echo ""
    echo "Updating Podfile..."
    
    # Update Podfile to include project path
    if grep -q "^# project" Podfile; then
        sed -i '' 's/^# project/project/' Podfile
        echo "✅ Podfile updated"
    fi
    
    echo ""
    echo "Installing CocoaPods..."
    pod install
    
    echo ""
    echo "✅ Setup complete!"
    echo ""
    echo "Open the workspace:"
    echo "  open XoFDemoApp.xcworkspace"
else
    echo "❌ Xcode project not found"
    echo ""
    echo "📋 Please create the Xcode project first:"
    echo ""
    echo "1. Open Xcode"
    echo "2. File → New → Project"
    echo "3. iOS → App"
    echo "4. Configure:"
    echo "   - Product Name: XoFDemoApp"
    echo "   - Team: Your team (or 'None' for simulator)"
    echo "   - Organization Identifier: com.xof"
    echo "   - Interface: SwiftUI"
    echo "   - Language: Swift"
    echo "   - Save location: $(pwd)"
    echo ""
    echo "5. After creating, run this script again:"
    echo "   ./create-xcode-project.sh"
fi


