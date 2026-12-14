package com.example.data.network

import android.net.Uri
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import java.io.BufferedReader
import java.io.InputStreamReader
import java.net.InetAddress
import java.net.InetSocketAddress
import java.net.ServerSocket
import java.net.SocketException
import java.net.SocketTimeoutException

/**
 * RFC 8252 loopback-only (127.0.0.1:3000) single-use OAuth callback catcher.
 *
 * When Supabase falls back to its default Site URL (http://localhost:3000/?code=...)
 * because a custom deep link is not yet allowlisted in Supabase URL Configuration,
 * this strictly local listener captures the PKCE authorization code on-device,
 * triggers token exchange in the app, and redirects the browser back to orbitus://auth-callback.
 */
class OAuthLoopbackServer(
    private val port: Int = DEFAULT_PORT
) {
    companion object {
        const val DEFAULT_PORT = 3000
        private const val LISTEN_TIMEOUT_MS = 180_000
        private const val CLIENT_READ_TIMEOUT_MS = 3_000
        private const val MAX_REQUESTS = 12
    }

    @Volatile
    private var serverSocket: ServerSocket? = null
    private var acceptJob: Job? = null

    fun start(
        scope: CoroutineScope,
        onCallbackUri: (Uri) -> Unit
    ) {
        stop()
        acceptJob = scope.launch(Dispatchers.IO) {
            val socket = runCatching {
                ServerSocket().apply {
                    reuseAddress = true
                    soTimeout = LISTEN_TIMEOUT_MS
                    bind(InetSocketAddress(InetAddress.getByName("127.0.0.1"), port), 4)
                }
            }.getOrNull() ?: return@launch

            serverSocket = socket
            var handledCount = 0

            try {
                while (isActive && !socket.isClosed && handledCount < MAX_REQUESTS) {
                    val client = try {
                        socket.accept()
                    } catch (_: SocketTimeoutException) {
                        break
                    } catch (_: SocketException) {
                        break
                    }

                    handledCount++
                    var shouldStopAfterResponse = false

                    client.use { conn ->
                        conn.soTimeout = CLIENT_READ_TIMEOUT_MS
                        val reader = BufferedReader(InputStreamReader(conn.getInputStream()))
                        val requestLine = runCatching { reader.readLine() }.getOrNull().orEmpty()
                        val parts = requestLine.split(" ")
                        val method = parts.getOrNull(0).orEmpty()
                        val rawTarget = parts.getOrNull(1).orEmpty()

                        // Drain HTTP headers briefly
                        runCatching {
                            var headerLine = reader.readLine()
                            var guard = 0
                            while (!headerLine.isNullOrEmpty() && guard < 40) {
                                headerLine = reader.readLine()
                                guard++
                            }
                        }

                        val out = conn.getOutputStream()

                        if (method != "GET" || rawTarget.isBlank() || rawTarget.startsWith("/favicon.ico")) {
                            out.write(NO_CONTENT_RESPONSE)
                            out.flush()
                            return@use
                        }

                        val parsedUri = Uri.parse("http://localhost:$port$rawTarget")
                        val hasAuthParams = !parsedUri.getQueryParameter("code").isNullOrBlank() ||
                            !parsedUri.getQueryParameter("error").isNullOrBlank() ||
                            !parsedUri.getQueryParameter("error_description").isNullOrBlank() ||
                            !parsedUri.getQueryParameter("access_token").isNullOrBlank()

                        if (hasAuthParams) {
                            onCallbackUri(parsedUri)
                            out.write(RETURN_TO_APP_RESPONSE)
                            out.flush()
                            shouldStopAfterResponse = true
                        } else {
                            // Handle implicit fragment (#access_token=...) fallback in browser
                            out.write(FRAGMENT_BRIDGE_RESPONSE)
                            out.flush()
                            shouldStopAfterResponse = true
                        }
                    }

                    if (shouldStopAfterResponse) break
                }
            } finally {
                runCatching { socket.close() }
                if (serverSocket === socket) {
                    serverSocket = null
                }
            }
        }
    }

    fun stop() {
        acceptJob?.cancel()
        acceptJob = null
        runCatching { serverSocket?.close() }
        serverSocket = null
    }
}

private val NO_CONTENT_RESPONSE: ByteArray = (
    "HTTP/1.1 204 No Content\r\n" +
        "Connection: close\r\n\r\n"
    ).toByteArray(Charsets.UTF_8)

private val RETURN_TO_APP_HTML: String = """
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta http-equiv="refresh" content="0;url=orbitus://auth-callback?completed=1" />
  <title>Orbitus Sign-In Complete</title>
  <style>
    body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0A0D14;color:#fff;font-family:system-ui,-apple-system,sans-serif;padding:24px;}
    .card{max-width:360px;width:100%;background:#141926;border:1px solid #252E42;border-radius:22px;padding:28px;text-align:center;}
    h1{font-size:18px;letter-spacing:2px;margin:0 0 8px;}
    p{font-size:14px;color:#94A3B8;margin:0 0 22px;line-height:1.5;}
    a.btn{display:inline-block;width:100%;box-sizing:border-box;background:#635BFF;color:#FFFFFF;font-weight:700;text-decoration:none;padding:14px 18px;border-radius:14px;letter-spacing:1px;font-size:13px;}
  </style>
</head>
<body>
  <div class="card">
    <h1>O R B I T U S</h1>
    <p>Authentication received. Returning you to Orbitus&hellip;</p>
    <a class="btn" href="orbitus://auth-callback?completed=1">RETURN TO ORBITUS &#8599;</a>
  </div>
  <script>
    window.location.replace("orbitus://auth-callback?completed=1");
  </script>
</body>
</html>
""".trimIndent()

private val RETURN_TO_APP_RESPONSE: ByteArray = (
    "HTTP/1.1 200 OK\r\n" +
        "Content-Type: text/html; charset=utf-8\r\n" +
        "Cache-Control: no-store\r\n" +
        "Connection: close\r\n" +
        "Content-Length: ${RETURN_TO_APP_HTML.toByteArray(Charsets.UTF_8).size}\r\n\r\n" +
        RETURN_TO_APP_HTML
    ).toByteArray(Charsets.UTF_8)

private val FRAGMENT_BRIDGE_HTML: String = """
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Returning to Orbitus</title>
  <style>
    body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0A0D14;color:#fff;font-family:system-ui,-apple-system,sans-serif;padding:24px;}
    .card{max-width:360px;width:100%;background:#141926;border:1px solid #252E42;border-radius:22px;padding:28px;text-align:center;}
    h1{font-size:18px;letter-spacing:2px;margin:0 0 8px;}
    p{font-size:14px;color:#94A3B8;margin:0 0 22px;line-height:1.5;}
    a.btn{display:inline-block;width:100%;box-sizing:border-box;background:#635BFF;color:#FFFFFF;font-weight:700;text-decoration:none;padding:14px 18px;border-radius:14px;letter-spacing:1px;font-size:13px;}
  </style>
</head>
<body>
  <div class="card">
    <h1>O R B I T U S</h1>
    <p>Finishing sign-in and opening Orbitus&hellip;</p>
    <a id="openBtn" class="btn" href="orbitus://auth-callback">OPEN ORBITUS &#8599;</a>
  </div>
  <script>
    (function(){
      var target = "orbitus://auth-callback" + (window.location.search || "") + (window.location.hash || "");
      var btn = document.getElementById("openBtn");
      if (btn) btn.setAttribute("href", target);
      window.location.replace(target);
    })();
  </script>
</body>
</html>
""".trimIndent()

private val FRAGMENT_BRIDGE_RESPONSE: ByteArray = (
    "HTTP/1.1 200 OK\r\n" +
        "Content-Type: text/html; charset=utf-8\r\n" +
        "Cache-Control: no-store\r\n" +
        "Connection: close\r\n" +
        "Content-Length: ${FRAGMENT_BRIDGE_HTML.toByteArray(Charsets.UTF_8).size}\r\n\r\n" +
        FRAGMENT_BRIDGE_HTML
    ).toByteArray(Charsets.UTF_8)
