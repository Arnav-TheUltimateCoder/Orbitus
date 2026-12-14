package com.example.data.model

enum class OrbitusRole(
    val apiValue: String,
    val displayName: String,
    val shortLabel: String
) {
    ADMIN("admin", "School Admin", "Admin"),
    TEACHER("teacher", "Faculty Teacher", "Teacher"),
    RECEPTIONIST("receptionist", "Front Desk", "Reception"),
    ADMISSIONS_OFFICER("admissions_officer", "Admissions Officer", "Admissions"),
    ACCOUNTANT("accountant", "Finance & Accounts", "Accountant"),
    STUDENT("student", "Student Portal", "Student"),
    PARENT("parent", "Parent Portal", "Parent"),
    DRIVER("driver", "Transport Driver", "Driver");

    companion object {
        fun fromApiValue(raw: String?): OrbitusRole {
            val normalized = raw?.trim()?.lowercase().orEmpty()
            return entries.firstOrNull { it.apiValue == normalized }
                ?: when {
                    normalized.contains("admin") -> ADMIN
                    normalized.contains("teacher") || normalized.contains("faculty") -> TEACHER
                    normalized.contains("admission") -> ADMISSIONS_OFFICER
                    normalized.contains("reception") -> RECEPTIONIST
                    normalized.contains("account") || normalized.contains("finance") -> ACCOUNTANT
                    normalized.contains("parent") || normalized.contains("guardian") -> PARENT
                    normalized.contains("driver") || normalized.contains("transport") -> DRIVER
                    else -> STUDENT
                }
        }
    }
}

enum class ConnectionState {
    ONLINE_SYNCED,
    WAKING_SERVER,
    OFFLINE
}

data class UserSession(
    val accessToken: String,
    val refreshToken: String = "",
    val expiresAtEpochSec: Long = 0L,
    val authProvider: String = "supabase",
    val userId: String = "",
    val dbUserId: String = "",
    val email: String = "",
    val fullName: String = "",
    val schoolId: String = "",
    val role: OrbitusRole = OrbitusRole.STUDENT,
    val schoolName: String = "Orbitus Campus",
    val subdomainSlug: String = "",
    val schoolLogoUrl: String = "",
    val rollNumber: String = "",
    val className: String = "",
    val sectionName: String = ""
)

sealed class ApiResult<out T> {
    data class Success<T>(val data: T) : ApiResult<T>()
    data class QueuedOffline(val mutationId: String, val message: String) : ApiResult<Nothing>()
    data class Error(val httpCode: Int?, val message: String) : ApiResult<Nothing>()
}

data class DashboardSummary(
    val totalStudents: Int = 0,
    val attendancePercent: Double = 0.0,
    val pendingFeesAmount: Double = 0.0,
    val feeCollectionsAmount: Double = 0.0,
    val activeNoticesCount: Int = 0,
    val activeBusesCount: Int = 0,
    val openIncidentsCount: Int = 0,
    val pendingApprovalsCount: Int = 0,
    val presentToday: Int = 0,
    val totalStaff: Int = 0,
    val currencySymbol: String = "₹"
)

data class StudentRecord(
    val id: String,
    val fullName: String,
    val admissionNumber: String = "",
    val rollNumber: String = "",
    val className: String = "",
    val section: String = "",
    val guardianName: String = "",
    val guardianPhone: String = "",
    val email: String = "",
    val status: String = "active"
)

data class NoticeItem(
    val id: String,
    val title: String,
    val content: String,
    val category: String = "General",
    val priority: String = "normal",
    val targetRoles: List<String> = emptyList(),
    val authorName: String = "",
    val createdAt: String = ""
)

data class ApprovalItem(
    val id: String,
    val title: String,
    val category: String = "General",
    val requesterName: String = "",
    val requestedAt: String = "",
    val status: String = "pending",
    val details: String = ""
)

data class StaffMember(
    val id: String,
    val fullName: String,
    val role: String = "Staff",
    val department: String = "",
    val email: String = "",
    val phone: String = ""
)

data class LibraryBook(
    val id: String,
    val title: String,
    val author: String = "",
    val isbn: String = "",
    val rackNumber: String = "",
    val copies: Int = 1,
    val status: String = "available",
    val dueDate: String = "",
    val borrowerName: String = ""
)

enum class AttendanceStatus(val apiValue: String, val label: String) {
    PRESENT("present", "Present"),
    ABSENT("absent", "Absent"),
    LATE("late", "Late");

    companion object {
        fun fromApi(raw: String?): AttendanceStatus = when (raw?.trim()?.lowercase()) {
            "absent", "a" -> ABSENT
            "late", "l" -> LATE
            else -> PRESENT
        }
    }
}

data class AttendanceStudentRow(
    val studentId: String,
    val studentName: String,
    val rollNumber: String = "",
    val className: String = "",
    val section: String = "",
    val status: AttendanceStatus = AttendanceStatus.PRESENT
)

data class TeacherScheduleItem(
    val id: String,
    val period: String,
    val timeRange: String,
    val subject: String,
    val className: String,
    val section: String,
    val room: String = ""
)

data class QuizItem(
    val id: String,
    val title: String,
    val subject: String = "",
    val className: String = "",
    val questionCount: Int = 0,
    val dueDate: String = "",
    val status: String = "published"
)

data class AssignmentItem(
    val id: String,
    val title: String,
    val subject: String = "",
    val className: String = "",
    val dueDate: String = "",
    val description: String = "",
    val status: String = "assigned"
)

data class VisitorRecord(
    val id: String,
    val visitorName: String,
    val phone: String = "",
    val purpose: String = "",
    val hostName: String = "",
    val badgeNumber: String = "",
    val checkInTime: String = "",
    val checkOutTime: String = "",
    val isActive: Boolean = true
)

data class AppointmentRecord(
    val id: String,
    val guestName: String,
    val phone: String = "",
    val purpose: String = "",
    val hostName: String = "",
    val scheduledTime: String = "",
    val status: String = "scheduled",
    val notes: String = ""
)

data class InvoiceRecord(
    val id: String,
    val invoiceNumber: String = "",
    val studentId: String = "",
    val studentName: String = "",
    val className: String = "",
    val title: String = "Tuition Fee",
    val amount: Double = 0.0,
    val paidAmount: Double = 0.0,
    val dueDate: String = "",
    val status: String = "pending",
    val paymentMode: String = "UPI",
    val upiId: String = "",
    val upiUri: String = "",
    val receiptUrl: String = "",
    val paidAt: String = "",
    val currencySymbol: String = "₹"
)

data class ExpenseRecord(
    val id: String,
    val title: String,
    val category: String = "Operations",
    val amount: Double = 0.0,
    val vendor: String = "",
    val date: String = "",
    val status: String = "pending",
    val notes: String = ""
)

data class AccountingOverview(
    val totalCollected: Double = 0.0,
    val pendingDues: Double = 0.0,
    val totalExpenses: Double = 0.0,
    val currencySymbol: String = "₹",
    val invoices: List<InvoiceRecord> = emptyList(),
    val expenses: List<ExpenseRecord> = emptyList()
)

data class StudentAttendanceSummary(
    val attendancePercent: Double = 0.0,
    val presentDays: Int = 0,
    val absentDays: Int = 0,
    val lateDays: Int = 0,
    val totalDays: Int = 0
)

data class StudentServiceRecord(
    val id: String,
    val category: String,
    val title: String,
    val subtitle: String = "",
    val date: String = "",
    val status: String = "active"
)

data class BusRouteInfo(
    val id: String,
    val busNumber: String,
    val routeName: String,
    val vehiclePlate: String = "",
    val driverName: String = "",
    val currentStop: String = "",
    val delayMinutes: Int = 0,
    val status: String = "on_time",
    val lastUpdated: String = "",
    val lastLat: Double = 0.0,
    val lastLng: Double = 0.0
)

data class BoardingStudentItem(
    val id: String,
    val studentId: String,
    val studentName: String,
    val stopName: String,
    val boarded: Boolean = false
)

data class TelemetryPing(
    val busId: String,
    val routeId: String,
    val lat: Double,
    val lng: Double,
    val speedMps: Float,
    val headingDeg: Float,
    val delayMinutes: Int = 0,
    val timestampIso: String
)

data class IncidentRecord(
    val id: String,
    val title: String,
    val description: String,
    val category: String,
    val severity: String,
    val createdAt: String = "",
    val status: String = "open"
)

data class OrbAiMessage(
    val id: String,
    val role: String, // "user" | "assistant"
    val content: String,
    val provider: String = "Gemini",
    val deepThinkUsed: Boolean = false,
    val webSearchUsed: Boolean = false,
    val attachmentName: String = "",
    val timestampMs: Long = System.currentTimeMillis()
)
