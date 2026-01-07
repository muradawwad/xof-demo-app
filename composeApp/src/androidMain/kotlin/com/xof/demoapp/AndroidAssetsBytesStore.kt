package com.xof.demoapp

import android.content.Context
import com.xof.engine.data.BytesStore
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

class AndroidAssetsBytesStore(private val context: Context) : BytesStore {
    override suspend fun read(path: String): ByteArray = withContext(Dispatchers.IO) {
        context.assets.open(path).use { it.readBytes() }
    }
}
