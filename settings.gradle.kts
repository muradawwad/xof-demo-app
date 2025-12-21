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
rootProject.name = "fof-demo-app"
include(":composeApp")

// Composite builds: if sibling projects exist
val parent = settingsDir.parentFile
listOf(
    "fof-engine-spec",
    "fof-engine-runtime",
    "fof-engine-navigation",
    "fof-engine-analytics",
    "fof-engine-data",
    "fof-engine-core",
    "fof-renderer-compose",
    "fof-network-api",
    "fof-network-ktor",
    "fof-network-retrofit-android",
    "fof-network-urlsession-ios"
).forEach { n ->
    val f = File(parent, n)
    if (f.exists()) includeBuild(f)
}
