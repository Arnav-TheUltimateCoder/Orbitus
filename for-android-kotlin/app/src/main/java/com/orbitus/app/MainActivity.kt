package com.orbitus.app

import android.annotation.SuppressLint
import android.os.Bundle
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Menu
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Star
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            OrbitusApp()
        }
    }
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun OrbitusApp() {
    // 10.0.2.2 is the localhost alias for Android Emulator. 
    // Change this to your local network IP (e.g. 192.168.1.5) if testing on a real device.
    var currentUrl by remember { mutableStateOf("http://10.0.2.2:3001/dashboard") }
    
    // Inject JS to hide web headers/sidebars so native can take over
    val injectedJs = """
        const style = document.createElement('style');
        style.innerHTML = `
            aside, header { display: none !important; }
            div[class*="md:pl-[5.5rem]"] { padding-left: 0 !important; }
            main { padding-top: 10px !important; padding-bottom: 120px !important; }
            body { background-color: #050505 !important; }
        `;
        document.head.appendChild(style);
        true;
    """.trimIndent()

    Scaffold(
        containerColor = Color(0xFF050505),
        topBar = { OrbitusTopBar() },
        bottomBar = { OrbitusBottomBar(
            onNavigate = { path ->
                currentUrl = "http://10.0.2.2:3001${'$'}path"
            }
        ) }
    ) { paddingValues ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(top = paddingValues.calculateTopPadding())
        ) {
            AndroidView(
                factory = { context ->
                    WebView(context).apply {
                        settings.javaScriptEnabled = true
                        settings.domStorageEnabled = true
                        settings.cacheMode = WebSettings.LOAD_DEFAULT
                        webViewClient = object : WebViewClient() {
                            override fun onPageFinished(view: WebView?, url: String?) {
                                view?.evaluateJavascript(injectedJs, null)
                            }
                        }
                    }
                },
                update = { webView ->
                    webView.loadUrl(currentUrl)
                },
                modifier = Modifier.fillMaxSize()
            )
        }
    }
}

@Composable
fun OrbitusTopBar() {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 16.dp)
            .statusBarsPadding(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(
            imageVector = Icons.Default.Menu,
            contentDescription = "Menu",
            tint = Color.White,
            modifier = Modifier.size(28.dp)
        )
        Text(
            text = "ORBITUS",
            color = Color.White,
            fontSize = 14.sp,
            fontWeight = FontWeight.ExtraBold,
            letterSpacing = 6.sp
        )
        Icon(
            imageVector = Icons.Default.Notifications,
            contentDescription = "Alerts",
            tint = Color.White,
            modifier = Modifier.size(24.dp)
        )
    }
}

@Composable
fun OrbitusBottomBar(onNavigate: (String) -> Unit) {
    var selectedTab by remember { mutableStateOf(0) }
    
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .padding(bottom = 30.dp, start = 30.dp, end = 30.dp),
        contentAlignment = Alignment.Center
    ) {
        Row(
            modifier = Modifier
                .clip(CircleShape)
                .background(Color(0xCC0A0A0A))
                .border(1.dp, Color(0x1AFFFFFF), CircleShape)
                .padding(horizontal = 24.dp, vertical = 12.dp)
                .fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            val tabs = listOf(
                Triple("Home", Icons.Default.Home, "/dashboard"),
                Triple("AI", Icons.Default.Star, "/ai"),
                Triple("Hub", Icons.Default.Settings, "/settings")
            )
            
            tabs.forEachIndexed { index, tab ->
                val isSelected = selectedTab == index
                val iconTint = if (isSelected) Color(0xFFD4AF37) else Color(0x66FFFFFF)
                val bgModifier = if (isSelected) Modifier.background(Color(0x1AD4AF37), CircleShape) else Modifier
                
                Box(
                    modifier = Modifier
                        .clip(CircleShape)
                        .clickable {
                            selectedTab = index
                            onNavigate(tab.third)
                        }
                        .then(bgModifier)
                        .padding(12.dp)
                ) {
                    Icon(
                        imageVector = tab.second,
                        contentDescription = tab.first,
                        tint = iconTint,
                        modifier = Modifier.size(24.dp)
                    )
                }
            }
        }
    }
}
