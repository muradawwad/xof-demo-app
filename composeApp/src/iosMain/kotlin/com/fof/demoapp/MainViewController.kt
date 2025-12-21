package com.fof.demoapp

import androidx.compose.ui.window.ComposeUIViewController

fun MainViewController() = ComposeUIViewController {
    AppRoot(bytesStore = IosBundleBytesStore(), deepLink = null)
}
