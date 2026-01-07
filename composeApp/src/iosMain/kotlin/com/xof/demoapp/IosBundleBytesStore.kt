package com.xof.demoapp

import com.xof.engine.data.BytesStore
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import platform.Foundation.*
import kotlinx.cinterop.*

class IosBundleBytesStore : BytesStore {
    @OptIn(ExperimentalForeignApi::class)
    override suspend fun read(path: String): ByteArray = withContext(Dispatchers.Default) {
        // Normalize path - remove leading slash, special characters, and trim whitespace
        var normalized = path.removePrefix("/").removePrefix("@").trim()
        // Remove any extra whitespace between path segments
        normalized = normalized.split("/").map { it.trim() }.filter { it.isNotEmpty() }.joinToString("/")
        val parts = normalized.split("/")
        val fileName = parts.last()
        val dir = if (parts.size > 1) parts.dropLast(1).joinToString("/") else ""

        // Try multiple lookup strategies
        var fullPath: String? = null
        
        // Strategy 1: With directory
        if (dir.isNotEmpty()) {
            fullPath = NSBundle.mainBundle.pathForResource(
                name = fileName.substringBeforeLast("."),
                ofType = fileName.substringAfterLast(".", ""),
                inDirectory = dir
            )
        }
        
        // Strategy 2: Without directory (at bundle root)
        if (fullPath == null) {
            fullPath = NSBundle.mainBundle.pathForResource(
                name = fileName.substringBeforeLast("."),
                ofType = fileName.substringAfterLast(".", "")
            )
        }
        
        // Strategy 3: Try with full relative path as subdirectory
        if (fullPath == null && dir.isNotEmpty()) {
            // Try each level of the directory path
            val dirParts = dir.split("/")
            for (i in dirParts.size downTo 1) {
                val subDir = dirParts.take(i).joinToString("/")
                fullPath = NSBundle.mainBundle.pathForResource(
                    name = fileName.substringBeforeLast("."),
                    ofType = fileName.substringAfterLast(".", ""),
                    inDirectory = subDir
                )
                if (fullPath != null) break
            }
        }
        
        // Strategy 4: Try direct file path lookup in main bundle
        if (fullPath == null) {
            val bundlePath = NSBundle.mainBundle.resourcePath
            if (bundlePath != null) {
                val directPath = "$bundlePath/$normalized"
                val fileManager = NSFileManager.defaultManager
                if (fileManager.fileExistsAtPath(directPath)) {
                    fullPath = directPath
                }
            }
        }
        
        // Strategy 5: Try looking in all bundle paths (including subdirectories)
        if (fullPath == null) {
            val bundlePath = NSBundle.mainBundle.resourcePath
            if (bundlePath != null) {
                val fileManager = NSFileManager.defaultManager
                // Try recursive search
                val searchPath = "$bundlePath/$normalized"
                if (fileManager.fileExistsAtPath(searchPath)) {
                    fullPath = searchPath
                } else {
                    // Try finding the file by name recursively
                    val fileNameOnly = fileName
                    val enumerator = fileManager.enumeratorAtPath(bundlePath)
                    if (enumerator != null) {
                        var foundFile: String? = null
                        while (true) {
                            val item = enumerator.nextObject() as? String ?: break
                            if (item == fileNameOnly || item.endsWith("/$fileNameOnly")) {
                                foundFile = "$bundlePath/$item"
                                break
                            }
                        }
                        if (foundFile != null && fileManager.fileExistsAtPath(foundFile)) {
                            fullPath = foundFile
                        }
                    }
                }
            }
        }
        
        if (fullPath == null) {
            val bundlePath = NSBundle.mainBundle.resourcePath ?: "unknown"
            val resourcePath = NSBundle.mainBundle.bundlePath ?: "unknown"
            
            // Debug: List available resources
            val fileManager = NSFileManager.defaultManager
            val availableResources = mutableListOf<String>()
            if (bundlePath != "unknown") {
                val enumerator = fileManager.enumeratorAtPath(bundlePath)
                if (enumerator != null) {
                    while (true) {
                        val item = enumerator.nextObject() as? String ?: break
                        if (item.contains("meal") || item.contains("envelope") || item.contains(".json")) {
                            availableResources.add(item)
                        }
                    }
                }
            }
            
            throw IllegalStateException(
                "Resource not found in bundle: $path\n" +
                "Normalized path: $normalized\n" +
                "Looking for: name='${fileName.substringBeforeLast(".")}', type='${fileName.substringAfterLast(".", "")}', dir='$dir'\n" +
                "Bundle resource path: $bundlePath\n" +
                "Bundle path: $resourcePath\n" +
                "Available resources (filtered): ${availableResources.take(20).joinToString(", ")}"
            )
        }

        val data = NSData.dataWithContentsOfFile(fullPath) ?: throw IllegalStateException("Failed to read: $fullPath")
        val bytes = ByteArray(data.length.toInt())
        bytes.usePinned { pinned ->
            data.getBytes(pinned.addressOf(0), length = data.length)
        }
        bytes
    }
}
