plugins {
    kotlin("multiplatform") version "2.1.20"
    id("com.android.application") version "8.6.1"
    id("org.jetbrains.compose") version "1.9.3" // Note: HarfBuzz GPOS crash is a known issue - may need update
    id("org.jetbrains.kotlin.plugin.compose") version "2.1.20"
    kotlin("plugin.serialization") version "2.1.20"
    kotlin("native.cocoapods") version "2.1.20"
}

kotlin {
    androidTarget()
    
    // iOS targets with framework configuration
    iosX64 {
        binaries {
            framework {
                baseName = "ComposeApp"
                isStatic = true
                // Allow undefined symbols for Android-only dependencies that aren't used on iOS
                linkerOpts.add("-Wl,-undefined,dynamic_lookup")
            }
        }
    }
    
    iosArm64 {
        binaries {
            framework {
                baseName = "ComposeApp"
                isStatic = true
                // Allow undefined symbols for Android-only dependencies that aren't used on iOS
                linkerOpts.add("-Wl,-undefined,dynamic_lookup")
            }
        }
    }
    
    iosSimulatorArm64 {
        binaries {
            framework {
                baseName = "ComposeApp"
                isStatic = true
                // Allow undefined symbols for Android-only dependencies that aren't used on iOS
                linkerOpts.add("-Wl,-undefined,dynamic_lookup")
            }
        }
    }

    // CocoaPods configuration for easier iOS integration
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

    sourceSets {
        val commonMain by getting {
            dependencies {
                implementation(compose.runtime)
                implementation(compose.foundation)
                implementation(compose.material3)
                implementation(compose.ui)
                implementation(compose.components.resources)
                implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:1.10.2")
                implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.7.3")
                implementation("com.fof:fof-engine-core:0.1.0")
                implementation("com.fof:fof-renderer-compose:0.1.0")
                implementation("com.fof:fof-engine-analytics:0.1.0")
                implementation("com.fof:fof-engine-navigation:0.1.0")
                implementation("com.fof:fof-engine-data:0.1.0")
            }
        }
        val androidMain by getting {
            dependencies {
                implementation("androidx.activity:activity-compose:1.9.3")
                implementation("com.fof:fof-network-ktor:0.1.0")
            }
        }
        // iOS source sets share dependencies
        val iosSimulatorArm64Main by getting {
            dependencies {
                implementation("com.fof:fof-network-urlsession-ios:0.1.0")
            }
        }
        val iosArm64Main by getting {
            dependencies {
                implementation("com.fof:fof-network-urlsession-ios:0.1.0")
            }
        }
        val iosX64Main by getting {
            dependencies {
                implementation("com.fof:fof-network-urlsession-ios:0.1.0")
            }
        }
    }
}

android {
    namespace = "com.fof.demoapp"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.fof.demoapp"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0"
    }

    buildFeatures {
        compose = true
    }
}
