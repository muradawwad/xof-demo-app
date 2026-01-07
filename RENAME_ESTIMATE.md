# XoF → XoF Renaming Estimate & Plan

## Overview
This document estimates the scope and approach for renaming the project from "XoF" (Feature on Feature) to "XoF" throughout the entire codebase.

## Scope of Changes

### 1. **Package Names** (Kotlin/Java)
- **Current**: `com.xof.*`
- **New**: `com.xof.*`
- **Files affected**: ~15 Kotlin source files
- **Examples**:
  - `com.xof.demoapp` → `com.xof.demoapp`
  - `com.xof.renderer.compose` → `com.xof.renderer.compose`
  - `com.xof.engine.*` → `com.xof.engine.*`
  - `com.xof.network.*` → `com.xof.network.*`

### 2. **Directory Structure**
- **Asset/Resource directories**:
  - `src/androidMain/assets/xof/` → `src/androidMain/assets/xof/`
  - `src/iosMain/resources/xof/` → `src/iosMain/resources/xof/`
- **Package directories**:
  - `kotlin/com/xof/` → `kotlin/com/xof/`
- **iOS app directories**:
  - `XoFDemoApp/` → `XoFDemoApp/`
  - `XoFDemoAppTests/` → `XoFDemoAppTests/`
  - `XoFDemoAppUITests/` → `XoFDemoAppUITests/`

### 3. **Build Configuration Files**

#### Gradle Files
- `settings.gradle.kts`:
  - `rootProject.name = "xof-demo-app"` → `"xof-demo-app"`
  - Module names: `xof-engine-*` → `xof-engine-*`
  - `xof-renderer-compose` → `xof-renderer-compose`
  - `xof-network-*` → `xof-network-*`
  
- `composeApp/build.gradle.kts`:
  - `namespace = "com.xof.demoapp"` → `"com.xof.demoapp"`
  - `applicationId = "com.xof.demoapp"` → `"com.xof.demoapp"`
  - Dependencies: `com.xof:*` → `com.xof:*`
  - CocoaPods summary: `"XoF Demo App"` → `"XoF Demo App"`
  - Homepage URL: `github.com/your-org/xof` → `github.com/your-org/xof`

#### iOS Configuration
- `composeApp.podspec`:
  - Homepage URL
  - Summary text
  
- Xcode Project (`project.pbxproj`):
  - Bundle identifiers: `com.xof.XoFDemoApp` → `com.xof.XoFDemoApp`
  - Product names: `XoFDemoApp` → `XoFDemoApp`
  - Target names
  - File references
  - Build configuration names

### 4. **Application Identifiers**

#### Android
- `AndroidManifest.xml`:
  - App label: `"XOF Demo"` → `"XoF Demo"`
  - Deep link scheme: `android:scheme="xof"` → `"xof"`
  
- Application ID: `com.xof.demoapp` → `com.xof.demoapp`

#### iOS
- Bundle identifiers:
  - `com.xof.XoFDemoApp` → `com.xof.XoFDemoApp`
  - `com.xof.XoFDemoAppTests` → `com.xof.XoFDemoAppTests`
  - `com.xof.XoFDemoAppUITests` → `com.xof.XoFDemoAppUITests`

### 5. **Deep Link Schemes**
- **Current**: `xof://`
- **New**: `xof://`
- **Files affected**:
  - `AndroidManifest.xml`
  - JSON feature files (4 files)
  - Documentation files (multiple)
  - Code comments

### 6. **Source Code Files**

#### Swift Files (iOS)
- `XoFDemoAppApp.swift` → `XoFDemoAppApp.swift`
- `XoFDemoAppTests.swift` → `XoFDemoAppTests.swift`
- `XoFDemoAppUITests.swift` → `XoFDemoAppUITests.swift`
- `XoFDemoAppUITestsLaunchTests.swift` → `XoFDemoAppUITestsLaunchTests.swift`
- Content updates in Swift files

#### Kotlin Files
- Package declarations in all `.kt` files
- Import statements
- Comments and documentation strings

### 7. **JSON Configuration Files**
- Feature envelope files (4 files):
  - Deep link patterns: `"xof://*"` → `"xof://*"`
  - Paths in JSON: `/xof/` → `/xof/`

### 8. **Documentation Files**
All markdown files containing "XoF" references:
- `README.md`
- `COMPONENT_PROPS_REFERENCE.md`
- `DEEPLINK_GUIDE.md`
- `CONFIGURATION_*.md`
- `FIGMA_*.md`
- `IOS_*.md`
- `KMM_*.md`
- `TECHNICAL_OVERVIEW.md`
- `APP_EXECUTION_FLOW.md`
- And more...

### 9. **Web Spec Builder** (TypeScript/React)
- `web-spec-builder/src/utils/figmaToXof.ts`:
  - File name: `figmaToXof.ts` → `figmaToXof.ts`
  - Function names: `convertFigmaToXofConfig` → `convertFigmaToXofConfig`
  - Comments and strings
- `web-spec-builder/src/components/FigmaImportPanel.tsx`:
  - Import statements
  - Function calls
- `web-spec-builder/index.html`:
  - Title: `"XoF Spec Builder"` → `"XoF Spec Builder"`
- `web-spec-builder/src/app.tsx`:
  - UI text

### 10. **Scripts**
- `setup-ios.sh`
- `setup-ios-kmm.sh`
- `create-xcode-project.sh`
- Comments and echo statements

### 11. **Module/Project Names**
- `xof-renderer-compose/` → `xof-renderer-compose/`
- Package names in `xof-renderer-compose` module

## File Count Estimate

| Category | Estimated Files |
|----------|----------------|
| Kotlin source files | ~15 |
| Swift source files | ~4 |
| Build config files | ~5 |
| JSON config files | ~4 |
| Documentation files | ~20 |
| TypeScript files | ~3 |
| Shell scripts | ~3 |
| **Total** | **~54 files** |

## Change Count Estimate

| Type of Change | Estimated Occurrences |
|----------------|----------------------|
| Package declarations | ~15 |
| Import statements | ~30 |
| String literals | ~100+ |
| Comments | ~50+ |
| File/directory names | ~20 |
| Build configurations | ~30 |
| **Total** | **~245+ changes** |

## Complexity Assessment

### High Complexity
1. **Xcode Project File** (`project.pbxproj`):
   - Binary-like format with UUIDs
   - Many cross-references
   - Requires careful replacement
   - **Risk**: Breaking Xcode project structure

2. **Directory Renaming**:
   - Requires moving files
   - May break build cache
   - **Risk**: Build system issues

3. **Package Name Changes**:
   - Requires moving source files
   - May break IDE indexing
   - **Risk**: Temporary compilation errors

### Medium Complexity
1. **Deep Link Scheme Changes**:
   - Affects runtime behavior
   - Requires testing
   - **Risk**: Breaking existing deep links

2. **Bundle Identifier Changes**:
   - iOS: Requires re-signing
   - Android: New app identity
   - **Risk**: Cannot update existing installations

### Low Complexity
1. **Documentation Updates**:
   - Straightforward find/replace
   - **Risk**: Minimal

2. **Comments and Strings**:
   - Simple text replacement
   - **Risk**: Minimal

## Execution Plan

### Phase 1: Preparation
1. Create backup/branch
2. Document current state
3. List all files to be renamed

### Phase 2: Code Changes
1. Update package names in Kotlin files
2. Move source files to new package directories
3. Update import statements
4. Update Swift files and references
5. Update TypeScript files

### Phase 3: Build Configuration
1. Update Gradle files
2. Update Android manifest
3. Update iOS project file (carefully!)
4. Update CocoaPods configuration
5. Update bundle identifiers

### Phase 4: Resources & Assets
1. Rename asset directories (`xof/` → `xof/`)
2. Update JSON files with new deep link schemes
3. Update file paths in code

### Phase 5: Documentation
1. Update all markdown files
2. Update comments in code
3. Update script documentation

### Phase 6: Testing & Validation
1. Clean build
2. Verify Android build
3. Verify iOS build
4. Test deep links
5. Verify package resolution

## Estimated Time

- **Small team (1-2 developers)**: 4-6 hours
- **Solo developer**: 6-8 hours
- **With thorough testing**: +2-3 hours

## Risks & Considerations

1. **Breaking Changes**:
   - Existing installations won't update (new bundle ID)
   - Deep links will break for existing users
   - Need to communicate migration plan

2. **Build System**:
   - May need to clean build caches
   - IDE may need re-indexing
   - CocoaPods may need re-installation

3. **Dependencies**:
   - If `xof-engine-*` modules are separate projects, they also need renaming
   - May need to update dependency versions

4. **Version Control**:
   - Large number of file moves may complicate git history
   - Consider using `git mv` for tracked files

5. **Testing Required**:
   - Deep link functionality
   - Asset loading
   - Package resolution
   - Build on both platforms

## Recommended Approach

1. **Use automated tools** where possible:
   - IDE refactoring for package names
   - Find/replace for strings (with careful review)
   - Script for directory renaming

2. **Manual review required for**:
   - Xcode project file
   - Build configuration files
   - JSON files (verify structure)

3. **Incremental approach**:
   - Start with code changes
   - Then build configuration
   - Finally documentation
   - Test after each phase

4. **Version control strategy**:
   - Create feature branch
   - Commit in logical groups
   - Keep commits atomic

## Next Steps

Would you like me to:
1. **Proceed with the renaming** - I can execute all changes systematically
2. **Start with a specific phase** - Begin with code, config, or docs
3. **Create a detailed script** - Generate automation scripts for the renaming
4. **Review specific files first** - Deep dive into high-risk areas

Let me know how you'd like to proceed!

