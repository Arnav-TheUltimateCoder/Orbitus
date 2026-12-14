package com.example.data.repository

import com.example.data.local.OutboxDao
import com.example.data.local.OutboxMutationEntity
import com.example.data.local.SessionStorage
import com.example.data.model.AccountingOverview
import com.example.data.model.ApiResult
import com.example.data.model.AppointmentRecord
import com.example.data.model.ApprovalItem
import com.example.data.model.AssignmentItem
import com.example.data.model.AttendanceStudentRow
import com.example.data.model.BoardingStudentItem
import com.example.data.model.BusRouteInfo
import com.example.data.model.DashboardSummary
import com.example.data.model.IncidentRecord
import com.example.data.model.InvoiceRecord
import com.example.data.model.LibraryBook
import com.example.data.model.NoticeItem
import com.example.data.model.OrbAiMessage
import com.example.data.model.QuizItem
import com.example.data.model.StaffMember
import com.example.data.model.StudentAttendanceSummary
import com.example.data.model.StudentRecord
import com.example.data.model.StudentServiceRecord
import com.example.data.model.TeacherScheduleItem
import com.example.data.model.TelemetryPing
import com.example.data.model.UserSession
import com.example.data.model.VisitorRecord
import android.content.Context
import com.example.data.network.ConnectivityObserver
import com.example.data.network.GoogleFirebaseAuthHelper
import com.example.data.network.OrbitusApiClient
import com.google.firebase.auth.FirebaseUser
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID

class OrbitusRepository(
    private val api: OrbitusApiClient,
    private val sessionStorage: SessionStorage,
    private val outboxDao: OutboxDao,
    private val connectivityObserver: ConnectivityObserver
) {
    private val syncMutex = Mutex()

    val isOnline: StateFlow<Boolean> = connectivityObserver.isOnline
    val pendingOutboxItems: Flow<List<OutboxMutationEntity>> = outboxDao.observeAll()
    val pendingOutboxCount: Flow<Int> = outboxDao.observeCount()

    // -------------------------------------------------------------------------
    // Health & Exponential-Backoff Sync
    // -------------------------------------------------------------------------

    suspend fun pingServerHealth(): Boolean {
        if (!connectivityObserver.checkCurrentConnectivity()) return false
        return api.checkHealth() is ApiResult.Success
    }

    suspend fun flushOutboxWithBackoff(accessToken: String, maxAttempts: Int = 3): ApiResult<Int> {
        var attempt = 0
        var backoffMs = 1200L
        var lastResult: ApiResult<Int> = ApiResult.Success(0)
        while (attempt < maxAttempts) {
            lastResult = flushOutbox(accessToken)
            if (lastResult is ApiResult.Success) return lastResult
            if (lastResult is ApiResult.Error && lastResult.httpCode in listOf(401, 403, 400, 422)) {
                return lastResult
            }
            attempt++
            if (attempt < maxAttempts) {
                delay(backoffMs)
                backoffMs *= 2
            }
        }
        return lastResult
    }

    suspend fun flushOutbox(accessToken: String): ApiResult<Int> = syncMutex.withLock {
        if (accessToken.isBlank()) return ApiResult.Success(0)
        if (!connectivityObserver.checkCurrentConnectivity()) {
            return ApiResult.Error(null, "Offline — changes will sync automatically when connected.")
        }
        val batch = outboxDao.getPendingBatch(limit = 50)
        if (batch.isEmpty()) return ApiResult.Success(0)

        return when (val result = api.flushSyncBatch(accessToken, batch)) {
            is ApiResult.Success -> {
                val ids = result.data.ifEmpty { batch.map { it.mutationId } }
                outboxDao.deleteByIds(ids)
                ApiResult.Success(ids.size)
            }
            is ApiResult.Error -> {
                batch.forEach { item ->
                    outboxDao.recordFailure(item.mutationId, result.message)
                }
                result
            }
            is ApiResult.QueuedOffline -> ApiResult.Success(0)
        }
    }

    // -------------------------------------------------------------------------
    // Authentication & Session
    // -------------------------------------------------------------------------

    suspend fun resolveFreshSession(session: UserSession): UserSession {
        if (session.authProvider == "firebase") {
            val refreshed = GoogleFirebaseAuthHelper.fetchFreshFirebaseIdToken(forceRefresh = false)
            if (refreshed != null && refreshed.first.isNotBlank()) {
                val (freshToken, freshExpiry) = refreshed
                api.updateSessionAuthContext(
                    refreshToken = "",
                    expiresAtEpochSec = freshExpiry,
                    userId = session.userId,
                    email = session.email,
                    authProvider = "firebase"
                )
                if (freshToken != session.accessToken) {
                    val updated = session.copy(
                        accessToken = freshToken,
                        expiresAtEpochSec = freshExpiry
                    )
                    sessionStorage.saveSession(updated)
                    return updated
                }
            }
            return session
        }

        val nowSec = System.currentTimeMillis() / 1000L
        if (session.expiresAtEpochSec > 0L &&
            nowSec >= session.expiresAtEpochSec - 60L &&
            session.refreshToken.isNotBlank() &&
            connectivityObserver.checkCurrentConnectivity()
        ) {
            val refreshed = api.refreshSupabaseToken(session.refreshToken)
            if (refreshed is ApiResult.Success) {
                val updated = session.copy(
                    accessToken = refreshed.data.accessToken,
                    refreshToken = refreshed.data.refreshToken.ifBlank { session.refreshToken },
                    expiresAtEpochSec = refreshed.data.expiresAtEpochSec
                )
                api.updateSessionAuthContext(
                    refreshToken = updated.refreshToken,
                    expiresAtEpochSec = updated.expiresAtEpochSec,
                    userId = updated.userId,
                    email = updated.email,
                    authProvider = "supabase"
                )
                sessionStorage.saveSession(updated)
                return updated
            }
        }
        return session
    }

    suspend fun restoreSession(): UserSession? {
        val cached = sessionStorage.loadSession() ?: return null
        api.updateSessionAuthContext(
            refreshToken = cached.refreshToken,
            expiresAtEpochSec = cached.expiresAtEpochSec,
            userId = cached.userId,
            email = cached.email,
            authProvider = cached.authProvider
        )
        if (!connectivityObserver.checkCurrentConnectivity()) {
            return cached
        }

        if (cached.authProvider == "firebase") {
            val fbUser = GoogleFirebaseAuthHelper.currentFirebaseUser()
            if (fbUser == null) {
                sessionStorage.clearSession()
                return null
            }
            val tokenPair = GoogleFirebaseAuthHelper.fetchFreshFirebaseIdToken(forceRefresh = false)
            val freshToken = tokenPair?.first ?: cached.accessToken
            val freshExpiry = tokenPair?.second ?: cached.expiresAtEpochSec
            return when (
                val meResult = api.fetchMe(
                    accessToken = freshToken,
                    refreshToken = "",
                    expiresAtEpochSec = freshExpiry,
                    userId = fbUser.uid.ifBlank { cached.userId },
                    email = fbUser.email.orEmpty().ifBlank { cached.email },
                    authProvider = "firebase",
                    fallbackFullName = fbUser.displayName.orEmpty().ifBlank { cached.fullName }
                )
            ) {
                is ApiResult.Success -> {
                    sessionStorage.saveSession(meResult.data)
                    meResult.data
                }
                is ApiResult.Error -> cached.copy(accessToken = freshToken, expiresAtEpochSec = freshExpiry)
                is ApiResult.QueuedOffline -> cached
            }
        }

        val nowSec = System.currentTimeMillis() / 1000L
        var activeToken = cached.accessToken
        var activeRefresh = cached.refreshToken
        var activeExpiry = cached.expiresAtEpochSec

        if (activeExpiry > 0L && nowSec >= activeExpiry - 60 && activeRefresh.isNotBlank()) {
            when (val refreshed = api.refreshSupabaseToken(activeRefresh)) {
                is ApiResult.Success -> {
                    activeToken = refreshed.data.accessToken
                    activeRefresh = refreshed.data.refreshToken.ifBlank { activeRefresh }
                    activeExpiry = refreshed.data.expiresAtEpochSec
                }
                else -> Unit
            }
        }

        return when (
            val meResult = api.fetchMe(
                accessToken = activeToken,
                refreshToken = activeRefresh,
                expiresAtEpochSec = activeExpiry,
                userId = cached.userId,
                email = cached.email,
                authProvider = "supabase"
            )
        ) {
            is ApiResult.Success -> {
                sessionStorage.saveSession(meResult.data)
                meResult.data
            }
            is ApiResult.Error -> {
                if (meResult.httpCode == 401) {
                    sessionStorage.clearSession()
                    null
                } else {
                    cached
                }
            }
            is ApiResult.QueuedOffline -> cached
        }
    }

    suspend fun completeFirebaseGoogleSignIn(
        firebaseUser: FirebaseUser,
        firebaseIdToken: String,
        expiresAtEpochSec: Long
    ): ApiResult<UserSession> {
        val meRes = api.fetchMe(
            accessToken = firebaseIdToken,
            refreshToken = "",
            expiresAtEpochSec = expiresAtEpochSec,
            userId = firebaseUser.uid,
            email = firebaseUser.email.orEmpty(),
            authProvider = "firebase",
            fallbackFullName = firebaseUser.displayName.orEmpty()
        )
        if (meRes is ApiResult.Success) {
            sessionStorage.saveSession(meRes.data)
        }
        return meRes
    }

    suspend fun signInWithPassword(email: String, password: String): ApiResult<UserSession> {
        return when (val tokenRes = api.signInWithPassword(email, password)) {
            is ApiResult.Success -> {
                val meRes = api.fetchMe(
                    accessToken = tokenRes.data.accessToken,
                    refreshToken = tokenRes.data.refreshToken,
                    expiresAtEpochSec = tokenRes.data.expiresAtEpochSec,
                    userId = tokenRes.data.userId,
                    email = tokenRes.data.email.ifBlank { email.trim() },
                    authProvider = "supabase"
                )
                if (meRes is ApiResult.Success) {
                    sessionStorage.saveSession(meRes.data)
                }
                meRes
            }
            is ApiResult.Error -> tokenRes
            is ApiResult.QueuedOffline -> tokenRes
        }
    }

    suspend fun signUpWithPassword(
        email: String,
        fullName: String,
        password: String
    ): ApiResult<UserSession?> {
        return when (val tokenRes = api.signUpWithPassword(email, fullName, password)) {
            is ApiResult.Success -> {
                if (tokenRes.data.accessToken.isBlank()) {
                    ApiResult.Success(null)
                } else {
                    when (
                        val meRes = api.fetchMe(
                            accessToken = tokenRes.data.accessToken,
                            refreshToken = tokenRes.data.refreshToken,
                            expiresAtEpochSec = tokenRes.data.expiresAtEpochSec,
                            userId = tokenRes.data.userId,
                            email = tokenRes.data.email.ifBlank { email.trim() },
                            authProvider = "supabase",
                            fallbackFullName = fullName.trim()
                        )
                    ) {
                        is ApiResult.Success -> {
                            sessionStorage.saveSession(meRes.data)
                            ApiResult.Success(meRes.data)
                        }
                        is ApiResult.Error -> meRes
                        is ApiResult.QueuedOffline -> meRes
                    }
                }
            }
            is ApiResult.Error -> tokenRes
            is ApiResult.QueuedOffline -> tokenRes
        }
    }

    suspend fun sendEmailOtp(email: String): ApiResult<String> = api.sendEmailOtp(email)

    suspend fun verifyEmailOtp(email: String, otp: String): ApiResult<UserSession> {
        return when (val tokenRes = api.verifyEmailOtp(email, otp)) {
            is ApiResult.Success -> {
                val meRes = api.fetchMe(
                    accessToken = tokenRes.data.accessToken,
                    refreshToken = tokenRes.data.refreshToken,
                    expiresAtEpochSec = tokenRes.data.expiresAtEpochSec,
                    userId = tokenRes.data.userId,
                    email = tokenRes.data.email.ifBlank { email.trim() },
                    authProvider = "supabase"
                )
                if (meRes is ApiResult.Success) {
                    sessionStorage.saveSession(meRes.data)
                }
                meRes
            }
            is ApiResult.Error -> tokenRes
            is ApiResult.QueuedOffline -> tokenRes
        }
    }

    suspend fun completeOAuthWithCode(authCode: String, codeVerifier: String): ApiResult<UserSession> {
        return when (val tokenRes = api.exchangeOAuthPkceCode(authCode, codeVerifier)) {
            is ApiResult.Success -> {
                val meRes = api.fetchMe(
                    accessToken = tokenRes.data.accessToken,
                    refreshToken = tokenRes.data.refreshToken,
                    expiresAtEpochSec = tokenRes.data.expiresAtEpochSec,
                    userId = tokenRes.data.userId,
                    email = tokenRes.data.email,
                    authProvider = "supabase"
                )
                if (meRes is ApiResult.Success) {
                    sessionStorage.saveSession(meRes.data)
                }
                meRes
            }
            is ApiResult.Error -> tokenRes
            is ApiResult.QueuedOffline -> tokenRes
        }
    }

    suspend fun completeOAuthWithTokens(
        accessToken: String,
        refreshToken: String,
        expiresAtEpochSec: Long
    ): ApiResult<UserSession> {
        val meRes = api.fetchMe(
            accessToken = accessToken,
            refreshToken = refreshToken,
            expiresAtEpochSec = expiresAtEpochSec,
            authProvider = "supabase"
        )
        if (meRes is ApiResult.Success) {
            sessionStorage.saveSession(meRes.data)
        }
        return meRes
    }

    suspend fun signOut(accessToken: String, authProvider: String, context: Context) {
        if (authProvider == "firebase") {
            GoogleFirebaseAuthHelper.signOutFirebaseAndCredentials(context)
        }
        api.signOutRemote(accessToken)
        sessionStorage.clearSession()
        outboxDao.clearAll()
    }

    // -------------------------------------------------------------------------
    // Outbox Helper
    // -------------------------------------------------------------------------

    private suspend fun enqueueMutation(
        type: String,
        endpoint: String,
        method: String,
        payload: JSONObject,
        summary: String
    ): ApiResult.QueuedOffline {
        val mutationId = UUID.randomUUID().toString()
        payload.put("mutation_id", mutationId)
        outboxDao.enqueue(
            OutboxMutationEntity(
                mutationId = mutationId,
                type = type,
                endpoint = endpoint,
                method = method,
                payloadJson = payload.toString(),
                summary = summary
            )
        )
        return ApiResult.QueuedOffline(
            mutationId = mutationId,
            message = "Saved on your phone ($summary). We'll sync it once you're back online."
        )
    }

    private suspend fun executeOrQueue(
        accessToken: String,
        type: String,
        endpoint: String,
        method: String,
        payload: JSONObject,
        summary: String,
        onlineCall: suspend (String, JSONObject) -> ApiResult<String>
    ): ApiResult<String> {
        if (!connectivityObserver.checkCurrentConnectivity()) {
            return enqueueMutation(type, endpoint, method, payload, summary)
        }
        val result = onlineCall(accessToken, payload)
        return if (result is ApiResult.Error && result.httpCode == null) {
            enqueueMutation(type, endpoint, method, payload, summary)
        } else {
            result
        }
    }

    // -------------------------------------------------------------------------
    // Admin, Students, Notices & Operations Hub
    // -------------------------------------------------------------------------

    suspend fun getDashboardSummary(token: String): ApiResult<DashboardSummary> = api.getDashboardSummary(token)

    suspend fun getStudents(
        token: String,
        search: String = "",
        classFilter: String = "",
        sectionFilter: String = ""
    ): ApiResult<List<StudentRecord>> = api.getStudents(token, search, classFilter, sectionFilter)

    suspend fun admitStudent(
        token: String,
        fullName: String,
        className: String,
        section: String,
        rollNumber: String,
        guardianName: String,
        guardianPhone: String,
        email: String,
        vaultDocs: List<String> = emptyList()
    ): ApiResult<String> {
        val docsArr = JSONArray().apply { vaultDocs.forEach { put(it) } }
        val payload = JSONObject()
            .put("full_name", fullName.trim())
            .put("name", fullName.trim())
            .put("class_name", className.trim())
            .put("section", section.trim())
            .put("roll_number", rollNumber.trim())
            .put("guardian_name", guardianName.trim())
            .put("guardian_phone", guardianPhone.trim())
            .put("email", email.trim())
            .put("verified_documents", docsArr)
        return executeOrQueue(
            accessToken = token,
            type = "students",
            endpoint = "/api/students",
            method = "POST",
            payload = payload,
            summary = "Admit ${fullName.trim()}",
            onlineCall = api::admitStudent
        )
    }

    suspend fun transferStudentDivision(
        token: String,
        studentId: String,
        newClassName: String,
        newSection: String,
        reason: String
    ): ApiResult<String> = api.transferStudentDivision(token, studentId, newClassName, newSection, reason)

    suspend fun withdrawStudent(token: String, studentId: String, reason: String): ApiResult<String> =
        api.withdrawStudent(token, studentId, reason)

    suspend fun getNotices(token: String): ApiResult<List<NoticeItem>> = api.getNotices(token)

    suspend fun createNotice(
        token: String,
        title: String,
        content: String,
        category: String,
        priority: String,
        targetRoles: List<String>
    ): ApiResult<String> {
        val rolesArr = JSONArray().apply { targetRoles.forEach { put(it) } }
        val payload = JSONObject()
            .put("title", title.trim())
            .put("content", content.trim())
            .put("category", category.trim())
            .put("priority", priority.trim().lowercase())
            .put("target_roles", rolesArr)

        return executeOrQueue(
            accessToken = token,
            type = "notices",
            endpoint = "/api/notices",
            method = "POST",
            payload = payload,
            summary = "Notice: ${title.trim().take(28)}",
            onlineCall = api::postNotice
        )
    }

    suspend fun getApprovals(token: String): ApiResult<List<ApprovalItem>> = api.getApprovals(token)

    suspend fun resolveApproval(token: String, approvalId: String, decision: String): ApiResult<String> {
        val payload = JSONObject()
            .put("id", approvalId)
            .put("approvalId", approvalId)
            .put("status", decision)
        return executeOrQueue(
            accessToken = token,
            type = "approvals",
            endpoint = "/api/approvals",
            method = "PATCH",
            payload = payload,
            summary = "Approval -> $decision",
            onlineCall = api::updateApproval
        )
    }

    suspend fun getStaffDirectory(token: String): ApiResult<List<StaffMember>> = api.getStaffDirectory(token)

    suspend fun getLibraryCatalogue(token: String): ApiResult<List<LibraryBook>> = api.getLibraryCatalogue(token)

    suspend fun addLibraryBook(
        token: String,
        title: String,
        author: String,
        isbn: String,
        rackNumber: String,
        copies: Int
    ): ApiResult<String> {
        val payload = JSONObject()
            .put("title", title.trim())
            .put("author", author.trim())
            .put("isbn", isbn.trim())
            .put("rack_number", rackNumber.trim())
            .put("rackNumber", rackNumber.trim())
            .put("copies", copies.coerceAtLeast(1))
            .put("status", "available")
        return executeOrQueue(
            accessToken = token,
            type = "library",
            endpoint = "/api/library",
            method = "POST",
            payload = payload,
            summary = "Add book: ${title.trim().take(24)}",
            onlineCall = api::addLibraryBook
        )
    }

    suspend fun issueOrReturnBook(
        token: String,
        bookId: String,
        bookTitle: String,
        action: String,
        borrowerName: String = "",
        dueDate: String = ""
    ): ApiResult<String> {
        val nextStatus = if (action.equals("issue", ignoreCase = true)) "issued" else "available"
        val payload = JSONObject()
            .put("id", bookId)
            .put("book_id", bookId)
            .put("bookId", bookId)
            .put("action", action.lowercase())
            .put("status", nextStatus)
        if (borrowerName.isNotBlank()) {
            payload.put("borrower_name", borrowerName.trim())
            payload.put("student_name", borrowerName.trim())
        }
        if (dueDate.isNotBlank()) {
            payload.put("due_date", dueDate.trim())
            payload.put("dueDate", dueDate.trim())
        }
        return executeOrQueue(
            accessToken = token,
            type = "library",
            endpoint = "/api/library",
            method = "PATCH",
            payload = payload,
            summary = "${if (nextStatus == "issued") "Issue" else "Return"} ${bookTitle.take(22)}",
            onlineCall = api::updateLibraryBookStatus
        )
    }

    // -------------------------------------------------------------------------
    // Teacher Attendance, Quizzes, Homework & Grades
    // -------------------------------------------------------------------------

    suspend fun getTeacherSchedule(token: String): ApiResult<List<TeacherScheduleItem>> = api.getTeacherSchedule(token)

    suspend fun getAttendance(
        token: String,
        dateIso: String,
        className: String,
        section: String
    ): ApiResult<List<AttendanceStudentRow>> = api.getAttendance(token, dateIso, className, section)

    suspend fun submitAttendance(
        token: String,
        dateIso: String,
        className: String,
        section: String,
        sealed: Boolean,
        rows: List<AttendanceStudentRow>
    ): ApiResult<String> {
        val recordsArr = JSONArray()
        rows.forEach { row ->
            recordsArr.put(
                JSONObject()
                    .put("student_id", row.studentId)
                    .put("studentId", row.studentId)
                    .put("status", row.status.apiValue)
            )
        }
        val payload = JSONObject()
            .put("date", dateIso)
            .put("class_name", className)
            .put("section", section)
            .put("sealed", sealed)
            .put("records", recordsArr)

        return executeOrQueue(
            accessToken = token,
            type = "attendance",
            endpoint = "/api/attendance",
            method = "POST",
            payload = payload,
            summary = "Attendance $className-$section ($dateIso)",
            onlineCall = api::submitAttendance
        )
    }

    suspend fun getQuizzes(token: String): ApiResult<List<QuizItem>> = api.getQuizzes(token)

    suspend fun createQuiz(
        token: String,
        title: String,
        subject: String,
        className: String,
        questionCount: Int,
        dueDate: String
    ): ApiResult<String> {
        val payload = JSONObject()
            .put("title", title.trim())
            .put("subject", subject.trim())
            .put("class_name", className.trim())
            .put("question_count", questionCount)
            .put("due_date", dueDate.trim())
        return executeOrQueue(
            accessToken = token,
            type = "quizzes",
            endpoint = "/api/quizzes",
            method = "POST",
            payload = payload,
            summary = "Quiz: ${title.trim().take(24)}",
            onlineCall = api::createQuiz
        )
    }

    suspend fun getAssignments(token: String): ApiResult<List<AssignmentItem>> = api.getAssignments(token)

    suspend fun createAssignment(
        token: String,
        title: String,
        subject: String,
        className: String,
        dueDate: String,
        description: String
    ): ApiResult<String> {
        val payload = JSONObject()
            .put("title", title.trim())
            .put("subject", subject.trim())
            .put("class_name", className.trim())
            .put("due_date", dueDate.trim())
            .put("description", description.trim())
        return executeOrQueue(
            accessToken = token,
            type = "assignments",
            endpoint = "/api/assignments",
            method = "POST",
            payload = payload,
            summary = "Homework: ${title.trim().take(24)}",
            onlineCall = api::createAssignment
        )
    }

    suspend fun submitGradeEntry(
        token: String,
        studentId: String,
        subject: String,
        examTitle: String,
        score: Double,
        maxScore: Double,
        remarks: String
    ): ApiResult<String> {
        val payload = JSONObject()
            .put("student_id", studentId.trim())
            .put("subject", subject.trim())
            .put("exam_title", examTitle.trim())
            .put("score", score)
            .put("max_score", maxScore)
            .put("remarks", remarks.trim())
        return executeOrQueue(
            accessToken = token,
            type = "grades",
            endpoint = "/api/grades",
            method = "POST",
            payload = payload,
            summary = "Grade: $subject ($score/$maxScore)",
            onlineCall = api::submitGradeEntry
        )
    }

    // -------------------------------------------------------------------------
    // Reception: Visitors & Appointments
    // -------------------------------------------------------------------------

    suspend fun getVisitors(token: String): ApiResult<List<VisitorRecord>> = api.getVisitors(token)

    suspend fun checkInVisitor(
        token: String,
        visitorName: String,
        phone: String,
        purpose: String,
        hostName: String,
        badgeNumber: String
    ): ApiResult<String> {
        val payload = JSONObject()
            .put("visitor_name", visitorName.trim())
            .put("name", visitorName.trim())
            .put("phone", phone.trim())
            .put("purpose", purpose.trim())
            .put("host", hostName.trim())
            .put("host_name", hostName.trim())
            .put("badge_number", badgeNumber.trim())

        return executeOrQueue(
            accessToken = token,
            type = "visitors",
            endpoint = "/api/reception/visitors",
            method = "POST",
            payload = payload,
            summary = "Check-in ${visitorName.trim()}",
            onlineCall = api::checkInVisitor
        )
    }

    suspend fun checkoutVisitor(token: String, visitorId: String, visitorName: String): ApiResult<String> {
        val payload = JSONObject()
            .put("id", visitorId)
            .put("visitorId", visitorId)
            .put("action", "checkout")
            .put("status", "checked_out")

        return executeOrQueue(
            accessToken = token,
            type = "visitors",
            endpoint = "/api/reception/visitors",
            method = "PATCH",
            payload = payload,
            summary = "Check-out $visitorName",
            onlineCall = api::checkoutVisitor
        )
    }

    suspend fun getAppointments(token: String): ApiResult<List<AppointmentRecord>> = api.getAppointments(token)

    suspend fun createAppointment(
        token: String,
        guestName: String,
        phone: String,
        purpose: String,
        hostName: String,
        scheduledTime: String,
        notes: String
    ): ApiResult<String> {
        val payload = JSONObject()
            .put("guest_name", guestName.trim())
            .put("phone", phone.trim())
            .put("purpose", purpose.trim())
            .put("host_name", hostName.trim())
            .put("scheduled_at", scheduledTime.trim())
            .put("notes", notes.trim())

        return executeOrQueue(
            accessToken = token,
            type = "appointments",
            endpoint = "/api/reception/appointments",
            method = "POST",
            payload = payload,
            summary = "Appointment: ${guestName.trim()}",
            onlineCall = api::createAppointment
        )
    }

    suspend fun updateAppointmentStatus(
        token: String,
        appointmentId: String,
        newStatus: String
    ): ApiResult<String> {
        val payload = JSONObject()
            .put("id", appointmentId)
            .put("appointmentId", appointmentId)
            .put("status", newStatus)

        return executeOrQueue(
            accessToken = token,
            type = "appointments",
            endpoint = "/api/reception/appointments",
            method = "PATCH",
            payload = payload,
            summary = "Appointment -> $newStatus",
            onlineCall = api::updateAppointment
        )
    }

    // -------------------------------------------------------------------------
    // Accountant, Student & Parent Services
    // -------------------------------------------------------------------------

    suspend fun getAccountingOverview(token: String): ApiResult<AccountingOverview> = api.getAccountingOverview(token)

    suspend fun reconcileInvoice(
        token: String,
        invoiceId: String,
        invoiceLabel: String,
        paymentMode: String = "UPI"
    ): ApiResult<String> {
        val payload = JSONObject()
            .put("invoiceId", invoiceId)
            .put("paymentMode", paymentMode)
            .put("payment_mode", paymentMode)
            .put("status", "paid")
            .put("action", "reconcile")

        return executeOrQueue(
            accessToken = token,
            type = "accounting",
            endpoint = "/api/accounting",
            method = "PATCH",
            payload = payload,
            summary = "Reconcile $invoiceLabel ($paymentMode)",
            onlineCall = api::reconcileInvoice
        )
    }

    suspend fun createExpense(
        token: String,
        title: String,
        category: String,
        amount: Double,
        vendor: String,
        notes: String
    ): ApiResult<String> {
        val payload = JSONObject()
            .put("type", "expense")
            .put("title", title.trim())
            .put("category", category.trim())
            .put("amount", amount)
            .put("vendor", vendor.trim())
            .put("notes", notes.trim())

        return executeOrQueue(
            accessToken = token,
            type = "accounting",
            endpoint = "/api/accounting",
            method = "POST",
            payload = payload,
            summary = "Expense: ${title.trim()}",
            onlineCall = api::createExpense
        )
    }

    suspend fun getMyPayments(token: String): ApiResult<List<InvoiceRecord>> = api.getMyPayments(token)

    suspend fun getStudentAttendanceSummary(token: String): ApiResult<StudentAttendanceSummary> =
        api.getStudentAttendanceSummary(token)

    suspend fun getStudentServices(token: String): ApiResult<List<StudentServiceRecord>> =
        api.getStudentServices(token)

    // -------------------------------------------------------------------------
    // Driver Transport Telemetry, Boarding & Safety Incidents
    // -------------------------------------------------------------------------

    suspend fun getTransportRoutes(token: String): ApiResult<List<BusRouteInfo>> = api.getTransportRoutes(token)

    suspend fun getBoardingChecklist(token: String, routeId: String): ApiResult<List<BoardingStudentItem>> =
        api.getBoardingChecklist(token, routeId)

    suspend fun recordBoardingEvent(
        token: String,
        routeId: String,
        studentId: String,
        studentName: String,
        stopName: String,
        boarded: Boolean
    ): ApiResult<String> {
        val payload = JSONObject()
            .put("route_id", routeId)
            .put("student_id", studentId)
            .put("stop_name", stopName)
            .put("boarded", boarded)
            .put("status", if (boarded) "boarded" else "pending")
        return executeOrQueue(
            accessToken = token,
            type = "boarding_events",
            endpoint = "/api/transport/boarding",
            method = "POST",
            payload = payload,
            summary = "${if (boarded) "Boarded" else "Unmarked"}: $studentName",
            onlineCall = api::recordBoardingEvent
        )
    }

    suspend fun sendBusTelemetry(token: String, ping: TelemetryPing): ApiResult<String> {
        val payload = JSONObject()
            .put("bus_id", ping.busId)
            .put("route_id", ping.routeId)
            .put("lat", ping.lat)
            .put("lng", ping.lng)
            .put("speed", ping.speedMps.toDouble())
            .put("heading", ping.headingDeg.toDouble())
            .put("delay_minutes", ping.delayMinutes)
            .put("timestamp", ping.timestampIso)

        return executeOrQueue(
            accessToken = token,
            type = "bus_telemetry",
            endpoint = "/api/transport/telemetry",
            method = "POST",
            payload = payload,
            summary = "GPS Ping (${String.format("%.4f", ping.lat)}, ${String.format("%.4f", ping.lng)})",
            onlineCall = api::sendBusTelemetry
        )
    }

    suspend fun getIncidents(token: String): ApiResult<List<IncidentRecord>> = api.getIncidents(token)

    suspend fun reportIncident(
        token: String,
        title: String,
        description: String,
        category: String,
        severity: String
    ): ApiResult<String> {
        val payload = JSONObject()
            .put("title", title.trim())
            .put("description", description.trim())
            .put("category", category.trim())
            .put("severity", severity.trim().lowercase())

        return executeOrQueue(
            accessToken = token,
            type = "incidents",
            endpoint = "/api/incidents",
            method = "POST",
            payload = payload,
            summary = "Incident: ${title.trim().take(24)}",
            onlineCall = api::reportIncident
        )
    }

    // -------------------------------------------------------------------------
    // OrbAI Assistant
    // -------------------------------------------------------------------------

    suspend fun askOrbAi(
        token: String,
        prompt: String,
        provider: String,
        persona: String,
        deepThink: Boolean,
        webSearch: Boolean,
        history: List<OrbAiMessage>,
        attachmentName: String = "",
        attachmentContent: String = ""
    ): ApiResult<String> = api.sendOrbAiMessage(
        accessToken = token,
        prompt = prompt,
        provider = provider,
        persona = persona,
        deepThink = deepThink,
        webSearch = webSearch,
        history = history,
        attachmentName = attachmentName,
        attachmentContent = attachmentContent
    )
}
