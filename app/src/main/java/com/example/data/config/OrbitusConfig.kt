package com.example.data.config

import android.content.Context
import com.example.BuildConfig
import com.example.R

object OrbitusConfig {
    private const val DEFAULT_API_BASE_URL = "https://orbitus.study"
    const val OAUTH_REDIRECT_URI = "orbitus://auth-callback"

    val supabaseUrl: String
        get() = sanitizeUrl(BuildConfig.VITE_SUPABASE_URL)

    val supabaseAnonKey: String
        get() = BuildConfig.VITE_SUPABASE_ANON_KEY.trim()
            .takeUnless { it.isBlank() || it == "YOUR_SUPABASE_ANON_KEY" }
            .orEmpty()

    val apiBaseUrl: String
        get() {
            val raw = sanitizeUrl(BuildConfig.VITE_API_BASE_URL)
            return if (raw.isBlank() || raw.contains("YOUR_")) DEFAULT_API_BASE_URL else raw
        }

    val registerSchoolUrl: String
        get() = "$apiBaseUrl/register"

    val privacyPolicyUrl: String
        get() = "$apiBaseUrl/privacy"

    val termsOfServiceUrl: String
        get() = "$apiBaseUrl/terms"

    val supportUrl: String
        get() = "$apiBaseUrl/support"

    /**
     * Store-safe production gate: sandbox demo shortcuts are always disabled in release builds.
     */
    val isDevMode: Boolean
        get() = false

    val pilotDemoPassword: String
        get() = ""

    val googleWebClientIdOverride: String
        get() = BuildConfig.VITE_GOOGLE_WEB_CLIENT_ID.trim()
            .takeUnless { it.isBlank() || it == "YOUR_GOOGLE_WEB_CLIENT_ID" }
            .orEmpty()

    fun resolveGoogleWebClientId(context: Context): String {
        if (googleWebClientIdOverride.isNotBlank()) return googleWebClientIdOverride
        return runCatching { context.getString(R.string.default_web_client_id).trim() }
            .getOrDefault("")
    }

    val isSupabaseConfigured: Boolean
        get() = supabaseUrl.startsWith("https://") &&
            !supabaseUrl.contains("YOUR_SUPABASE_URL") &&
            supabaseAnonKey.isNotBlank()

    private fun sanitizeUrl(raw: String?): String {
        val trimmed = raw?.trim().orEmpty().trimEnd('/')
        return if (trimmed.startsWith("https://")) trimmed else ""
    }

    fun isSafeExternalUrl(url: String?): Boolean {
        if (url.isNullOrBlank()) return false
        val normalized = url.trim().lowercase()
        return normalized.startsWith("https://") || normalized.startsWith("upi://")
    }
}
