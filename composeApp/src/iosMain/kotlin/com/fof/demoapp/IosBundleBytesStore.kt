package com.fof.demoapp

import com.fof.engine.data.BytesStore
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import platform.Foundation.*
import kotlinx.cinterop.*

class IosBundleBytesStore : BytesStore {
    override suspend fun read(path: String): ByteArray = withContext(Dispatchers.Default) {
        // Best-effort: expects resources to be bundled. You may need to add the files to the iOS app bundle.
        val normalized = path.removePrefix("/")
        val parts = normalized.split("/")
        val fileName = parts.last()
        val dir = parts.dropLast(1).joinToString("/")

        val fullPath = NSBundle.mainBundle.pathForResource(
            name = fileName.substringBeforeLast("."),
            ofType = fileName.substringAfterLast(".", ""),
            inDirectory = dir
        ) ?: error("Resource not found in bundle: $path")

        val data = NSData.dataWithContentsOfFile(fullPath) ?: error("Failed to read: $fullPath")
        val bytes = ByteArray(data.length.toInt())
        memScoped {
            val ptr = bytes.refTo(0)
            data.getBytes(ptr, length = data.length)
        }
        bytes
    }
}
