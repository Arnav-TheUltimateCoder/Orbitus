package com.example.data.network

import com.example.data.config.OrbitusConfig
import com.example.data.local.OutboxMutationEntity
import com.example.data.model.AccountingOverview
import com.example.data.model.ApiResult
import com.example.data.model.AppointmentRecord
import com.example.data.model.ApprovalItem
import com.example.data.model.AssignmentItem
import com.example.data.model.AttendanceStatus
import com.example.data.model.AttendanceStudentRow
import com.example.data.model.BoardingStudentItem
import com.example.data.model.BusRouteInfo
import com.example.data.model.DashboardSummary
import com.example.data.model.ExpenseRecord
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
import com.example.data.model.UserSession
import com.example.data.model.VisitorRecord
import com.example.data.network.JsonParsingUtils.boolVal
import com.example.data.network.JsonParsingUtils.dbl
import com.example.data.network.JsonParsingUtils.extractErrorMessage
import com.example.data.network.JsonParsingUtils.intVal
import com.example.data.network.JsonParsingUtils.parseArrayOrExtract
import com.example.data.network.JsonParsingUtils.parseObjectOrNull
import com.example.data.network.JsonParsingUtils.str
import com.example.data.network.JsonParsingUtils.stringList
import com.underscore.orbitus.network.ResilientDns
import android.util.Base64
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.Cookie
import okhttp3.CookieJar
import okhttp3.HttpUrl
import okhttp3.HttpUrl.Companion.toHttpUrlOrNull
import okhttp3.Interceptor
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import java.io.IOException
import java.net.URLEncoder
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.TimeUnit

data class AuthTokenResponse(
    val accessToken: String,
    val refreshToken: String,
    val expiresAtEpochSec: Long,
    val userId: String,
    val email: String
)

class OrbitusApiClient {

    private val jsonMediaType = "application/json; charset=utf-8".toMediaType()

    private val cookieStore = ConcurrentHashMap<String, MutableList<Cookie>>()

    @Volatile
    private var activeRefreshToken: String = ""
    @Volatile
    private var activeExpiresAtSec: Long = 0L
    @Volatile
    private var activeUserId: String = ""
    @Volatile
    private var activeUserEmail: String = ""
    @Volatile
    private var activeAuthProvider: String = "supabase"
    @Volatile
    private var useBase64SsrCookie: Boolean = true

    private val memoryCookieJar = object : CookieJar {
        override fun saveFromResponse(url: HttpUrl, cookies: List<Cookie>) {
            if (cookies.isEmpty()) return
            val existing = cookieStore.getOrPut(url.host) { mutableListOf() }
            synchronized(existing) {
                cookies.forEach { incoming ->
                    existing.removeAll { it.name == incoming.name }
                    if (incoming.value.isNotEmpty()) {
                        existing.add(incoming)
                    }
                }
            }
        }

        override fun loadForRequest(url: HttpUrl): List<Cookie> {
            val now = System.currentTimeMillis()
            val existing = cookieStore[url.host] ?: return emptyList()
            return synchronized(existing) {
                existing.removeAll { it.expiresAt < now }
                existing.toList()
            }
        }
    }

    /**
     * Follows HTTPS redirects while preserving Authorization & Cookie headers ONLY
     * when staying on the same trusted registrable domain (e.g. orbitus.study <-> www.orbitus.study).
     */
    private val safeSameDomainRedirectInterceptor = Interceptor { chain ->
        var currentRequest = chain.request()
        var response = chain.proceed(currentRequest)
        var redirects = 0

        while (response.code in listOf(301, 302, 303, 307, 308) && redirects < 5) {
            val location = response.header("Location") ?: break
            val targetUrl = currentRequest.url.resolve(location) ?: break
            if (!targetUrl.isHttps) break

            val sameTrustedDomain = isSameRegistrableDomain(currentRequest.url.host, targetUrl.host)
            val newBuilder = currentRequest.newBuilder().url(targetUrl)

            if (response.code == 303 || ((response.code == 301 || response.code == 302) && currentRequest.method == "POST")) {
                newBuilder.method("GET", null)
                newBuilder.removeHeader("Content-Length")
                newBuilder.removeHeader("Content-Type")
            }

            if (!sameTrustedDomain) {
                newBuilder.removeHeader("Authorization")
                newBuilder.removeHeader("Cookie")
            }

            response.close()
            currentRequest = newBuilder.build()
            response = chain.proceed(currentRequest)
            redirects++
        }
        response
    }

    private val httpClient: OkHttpClient = OkHttpClient.Builder()
        .dns(ResilientDns())
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(25, TimeUnit.SECONDS)
        .writeTimeout(25, TimeUnit.SECONDS)
        .retryOnConnectionFailure(true)
        .followRedirects(false)
        .followSslRedirects(false)
        .cookieJar(memoryCookieJar)
        .addInterceptor(safeSameDomainRedirectInterceptor)
        .build()

    // -------------------------------------------------------------------------
    // Health Check (/api/health)
    // -------------------------------------------------------------------------

    suspend fun checkHealth(): ApiResult<Boolean> {
        val request = Request.Builder()
            .url("${OrbitusConfig.apiBaseUrl}/api/health")
            .addHeader("Accept", "application/json")
            .get()
            .build()
        return execute(request) { true }
    }

    // -------------------------------------------------------------------------
    // Authentication (Supabase GoTrue + Orbitus Auth)
    // -------------------------------------------------------------------------

    suspend fun signInWithPassword(email: String, password: String): ApiResult<AuthTokenResponse> {
        if (!OrbitusConfig.isSupabaseConfigured) {
            return ApiResult.Error(
                httpCode = null,
                message = "Supabase credentials not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in AI Studio Secrets."
            )
        }
        val url = "${OrbitusConfig.supabaseUrl}/auth/v1/token?grant_type=password"
        val body = JSONObject()
            .put("email", email.trim())
            .put("password", password)

        val request = Request.Builder()
            .url(url)
            .addHeader("apikey", OrbitusConfig.supabaseAnonKey)
            .addHeader("Content-Type", "application/json")
            .post(body.toString().toRequestBody(jsonMediaType))
            .build()

        return execute(request) { responseBody ->
            parseAuthToken(responseBody, email.trim())
        }
    }

    suspend fun signUpWithPassword(
        email: String,
        fullName: String,
        password: String
    ): ApiResult<AuthTokenResponse> {
        if (!OrbitusConfig.isSupabaseConfigured) {
            return ApiResult.Error(
                httpCode = null,
                message = "Supabase credentials not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in AI Studio Secrets."
            )
        }
        val url = "${OrbitusConfig.supabaseUrl}/auth/v1/signup"
        val userData = JSONObject().put("full_name", fullName.trim())
        val body = JSONObject()
            .put("email", email.trim())
            .put("password", password)
            .put("data", userData)

        val request = Request.Builder()
            .url(url)
            .addHeader("apikey", OrbitusConfig.supabaseAnonKey)
            .addHeader("Content-Type", "application/json")
            .post(body.toString().toRequestBody(jsonMediaType))
            .build()

        return execute(request) { responseBody ->
            parseAuthToken(responseBody, email.trim())
        }
    }

    suspend fun refreshSupabaseToken(refreshToken: String): ApiResult<AuthTokenResponse> {
        if (!OrbitusConfig.isSupabaseConfigured || refreshToken.isBlank()) {
            return ApiResult.Error(401, "Session expired. Please sign in again.")
        }
        val url = "${OrbitusConfig.supabaseUrl}/auth/v1/token?grant_type=refresh_token"
        val body = JSONObject().put("refresh_token", refreshToken)
        val request = Request.Builder()
            .url(url)
            .addHeader("apikey", OrbitusConfig.supabaseAnonKey)
            .addHeader("Content-Type", "application/json")
            .post(body.toString().toRequestBody(jsonMediaType))
            .build()

        return execute(request) { responseBody ->
            parseAuthToken(responseBody, "")
        }
    }

    suspend fun exchangeOAuthPkceCode(authCode: String, codeVerifier: String): ApiResult<AuthTokenResponse> {
        if (!OrbitusConfig.isSupabaseConfigured) {
            return ApiResult.Error(
                httpCode = null,
                message = "Supabase credentials not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in AI Studio Secrets."
            )
        }
        val url = "${OrbitusConfig.supabaseUrl}/auth/v1/token?grant_type=pkce"
        val body = JSONObject()
            .put("auth_code", authCode.trim())
            .put("code_verifier", codeVerifier)

        val request = Request.Builder()
            .url(url)
            .addHeader("apikey", OrbitusConfig.supabaseAnonKey)
            .addHeader("Content-Type", "application/json")
            .post(body.toString().toRequestBody(jsonMediaType))
            .build()

        return execute(request) { responseBody ->
            parseAuthToken(responseBody, "")
        }
    }

    suspend fun sendEmailOtp(email: String): ApiResult<String> {
        if (!OrbitusConfig.isSupabaseConfigured) {
            return ApiResult.Error(
                httpCode = null,
                message = "Supabase credentials not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in AI Studio Secrets."
            )
        }
        val cleanEmail = email.trim()
        val url = "${OrbitusConfig.supabaseUrl}/auth/v1/otp"
        val body = JSONObject()
            .put("email", cleanEmail)
            .put("create_user", true)

        val request = Request.Builder()
            .url(url)
            .addHeader("apikey", OrbitusConfig.supabaseAnonKey)
            .addHeader("Content-Type", "application/json")
            .post(body.toString().toRequestBody(jsonMediaType))
            .build()

        return execute(request) {
            "6-digit verification code sent to $cleanEmail"
        }
    }

    suspend fun verifyEmailOtp(email: String, otp: String): ApiResult<AuthTokenResponse> {
        if (!OrbitusConfig.isSupabaseConfigured) {
            return ApiResult.Error(
                httpCode = null,
                message = "Supabase credentials not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in AI Studio Secrets."
            )
        }
        val cleanEmail = email.trim()
        val url = "${OrbitusConfig.supabaseUrl}/auth/v1/verify"
        val body = JSONObject()
            .put("type", "email")
            .put("email", cleanEmail)
            .put("token", otp.trim())

        val request = Request.Builder()
            .url(url)
            .addHeader("apikey", OrbitusConfig.supabaseAnonKey)
            .addHeader("Content-Type", "application/json")
            .post(body.toString().toRequestBody(jsonMediaType))
            .build()

        return execute(request) { responseBody ->
            parseAuthToken(responseBody, cleanEmail)
        }
    }

    suspend fun fetchMe(
        accessToken: String,
        refreshToken: String = "",
        expiresAtEpochSec: Long = 0L,
        userId: String = "",
        email: String = "",
        authProvider: String = "supabase",
        fallbackFullName: String = ""
    ): ApiResult<UserSession> {
        val normalizedProvider = if (authProvider.equals("firebase", ignoreCase = true)) "firebase" else "supabase"
        updateSessionAuthContext(
            refreshToken = refreshToken,
            expiresAtEpochSec = expiresAtEpochSec,
            userId = userId,
            email = email,
            authProvider = normalizedProvider
        )

        if (normalizedProvider == "firebase") {
            val firebaseAttempt = executeFetchMeRequest(
                accessToken = accessToken,
                useBase64 = true,
                authProvider = "firebase"
            )
            if (firebaseAttempt is ApiResult.Success) {
                val hydrated = firebaseAttempt.data.copy(
                    authProvider = "firebase",
                    userId = firebaseAttempt.data.userId.ifBlank { userId },
                    email = firebaseAttempt.data.email.ifBlank { email },
                    fullName = firebaseAttempt.data.fullName.ifBlank {
                        fallbackFullName.ifBlank { email.substringBefore("@").replaceFirstChar { it.uppercase() } }
                    }
                )
                updateSessionAuthContext(
                    refreshToken = "",
                    expiresAtEpochSec = expiresAtEpochSec,
                    userId = hydrated.userId,
                    email = hydrated.email,
                    authProvider = "firebase"
                )
                return ApiResult.Success(hydrated)
            }

            // If /api/auth/me rejects Firebase tokens or has not yet seeded this Google user,
            // hydrate cleanly from the verified Firebase Google profile while keeping Bearer auth active.
            if (email.isNotBlank() || userId.isNotBlank()) {
                val resolvedName = fallbackFullName.ifBlank {
                    email.substringBefore("@").replaceFirstChar { it.uppercase() }.ifBlank { "Orbitus User" }
                }
                return ApiResult.Success(
                    UserSession(
                        accessToken = accessToken,
                        refreshToken = "",
                        expiresAtEpochSec = expiresAtEpochSec,
                        authProvider = "firebase",
                        userId = userId,
                        dbUserId = userId,
                        email = email,
                        fullName = resolvedName,
                        schoolId = "",
                        role = OrbitusRole.fromApiValue(inferRoleFromEmailPrefix(email)),
                        schoolName = "Orbitus Campus"
                    )
                )
            }
            return firebaseAttempt
        }

        // Attempt 1: Bearer + modern @supabase/ssr base64- cookie
        val firstAttempt = executeFetchMeRequest(accessToken, useBase64 = true, authProvider = "supabase")
        if (firstAttempt is ApiResult.Success) {
            useBase64SsrCookie = true
            updateSessionAuthContext(
                refreshToken = refreshToken,
                expiresAtEpochSec = expiresAtEpochSec,
                userId = firstAttempt.data.userId.ifBlank { userId },
                email = firstAttempt.data.email.ifBlank { email },
                authProvider = "supabase"
            )
            return firstAttempt
        }

        // Attempt 2: Bearer + legacy URL-encoded JSON @supabase/ssr cookie if 401
        if (firstAttempt is ApiResult.Error) {
            if (firstAttempt.httpCode == 401) {
                val secondAttempt = executeFetchMeRequest(accessToken, useBase64 = false, authProvider = "supabase")
                if (secondAttempt is ApiResult.Success) {
                    useBase64SsrCookie = false
                    updateSessionAuthContext(
                        refreshToken = refreshToken,
                        expiresAtEpochSec = expiresAtEpochSec,
                        userId = secondAttempt.data.userId.ifBlank { userId },
                        email = secondAttempt.data.email.ifBlank { email },
                        authProvider = "supabase"
                    )
                    return secondAttempt
                }
            }

            // Attempt 3: Verify JWT directly with Supabase Auth + PostgREST profile fallback
            val directFallback = fetchSessionFromSupabaseDirect(
                accessToken = accessToken,
                refreshToken = refreshToken,
                expiresAtEpochSec = expiresAtEpochSec,
                fallbackUserId = userId,
                fallbackEmail = email
            )
            if (directFallback is ApiResult.Success) {
                updateSessionAuthContext(
                    refreshToken = refreshToken,
                    expiresAtEpochSec = expiresAtEpochSec,
                    userId = directFallback.data.userId.ifBlank { userId },
                    email = directFallback.data.email.ifBlank { email },
                    authProvider = "supabase"
                )
                return directFallback
            }
        }

        return firstAttempt
    }

    private suspend fun executeFetchMeRequest(
        accessToken: String,
        useBase64: Boolean,
        authProvider: String = activeAuthProvider
    ): ApiResult<UserSession> {
        val request = authedRequest(
            url = "${OrbitusConfig.apiBaseUrl}/api/auth/me",
            accessToken = accessToken,
            overrideUseBase64 = useBase64
        )
            .get()
            .build()

        return execute(request) { responseBody ->
            val root = parseObjectOrNull(responseBody) ?: JSONObject()
            val payload = root.optJSONObject("data") ?: root
            val userObj = payload.optJSONObject("user") ?: root.optJSONObject("user") ?: JSONObject()
            val studentObj = payload.optJSONObject("student") ?: userObj.optJSONObject("student") ?: JSONObject()
            val schoolObj = payload.optJSONObject("school") ?: JSONObject()

            val roleRaw = payload.str("role")
                .ifBlank { userObj.str("role") }
                .ifBlank { root.str("role") }

            val schoolName = payload.str("schoolName", "school_name")
                .ifBlank { schoolObj.str("name", "school_name") }
                .ifBlank { "Orbitus Campus" }

            val fullName = userObj.str("full_name", "fullName", "name")
                .ifBlank { payload.str("fullName", "full_name", "name") }
                .ifBlank { userObj.str("email").substringBefore("@") }

            UserSession(
                accessToken = accessToken,
                refreshToken = if (authProvider == "firebase") "" else activeRefreshToken,
                expiresAtEpochSec = activeExpiresAtSec,
                authProvider = authProvider,
                userId = userObj.str("id", "user_id").ifBlank { payload.str("userId", "user_id") },
                dbUserId = payload.str("dbUserId", "db_user_id").ifBlank { userObj.str("dbUserId", "id") },
                email = userObj.str("email").ifBlank { payload.str("email") },
                fullName = fullName,
                schoolId = payload.str("schoolId", "school_id").ifBlank { schoolObj.str("id") },
                role = OrbitusRole.fromApiValue(roleRaw),
                schoolName = schoolName,
                subdomainSlug = payload.str("subdomainSlug", "subdomain_slug", "subdomain")
                    .ifBlank { schoolObj.str("subdomain_slug", "slug") },
                schoolLogoUrl = payload.str("schoolLogoUrl", "school_logo_url", "logoUrl")
                    .ifBlank { schoolObj.str("logo_url", "logoUrl") },
                rollNumber = studentObj.str("roll_number", "rollNumber", "roll_no")
                    .ifBlank { payload.str("rollNumber", "roll_no") },
                className = studentObj.str("class_name", "className", "grade", "class")
                    .ifBlank { payload.str("className", "class_name") },
                sectionName = studentObj.str("section", "section_name", "division")
                    .ifBlank { payload.str("section", "section_name") }
            )
        }
    }

    private suspend fun fetchSessionFromSupabaseDirect(
        accessToken: String,
        refreshToken: String,
        expiresAtEpochSec: Long,
        fallbackUserId: String,
        fallbackEmail: String
    ): ApiResult<UserSession> {
        if (!OrbitusConfig.isSupabaseConfigured) {
            return ApiResult.Error(401, "Unauthorized")
        }

        val userRequest = Request.Builder()
            .url("${OrbitusConfig.supabaseUrl}/auth/v1/user")
            .addHeader("apikey", OrbitusConfig.supabaseAnonKey)
            .addHeader("Authorization", "Bearer $accessToken")
            .addHeader("Accept", "application/json")
            .get()
            .build()

        val authUserRes = execute(userRequest) { body ->
            parseObjectOrNull(body) ?: JSONObject()
        }
        val authUserObj = (authUserRes as? ApiResult.Success)?.data
            ?: return ApiResult.Error(401, "Unauthorized (401): Supabase rejected this session token.")

        val resolvedUserId = authUserObj.str("id").ifBlank { fallbackUserId }
        val resolvedEmail = authUserObj.str("email").ifBlank { fallbackEmail }
        val userMeta = authUserObj.optJSONObject("user_metadata") ?: JSONObject()
        val appMeta = authUserObj.optJSONObject("app_metadata") ?: JSONObject()

        var dbRow: JSONObject? = null
        if (resolvedEmail.isNotBlank()) {
            val encodedEmail = URLEncoder.encode(resolvedEmail, "UTF-8")
            val restReq = Request.Builder()
                .url("${OrbitusConfig.supabaseUrl}/rest/v1/users?select=*&email=eq.$encodedEmail&limit=1")
                .addHeader("apikey", OrbitusConfig.supabaseAnonKey)
                .addHeader("Authorization", "Bearer $accessToken")
                .addHeader("Accept", "application/json")
                .get()
                .build()
            val restRes = execute<JSONObject?>(restReq) { body ->
                parseArrayOrExtract(body).optJSONObject(0)
            }
            dbRow = (restRes as? ApiResult.Success)?.data
        }

        val schoolId = dbRow?.str("school_id", "schoolId").orEmpty()
            .ifBlank { userMeta.str("school_id", "schoolId") }
            .ifBlank { appMeta.str("school_id", "schoolId") }

        var schoolObj: JSONObject? = null
        if (schoolId.isNotBlank()) {
            val encodedSchoolId = URLEncoder.encode(schoolId, "UTF-8")
            val schoolReq = Request.Builder()
                .url("${OrbitusConfig.supabaseUrl}/rest/v1/schools?select=*&id=eq.$encodedSchoolId&limit=1")
                .addHeader("apikey", OrbitusConfig.supabaseAnonKey)
                .addHeader("Authorization", "Bearer $accessToken")
                .addHeader("Accept", "application/json")
                .get()
                .build()
            val schoolRes = execute<JSONObject?>(schoolReq) { body ->
                parseArrayOrExtract(body).optJSONObject(0)
            }
            schoolObj = (schoolRes as? ApiResult.Success)?.data
        }

        val roleRaw = dbRow?.str("role").orEmpty()
            .ifBlank { appMeta.str("role") }
            .ifBlank { userMeta.str("role") }
            .ifBlank { inferRoleFromEmailPrefix(resolvedEmail) }

        val fullName = dbRow?.str("full_name", "fullName", "name").orEmpty()
            .ifBlank { userMeta.str("full_name", "fullName", "name") }
            .ifBlank { resolvedEmail.substringBefore("@").replaceFirstChar { it.uppercase() } }

        val schoolName = schoolObj?.str("name", "school_name").orEmpty()
            .ifBlank { userMeta.str("school_name", "schoolName") }
            .ifBlank { "Orbitus Campus" }

        return ApiResult.Success(
            UserSession(
                accessToken = accessToken,
                refreshToken = refreshToken,
                expiresAtEpochSec = expiresAtEpochSec,
                userId = resolvedUserId,
                dbUserId = dbRow?.str("id").orEmpty().ifBlank { resolvedUserId },
                email = resolvedEmail,
                fullName = fullName,
                schoolId = schoolId,
                role = OrbitusRole.fromApiValue(roleRaw),
                schoolName = schoolName,
                subdomainSlug = schoolObj?.str("subdomain_slug", "slug", "subdomain").orEmpty()
                    .ifBlank { userMeta.str("subdomain_slug", "subdomain") },
                schoolLogoUrl = schoolObj?.str("logo_url", "logoUrl").orEmpty(),
                rollNumber = dbRow?.str("roll_number", "roll_no").orEmpty(),
                className = dbRow?.str("class_name", "grade").orEmpty(),
                sectionName = dbRow?.str("section", "section_name").orEmpty()
            )
        )
    }

    private fun inferRoleFromEmailPrefix(email: String): String {
        val local = email.substringBefore("@").lowercase()
        return when {
            local.startsWith("admin") || local.contains("principal") -> "admin"
            local.startsWith("teacher") || local.startsWith("faculty") -> "teacher"
            local.startsWith("reception") -> "receptionist"
            local.startsWith("admission") -> "admissions_officer"
            local.startsWith("account") || local.startsWith("finance") -> "accountant"
            local.startsWith("parent") -> "parent"
            local.startsWith("driver") || local.startsWith("transport") -> "driver"
            else -> "student"
        }
    }

    suspend fun signOutRemote(accessToken: String) {
        val wasSupabase = activeAuthProvider == "supabase"
        cookieStore.clear()
        activeRefreshToken = ""
        activeExpiresAtSec = 0L
        activeUserId = ""
        activeUserEmail = ""
        activeAuthProvider = "supabase"
        if (!wasSupabase || !OrbitusConfig.isSupabaseConfigured || accessToken.isBlank()) return
        try {
            val request = Request.Builder()
                .url("${OrbitusConfig.supabaseUrl}/auth/v1/logout")
                .addHeader("apikey", OrbitusConfig.supabaseAnonKey)
                .addHeader("Authorization", "Bearer $accessToken")
                .post("{}".toRequestBody(jsonMediaType))
                .build()
            withContext(Dispatchers.IO) {
                httpClient.newCall(request).execute().close()
            }
        } catch (_: Exception) {
            // Best-effort remote logout
        }
    }

    // -------------------------------------------------------------------------
    // Offline Outbox Sync Batch
    // -------------------------------------------------------------------------

    suspend fun flushSyncBatch(
        accessToken: String,
        mutations: List<OutboxMutationEntity>
    ): ApiResult<List<String>> {
        val array = JSONArray()
        for (m in mutations) {
            val payloadJsonObj = try {
                JSONObject(m.payloadJson)
            } catch (_: Exception) {
                JSONObject().put("raw", m.payloadJson)
            }
            array.put(
                JSONObject()
                    .put("mutation_id", m.mutationId)
                    .put("type", m.type)
                    .put("endpoint", m.endpoint)
                    .put("method", m.method)
                    .put("payload", payloadJsonObj)
                    .put("created_at", m.createdAt)
            )
        }
        val body = JSONObject().put("mutations", array)
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/sync/batch", accessToken)
            .post(body.toString().toRequestBody(jsonMediaType))
            .build()

        return execute(request) { responseBody ->
            val root = parseObjectOrNull(responseBody)
            val syncedArr = root?.optJSONArray("syncedIds")
                ?: root?.optJSONArray("processedIds")
                ?: root?.optJSONArray("acknowledged")
            if (syncedArr != null && syncedArr.length() > 0) {
                buildList {
                    for (i in 0 until syncedArr.length()) {
                        val id = syncedArr.optString(i)
                        if (id.isNotBlank()) add(id)
                    }
                }
            } else {
                mutations.map { it.mutationId }
            }
        }
    }

    // -------------------------------------------------------------------------
    // Admin Dashboard, Students, Notices, Operations Hub
    // -------------------------------------------------------------------------

    suspend fun getDashboardSummary(accessToken: String): ApiResult<DashboardSummary> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/dashboard/summary", accessToken)
            .get()
            .build()

        return execute(request) { body ->
            val root = parseObjectOrNull(body) ?: JSONObject()
            val data = root.optJSONObject("data") ?: root.optJSONObject("summary") ?: root
            DashboardSummary(
                totalStudents = data.intVal("totalStudents", "total_students", "studentsCount", "students"),
                attendancePercent = data.dbl("todayAttendancePercent", "attendancePercentage", "attendance_percentage", "attendance_rate", "attendancePercent"),
                pendingFeesAmount = data.dbl("pendingFees", "pending_fees", "pendingDues", "pending_dues", "outstandingFees"),
                feeCollectionsAmount = data.dbl("feeCollections", "fee_collections", "totalCollected", "total_collected"),
                activeNoticesCount = data.intVal("activeNotices", "active_notices", "noticesCount", "notices"),
                activeBusesCount = data.intVal("activeBuses", "active_buses", "busesCount"),
                openIncidentsCount = data.intVal("openIncidents", "open_incidents", "incidentsCount"),
                pendingApprovalsCount = data.intVal("pendingApprovals", "pending_approvals", "approvalsCount"),
                presentToday = data.intVal("presentToday", "present_today"),
                totalStaff = data.intVal("totalStaff", "total_staff", "staffCount"),
                currencySymbol = data.str("currencySymbol", "currency_symbol", default = "₹")
            )
        }
    }

    suspend fun getStudents(
        accessToken: String,
        search: String = "",
        classFilter: String = "",
        sectionFilter: String = ""
    ): ApiResult<List<StudentRecord>> {
        val urlBuilder = "${OrbitusConfig.apiBaseUrl}/api/students".toHttpUrlOrNull()?.newBuilder()
            ?: return ApiResult.Error(null, "Invalid API URL")
        if (search.isNotBlank()) urlBuilder.addQueryParameter("search", search.trim())
        if (classFilter.isNotBlank()) urlBuilder.addQueryParameter("class", classFilter.trim())
        if (sectionFilter.isNotBlank()) urlBuilder.addQueryParameter("section", sectionFilter.trim())

        val request = authedRequest(urlBuilder.build().toString(), accessToken)
            .get()
            .build()

        return execute(request) { body ->
            val arr = parseArrayOrExtract(body, "students", "items", "records")
            buildList {
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    val first = obj.str("first_name", "firstName")
                    val last = obj.str("last_name", "lastName")
                    val combinedName = listOf(first, last).filter { it.isNotBlank() }.joinToString(" ")
                    add(
                        StudentRecord(
                            id = obj.str("id", "student_id", "studentId"),
                            fullName = obj.str("full_name", "fullName", "name", default = combinedName.ifBlank { "Unnamed Student" }),
                            admissionNumber = obj.str("admission_number", "admissionNumber", "admission_no"),
                            rollNumber = obj.str("roll_number", "rollNumber", "roll_no"),
                            className = obj.str("class_name", "className", "grade", "class"),
                            section = obj.str("section", "section_name", "division"),
                            guardianName = obj.str("guardian_name", "guardianName", "parent_name"),
                            guardianPhone = obj.str("guardian_phone", "guardianPhone", "phone", "parent_phone"),
                            email = obj.str("email"),
                            status = obj.str("status", default = "active")
                        )
                    )
                }
            }
        }
    }

    suspend fun admitStudent(accessToken: String, payload: JSONObject): ApiResult<String> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/students", accessToken)
            .post(payload.toString().toRequestBody(jsonMediaType))
            .build()

        return execute(request) { body ->
            parseObjectOrNull(body)?.str("message", default = "Student admitted successfully")
                ?: "Student admitted successfully"
        }
    }

    suspend fun transferStudentDivision(
        accessToken: String,
        studentId: String,
        newClassName: String,
        newSection: String,
        reason: String
    ): ApiResult<String> {
        val encodedId = URLEncoder.encode(studentId, "UTF-8")
        val payload = JSONObject()
            .put("class_name", newClassName.trim())
            .put("className", newClassName.trim())
            .put("section", newSection.trim())
            .put("division", newSection.trim())
            .put("reason", reason.trim())

        val request = authedRequest(
            "${OrbitusConfig.apiBaseUrl}/api/admin/students/$encodedId/transfer-division",
            accessToken
        )
            .post(payload.toString().toRequestBody(jsonMediaType))
            .build()

        return execute(request) { body ->
            parseObjectOrNull(body)?.str("message", default = "Division transfer completed")
                ?: "Division transfer completed"
        }
    }

    suspend fun withdrawStudent(
        accessToken: String,
        studentId: String,
        reason: String
    ): ApiResult<String> {
        val encodedId = URLEncoder.encode(studentId, "UTF-8")
        val payload = JSONObject()
            .put("reason", reason.trim())
            .put("status", "withdrawn")

        val request = authedRequest(
            "${OrbitusConfig.apiBaseUrl}/api/reception/students/$encodedId/withdraw",
            accessToken
        )
            .post(payload.toString().toRequestBody(jsonMediaType))
            .build()

        return execute(request) { body ->
            parseObjectOrNull(body)?.str("message", default = "Student withdrawal / TC recorded")
                ?: "Student withdrawal / TC recorded"
        }
    }

    suspend fun getNotices(accessToken: String): ApiResult<List<NoticeItem>> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/notices", accessToken)
            .get()
            .build()

        return execute(request) { body ->
            val arr = parseArrayOrExtract(body, "notices", "items", "announcements")
            buildList {
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    add(
                        NoticeItem(
                            id = obj.str("id", default = "notice_$i"),
                            title = obj.str("title", "subject", default = "School Circular"),
                            content = obj.str("content", "body", "description", "message"),
                            category = obj.str("category", default = "General"),
                            priority = obj.str("priority", default = "normal"),
                            targetRoles = obj.stringList("target_roles", "targetRoles"),
                            authorName = obj.str("author_name", "authorName", "created_by_name"),
                            createdAt = obj.str("created_at", "createdAt", "published_at", "date")
                        )
                    )
                }
            }
        }
    }

    suspend fun postNotice(accessToken: String, payload: JSONObject): ApiResult<String> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/notices", accessToken)
            .post(payload.toString().toRequestBody(jsonMediaType))
            .build()

        return execute(request) { body ->
            parseObjectOrNull(body)?.str("message", default = "Notice published")
                ?: "Notice published"
        }
    }

    suspend fun getApprovals(accessToken: String): ApiResult<List<ApprovalItem>> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/approvals", accessToken)
            .get()
            .build()
        return execute(request) { body ->
            val arr = parseArrayOrExtract(body, "approvals", "requests", "items")
            buildList {
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    add(
                        ApprovalItem(
                            id = obj.str("id", default = "appr_$i"),
                            title = obj.str("title", "subject", "type", default = "Approval Request"),
                            category = obj.str("category", "request_type", default = "Operations"),
                            requesterName = obj.str("requester_name", "requesterName", "requested_by"),
                            requestedAt = obj.str("created_at", "requested_at"),
                            status = obj.str("status", default = "pending"),
                            details = obj.str("details", "description", "reason")
                        )
                    )
                }
            }
        }
    }

    suspend fun updateApproval(accessToken: String, payload: JSONObject): ApiResult<String> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/approvals", accessToken)
            .patch(payload.toString().toRequestBody(jsonMediaType))
            .build()
        return execute(request) { body ->
            parseObjectOrNull(body)?.str("message", default = "Approval updated") ?: "Approval updated"
        }
    }

    suspend fun getStaffDirectory(accessToken: String): ApiResult<List<StaffMember>> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/staff", accessToken)
            .get()
            .build()
        return execute(request) { body ->
            val arr = parseArrayOrExtract(body, "staff", "teachers", "members", "items")
            buildList {
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    add(
                        StaffMember(
                            id = obj.str("id", default = "staff_$i"),
                            fullName = obj.str("full_name", "fullName", "name", default = "Staff Member"),
                            role = obj.str("role", "designation", default = "Faculty"),
                            department = obj.str("department", "subject"),
                            email = obj.str("email"),
                            phone = obj.str("phone", "mobile")
                        )
                    )
                }
            }
        }
    }

    suspend fun getLibraryCatalogue(accessToken: String): ApiResult<List<LibraryBook>> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/library", accessToken)
            .get()
            .build()
        return execute(request) { body ->
            val arr = parseArrayOrExtract(body, "books", "book_issues", "issues", "items")
            buildList {
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    val bookObj = obj.optJSONObject("book")
                    add(
                        LibraryBook(
                            id = obj.str("id", default = "book_$i"),
                            title = obj.str("title", "book_title")
                                .ifBlank { bookObj?.str("title").orEmpty() }
                                .ifBlank { "Library Book" },
                            author = obj.str("author").ifBlank { bookObj?.str("author").orEmpty() },
                            isbn = obj.str("isbn").ifBlank { bookObj?.str("isbn").orEmpty() },
                            rackNumber = obj.str("rack_number", "rackNumber", "shelf", "rack")
                                .ifBlank { bookObj?.str("rack_number", "rackNumber", "shelf").orEmpty() },
                            copies = obj.intVal("copies", "available_copies", default = 1).coerceAtLeast(1),
                            status = obj.str("status", default = if (obj.str("due_date").isNotBlank()) "issued" else "available"),
                            dueDate = obj.str("due_date", "dueDate", "return_date"),
                            borrowerName = obj.str("borrower_name", "student_name")
                        )
                    )
                }
            }
        }
    }

    suspend fun addLibraryBook(accessToken: String, payload: JSONObject): ApiResult<String> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/library", accessToken)
            .post(payload.toString().toRequestBody(jsonMediaType))
            .build()
        return execute(request) { body ->
            parseObjectOrNull(body)?.str("message", default = "Book added to library catalog")
                ?: "Book added to library catalog"
        }
    }

    suspend fun updateLibraryBookStatus(accessToken: String, payload: JSONObject): ApiResult<String> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/library", accessToken)
            .patch(payload.toString().toRequestBody(jsonMediaType))
            .build()
        return execute(request) { body ->
            parseObjectOrNull(body)?.str("message", default = "Library record updated")
                ?: "Library record updated"
        }
    }

    // -------------------------------------------------------------------------
    // Teacher Attendance, Quizzes, Assignments & Grades
    // -------------------------------------------------------------------------

    suspend fun getAttendance(
        accessToken: String,
        dateIso: String,
        className: String = "",
        section: String = ""
    ): ApiResult<List<AttendanceStudentRow>> {
        val urlBuilder = "${OrbitusConfig.apiBaseUrl}/api/attendance".toHttpUrlOrNull()?.newBuilder()
            ?: return ApiResult.Error(null, "Invalid API URL")
        urlBuilder.addQueryParameter("date", dateIso)
        if (className.isNotBlank()) urlBuilder.addQueryParameter("class", className)
        if (section.isNotBlank()) urlBuilder.addQueryParameter("section", section)

        val request = authedRequest(urlBuilder.build().toString(), accessToken)
            .get()
            .build()

        return execute(request) { body ->
            val arr = parseArrayOrExtract(body, "attendance", "records", "students", "items")
            buildList {
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    val studentObj = obj.optJSONObject("student")
                    add(
                        AttendanceStudentRow(
                            studentId = obj.str("student_id", "studentId", "id")
                                .ifBlank { studentObj?.str("id").orEmpty() },
                            studentName = obj.str("student_name", "studentName", "full_name", "name")
                                .ifBlank { studentObj?.str("full_name", "name").orEmpty() }
                                .ifBlank { "Student ${i + 1}" },
                            rollNumber = obj.str("roll_number", "rollNumber", "roll_no")
                                .ifBlank { studentObj?.str("roll_number", "roll_no").orEmpty() },
                            className = obj.str("class_name", "className", "class")
                                .ifBlank { studentObj?.str("class_name", "class").orEmpty() },
                            section = obj.str("section", "division")
                                .ifBlank { studentObj?.str("section").orEmpty() },
                            status = AttendanceStatus.fromApi(obj.str("status", default = "present"))
                        )
                    )
                }
            }
        }
    }

    suspend fun getStudentAttendanceSummary(accessToken: String): ApiResult<StudentAttendanceSummary> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/attendance", accessToken)
            .get()
            .build()

        return execute(request) { body ->
            val root = parseObjectOrNull(body) ?: JSONObject()
            val summary = root.optJSONObject("summary") ?: root.optJSONObject("data") ?: root
            val records = parseArrayOrExtract(body, "attendance", "records", "items")
            var present = summary.intVal("present", "presentDays", "present_days")
            var absent = summary.intVal("absent", "absentDays", "absent_days")
            var late = summary.intVal("late", "lateDays", "late_days")
            if (present == 0 && absent == 0 && late == 0 && records.length() > 0) {
                for (i in 0 until records.length()) {
                    val row = records.optJSONObject(i) ?: continue
                    when (AttendanceStatus.fromApi(row.str("status"))) {
                        AttendanceStatus.PRESENT -> present++
                        AttendanceStatus.ABSENT -> absent++
                        AttendanceStatus.LATE -> late++
                    }
                }
            }
            val total = summary.intVal("total", "totalDays", "total_days", default = present + absent + late)
            val pct = summary.dbl("percentage", "attendancePercent", "attendance_percentage").let {
                if (it > 0.0) it else if (total > 0) ((present + late) * 100.0) / total else 0.0
            }
            StudentAttendanceSummary(
                attendancePercent = pct,
                presentDays = present,
                absentDays = absent,
                lateDays = late,
                totalDays = total
            )
        }
    }

    suspend fun getTeacherSchedule(accessToken: String): ApiResult<List<TeacherScheduleItem>> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/dashboard/summary", accessToken)
            .get()
            .build()

        return execute(request) { body ->
            val arr = parseArrayOrExtract(body, "schedule", "todaySchedule", "today_schedule", "classes", "timetable")
            buildList {
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    add(
                        TeacherScheduleItem(
                            id = obj.str("id", default = "sched_$i"),
                            period = obj.str("period", "slot", default = "Period ${i + 1}"),
                            timeRange = obj.str("time", "timeRange", "time_range", default = "${obj.str("start_time")} - ${obj.str("end_time")}".trim(' ', '-')),
                            subject = obj.str("subject", "subject_name", "title", default = "Class Session"),
                            className = obj.str("class_name", "className", "class", "grade"),
                            section = obj.str("section", "division"),
                            room = obj.str("room", "room_number", "location")
                        )
                    )
                }
            }
        }
    }

    suspend fun submitAttendance(accessToken: String, payload: JSONObject): ApiResult<String> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/attendance", accessToken)
            .post(payload.toString().toRequestBody(jsonMediaType))
            .build()

        return execute(request) { body ->
            parseObjectOrNull(body)?.str("message", default = "Attendance saved")
                ?: "Attendance saved"
        }
    }

    suspend fun getQuizzes(accessToken: String): ApiResult<List<QuizItem>> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/quizzes", accessToken)
            .get()
            .build()
        return execute(request) { body ->
            val arr = parseArrayOrExtract(body, "quizzes", "items")
            buildList {
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    add(
                        QuizItem(
                            id = obj.str("id", default = "quiz_$i"),
                            title = obj.str("title", "name", default = "Curriculum Quiz"),
                            subject = obj.str("subject", "subject_name"),
                            className = obj.str("class_name", "className", "grade"),
                            questionCount = obj.intVal("question_count", "questionCount", "questions_count"),
                            dueDate = obj.str("due_date", "dueDate", "scheduled_at"),
                            status = obj.str("status", default = "published")
                        )
                    )
                }
            }
        }
    }

    suspend fun createQuiz(accessToken: String, payload: JSONObject): ApiResult<String> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/quizzes", accessToken)
            .post(payload.toString().toRequestBody(jsonMediaType))
            .build()
        return execute(request) { body ->
            parseObjectOrNull(body)?.str("message", default = "Quiz created") ?: "Quiz created"
        }
    }

    suspend fun getAssignments(accessToken: String): ApiResult<List<AssignmentItem>> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/assignments", accessToken)
            .get()
            .build()
        return execute(request) { body ->
            val arr = parseArrayOrExtract(body, "assignments", "homework", "items")
            buildList {
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    add(
                        AssignmentItem(
                            id = obj.str("id", default = "asgn_$i"),
                            title = obj.str("title", default = "Homework"),
                            subject = obj.str("subject", "subject_name"),
                            className = obj.str("class_name", "className", "grade"),
                            dueDate = obj.str("due_date", "dueDate"),
                            description = obj.str("description", "instructions"),
                            status = obj.str("status", default = "assigned")
                        )
                    )
                }
            }
        }
    }

    suspend fun createAssignment(accessToken: String, payload: JSONObject): ApiResult<String> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/assignments", accessToken)
            .post(payload.toString().toRequestBody(jsonMediaType))
            .build()
        return execute(request) { body ->
            parseObjectOrNull(body)?.str("message", default = "Assignment published") ?: "Assignment published"
        }
    }

    suspend fun submitGradeEntry(accessToken: String, payload: JSONObject): ApiResult<String> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/grades", accessToken)
            .post(payload.toString().toRequestBody(jsonMediaType))
            .build()
        return execute(request) { body ->
            parseObjectOrNull(body)?.str("message", default = "Assessment score saved") ?: "Assessment score saved"
        }
    }

    // -------------------------------------------------------------------------
    // Reception: Visitors & Appointments
    // -------------------------------------------------------------------------

    suspend fun getVisitors(accessToken: String): ApiResult<List<VisitorRecord>> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/reception/visitors", accessToken)
            .get()
            .build()

        return execute(request) { body ->
            val arr = parseArrayOrExtract(body, "visitors", "items", "records")
            buildList {
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    val checkOut = obj.str("check_out_time", "checkOutTime", "checked_out_at")
                    val statusStr = obj.str("status").lowercase()
                    val isActive = if (statusStr.isNotBlank()) {
                        statusStr == "active" || statusStr == "checked_in" || statusStr == "on_campus"
                    } else {
                        checkOut.isBlank()
                    }
                    add(
                        VisitorRecord(
                            id = obj.str("id", "visitor_id"),
                            visitorName = obj.str("visitor_name", "visitorName", "name", default = "Visitor"),
                            phone = obj.str("phone", "phone_number", "contact"),
                            purpose = obj.str("purpose", "reason"),
                            hostName = obj.str("host", "host_name", "hostName", "meeting_with"),
                            badgeNumber = obj.str("badge_number", "badgeNumber", "pass_number"),
                            checkInTime = obj.str("check_in_time", "checkInTime", "created_at"),
                            checkOutTime = checkOut,
                            isActive = isActive
                        )
                    )
                }
            }
        }
    }

    suspend fun checkInVisitor(accessToken: String, payload: JSONObject): ApiResult<String> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/reception/visitors", accessToken)
            .post(payload.toString().toRequestBody(jsonMediaType))
            .build()

        return execute(request) { body ->
            parseObjectOrNull(body)?.str("message", default = "Visitor gate pass issued")
                ?: "Visitor gate pass issued"
        }
    }

    suspend fun checkoutVisitor(accessToken: String, payload: JSONObject): ApiResult<String> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/reception/visitors", accessToken)
            .patch(payload.toString().toRequestBody(jsonMediaType))
            .build()

        return execute(request) { body ->
            parseObjectOrNull(body)?.str("message", default = "Visitor checked out")
                ?: "Visitor checked out"
        }
    }

    suspend fun getAppointments(accessToken: String): ApiResult<List<AppointmentRecord>> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/reception/appointments", accessToken)
            .get()
            .build()

        return execute(request) { body ->
            val arr = parseArrayOrExtract(body, "appointments", "items", "records")
            buildList {
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    add(
                        AppointmentRecord(
                            id = obj.str("id", "appointment_id"),
                            guestName = obj.str("guest_name", "guestName", "visitor_name", "parent_name", "name", default = "Guest"),
                            phone = obj.str("phone", "contact_phone"),
                            purpose = obj.str("purpose", "subject", "reason"),
                            hostName = obj.str("host", "host_name", "hostName", "staff_name"),
                            scheduledTime = obj.str("scheduled_at", "scheduledAt", "appointment_time", "date_time", "date"),
                            status = obj.str("status", default = "scheduled"),
                            notes = obj.str("notes", "remarks")
                        )
                    )
                }
            }
        }
    }

    suspend fun createAppointment(accessToken: String, payload: JSONObject): ApiResult<String> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/reception/appointments", accessToken)
            .post(payload.toString().toRequestBody(jsonMediaType))
            .build()

        return execute(request) { body ->
            parseObjectOrNull(body)?.str("message", default = "Appointment scheduled")
                ?: "Appointment scheduled"
        }
    }

    suspend fun updateAppointment(accessToken: String, payload: JSONObject): ApiResult<String> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/reception/appointments", accessToken)
            .patch(payload.toString().toRequestBody(jsonMediaType))
            .build()

        return execute(request) { body ->
            parseObjectOrNull(body)?.str("message", default = "Appointment updated")
                ?: "Appointment updated"
        }
    }

    // -------------------------------------------------------------------------
    // Accountant, Student/Parent Payments & Services
    // -------------------------------------------------------------------------

    suspend fun getAccountingOverview(accessToken: String): ApiResult<AccountingOverview> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/accounting", accessToken)
            .get()
            .build()

        return execute(request) { body ->
            val root = parseObjectOrNull(body) ?: JSONObject()
            val data = root.optJSONObject("data") ?: root
            val summary = data.optJSONObject("summary") ?: data

            val invoicesArr = parseArrayOrExtract(body, "invoices", "fees", "feeInvoices")
            val invoices = buildList {
                for (i in 0 until invoicesArr.length()) {
                    val obj = invoicesArr.optJSONObject(i) ?: continue
                    add(parseInvoice(obj, i))
                }
            }

            val expensesArr = parseArrayOrExtract(body, "expenses", "schoolExpenses")
            val expenses = buildList {
                for (i in 0 until expensesArr.length()) {
                    val obj = expensesArr.optJSONObject(i) ?: continue
                    add(
                        ExpenseRecord(
                            id = obj.str("id", default = "exp_$i"),
                            title = obj.str("title", "description", "name", default = "Expense"),
                            category = obj.str("category", default = "Operations"),
                            amount = obj.dbl("amount", "total"),
                            vendor = obj.str("vendor", "payee", "paid_to"),
                            date = obj.str("date", "expense_date", "created_at"),
                            status = obj.str("status", default = "pending"),
                            notes = obj.str("notes", "remarks")
                        )
                    )
                }
            }

            val collected = summary.dbl("totalCollected", "total_collected", "collected")
                .let { if (it > 0) it else invoices.filter { inv -> inv.status.equals("paid", true) }.sumOf { inv -> inv.amount } }
            val pending = summary.dbl("pendingDues", "pending_dues", "pendingFees", "pending")
                .let { if (it > 0) it else invoices.filterNot { inv -> inv.status.equals("paid", true) }.sumOf { inv -> inv.amount - inv.paidAmount } }
            val expTotal = summary.dbl("totalExpenses", "total_expenses")
                .let { if (it > 0) it else expenses.sumOf { e -> e.amount } }

            AccountingOverview(
                totalCollected = collected,
                pendingDues = pending,
                totalExpenses = expTotal,
                currencySymbol = summary.str("currencySymbol", "currency_symbol", default = "₹"),
                invoices = invoices,
                expenses = expenses
            )
        }
    }

    suspend fun reconcileInvoice(accessToken: String, payload: JSONObject): ApiResult<String> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/accounting", accessToken)
            .patch(payload.toString().toRequestBody(jsonMediaType))
            .build()

        return execute(request) { body ->
            parseObjectOrNull(body)?.str("message", default = "Invoice reconciled")
                ?: "Invoice reconciled"
        }
    }

    suspend fun createExpense(accessToken: String, payload: JSONObject): ApiResult<String> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/accounting", accessToken)
            .post(payload.toString().toRequestBody(jsonMediaType))
            .build()

        return execute(request) { body ->
            parseObjectOrNull(body)?.str("message", default = "Expense submitted")
                ?: "Expense submitted"
        }
    }

    suspend fun getMyPayments(accessToken: String): ApiResult<List<InvoiceRecord>> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/payments", accessToken)
            .get()
            .build()

        return execute(request) { body ->
            val arr = parseArrayOrExtract(body, "invoices", "payments", "fees", "records")
            buildList {
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    add(parseInvoice(obj, i))
                }
            }
        }
    }

    suspend fun getStudentServices(accessToken: String): ApiResult<List<StudentServiceRecord>> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/student/services", accessToken)
            .get()
            .build()
        return execute(request) { body ->
            val arr = parseArrayOrExtract(body, "services", "records", "items")
            buildList {
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    add(
                        StudentServiceRecord(
                            id = obj.str("id", default = "svc_$i"),
                            category = obj.str("category", "type", default = "Vault"),
                            title = obj.str("title", "name", default = "Document"),
                            subtitle = obj.str("subtitle", "description", "notes"),
                            date = obj.str("date", "created_at"),
                            status = obj.str("status", default = "available")
                        )
                    )
                }
            }
        }
    }

    // -------------------------------------------------------------------------
    // Driver Transport Telemetry, Boarding & Safety Incidents
    // -------------------------------------------------------------------------

    suspend fun getTransportRoutes(accessToken: String): ApiResult<List<BusRouteInfo>> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/transport/routes", accessToken)
            .get()
            .build()

        return execute(request) { body ->
            val arr = parseArrayOrExtract(body, "routes", "buses", "vehicles", "items")
            buildList {
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    add(
                        BusRouteInfo(
                            id = obj.str("id", "route_id", "bus_id", default = "route_$i"),
                            busNumber = obj.str("bus_number", "busNumber", "vehicle_number", "name", default = "Bus ${i + 1}"),
                            routeName = obj.str("route_name", "routeName", "route", "title", default = "Assigned Route"),
                            vehiclePlate = obj.str("vehicle_plate", "plate_number", "registration_no"),
                            driverName = obj.str("driver_name", "driverName"),
                            currentStop = obj.str("current_stop", "currentStop", "next_stop"),
                            delayMinutes = obj.intVal("delay_minutes", "delayMinutes"),
                            status = obj.str("status", default = "on_time"),
                            lastUpdated = obj.str("updated_at", "last_updated", "timestamp"),
                            lastLat = obj.dbl("lat", "latitude"),
                            lastLng = obj.dbl("lng", "longitude")
                        )
                    )
                }
            }
        }
    }

    suspend fun getBoardingChecklist(accessToken: String, routeId: String): ApiResult<List<BoardingStudentItem>> {
        val urlBuilder = "${OrbitusConfig.apiBaseUrl}/api/transport/boarding".toHttpUrlOrNull()?.newBuilder()
            ?: return ApiResult.Error(null, "Invalid API URL")
        if (routeId.isNotBlank()) urlBuilder.addQueryParameter("route_id", routeId)
        val request = authedRequest(urlBuilder.build().toString(), accessToken).get().build()
        return execute(request) { body ->
            val arr = parseArrayOrExtract(body, "boarding_events", "students", "roster", "items")
            buildList {
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    add(
                        BoardingStudentItem(
                            id = obj.str("id", default = "brd_$i"),
                            studentId = obj.str("student_id", "studentId", "id"),
                            studentName = obj.str("student_name", "studentName", "full_name", "name", default = "Student ${i + 1}"),
                            stopName = obj.str("stop_name", "stopName", "pickup_stop", default = "Campus Stop"),
                            boarded = obj.boolVal("boarded", "is_boarded") || obj.str("status").equals("boarded", true)
                        )
                    )
                }
            }
        }
    }

    suspend fun recordBoardingEvent(accessToken: String, payload: JSONObject): ApiResult<String> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/transport/boarding", accessToken)
            .post(payload.toString().toRequestBody(jsonMediaType))
            .build()
        return execute(request) { "Boarding status updated" }
    }

    suspend fun sendBusTelemetry(accessToken: String, payload: JSONObject): ApiResult<String> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/transport/telemetry", accessToken)
            .post(payload.toString().toRequestBody(jsonMediaType))
            .build()

        return execute(request) { "Telemetry synced" }
    }

    suspend fun getIncidents(accessToken: String): ApiResult<List<IncidentRecord>> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/incidents", accessToken)
            .get()
            .build()

        return execute(request) { body ->
            val arr = parseArrayOrExtract(body, "incidents", "reports", "items")
            buildList {
                for (i in 0 until arr.length()) {
                    val obj = arr.optJSONObject(i) ?: continue
                    add(
                        IncidentRecord(
                            id = obj.str("id", default = "inc_$i"),
                            title = obj.str("title", default = "Safety Report"),
                            description = obj.str("description", "details"),
                            category = obj.str("category", default = "Transport"),
                            severity = obj.str("severity", default = "medium"),
                            createdAt = obj.str("created_at", "createdAt"),
                            status = obj.str("status", default = "open")
                        )
                    )
                }
            }
        }
    }

    suspend fun reportIncident(accessToken: String, payload: JSONObject): ApiResult<String> {
        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/incidents", accessToken)
            .post(payload.toString().toRequestBody(jsonMediaType))
            .build()

        return execute(request) { body ->
            parseObjectOrNull(body)?.str("message", default = "Incident reported")
                ?: "Incident reported"
        }
    }

    // -------------------------------------------------------------------------
    // Integrated OrbAI Mobile Assistant (/api/ai/chat)
    // -------------------------------------------------------------------------

    suspend fun sendOrbAiMessage(
        accessToken: String,
        prompt: String,
        provider: String,
        persona: String,
        deepThink: Boolean,
        webSearch: Boolean,
        history: List<OrbAiMessage>,
        attachmentName: String = "",
        attachmentContent: String = ""
    ): ApiResult<String> {
        val historyArr = JSONArray()
        history.takeLast(12).forEach { msg ->
            historyArr.put(
                JSONObject()
                    .put("role", msg.role)
                    .put("content", msg.content)
            )
        }
        val composedPrompt = if (attachmentContent.isNotBlank()) {
            val label = attachmentName.ifBlank { "Attached Note" }
            "${prompt.trim()}\n\n[Attached File: $label]\n${attachmentContent.take(4000)}"
        } else {
            prompt.trim()
        }
        val payload = JSONObject()
            .put("message", composedPrompt)
            .put("prompt", composedPrompt)
            .put("provider", provider.lowercase())
            .put("auto_route", true)
            .put("edu_only", true)
            .put("edu_soft_lock", true)
            .put("persona", persona)
            .put("subject", persona)
            .put("deepThink", deepThink)
            .put("deep_think", deepThink)
            .put("webSearch", webSearch)
            .put("web_search", webSearch)
            .put("history", historyArr)
        if (attachmentName.isNotBlank()) {
            payload.put("attachment_name", attachmentName)
        }

        val request = authedRequest("${OrbitusConfig.apiBaseUrl}/api/ai/chat", accessToken)
            .post(payload.toString().toRequestBody(jsonMediaType))
            .build()

        return execute(request) { body ->
            val obj = parseObjectOrNull(body)
            val dataObj = obj?.optJSONObject("data")
            obj?.str("reply", "response", "content", "answer", "message")
                ?.ifBlank { dataObj?.str("reply", "response", "content", "answer").orEmpty() }
                ?.ifBlank { body.trim() }
                ?: body.trim()
        }
    }

    // -------------------------------------------------------------------------
    // Internal Helpers
    // -------------------------------------------------------------------------

    fun updateSessionAuthContext(
        refreshToken: String,
        expiresAtEpochSec: Long,
        userId: String = "",
        email: String = "",
        authProvider: String = activeAuthProvider
    ) {
        if (refreshToken.isNotBlank()) activeRefreshToken = refreshToken
        if (expiresAtEpochSec > 0L) activeExpiresAtSec = expiresAtEpochSec
        if (userId.isNotBlank()) activeUserId = userId
        if (email.isNotBlank()) activeUserEmail = email
        activeAuthProvider = if (authProvider.equals("firebase", ignoreCase = true)) "firebase" else "supabase"
    }

    private fun authedRequest(
        url: String,
        accessToken: String,
        overrideUseBase64: Boolean? = null
    ): Request.Builder {
        val builder = Request.Builder()
            .url(url)
            .addHeader("Authorization", "Bearer $accessToken")
            .addHeader("Content-Type", "application/json")
            .addHeader("Accept", "application/json")

        if (activeAuthProvider == "firebase") {
            builder.addHeader("X-Auth-Provider", "firebase")
        } else {
            val ssrCookie = buildSupabaseSsrCookie(
                accessToken = accessToken,
                useBase64 = overrideUseBase64 ?: useBase64SsrCookie
            )
            if (ssrCookie.isNotBlank()) {
                builder.addHeader("Cookie", ssrCookie)
            }
        }
        return builder
    }

    private fun buildSupabaseSsrCookie(accessToken: String, useBase64: Boolean): String {
        if (accessToken.isBlank() || !OrbitusConfig.isSupabaseConfigured) return ""
        val projectRef = OrbitusConfig.supabaseUrl.toHttpUrlOrNull()
            ?.host
            ?.substringBefore(".")
            ?.takeIf { it.isNotBlank() }
            ?: return ""

        val sessionJson = JSONObject().apply {
            put("access_token", accessToken)
            put("refresh_token", activeRefreshToken)
            put("token_type", "bearer")
            put("expires_in", 3600)
            if (activeExpiresAtSec > 0L) {
                put("expires_at", activeExpiresAtSec)
            }
            if (activeUserId.isNotBlank() || activeUserEmail.isNotBlank()) {
                put(
                    "user",
                    JSONObject()
                        .put("id", activeUserId)
                        .put("email", activeUserEmail)
                )
            }
        }.toString()

        val cookieValue = if (useBase64) {
            "base64-" + Base64.encodeToString(
                sessionJson.toByteArray(Charsets.UTF_8),
                Base64.URL_SAFE or Base64.NO_WRAP or Base64.NO_PADDING
            )
        } else {
            URLEncoder.encode(sessionJson, "UTF-8")
        }

        return "sb-$projectRef-auth-token=$cookieValue"
    }

    private fun isSameRegistrableDomain(sourceHost: String, targetHost: String): Boolean {
        val a = sourceHost.lowercase().removePrefix("www.")
        val b = targetHost.lowercase().removePrefix("www.")
        return a == b || a.endsWith(".$b") || b.endsWith(".$a")
    }

    private fun parseAuthToken(responseBody: String, fallbackEmail: String): AuthTokenResponse {
        val root = parseObjectOrNull(responseBody) ?: JSONObject()
        val sessionObj = root.optJSONObject("session") ?: root.optJSONObject("data") ?: root
        val userObj = root.optJSONObject("user") ?: sessionObj.optJSONObject("user") ?: JSONObject()

        val accessToken = sessionObj.str("access_token", "accessToken", "token")
            .ifBlank { root.str("access_token", "accessToken", "token") }
        val refreshToken = sessionObj.str("refresh_token", "refreshToken")
            .ifBlank { root.str("refresh_token", "refreshToken") }
        val expiresAt = sessionObj.optLong("expires_at", 0L).let {
            if (it > 0L) it else (System.currentTimeMillis() / 1000L) + sessionObj.optLong("expires_in", 3600L)
        }
        if (accessToken.isBlank()) {
            throw IllegalStateException("Authentication succeeded without an access token.")
        }
        return AuthTokenResponse(
            accessToken = accessToken,
            refreshToken = refreshToken,
            expiresAtEpochSec = expiresAt,
            userId = userObj.str("id"),
            email = userObj.str("email", default = fallbackEmail)
        )
    }

    private fun parseInvoice(obj: JSONObject, index: Int): InvoiceRecord {
        val studentObj = obj.optJSONObject("student")
        return InvoiceRecord(
            id = obj.str("id", "invoice_id", "invoiceId", default = "inv_$index"),
            invoiceNumber = obj.str("invoice_number", "invoiceNumber", "receipt_no", default = "INV-${index + 1}"),
            studentId = obj.str("student_id", "studentId").ifBlank { studentObj?.str("id").orEmpty() },
            studentName = obj.str("student_name", "studentName")
                .ifBlank { studentObj?.str("full_name", "name").orEmpty() },
            className = obj.str("class_name", "className", "grade")
                .ifBlank { studentObj?.str("class_name", "class").orEmpty() },
            title = obj.str("title", "description", "fee_head", "fee_type", default = "Tuition Fee"),
            amount = obj.dbl("amount", "total_amount", "totalAmount", "net_amount"),
            paidAmount = obj.dbl("paid_amount", "paidAmount"),
            dueDate = obj.str("due_date", "dueDate"),
            status = obj.str("status", default = "pending"),
            paymentMode = obj.str("payment_mode", "paymentMode", "collection_mode", "mode", default = "UPI"),
            upiId = obj.str("upi_id", "upiId", "vpa"),
            upiUri = obj.str("upi_uri", "upiUri", "upi_link"),
            receiptUrl = obj.str("receipt_url", "receiptUrl"),
            paidAt = obj.str("paid_at", "paidAt"),
            currencySymbol = obj.str("currency_symbol", "currencySymbol", default = "₹")
        )
    }

    private suspend fun <T> execute(
        request: Request,
        parser: (String) -> T
    ): ApiResult<T> = withContext(Dispatchers.IO) {
        try {
            val outboundRequest = if (activeAuthProvider == "firebase" && request.header("Authorization") != null) {
                val freshToken = GoogleFirebaseAuthHelper.fetchFreshFirebaseIdToken(forceRefresh = false)?.first
                if (!freshToken.isNullOrBlank()) {
                    request.newBuilder()
                        .header("Authorization", "Bearer $freshToken")
                        .build()
                } else {
                    request
                }
            } else {
                request
            }
            httpClient.newCall(outboundRequest).execute().use { response ->
                val bodyStr = response.body?.string().orEmpty()
                if (response.isSuccessful) {
                    try {
                        ApiResult.Success(parser(bodyStr))
                    } catch (e: Exception) {
                        ApiResult.Error(response.code, e.message ?: "Unable to parse server response")
                    }
                } else {
                    val defaultMsg = when (response.code) {
                        401 -> "Please sign in again to continue."
                        403 -> "You don't have access to this section."
                        404 -> "This isn't available in the app right now. You can view it on the web portal."
                        in 500..599 -> "Something went wrong on our end. Please try again in a moment."
                        else -> "Something went wrong. Please try again."
                    }
                    ApiResult.Error(response.code, extractErrorMessage(bodyStr, defaultMsg))
                }
            }
        } catch (e: IOException) {
            ApiResult.Error(null, "Can't reach Orbitus right now. Check your internet connection and try again.")
        } catch (e: Exception) {
            ApiResult.Error(null, "Something went wrong. Please try again.")
        }
    }
}
