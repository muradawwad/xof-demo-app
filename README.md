# XOF Demo App

Compose Multiplatform demo app that loads a **bundled JSON feature spec** from Android assets (`src/androidMain/assets`) and renders it using the engine.

## How to run

1) Unzip all zips **side-by-side** into one folder (so the sibling projects exist).
2) From `xof-demo-app/`:

```bash
./gradlew :composeApp:assembleDebug
```

Then open the generated APK or run from Android Studio.

## Deep links

Example:

```bash
adb shell am start -a android.intent.action.VIEW -d "xof://meal/52772" com.xof.demoapp
```

