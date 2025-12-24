Pod::Spec.new do |spec|
    spec.name                     = 'composeApp'
    spec.version                  = '1.0'
    spec.homepage                 = 'https://github.com/your-org/fof'
    spec.source                   = { :http=> ''}
    spec.authors                  = ''
    spec.license                  = ''
    spec.summary                  = 'FoF Demo App Shared Framework'
    spec.vendored_frameworks      = 'build/cocoapods/framework/ComposeApp.framework'
    spec.libraries                = 'c++'
    spec.ios.deployment_target    = '15.0'
                
                
    if !Dir.exist?('build/cocoapods/framework/ComposeApp.framework') || Dir.empty?('build/cocoapods/framework/ComposeApp.framework')
        raise "

        Kotlin framework 'ComposeApp' doesn't exist yet, so a proper Xcode project can't be generated.
        'pod install' should be executed after running ':generateDummyFramework' Gradle task:

            ./gradlew :composeApp:generateDummyFramework

        Alternatively, proper pod installation is performed during Gradle sync in the IDE (if Podfile location is set)"
    end
                
    spec.xcconfig = {
        'ENABLE_USER_SCRIPT_SANDBOXING' => 'NO',
    }
                
    spec.pod_target_xcconfig = {
        'KOTLIN_PROJECT_PATH' => ':composeApp',
        'PRODUCT_MODULE_NAME' => 'ComposeApp',
    }
                
    spec.script_phases = [
        {
            :name => 'Build composeApp',
            :execution_position => :before_compile,
            :shell_path => '/bin/sh',
            :script => <<-SCRIPT
                set -e
                REPO_ROOT="$PODS_TARGET_SRCROOT"
                FRAMEWORK_PATH="$REPO_ROOT/build/cocoapods/framework/ComposeApp.framework"
                
                # Check if we should skip the build (from build setting or environment variable)
                if [ "${OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED}" = "YES" ]; then
                  echo "Skipping Gradle build (OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED=YES)"
                  exit 0
                fi
                
                # Check if framework already exists and is not empty
                if [ -d "$FRAMEWORK_PATH" ] && [ -n "$(ls -A "$FRAMEWORK_PATH" 2>/dev/null)" ]; then
                  echo "Framework already exists, skipping build"
                  exit 0
                fi
                
                # Framework doesn't exist, need to build it
                PROJECT_ROOT="$REPO_ROOT/.."
                GRADLEW="$PROJECT_ROOT/gradlew"
                
                if [ ! -f "$GRADLEW" ]; then
                  echo "Error: gradlew not found at $GRADLEW"
                  exit 1
                fi
                
                echo "Building Kotlin framework..."
                cd "$PROJECT_ROOT"
                "$GRADLEW" $KOTLIN_PROJECT_PATH:syncFramework \
                    -Pkotlin.native.cocoapods.platform=$PLATFORM_NAME \
                    -Pkotlin.native.cocoapods.archs="$ARCHS" \
                    -Pkotlin.native.cocoapods.configuration="$CONFIGURATION"
            SCRIPT
        }
    ]
    # Include resources - preserve directory structure
    spec.resources = 'build/compose/cocoapods/compose-resources/**/*'
end