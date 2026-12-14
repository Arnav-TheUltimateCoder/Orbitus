package com.example.ui

import android.app.Application
import android.content.Context
import android.net.Uri
import android.util.Base64
import android.util.Log
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.ai.OrbAiService
import com.example.data.config.OrbitusConfig
import com.example.data.local.OrbitusDatabase
import com.example.data.local.OutboxMutationEntity
import com.example.data.local.SessionStorage
import com.example.data.model.AccountingOverview
import com.example.data.model.ApiResult
import com.example.data.model.AppointmentRecord
import com.example.data.model.ApprovalItem
import com.example.data.model.AssignmentItem
import com.example.data.model.AttendanceStatus
import com.example.data.model.AttendanceStudentRow
import com.example.data.model.BoardingStudentItem
import com.example.data.model.BusRouteInfo
import com.example.data.model.ConnectionState
import com.example.data.model.DashboardSummary
import com.example.data.model.IncidentRecord
import com.example.data.model.InvoiceRecord
import com.example.data.model.LibraryBook
import com.example.data.model.NoticeItem
import com.example.data.model.OrbAiMessage
import com.example.data.model.OrbitusRole
import com.example.data.model.QuizItem
import com.example.data.model.StaffMember
import com.example.data.model.StudentAttendanceSummary
import com.example.data.model.StudentRecord
import com.example.data.model.StudentServiceRecord
import com.example.data.model.TeacherScheduleItem
import com.example.data.model.TelemetryPing
import com.example.data.model.UserSession
import com.example.data.model.VisitorRecord
import com.example.data.network.ConnectivityObserver
import com.example.data.network.GoogleFirebaseAuthHelper
import com.example.data.network.GoogleSignInResult
import com.example.data.network.OAuthLoopbackServer
import com.example.data.network.OrbitusApiClient
import com.example.data.repository.OrbitusRepository
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.TimeoutCancellationException
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asSharedFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import java.net.URLDecoder
import java.net.URLEncoder
import java.security.MessageDigest
import java.security.SecureRandom
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.UUID

sealed class SessionUiState {
    data object Bootstrapping : SessionUiState()
    data object Unauthenticated : SessionUiState()
    data class Authenticated(val session: UserSession) : SessionUiState()
}

data class SnackbarNotice(
    val message: String,
    val isError: Boolean = false
)

data class OrbitusAppState(
    val isLoadingHome: Boolean = false,
    val isLoadingStudents: Boolean = false,
    val isLoadingNotices: Boolean = false,
    val isLoadingAttendance: Boolean = false,
    val isLoadingVisitors: Boolean = false,
    val isLoadingAppointments: Boolean = false,
    val isLoadingAccounting: Boolean = false,
    val isLoadingPayments: Boolean = false,
    val isLoadingOperations: Boolean = false,
    val isLoadingAcademics: Boolean = false,
    val isLoadingTransport: Boolean = false,
    val isSubmittingAction: Boolean = false,
    val isSyncingOutbox: Boolean = false,

    // Auth UI
    val authLoading: Boolean = false,
    val activeOAuthProvider: String? = null,
    val otpSentToEmail: String? = null,
    val otpVerifiedSuccess: Boolean = false,
    val otpErrorTick: Int = 0,
    val authError: String? = null,

    // Admin & Operations Hub
    val dashboardSummary: DashboardSummary = DashboardSummary(),
    val students: List<StudentRecord> = emptyList(),
    val notices: List<NoticeItem> = emptyList(),
    val approvals: List<ApprovalItem> = emptyList(),
    val staffDirectory: List<StaffMember> = emptyList(),
    val libraryBooks: List<LibraryBook> = emptyList(),

    // Teacher & Academics
    val teacherSchedule: List<TeacherScheduleItem> = emptyList(),
    val attendanceDate: String = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date()),
    val attendanceClass: String = "",
    val attendanceSection: String = "",
    val attendanceSealed: Boolean = false,
    val attendanceRows: List<AttendanceStudentRow> = emptyList(),
    val quizzes: List<QuizItem> = emptyList(),
    val assignments: List<AssignmentItem> = emptyList(),

    // Reception & Admissions
    val visitors: List<VisitorRecord> = emptyList(),
    val appointments: List<AppointmentRecord> = emptyList(),

    // Accounting
    val accountingOverview: AccountingOverview = AccountingOverview(),

    // Student & Parent
    val myInvoices: List<InvoiceRecord> = emptyList(),
    val studentAttendance: StudentAttendanceSummary = StudentAttendanceSummary(),
    val studentServices: List<StudentServiceRecord> = emptyList(),

    // Driver & Transport
    val transportRoutes: List<BusRouteInfo> = emptyList(),
    val selectedRouteId: String = "",
    val boardingStudents: List<BoardingStudentItem> = emptyList(),
    val isBroadcastingGps: Boolean = false,
    val gpsPingCount: Int = 0,
    val routeDelayMinutes: Int = 0,
    val lastTelemetryPing: TelemetryPing? = null,
    val incidents: List<IncidentRecord> = emptyList(),

    // OrbAI Mobile Drawer
    val orbAiMessages: List<OrbAiMessage> = emptyList(),
    val orbAiProvider: String = "Gemini",
    val orbAiPersona: String = "General Assistant",
    val orbAiDeepThink: Boolean = false,
    val orbAiWebSearch: Boolean = false,
    val orbAiLoading: Boolean = false
)

class OrbitusViewModel(application: Application) : AndroidViewModel(application) {

    private val connectivityObserver = ConnectivityObserver(application)
    private val database = OrbitusDatabase.getInstance(application)
    private val repository = OrbitusRepository(
        api = OrbitusApiClient(),
        sessionStorage = SessionStorage(application),
        outboxDao = database.outboxDao(),
        connectivityObserver = connectivityObserver
    )
    private val orbAiService = OrbAiService()

    private val _sessionState = MutableStateFlow<SessionUiState>(SessionUiState.Bootstrapping)
    val sessionState: StateFlow<SessionUiState> = _sessionState.asStateFlow()

    private val _connectionState = MutableStateFlow(ConnectionState.WAKING_SERVER)
    val connectionState: StateFlow<ConnectionState> = _connectionState.asStateFlow()

    private val _uiState = MutableStateFlow(OrbitusAppState())
    val uiState: StateFlow<OrbitusAppState> = _uiState.asStateFlow()

    private val _snackbar = MutableSharedFlow<SnackbarNotice>(extraBufferCapacity = 8)
    val snackbar: SharedFlow<SnackbarNotice> = _snackbar.asSharedFlow()

    @Volatile
    private var pendingPkceVerifier: String? = null

    private val oauthLoopbackServer = OAuthLoopbackServer()

    val isOnline: StateFlow<Boolean> = repository.isOnline
    val pendingOutbox: StateFlow<List<OutboxMutationEntity>> = repository.pendingOutboxItems
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())
    val pendingOutboxCount: StateFlow<Int> = repository.pendingOutboxCount
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), 0)

    init {
        bootstrapSession()
        observeConnectivityAndFlush()
        startHealthPollLoop()
    }

    private fun currentToken(): String? =
        (sessionState.value as? SessionUiState.Authenticated)?.session?.accessToken

    private fun bootstrapSession() {
        viewModelScope.launch {
            val restored = repository.restoreSession()
            if (restored != null) {
                _sessionState.value = SessionUiState.Authenticated(restored)
                loadInitialRoleData(restored)
                flushOutboxInternal(silent = true)
            } else {
                _sessionState.value = SessionUiState.Unauthenticated
            }
        }
    }

    private fun observeConnectivityAndFlush() {
        viewModelScope.launch {
            repository.isOnline.collectLatest { online ->
                if (!online) {
                    _connectionState.value = ConnectionState.OFFLINE
                } else {
                    _connectionState.value = ConnectionState.WAKING_SERVER
                    val healthy = repository.pingServerHealth()
                    _connectionState.value = if (healthy) ConnectionState.ONLINE_SYNCED else ConnectionState.OFFLINE
                    if (healthy && currentToken() != null) {
                        flushOutboxInternal(silent = false)
                    }
                }
            }
        }
    }

    private fun startHealthPollLoop() {
        viewModelScope.launch {
            while (isActive) {
                if (repository.isOnline.value) {
                    val healthy = repository.pingServerHealth()
                    _connectionState.value = if (healthy) ConnectionState.ONLINE_SYNCED else ConnectionState.WAKING_SERVER
                    if (healthy && currentToken() != null && pendingOutboxCount.value > 0) {
                        flushOutboxInternal(silent = true)
                    }
                } else {
                    _connectionState.value = ConnectionState.OFFLINE
                }
                delay(30_000L)
            }
        }
    }

    // -------------------------------------------------------------------------
    // Authentication
    // -------------------------------------------------------------------------

    fun signInWithPassword(email: String, password: String) {
        if (email.isBlank() || password.isBlank()) {
            _uiState.update { it.copy(authError = "Enter both email and password.") }
            return
        }
        viewModelScope.launch {
            _uiState.update { it.copy(authLoading = true, authError = null) }
            when (val res = repository.signInWithPassword(email, password)) {
                is ApiResult.Success -> {
                    _uiState.update { it.copy(authLoading = false, authError = null, otpSentToEmail = null) }
                    _sessionState.value = SessionUiState.Authenticated(res.data)
                    emitNotice("Signed in to ${res.data.schoolName}")
                    loadInitialRoleData(res.data)
                    flushOutboxInternal(silent = true)
                }
                is ApiResult.Error -> {
                    _uiState.update { it.copy(authLoading = false, authError = res.message) }
                    emitNotice(res.message, isError = true)
                }
                is ApiResult.QueuedOffline -> {
                    _uiState.update { it.copy(authLoading = false, authError = "Login requires an internet connection.") }
                }
            }
        }
    }

    fun activateAccount(email: String, fullName: String, password: String) {
        if (email.isBlank() || !email.contains("@") || fullName.isBlank() || password.length < 6) {
            _uiState.update {
                it.copy(authError = "Enter your school email, full name, and a password (6+ characters).")
            }
            return
        }
        viewModelScope.launch {
            _uiState.update { it.copy(authLoading = true, authError = null) }
            when (val res = repository.signUpWithPassword(email, fullName, password)) {
                is ApiResult.Success -> {
                    val session = res.data
                    if (session != null) {
                        _uiState.update { it.copy(authLoading = false, authError = null, otpSentToEmail = null) }
                        _sessionState.value = SessionUiState.Authenticated(session)
                        emitNotice("Welcome to ${session.schoolName}")
                        loadInitialRoleData(session)
                        flushOutboxInternal(silent = true)
                    } else {
                        _uiState.update {
                            it.copy(
                                authLoading = false,
                                authError = null,
                                otpSentToEmail = email.trim()
                            )
                        }
                        emitNotice("Account created! Check your email for your verification code.")
                    }
                }
                is ApiResult.Error -> {
                    _uiState.update { it.copy(authLoading = false, authError = res.message) }
                    emitNotice(res.message, isError = true)
                }
                is ApiResult.QueuedOffline -> {
                    _uiState.update { it.copy(authLoading = false, authError = "Activation requires an internet connection.") }
                }
            }
        }
    }

    fun sendEmailOtp(email: String) {
        if (email.isBlank() || !email.contains("@")) {
            _uiState.update { it.copy(authError = "Enter a valid school email address.") }
            return
        }
        viewModelScope.launch {
            _uiState.update { it.copy(authLoading = true, authError = null, otpVerifiedSuccess = false) }
            when (val res = repository.sendEmailOtp(email)) {
                is ApiResult.Success -> {
                    _uiState.update {
                        it.copy(
                            authLoading = false,
                            otpSentToEmail = email.trim(),
                            otpVerifiedSuccess = false,
                            authError = null
                        )
                    }
                    emitNotice(res.data)
                }
                is ApiResult.Error -> {
                    _uiState.update { it.copy(authLoading = false, authError = res.message) }
                    emitNotice(res.message, isError = true)
                }
                is ApiResult.QueuedOffline -> {
                    _uiState.update { it.copy(authLoading = false) }
                }
            }
        }
    }

    fun verifyEmailOtp(email: String, otp: String) {
        if (email.isBlank() || otp.trim().length < 6) {
            _uiState.update {
                it.copy(
                    authError = "Enter the 6-digit verification code sent to your email.",
                    otpErrorTick = it.otpErrorTick + 1
                )
            }
            return
        }
        viewModelScope.launch {
            _uiState.update { it.copy(authLoading = true, authError = null, otpVerifiedSuccess = false) }
            when (val res = repository.verifyEmailOtp(email, otp)) {
                is ApiResult.Success -> {
                    _uiState.update { it.copy(authLoading = false, authError = null, otpVerifiedSuccess = true) }
                    delay(250L)
                    _uiState.update { it.copy(otpSentToEmail = null, otpVerifiedSuccess = false) }
                    _sessionState.value = SessionUiState.Authenticated(res.data)
                    emitNotice("Signed in to ${res.data.schoolName}")
                    loadInitialRoleData(res.data)
                    flushOutboxInternal(silent = true)
                }
                is ApiResult.Error -> {
                    _uiState.update {
                        it.copy(
                            authLoading = false,
                            authError = res.message,
                            otpErrorTick = it.otpErrorTick + 1
                        )
                    }
                    emitNotice(res.message, isError = true)
                }
                is ApiResult.QueuedOffline -> {
                    _uiState.update { it.copy(authLoading = false) }
                }
            }
        }
    }

    fun resetOtpFlow() {
        _uiState.update { it.copy(otpSentToEmail = null, otpVerifiedSuccess = false, authError = null) }
    }

    fun signInWithGoogleNative(context: Context) {
        viewModelScope.launch {
            _uiState.update { it.copy(authLoading = true, activeOAuthProvider = "google", authError = null) }
            when (val googleResult = GoogleFirebaseAuthHelper.signInWithGoogleBottomSheet(context)) {
                is GoogleSignInResult.Success -> {
                    when (
                        val sessionRes = repository.completeFirebaseGoogleSignIn(
                            firebaseUser = googleResult.firebaseUser,
                            firebaseIdToken = googleResult.idToken,
                            expiresAtEpochSec = googleResult.expiresAtEpochSec
                        )
                    ) {
                        is ApiResult.Success -> {
                            _uiState.update {
                                it.copy(
                                    authLoading = false,
                                    activeOAuthProvider = null,
                                    authError = null,
                                    otpSentToEmail = null
                                )
                            }
                            _sessionState.value = SessionUiState.Authenticated(sessionRes.data)
                            emitNotice("Signed in to ${sessionRes.data.schoolName}")
                            loadInitialRoleData(sessionRes.data)
                            flushOutboxInternal(silent = true)
                        }
                        is ApiResult.Error -> {
                            _uiState.update {
                                it.copy(
                                    authLoading = false,
                                    activeOAuthProvider = null,
                                    authError = sessionRes.message
                                )
                            }
                            emitNotice(sessionRes.message, isError = true)
                        }
                        is ApiResult.QueuedOffline -> {
                            _uiState.update {
                                it.copy(
                                    authLoading = false,
                                    activeOAuthProvider = null,
                                    authError = "Google sign-in requires an internet connection."
                                )
                            }
                        }
                    }
                }
                GoogleSignInResult.Cancelled -> {
                    _uiState.update { it.copy(authLoading = false, activeOAuthProvider = null) }
                }
                is GoogleSignInResult.Error -> {
                    _uiState.update {
                        it.copy(
                            authLoading = false,
                            activeOAuthProvider = null,
                            authError = googleResult.message
                        )
                    }
                    emitNotice(googleResult.message, isError = true)
                }
            }
        }
    }

    fun prepareOAuthLaunchUrl(provider: String): String? {
        val normalized = provider.trim().lowercase(Locale.US)
        if (normalized != "azure") return null
        if (!OrbitusConfig.isSupabaseConfigured) {
            val msg = "Supabase credentials not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in AI Studio Secrets."
            _uiState.update { it.copy(authError = msg) }
            emitNotice(msg, isError = true)
            return null
        }

        val verifierBytes = ByteArray(48)
        SecureRandom().nextBytes(verifierBytes)
        val verifier = Base64.encodeToString(
            verifierBytes,
            Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING
        )
        pendingPkceVerifier = verifier

        val challengeBytes = MessageDigest.getInstance("SHA-256").digest(verifier.toByteArray(Charsets.US_ASCII))
        val challenge = Base64.encodeToString(
            challengeBytes,
            Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING
        )

        val encodedRedirect = URLEncoder.encode(OrbitusConfig.OAUTH_REDIRECT_URI, "UTF-8")
        val extraScopes = if (normalized == "azure") "&scopes=email%20profile" else ""
        _uiState.update { it.copy(authError = null, activeOAuthProvider = normalized) }

        // Start loopback-only (127.0.0.1:3000) catcher in case Supabase falls back to default Site URL http://localhost:3000
        oauthLoopbackServer.start(viewModelScope) { loopbackUri ->
            handleOAuthCallback(loopbackUri, fromLoopback = true)
        }

        return "${OrbitusConfig.supabaseUrl}/auth/v1/authorize" +
            "?provider=$normalized" +
            "&redirect_to=$encodedRedirect" +
            "&code_challenge=$challenge" +
            "&code_challenge_method=s256" +
            extraScopes
    }

    fun handleOAuthCallback(uri: Uri, fromLoopback: Boolean = false) {
        val isCustomScheme = uri.scheme == "orbitus" && uri.host == "auth-callback"
        val isLoopbackHost = fromLoopback && (uri.host == "localhost" || uri.host == "127.0.0.1")
        if (!isCustomScheme && !isLoopbackHost) return

        // Ignore return-to-app foreground ping sent after the loopback catcher already started code exchange
        if (isCustomScheme && uri.getQueryParameter("completed") == "1") {
            return
        }

        oauthLoopbackServer.stop()

        val fragmentParams = parseQueryStyleParams(uri.encodedFragment)
        val errorDesc = uri.getQueryParameter("error_description")
            ?: fragmentParams["error_description"]
            ?: uri.getQueryParameter("error")
            ?: fragmentParams["error"]

        if (!errorDesc.isNullOrBlank()) {
            pendingPkceVerifier = null
            _uiState.update {
                it.copy(authLoading = false, activeOAuthProvider = null, authError = errorDesc)
            }
            emitNotice(errorDesc, isError = true)
            return
        }

        val authCode = uri.getQueryParameter("code") ?: fragmentParams["code"]
        val accessToken = fragmentParams["access_token"] ?: uri.getQueryParameter("access_token")
        val refreshToken = fragmentParams["refresh_token"] ?: uri.getQueryParameter("refresh_token").orEmpty()
        val expiresIn = (fragmentParams["expires_in"] ?: uri.getQueryParameter("expires_in"))?.toLongOrNull() ?: 3600L

        val verifier = pendingPkceVerifier
        if (verifier == null && accessToken.isNullOrBlank() && _sessionState.value is SessionUiState.Authenticated) {
            return
        }
        pendingPkceVerifier = null

        viewModelScope.launch {
            _uiState.update { it.copy(authLoading = true, authError = null) }
            val result = when {
                !authCode.isNullOrBlank() && !verifier.isNullOrBlank() ->
                    repository.completeOAuthWithCode(authCode, verifier)
                !accessToken.isNullOrBlank() ->
                    repository.completeOAuthWithTokens(
                        accessToken = accessToken,
                        refreshToken = refreshToken,
                        expiresAtEpochSec = (System.currentTimeMillis() / 1000L) + expiresIn
                    )
                else -> ApiResult.Error(null, "Sign-in callback did not include a valid authorization code. Please try again.")
            }

            when (result) {
                is ApiResult.Success -> {
                    _uiState.update {
                        it.copy(authLoading = false, activeOAuthProvider = null, authError = null, otpSentToEmail = null)
                    }
                    _sessionState.value = SessionUiState.Authenticated(result.data)
                    emitNotice("Signed in to ${result.data.schoolName}")
                    loadInitialRoleData(result.data)
                    flushOutboxInternal(silent = true)
                }
                is ApiResult.Error -> {
                    _uiState.update {
                        it.copy(authLoading = false, activeOAuthProvider = null, authError = result.message)
                    }
                    emitNotice(result.message, isError = true)
                }
                is ApiResult.QueuedOffline -> {
                    _uiState.update {
                        it.copy(authLoading = false, activeOAuthProvider = null, authError = "OAuth sign-in requires an internet connection.")
                    }
                }
            }
        }
    }

    fun signInWithSandboxDemo(email: String) {
        if (!OrbitusConfig.isDevMode) return
        val demoPassword = OrbitusConfig.pilotDemoPassword
        if (demoPassword.isBlank()) {
            _uiState.update {
                it.copy(
                    authError = "Set VITE_PILOT_DEMO_PASSWORD in AI Studio Secrets for one-tap sandbox login, or enter the password above."
                )
            }
            return
        }
        signInWithPassword(email, demoPassword)
    }

    private fun parseQueryStyleParams(raw: String?): Map<String, String> {
        if (raw.isNullOrBlank()) return emptyMap()
        return raw.split("&")
            .mapNotNull { part ->
                val idx = part.indexOf('=')
                if (idx <= 0) return@mapNotNull null
                val key = runCatching { URLDecoder.decode(part.substring(0, idx), "UTF-8") }.getOrDefault(part.substring(0, idx))
                val value = runCatching { URLDecoder.decode(part.substring(idx + 1), "UTF-8") }.getOrDefault(part.substring(idx + 1))
                key to value
            }
            .toMap()
    }

    fun signOut() {
        val activeSession = (sessionState.value as? SessionUiState.Authenticated)?.session
        val token = activeSession?.accessToken.orEmpty()
        val provider = activeSession?.authProvider ?: "supabase"
        pendingPkceVerifier = null
        oauthLoopbackServer.stop()
        viewModelScope.launch {
            repository.signOut(token, provider, getApplication())
            _uiState.value = OrbitusAppState()
            _sessionState.value = SessionUiState.Unauthenticated
            emitNotice("You're signed out")
        }
    }

    // -------------------------------------------------------------------------
    // Outbox Sync
    // -------------------------------------------------------------------------

    fun triggerManualSync() {
        viewModelScope.launch { flushOutboxInternal(silent = false) }
    }

    private suspend fun flushOutboxInternal(silent: Boolean) {
        val activeSession = (sessionState.value as? SessionUiState.Authenticated)?.session ?: return
        val freshSession = repository.resolveFreshSession(activeSession)
        if (freshSession != activeSession) {
            _sessionState.value = SessionUiState.Authenticated(freshSession)
        }
        val token = freshSession.accessToken
        if (pendingOutboxCount.value == 0) {
            if (!silent) emitNotice("Everything is up to date")
            return
        }
        _uiState.update { it.copy(isSyncingOutbox = true) }
        when (val res = repository.flushOutboxWithBackoff(token)) {
            is ApiResult.Success -> {
                _uiState.update { it.copy(isSyncingOutbox = false) }
                if (res.data > 0) {
                    emitNotice("Synced ${res.data} saved ${if (res.data == 1) "update" else "updates"}")
                }
            }
            is ApiResult.Error -> {
                _uiState.update { it.copy(isSyncingOutbox = false) }
                if (!silent) emitNotice(res.message, isError = true)
            }
            is ApiResult.QueuedOffline -> {
                _uiState.update { it.copy(isSyncingOutbox = false) }
            }
        }
    }

    // -------------------------------------------------------------------------
    // Role Initial Data Hydration
    // -------------------------------------------------------------------------

    fun loadInitialRoleData(session: UserSession) {
        when (session.role) {
            OrbitusRole.ADMIN -> {
                refreshDashboardSummary()
                refreshStudents()
                refreshNotices()
                refreshOperationsHub()
                refreshTransportRoutes()
                refreshAccounting()
            }
            OrbitusRole.TEACHER -> {
                refreshTeacherSchedule()
                refreshAttendance()
                refreshAcademics()
                refreshNotices()
            }
            OrbitusRole.RECEPTIONIST, OrbitusRole.ADMISSIONS_OFFICER -> {
                refreshVisitors()
                refreshAppointments()
                refreshStudents()
            }
            OrbitusRole.ACCOUNTANT -> {
                refreshAccounting()
            }
            OrbitusRole.STUDENT -> {
                refreshStudentAttendance()
                refreshTeacherSchedule()
                refreshAcademics()
                refreshLibrary()
                refreshNotices()
                refreshStudentServices()
                refreshMyPayments()
                refreshTransportRoutes()
            }
            OrbitusRole.PARENT -> {
                refreshStudentAttendance()
                refreshTeacherSchedule()
                refreshTransportRoutes()
                refreshMyPayments()
                refreshNotices()
                refreshAppointments()
            }
            OrbitusRole.DRIVER -> {
                refreshTransportRoutes()
                refreshIncidents()
            }
        }
    }

    // -------------------------------------------------------------------------
    // Admin, Students, Notices & Operations Hub
    // -------------------------------------------------------------------------

    fun refreshDashboardSummary() {
        val token = currentToken() ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isLoadingHome = true) }
            handleReadResult(repository.getDashboardSummary(token)) { data ->
                _uiState.update { it.copy(dashboardSummary = data) }
            }
            _uiState.update { it.copy(isLoadingHome = false) }
        }
    }

    fun refreshStudents(search: String = "", classFilter: String = "", sectionFilter: String = "") {
        val token = currentToken() ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isLoadingStudents = true) }
            handleReadResult(repository.getStudents(token, search, classFilter, sectionFilter)) { list ->
                _uiState.update { it.copy(students = list) }
            }
            _uiState.update { it.copy(isLoadingStudents = false) }
        }
    }

    fun admitStudent(
        fullName: String,
        className: String,
        section: String,
        rollNumber: String,
        guardianName: String,
        guardianPhone: String,
        email: String,
        vaultDocs: List<String> = emptyList(),
        onDone: () -> Unit = {}
    ) {
        val token = currentToken() ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isSubmittingAction = true) }
            handleWriteResult(
                repository.admitStudent(token, fullName, className, section, rollNumber, guardianName, guardianPhone, email, vaultDocs)
            ) {
                refreshStudents()
                onDone()
            }
            _uiState.update { it.copy(isSubmittingAction = false) }
        }
    }

    fun transferStudentDivision(
        studentId: String,
        newClassName: String,
        newSection: String,
        reason: String,
        onDone: () -> Unit = {}
    ) {
        val token = currentToken() ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isSubmittingAction = true) }
            handleWriteResult(repository.transferStudentDivision(token, studentId, newClassName, newSection, reason)) {
                refreshStudents()
                onDone()
            }
            _uiState.update { it.copy(isSubmittingAction = false) }
        }
    }

    fun withdrawStudent(studentId: String, reason: String, onDone: () -> Unit = {}) {
        val token = currentToken() ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isSubmittingAction = true) }
            handleWriteResult(repository.withdrawStudent(token, studentId, reason)) {
                refreshStudents()
                onDone()
            }
            _uiState.update { it.copy(isSubmittingAction = false) }
        }
    }

    fun refreshNotices() {
        val token = currentToken() ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isLoadingNotices = true) }
            handleReadResult(repository.getNotices(token)) { list ->
                _uiState.update { it.copy(notices = list) }
            }
            _uiState.update { it.copy(isLoadingNotices = false) }
        }
    }

    fun publishNotice(
        title: String,
        content: String,
        category: String,
        priority: String,
        targetRoles: List<String>,
        onDone: () -> Unit = {}
    ) {
        val token = currentToken() ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isSubmittingAction = true) }
            handleWriteResult(repository.createNotice(token, title, content, category, priority, targetRoles)) {
                refreshNotices()
                onDone()
            }
            _uiState.update { it.copy(isSubmittingAction = false) }
        }
    }

    fun refreshOperationsHub() {
        val token = currentToken() ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isLoadingOperations = true) }
            when (val appr = repository.getApprovals(token)) {
                is ApiResult.Success -> _uiState.update { it.copy(approvals = appr.data) }
                else -> Unit
            }
            when (val inc = repository.getIncidents(token)) {
                is ApiResult.Success -> _uiState.update { it.copy(incidents = inc.data) }
                else -> Unit
            }
            when (val stf = repository.getStaffDirectory(token)) {
                is ApiResult.Success -> _uiState.update { it.copy(staffDirectory = stf.data) }
                else -> Unit
            }
            when (val lib = repository.getLibraryCatalogue(token)) {
                is ApiResult.Success -> _uiState.update { it.copy(libraryBooks = lib.data) }
                else -> Unit
            }
            _uiState.update { it.copy(isLoadingOperations = false) }
        }
    }

    fun resolveApproval(approvalId: String, decision: String) {
        val token = currentToken() ?: return
        viewModelScope.launch {
            handleWriteResult(repository.resolveApproval(token, approvalId, decision)) {
                refreshOperationsHub()
            }
        }
    }

    fun refreshLibrary() {
        val token = currentToken() ?: return
        viewModelScope.launch {
            when (val lib = repository.getLibraryCatalogue(token)) {
                is ApiResult.Success -> _uiState.update { it.copy(libraryBooks = lib.data) }
                else -> Unit
            }
        }
    }

    fun addLibraryBook(
        title: String,
        author: String,
        isbn: String,
        rackNumber: String,
        copies: Int,
        onDone: () -> Unit = {}
    ) {
        val token = currentToken() ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isSubmittingAction = true) }
            handleWriteResult(repository.addLibraryBook(token, title, author, isbn, rackNumber, copies)) {
                refreshLibrary()
                onDone()
            }
            _uiState.update { it.copy(isSubmittingAction = false) }
        }
    }

    fun issueOrReturnLibraryBook(
        book: LibraryBook,
        action: String,
        borrowerName: String = "",
        dueDate: String = "",
        onDone: () -> Unit = {}
    ) {
        val token = currentToken() ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isSubmittingAction = true) }
            handleWriteResult(
                repository.issueOrReturnBook(
                    token = token,
                    bookId = book.id,
                    bookTitle = book.title,
                    action = action,
                    borrowerName = borrowerName,
                    dueDate = dueDate
                )
            ) {
                refreshLibrary()
                onDone()
            }
            _uiState.update { it.copy(isSubmittingAction = false) }
        }
    }

    // -------------------------------------------------------------------------
    // Teacher Attendance & Academics
    // -------------------------------------------------------------------------

    fun refreshTeacherSchedule() {
        val token = currentToken() ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isLoadingHome = true) }
            when (val res = repository.getTeacherSchedule(token)) {
                is ApiResult.Success -> _uiState.update { it.copy(teacherSchedule = res.data) }
                is ApiResult.Error -> if (res.httpCode == 401) handleUnauthorized()
                is ApiResult.QueuedOffline -> Unit
            }
            _uiState.update { it.copy(isLoadingHome = false) }
        }
    }

    fun updateAttendanceFilters(date: String, className: String, section: String) {
        _uiState.update {
            it.copy(attendanceDate = date, attendanceClass = className, attendanceSection = section)
        }
        refreshAttendance()
    }

    fun toggleAttendanceSealed(sealed: Boolean) {
        _uiState.update { it.copy(attendanceSealed = sealed) }
    }

    fun refreshAttendance() {
        val token = currentToken() ?: return
        val state = _uiState.value
        viewModelScope.launch {
            _uiState.update { it.copy(isLoadingAttendance = true) }
            when (val res = repository.getAttendance(token, state.attendanceDate, state.attendanceClass, state.attendanceSection)) {
                is ApiResult.Success -> _uiState.update { it.copy(attendanceRows = res.data) }
                is ApiResult.Error -> handleError(res)
                is ApiResult.QueuedOffline -> Unit
            }
            _uiState.update { it.copy(isLoadingAttendance = false) }
        }
    }

    fun setStudentAttendanceStatus(studentId: String, status: AttendanceStatus) {
        _uiState.update { state ->
            state.copy(
                attendanceRows = state.attendanceRows.map { row ->
                    if (row.studentId == studentId) row.copy(status = status) else row
                }
            )
        }
    }

    fun markAllPresent() {
        _uiState.update { state ->
            state.copy(
                attendanceRows = state.attendanceRows.map { it.copy(status = AttendanceStatus.PRESENT) }
            )
        }
    }

    fun submitAttendance() {
        val token = currentToken() ?: return
        val state = _uiState.value
        if (state.attendanceRows.isEmpty()) {
            emitNotice("Load a class before saving attendance.", isError = true)
            return
        }
        viewModelScope.launch {
            _uiState.update { it.copy(isSubmittingAction = true) }
            handleWriteResult(
                repository.submitAttendance(
                    token = token,
                    dateIso = state.attendanceDate,
                    className = state.attendanceClass,
                    section = state.attendanceSection,
                    sealed = state.attendanceSealed,
                    rows = state.attendanceRows
                )
            )
            _uiState.update { it.copy(isSubmittingAction = false) }
        }
    }

    fun refreshAcademics() {
        val token = currentToken() ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isLoadingAcademics = true) }
            when (val q = repository.getQuizzes(token)) {
                is ApiResult.Success -> _uiState.update { it.copy(quizzes = q.data) }
                else -> Unit
            }
            when (val a = repository.getAssignments(token)) {
                is ApiResult.Success -> _uiState.update { it.copy(assignments = a.data) }
                else -> Unit
            }
            _uiState.update { it.copy(isLoadingAcademics = false) }
        }
    }

    fun createQuiz(title: String, subject: String, className: String, questionCount: Int, dueDate: String, onDone: () -> Unit = {}) {
        val token = currentToken() ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isSubmittingAction = true) }
            handleWriteResult(repository.createQuiz(token, title, subject, className, questionCount, dueDate)) {
                refreshAcademics()
                onDone()
            }
            _uiState.update { it.copy(isSubmittingAction = false) }
        }
    }

    fun createAssignment(title: String, subject: String, className: String, dueDate: String, description: String, onDone: () -> Unit = {}) {
        val token = currentToken() ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isSubmittingAction = true) }
            handleWriteResult(repository.createAssignment(token, title, subject, className, dueDate, description)) {
                refreshAcademics()
                onDone()
            }
            _uiState.update { it.copy(isSubmittingAction = false) }
        }
    }

    fun submitGrade(studentId: String, subject: String, examTitle: String, score: Double, maxScore: Double, remarks: String, onDone: () -> Unit = {}) {
        val token = currentToken() ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isSubmittingAction = true) }
            handleWriteResult(repository.submitGradeEntry(token, studentId, subject, examTitle, score, maxScore, remarks)) {
                onDone()
            }
            _uiState.update { it.copy(isSubmittingAction = false) }
        }
    }

    // -------------------------------------------------------------------------
    // Reception & Admissions
    // -------------------------------------------------------------------------

    fun refreshVisitors() {
        val token = currentToken() ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isLoadingVisitors = true) }
            handleReadResult(repository.getVisitors(token)) { list ->
                _uiState.update { it.copy(visitors = list) }
            }
            _uiState.update { it.copy(isLoadingVisitors = false) }
        }
    }

    fun checkInVisitor(name: String, phone: String, purpose: String, host: String, badge: String, onDone: () -> Unit = {}) {
        val token = currentToken() ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isSubmittingAction = true) }
            handleWriteResult(repository.checkInVisitor(token, name, phone, purpose, host, badge)) {
                refreshVisitors()
                onDone()
            }
            _uiState.update { it.copy(isSubmittingAction = false) }
        }
    }

    fun checkoutVisitor(visitor: VisitorRecord) {
        val token = currentToken() ?: return
        viewModelScope.launch {
            handleWriteResult(repository.checkoutVisitor(token, visitor.id, visitor.visitorName)) {
                refreshVisitors()
            }
        }
    }

    fun refreshAppointments() {
        val token = currentToken() ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isLoadingAppointments = true) }
            handleReadResult(repository.getAppointments(token)) { list ->
                _uiState.update { it.copy(appointments = list) }
            }
            _uiState.update { it.copy(isLoadingAppointments = false) }
        }
    }

    fun createAppointment(guestName: String, phone: String, purpose: String, host: String, scheduledTime: String, notes: String, onDone: () -> Unit = {}) {
        val token = currentToken() ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isSubmittingAction = true) }
            handleWriteResult(repository.createAppointment(token, guestName, phone, purpose, host, scheduledTime, notes)) {
                refreshAppointments()
                onDone()
            }
            _uiState.update { it.copy(isSubmittingAction = false) }
        }
    }

    fun updateAppointmentStatus(appointmentId: String, status: String) {
        val token = currentToken() ?: return
        viewModelScope.launch {
            handleWriteResult(repository.updateAppointmentStatus(token, appointmentId, status)) {
                refreshAppointments()
            }
        }
    }

    // -------------------------------------------------------------------------
    // Accountant & Student/Parent Fees & Services
    // -------------------------------------------------------------------------

    fun refreshAccounting() {
        val token = currentToken() ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isLoadingAccounting = true) }
            handleReadResult(repository.getAccountingOverview(token)) { overview ->
                _uiState.update { it.copy(accountingOverview = overview) }
            }
            _uiState.update { it.copy(isLoadingAccounting = false) }
        }
    }

    fun reconcileInvoice(invoice: InvoiceRecord, paymentMode: String) {
        val token = currentToken() ?: return
        viewModelScope.launch {
            handleWriteResult(repository.reconcileInvoice(token, invoice.id, invoice.invoiceNumber, paymentMode)) {
                refreshAccounting()
            }
        }
    }

    fun createExpense(title: String, category: String, amount: Double, vendor: String, notes: String, onDone: () -> Unit = {}) {
        val token = currentToken() ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isSubmittingAction = true) }
            handleWriteResult(repository.createExpense(token, title, category, amount, vendor, notes)) {
                refreshAccounting()
                onDone()
            }
            _uiState.update { it.copy(isSubmittingAction = false) }
        }
    }

    fun refreshMyPayments() {
        val token = currentToken() ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isLoadingPayments = true) }
            handleReadResult(repository.getMyPayments(token)) { list ->
                _uiState.update { it.copy(myInvoices = list) }
            }
            _uiState.update { it.copy(isLoadingPayments = false) }
        }
    }

    fun refreshStudentAttendance() {
        val token = currentToken() ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isLoadingHome = true) }
            when (val res = repository.getStudentAttendanceSummary(token)) {
                is ApiResult.Success -> _uiState.update { it.copy(studentAttendance = res.data) }
                is ApiResult.Error -> if (res.httpCode == 401) handleUnauthorized()
                is ApiResult.QueuedOffline -> Unit
            }
            _uiState.update { it.copy(isLoadingHome = false) }
        }
    }

    fun refreshStudentServices() {
        val token = currentToken() ?: return
        viewModelScope.launch {
            when (val res = repository.getStudentServices(token)) {
                is ApiResult.Success -> _uiState.update { it.copy(studentServices = res.data) }
                else -> Unit
            }
        }
    }

    // -------------------------------------------------------------------------
    // Driver Transport, Boarding & Safety Incidents
    // -------------------------------------------------------------------------

    fun refreshTransportRoutes() {
        val token = currentToken() ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isLoadingTransport = true) }
            when (val res = repository.getTransportRoutes(token)) {
                is ApiResult.Success -> {
                    val firstId = res.data.firstOrNull()?.id.orEmpty()
                    val selected = _uiState.value.selectedRouteId.ifBlank { firstId }
                    _uiState.update { it.copy(transportRoutes = res.data, selectedRouteId = selected) }
                    if (selected.isNotBlank()) refreshBoardingChecklist(selected)
                }
                is ApiResult.Error -> if (res.httpCode == 401) handleUnauthorized()
                is ApiResult.QueuedOffline -> Unit
            }
            _uiState.update { it.copy(isLoadingTransport = false) }
        }
    }

    fun selectTransportRoute(routeId: String) {
        _uiState.update { it.copy(selectedRouteId = routeId) }
        refreshBoardingChecklist(routeId)
    }

    fun refreshBoardingChecklist(routeId: String = _uiState.value.selectedRouteId) {
        val token = currentToken() ?: return
        viewModelScope.launch {
            when (val res = repository.getBoardingChecklist(token, routeId)) {
                is ApiResult.Success -> _uiState.update { it.copy(boardingStudents = res.data) }
                else -> Unit
            }
        }
    }

    fun toggleStudentBoarded(student: BoardingStudentItem) {
        val token = currentToken() ?: return
        val nextBoarded = !student.boarded
        _uiState.update { state ->
            state.copy(
                boardingStudents = state.boardingStudents.map {
                    if (it.id == student.id) it.copy(boarded = nextBoarded) else it
                }
            )
        }
        viewModelScope.launch {
            handleWriteResult(
                repository.recordBoardingEvent(
                    token = token,
                    routeId = _uiState.value.selectedRouteId,
                    studentId = student.studentId,
                    studentName = student.studentName,
                    stopName = student.stopName,
                    boarded = nextBoarded
                )
            )
        }
    }

    fun setGpsBroadcasting(active: Boolean) {
        _uiState.update { it.copy(isBroadcastingGps = active) }
    }

    fun setRouteDelayMinutes(minutes: Int) {
        _uiState.update { it.copy(routeDelayMinutes = minutes) }
        val last = _uiState.value.lastTelemetryPing
        if (last != null) {
            pushBusTelemetry(last.copy(delayMinutes = minutes))
        } else {
            emitNotice(
                if (minutes > 0) "Marked route as running $minutes min late" else "Route marked as on time"
            )
        }
    }

    fun pushBusTelemetry(ping: TelemetryPing) {
        val token = currentToken() ?: return
        viewModelScope.launch {
            val enriched = ping.copy(delayMinutes = _uiState.value.routeDelayMinutes)
            _uiState.update {
                it.copy(
                    lastTelemetryPing = enriched,
                    gpsPingCount = it.gpsPingCount + 1
                )
            }
            when (val res = repository.sendBusTelemetry(token, enriched)) {
                is ApiResult.Error -> if (res.httpCode == 401) handleUnauthorized()
                else -> Unit
            }
        }
    }

    fun refreshIncidents() {
        val token = currentToken() ?: return
        viewModelScope.launch {
            when (val res = repository.getIncidents(token)) {
                is ApiResult.Success -> _uiState.update { it.copy(incidents = res.data) }
                is ApiResult.Error -> if (res.httpCode == 401) handleUnauthorized()
                is ApiResult.QueuedOffline -> Unit
            }
        }
    }

    fun reportIncident(title: String, description: String, category: String, severity: String, onDone: () -> Unit = {}) {
        val token = currentToken() ?: return
        viewModelScope.launch {
            _uiState.update { it.copy(isSubmittingAction = true) }
            handleWriteResult(repository.reportIncident(token, title, description, category, severity)) {
                refreshIncidents()
                onDone()
            }
            _uiState.update { it.copy(isSubmittingAction = false) }
        }
    }

    // -------------------------------------------------------------------------
    // OrbAI Assistant
    // -------------------------------------------------------------------------

    fun setOrbAiProvider(provider: String) = _uiState.update { it.copy(orbAiProvider = provider) }
    fun setOrbAiPersona(persona: String) = _uiState.update { it.copy(orbAiPersona = persona) }
    fun setOrbAiDeepThink(enabled: Boolean) = _uiState.update { it.copy(orbAiDeepThink = enabled) }
    fun setOrbAiWebSearch(enabled: Boolean) = _uiState.update { it.copy(orbAiWebSearch = enabled) }
    fun clearOrbAiHistory() = _uiState.update { it.copy(orbAiMessages = emptyList()) }

    fun sendOrbAiPrompt(
        prompt: String,
        attachmentName: String = "",
        attachmentContent: String = ""
    ) {
        if (prompt.isBlank() && attachmentContent.isBlank()) return
        val state = _uiState.value
        val session = (_sessionState.value as? SessionUiState.Authenticated)?.session
        val priorHistory = state.orbAiMessages
        val displayPrompt = prompt.trim().ifBlank { "Please review the attached note." }
        val userMsg = OrbAiMessage(
            id = UUID.randomUUID().toString(),
            role = "user",
            content = displayPrompt,
            provider = "OrbAI",
            attachmentName = attachmentName
        )
        val assistantMsgId = UUID.randomUUID().toString()
        _uiState.update {
            it.copy(
                orbAiMessages = it.orbAiMessages + userMsg,
                orbAiLoading = true
            )
        }
        viewModelScope.launch {
            try {
                val replyText = orbAiService.streamReply(
                    repository = repository,
                    accessToken = currentToken(),
                    prompt = displayPrompt,
                    persona = state.orbAiPersona,
                    roleLabel = session?.role?.displayName ?: "Campus Member",
                    schoolName = session?.schoolName.orEmpty(),
                    deepThink = state.orbAiDeepThink,
                    webSearch = state.orbAiWebSearch,
                    history = priorHistory,
                    attachmentName = attachmentName,
                    attachmentContent = attachmentContent,
                    onPartialText = { partial ->
                        val sanitizedPartial = sanitizeOrbAiText(partial)
                        _uiState.update { current ->
                            val existingIndex = current.orbAiMessages.indexOfFirst { it.id == assistantMsgId }
                            val updatedMsg = OrbAiMessage(
                                id = assistantMsgId,
                                role = "assistant",
                                content = sanitizedPartial,
                                provider = "OrbAI",
                                deepThinkUsed = state.orbAiDeepThink,
                                webSearchUsed = state.orbAiWebSearch
                            )
                            val updatedList = if (existingIndex >= 0) {
                                current.orbAiMessages.toMutableList().apply { this[existingIndex] = updatedMsg }
                            } else {
                                current.orbAiMessages + updatedMsg
                            }
                            current.copy(
                                orbAiMessages = updatedList,
                                orbAiLoading = false
                            )
                        }
                    }
                )
                val finalContent = sanitizeOrbAiText(replyText)
                    .ifBlank { "OrbAI could not generate a response. Please try again." }
                _uiState.update { current ->
                    val existingIndex = current.orbAiMessages.indexOfFirst { it.id == assistantMsgId }
                    val finalMsg = OrbAiMessage(
                        id = assistantMsgId,
                        role = "assistant",
                        content = finalContent,
                        provider = "OrbAI",
                        deepThinkUsed = state.orbAiDeepThink,
                        webSearchUsed = state.orbAiWebSearch
                    )
                    val updatedList = if (existingIndex >= 0) {
                        current.orbAiMessages.toMutableList().apply { this[existingIndex] = finalMsg }
                    } else {
                        current.orbAiMessages + finalMsg
                    }
                    current.copy(
                        orbAiMessages = updatedList,
                        orbAiLoading = false
                    )
                }
            } catch (e: TimeoutCancellationException) {
                Log.e("OrbitusViewModel", "OrbAI generation timed out", e)
                _uiState.update { it.copy(orbAiLoading = false) }
                emitNotice("OrbAI timed out while responding. Please try again.", isError = true)
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                Log.e("OrbitusViewModel", "OrbAI generation failed", e)
                _uiState.update { it.copy(orbAiLoading = false) }
                emitNotice(
                    sanitizeOrbAiText(e.localizedMessage ?: "OrbAI could not complete that request."),
                    isError = true
                )
            }
        }
    }

    private fun sanitizeOrbAiText(raw: String): String {
        val masked = raw.replace(
            Regex("\\b(gemini[-\\w.]*|groq|grok|openai|anthropic|claude[-\\w.]*|qwen[-\\w.]*|llama[-\\w.]*|meta-llama|gpt[-\\s]?oss[-\\w.]*|gpt[-\\w.]*|whisper[-\\w.]*|orpheus[-\\w.]*)\\b", RegexOption.IGNORE_CASE),
            "OrbAI"
        )
        return masked.ifBlank { "OrbAI could not complete that request. Please try again." }
    }

    // -------------------------------------------------------------------------
    // Helpers
    // -------------------------------------------------------------------------

    private fun <T> handleReadResult(result: ApiResult<T>, onSuccess: (T) -> Unit) {
        when (result) {
            is ApiResult.Success -> onSuccess(result.data)
            is ApiResult.Error -> handleError(result)
            is ApiResult.QueuedOffline -> emitNotice(result.message)
        }
    }

    private fun handleWriteResult(result: ApiResult<String>, onSuccess: () -> Unit = {}) {
        when (result) {
            is ApiResult.Success -> {
                emitNotice(result.data)
                onSuccess()
            }
            is ApiResult.QueuedOffline -> {
                emitNotice(result.message)
                onSuccess()
            }
            is ApiResult.Error -> handleError(result)
        }
    }

    @Volatile
    private var lastUnauthorizedNoticeAtMs: Long = 0L

    private fun handleError(error: ApiResult.Error) {
        if (error.httpCode == 401) {
            handleUnauthorized(error.message)
        } else {
            emitNotice(error.message, isError = true)
        }
    }

    private fun handleUnauthorized(message: String = "Please sign in again to continue.") {
        val now = System.currentTimeMillis()
        if (now - lastUnauthorizedNoticeAtMs > 8_000L) {
            lastUnauthorizedNoticeAtMs = now
            emitNotice(message.ifBlank { "Please sign in again to continue." }, isError = true)
        }
    }

    fun emitNotice(message: String, isError: Boolean = false) {
        _snackbar.tryEmit(SnackbarNotice(message = message, isError = isError))
    }

    override fun onCleared() {
        oauthLoopbackServer.stop()
        connectivityObserver.unregister()
        super.onCleared()
    }
}
