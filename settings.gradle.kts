import java.io.File

pluginManagement {
    repositories {
        gradlePluginPortal()
        google()
        mavenCentral()
    }
}
dependencyResolutionManagement {
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "xof-demo-app"
include(":composeApp")

// Composite builds: if sibling projects exist
val parent = settingsDir.parentFile
listOf(
    "xof-engine-spec",
    "xof-engine-runtime",
    "xof-engine-navigation",
    "xof-engine-analytics",
    "xof-engine-data",
    "xof-engine-core",
    "xof-renderer-compose",
    "xof-network-api",
    "xof-network-ktor",
    "xof-network-retrofit-android",
    "xof-network-urlsession-ios"
).forEach { n ->
    val f = File(parent, n)
    if (f.exists()) includeBuild(f)
}
