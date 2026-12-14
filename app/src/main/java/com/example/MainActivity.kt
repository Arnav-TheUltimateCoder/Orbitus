package com.example

import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import com.example.ui.OrbitusAppRoot
import com.example.ui.OrbitusViewModel
import com.example.util.configureAppCheck

class MainActivity : ComponentActivity() {

    private val orbitusViewModel: OrbitusViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        configureAppCheck(this, intent)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            splashScreen.setOnExitAnimationListener { splashScreenView ->
                splashScreenView.remove()
            }
        }
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.auto(Color.TRANSPARENT, Color.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.auto(Color.TRANSPARENT, Color.TRANSPARENT)
        )
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            window.isNavigationBarContrastEnforced = false
        }
        dispatchOAuthCallbackIfPresent(intent)
        setContent {
            OrbitusAppRoot(viewModel = orbitusViewModel)
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        dispatchOAuthCallbackIfPresent(intent)
    }

    private fun dispatchOAuthCallbackIfPresent(intent: Intent?) {
        val data: Uri = intent?.data ?: return
        if (data.scheme == "orbitus" && data.host == "auth-callback") {
            orbitusViewModel.handleOAuthCallback(data)
            intent.data = null
        }
    }
}
