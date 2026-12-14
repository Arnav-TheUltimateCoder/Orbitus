package com.example.data.local

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import androidx.datastore.preferences.core.Preferences
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.longPreferencesKey
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.example.data.model.OrbitusRole
import com.example.data.model.UserSession
import kotlinx.coroutines.flow.first
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

private val Context.sessionDataStore by preferencesDataStore(name = "orbitus_secure_session")

class SessionStorage(private val context: Context) {

    private object Keys {
        val ACCESS_TOKEN_ENC = stringPreferencesKey("access_token_enc")
        val REFRESH_TOKEN_ENC = stringPreferencesKey("refresh_token_enc")
        val EXPIRES_AT = longPreferencesKey("expires_at")
        val AUTH_PROVIDER = stringPreferencesKey("auth_provider")
        val USER_ID = stringPreferencesKey("user_id")
        val DB_USER_ID = stringPreferencesKey("db_user_id")
        val EMAIL = stringPreferencesKey("email")
        val FULL_NAME = stringPreferencesKey("full_name")
        val SCHOOL_ID = stringPreferencesKey("school_id")
        val ROLE = stringPreferencesKey("role")
        val SCHOOL_NAME = stringPreferencesKey("school_name")
        val SUBDOMAIN_SLUG = stringPreferencesKey("subdomain_slug")
        val SCHOOL_LOGO_URL = stringPreferencesKey("school_logo_url")
        val ROLL_NUMBER = stringPreferencesKey("roll_number")
        val CLASS_NAME = stringPreferencesKey("class_name")
        val SECTION_NAME = stringPreferencesKey("section_name")
    }

    private companion object {
        const val KEYSTORE_PROVIDER = "AndroidKeyStore"
        const val KEY_ALIAS = "orbitus_mobile_session_aes_key"
        const val TRANSFORMATION = "AES/GCM/NoPadding"
        const val GCM_IV_LENGTH = 12
        const val GCM_TAG_BITS = 128
    }

    suspend fun saveSession(session: UserSession) {
        val encryptedAccess = encrypt(session.accessToken)
        val encryptedRefresh = if (session.refreshToken.isNotBlank()) encrypt(session.refreshToken) else ""
        context.sessionDataStore.edit { prefs ->
            prefs[Keys.ACCESS_TOKEN_ENC] = encryptedAccess
            prefs[Keys.REFRESH_TOKEN_ENC] = encryptedRefresh
            prefs[Keys.EXPIRES_AT] = session.expiresAtEpochSec
            prefs[Keys.AUTH_PROVIDER] = session.authProvider.ifBlank { "supabase" }
            prefs[Keys.USER_ID] = session.userId
            prefs[Keys.DB_USER_ID] = session.dbUserId
            prefs[Keys.EMAIL] = session.email
            prefs[Keys.FULL_NAME] = session.fullName
            prefs[Keys.SCHOOL_ID] = session.schoolId
            prefs[Keys.ROLE] = session.role.apiValue
            prefs[Keys.SCHOOL_NAME] = session.schoolName
            prefs[Keys.SUBDOMAIN_SLUG] = session.subdomainSlug
            prefs[Keys.SCHOOL_LOGO_URL] = session.schoolLogoUrl
            prefs[Keys.ROLL_NUMBER] = session.rollNumber
            prefs[Keys.CLASS_NAME] = session.className
            prefs[Keys.SECTION_NAME] = session.sectionName
        }
    }

    suspend fun loadSession(): UserSession? {
        val prefs: Preferences = context.sessionDataStore.data.first()
        val encryptedAccess = prefs[Keys.ACCESS_TOKEN_ENC] ?: return null
        val accessToken = decrypt(encryptedAccess) ?: return null
        if (accessToken.isBlank()) return null

        val refreshToken = prefs[Keys.REFRESH_TOKEN_ENC]
            ?.takeIf { it.isNotBlank() }
            ?.let { decrypt(it) }
            .orEmpty()

        return UserSession(
            accessToken = accessToken,
            refreshToken = refreshToken,
            expiresAtEpochSec = prefs[Keys.EXPIRES_AT] ?: 0L,
            authProvider = prefs[Keys.AUTH_PROVIDER]?.ifBlank { "supabase" } ?: "supabase",
            userId = prefs[Keys.USER_ID].orEmpty(),
            dbUserId = prefs[Keys.DB_USER_ID].orEmpty(),
            email = prefs[Keys.EMAIL].orEmpty(),
            fullName = prefs[Keys.FULL_NAME].orEmpty(),
            schoolId = prefs[Keys.SCHOOL_ID].orEmpty(),
            role = OrbitusRole.fromApiValue(prefs[Keys.ROLE]),
            schoolName = prefs[Keys.SCHOOL_NAME] ?: "Orbitus Campus",
            subdomainSlug = prefs[Keys.SUBDOMAIN_SLUG].orEmpty(),
            schoolLogoUrl = prefs[Keys.SCHOOL_LOGO_URL].orEmpty(),
            rollNumber = prefs[Keys.ROLL_NUMBER].orEmpty(),
            className = prefs[Keys.CLASS_NAME].orEmpty(),
            sectionName = prefs[Keys.SECTION_NAME].orEmpty()
        )
    }

    suspend fun clearSession() {
        context.sessionDataStore.edit { it.clear() }
    }

    private fun getOrCreateKey(): SecretKey {
        val keyStore = KeyStore.getInstance(KEYSTORE_PROVIDER).apply { load(null) }
        val existing = keyStore.getKey(KEY_ALIAS, null) as? SecretKey
        if (existing != null) return existing

        val generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, KEYSTORE_PROVIDER)
        val spec = KeyGenParameterSpec.Builder(
            KEY_ALIAS,
            KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT
        )
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .setKeySize(256)
            .build()
        generator.init(spec)
        return generator.generateKey()
    }

    private fun encrypt(plainText: String): String {
        val cipher = Cipher.getInstance(TRANSFORMATION)
        cipher.init(Cipher.ENCRYPT_MODE, getOrCreateKey())
        val iv = cipher.iv
        val cipherBytes = cipher.doFinal(plainText.toByteArray(Charsets.UTF_8))
        val combined = ByteArray(iv.size + cipherBytes.size)
        System.arraycopy(iv, 0, combined, 0, iv.size)
        System.arraycopy(cipherBytes, 0, combined, iv.size, cipherBytes.size)
        return Base64.encodeToString(combined, Base64.NO_WRAP)
    }

    private fun decrypt(encoded: String): String? {
        return try {
            val combined = Base64.decode(encoded, Base64.NO_WRAP)
            if (combined.size <= GCM_IV_LENGTH) return null
            val iv = combined.copyOfRange(0, GCM_IV_LENGTH)
            val cipherBytes = combined.copyOfRange(GCM_IV_LENGTH, combined.size)
            val cipher = Cipher.getInstance(TRANSFORMATION)
            cipher.init(Cipher.DECRYPT_MODE, getOrCreateKey(), GCMParameterSpec(GCM_TAG_BITS, iv))
            String(cipher.doFinal(cipherBytes), Charsets.UTF_8)
        } catch (_: Exception) {
            null
        }
    }
}
