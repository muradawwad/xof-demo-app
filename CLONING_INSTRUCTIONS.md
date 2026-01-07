# Cloning xof-demo-app

This module uses **composite builds** and requires sibling modules to be cloned in the parent directory.

## Quick Start

### Option 1: Use the Setup Script (Recommended)

```bash
# Download and run the setup script
curl -sSL https://raw.githubusercontent.com/muradawwad/xof-full/master/clone-xof-demo-app.sh | bash

# Or clone the script and run it
git clone https://github.com/muradawwad/xof-full.git
cd xof-full
./clone-xof-demo-app.sh
```

### Option 2: Clone Everything Manually

```bash
# Create workspace directory
mkdir xof-workspace
cd xof-workspace

# Clone xof-demo-app
git clone https://github.com/muradawwad/xof-demo-app.git

# Clone all required dependencies (as siblings)
git clone https://github.com/muradawwad/xof-engine-spec.git
git clone https://github.com/muradawwad/xof-engine-runtime.git
git clone https://github.com/muradawwad/xof-engine-navigation.git
git clone https://github.com/muradawwad/xof-engine-analytics.git
git clone https://github.com/muradawwad/xof-engine-data.git
git clone https://github.com/muradawwad/xof-engine-core.git
git clone https://github.com/muradawwad/xof-renderer-compose.git
git clone https://github.com/muradawwad/xof-network-api.git
git clone https://github.com/muradawwad/xof-network-ktor.git
git clone https://github.com/muradawwad/xof-network-urlsession-ios.git

# Build the project
cd xof-demo-app
./gradlew build
```

### Option 3: Clone Full Monorepo

```bash
# Clone the entire monorepo with all submodules
git clone --recursive https://github.com/muradawwad/xof-full.git
cd xof-full/xof-demo-app
./gradlew build
```

## Directory Structure

After cloning, your directory structure should look like:

```
xof-workspace/              (or xof-full/)
├── xof-demo-app/          ← You are here
│   ├── composeApp/
│   └── settings.gradle.kts
├── xof-engine-spec/
├── xof-engine-runtime/
├── xof-engine-navigation/
├── xof-engine-analytics/
├── xof-engine-data/
├── xof-engine-core/
├── xof-renderer-compose/
├── xof-network-api/
├── xof-network-ktor/
└── xof-network-urlsession-ios/
```

## Required Dependencies

- `xof-engine-core`
- `xof-engine-runtime`
- `xof-engine-navigation`
- `xof-engine-analytics`
- `xof-engine-data`
- `xof-engine-spec`
- `xof-renderer-compose`
- `xof-network-api`
- `xof-network-ktor` (for Android)
- `xof-network-urlsession-ios` (for iOS)

## Verifying Setup

```bash
cd xof-demo-app
./gradlew projects
```

Should show all modules as composite builds.

## More Information

For detailed cloning instructions, see:
- [CLONING_MODULE_GUIDE.md](https://github.com/muradawwad/xof-full/blob/master/CLONING_MODULE_GUIDE.md) in the monorepo

