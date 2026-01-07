package com.xof.demoapp

import androidx.compose.ui.window.ComposeUIViewController

fun MainViewController() = ComposeUIViewController(
    configure = {
        // Disable strict plist check since we've added the required key
        enforceStrictPlistSanityCheck = false
    }
) {
    AppRoot(bytesStore = IosBundleBytesStore(), deepLink = null)
}
