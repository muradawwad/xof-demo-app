package com.fof.demoapp

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import com.fof.demoapp.config.figmaConfigContext

class MainActivity : ComponentActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        // Set context for Figma config helpers (if using Figma integration)
        // This enables FigmaConfigHelper to access SharedPreferences
        figmaConfigContext = this
        
        setContent {
            val deepLink = extractDeepLink(intent)
            AppRoot(bytesStore = AndroidAssetsBytesStore(this), deepLink = deepLink)
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setContent {
            val deepLink = extractDeepLink(intent)
            AppRoot(bytesStore = AndroidAssetsBytesStore(this), deepLink = deepLink)
        }
    }

    private fun extractDeepLink(intent: Intent?): String? {
        val data: Uri? = intent?.data
        return data?.toString()
    }
}
