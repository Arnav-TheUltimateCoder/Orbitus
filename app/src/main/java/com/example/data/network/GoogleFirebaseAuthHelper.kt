package com.example.data.network

import android.app.Activity
import android.content.Context
import android.content.ContextWrapper
import android.util.Log
import androidx.credentials.ClearCredentialStateRequest
import androidx.credentials.CredentialManager
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import androidx.credentials.exceptions.GetCredentialCancellationException
import androidx.credentials.exceptions.GetCredentialException
import androidx.credentials.exceptions.NoCredentialException
import com.example.data.config.OrbitusConfig
import com.google.android.gms.tasks.Task
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import com.google.android.libraries.identity.googleid.GoogleIdTokenParsingException
import com.google.firebase.Firebase
import com.google.firebase.auth.FirebaseUser
import com.google.firebase.auth.GoogleAuthProvider
import com.google.firebase.auth.auth
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.NonCancellable
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException

sealed class GoogleSignInResult {
    data class Success(
        val firebaseUser: FirebaseUser,
        val idToken: String,
        val expiresAtEpochSec: Long
    ) : GoogleSignInResult()

    data object Cancelled : GoogleSignInResult()
    data class Error(val message: String) : GoogleSignInResult()
}

tailrec fun Context?.findActivity(): Activity? = when (this) {
    is Activity -> this
    is ContextWrapper -> baseContext.findActivity()
    else -> null
}

object GoogleFirebaseAuthHelper {
    private const val TAG = "OrbitusGoogleAuth"

    suspend fun signInWithGoogleBottomSheet(context: Context): GoogleSignInResult {
        val activity = context.findActivity()
            ?: return GoogleSignInResult.Error("Unable to open Google account picker from this screen.")

        val webClientId = OrbitusConfig.resolveGoogleWebClientId(context)
        if (webClientId.isBlank()) {
            return GoogleSignInResult.Error(
                "Google Sign-In is missing a Web Client ID. Configure VITE_GOOGLE_WEB_CLIENT_ID in AI Studio Secrets or google-services.json."
            )
        }

        val credentialManager = CredentialManager.create(activity)
        val signInOption = GetSignInWithGoogleOption.Builder(serverClientId = webClientId).build()
        val request = GetCredentialRequest.Builder()
            .addCredentialOption(signInOption)
            .build()

        return try {
            val response = credentialManager.getCredential(
                context = activity,
                request = request
            )
            val credential = response.credential
            if (credential !is CustomCredential ||
                credential.type != GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL
            ) {
                return GoogleSignInResult.Error("Unsupported credential type returned by Google Sign-In.")
            }

            val googleIdToken = GoogleIdTokenCredential.createFrom(credential.data).idToken
            val authResult = Firebase.auth
                .signInWithCredential(GoogleAuthProvider.getCredential(googleIdToken, null))
                .awaitTask()

            val user = authResult.user ?: Firebase.auth.currentUser
                ?: return GoogleSignInResult.Error("Google sign-in succeeded without a Firebase user profile.")

            val tokenResult = user.getIdToken(false).awaitTask()
            val firebaseIdToken = tokenResult.token.orEmpty()
            if (firebaseIdToken.isBlank()) {
                return GoogleSignInResult.Error("Unable to retrieve Firebase ID token after Google sign-in.")
            }

            val expiresAtSec = tokenResult.expirationTimestamp.takeIf { it > 0L }
                ?: ((System.currentTimeMillis() / 1000L) + 3500L)

            GoogleSignInResult.Success(
                firebaseUser = user,
                idToken = firebaseIdToken,
                expiresAtEpochSec = expiresAtSec
            )
        } catch (e: GetCredentialCancellationException) {
            Log.w(TAG, "Google sign-in sheet dismissed by user", e)
            GoogleSignInResult.Cancelled
        } catch (e: NoCredentialException) {
            Log.w(TAG, "No Google credential available on device", e)
            GoogleSignInResult.Error(
                "No Google account is signed in on this device. Add one in Android Settings or sign in with your School Email."
            )
        } catch (e: GoogleIdTokenParsingException) {
            Log.e(TAG, "Failed to parse Google ID token credential", e)
            GoogleSignInResult.Error("Google sign-in returned an invalid ID token. Please try again.")
        } catch (e: GetCredentialException) {
            Log.e(TAG, "Credential Manager sign-in failed", e)
            GoogleSignInResult.Error(e.errorMessage?.toString() ?: "Google sign-in failed. Please try again.")
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Log.e(TAG, "Firebase Google sign-in failed", e)
            GoogleSignInResult.Error(e.localizedMessage ?: "Google sign-in failed. Please try again.")
        }
    }

    suspend fun fetchFreshFirebaseIdToken(forceRefresh: Boolean = false): Pair<String, Long>? {
        val user = Firebase.auth.currentUser ?: return null
        return try {
            val result = user.getIdToken(forceRefresh).awaitTask()
            val token = result.token.orEmpty()
            if (token.isBlank()) {
                null
            } else {
                val expiresAt = result.expirationTimestamp.takeIf { it > 0L }
                    ?: ((System.currentTimeMillis() / 1000L) + 3500L)
                token to expiresAt
            }
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            Log.w(TAG, "Unable to refresh Firebase ID token", e)
            null
        }
    }

    fun currentFirebaseUser(): FirebaseUser? = Firebase.auth.currentUser

    suspend fun signOutFirebaseAndCredentials(context: Context) {
        withContext(NonCancellable) {
            runCatching {
                CredentialManager.create(context).clearCredentialState(ClearCredentialStateRequest())
            }
            runCatching {
                Firebase.auth.signOut()
            }
        }
    }

    private suspend fun <T> Task<T>.awaitTask(): T = suspendCancellableCoroutine { cont ->
        addOnCompleteListener { task ->
            if (task.isCanceled) {
                cont.cancel()
            } else {
                val ex = task.exception
                if (ex != null) {
                    cont.resumeWithException(ex)
                } else {
                    cont.resume(task.result)
                }
            }
        }
    }
}
