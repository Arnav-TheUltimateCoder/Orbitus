package com.example.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccountBalanceWallet
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Badge
import androidx.compose.material.icons.filled.Campaign
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.DirectionsBus
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.HowToReg
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.PersonAdd
import androidx.compose.material.icons.filled.PersonOff
import androidx.compose.material.icons.filled.Print
import androidx.compose.material.icons.filled.ReportProblem
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.SwapHoriz
import androidx.compose.material.icons.filled.TaskAlt
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.ScrollableTabRow
import androidx.compose.material3.Tab
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import com.example.data.model.ApprovalItem
import com.example.data.model.DashboardSummary
import com.example.data.model.IncidentRecord
import com.example.data.model.LibraryBook
import com.example.data.model.NoticeItem
import com.example.data.model.StaffMember
import com.example.data.model.StudentRecord
import com.example.data.model.UserSession
import com.example.ui.components.EmptyStateCard
import com.example.ui.components.InfoKeyValueRow
import com.example.ui.components.KpiMetricCard
import com.example.ui.components.OrbitusCard
import com.example.ui.components.QrCodeCanvas
import com.example.ui.components.SectionHeader
import com.example.ui.components.SkeletonList
import com.example.ui.components.StatusPill
import com.example.ui.components.StatusTone
import com.example.ui.components.formatCurrency
import com.example.ui.theme.OrbitusThemeExtras
import com.example.util.OrbitusPrintHelper

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.outlined.AccountBalanceWallet
import androidx.compose.material.icons.outlined.EventAvailable
import androidx.compose.material.icons.outlined.Notifications
import androidx.compose.material.icons.outlined.PersonAdd
import androidx.compose.material3.Surface
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.sp
import com.example.data.model.BusRouteInfo
import com.example.ui.components.EditorialAccentCard
import com.example.ui.components.EditorialNoticeCard
import com.example.ui.components.EditorialQuickActionCard
import com.example.ui.components.MiniRouteMapThumbnail
import com.example.ui.components.SegmentedProgressBar
import com.example.ui.components.formatCompactCurrency
import com.example.ui.theme.OrbitusTheme
import com.example.ui.theme.StaggeredEntrance
import java.util.Locale

@Composable
fun AdminDashboardScreen(
    summary: DashboardSummary,
    notices: List<NoticeItem>,
    busRoutes: List<BusRouteInfo>,
    isLoading: Boolean,
    onRefresh: () -> Unit,
    onOpenStudents: () -> Unit,
    onOpenAttendance: () -> Unit,
    onOpenFees: () -> Unit,
    onOpenNotices: () -> Unit,
    onOpenBusTrack: () -> Unit
) {
    AdminFlagshipDashboard(
        summary = summary,
        notices = notices,
        busRoutes = busRoutes,
        isLoading = isLoading,
        onRefresh = onRefresh,
        onOpenStudents = onOpenStudents,
        onOpenAttendance = onOpenAttendance,
        onOpenFees = onOpenFees,
        onOpenNotices = onOpenNotices,
        onOpenBusTrack = onOpenBusTrack
    )
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CampusBusTrackingScreen(
    routes: List<BusRouteInfo>,
    isLoading: Boolean,
    onRefresh: () -> Unit
) {
    val colors = OrbitusTheme.colors
    PullToRefreshBox(
        isRefreshing = isLoading,
        onRefresh = onRefresh,
        modifier = Modifier.fillMaxSize()
    ) {
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .testTag("campus_bus_track_list"),
            contentPadding = PaddingValues(start = 16.dp, top = 16.dp, end = 16.dp, bottom = 96.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            item {
                SectionHeader(
                    title = "Live Bus Tracking",
                    subtitle = if (routes.isNotEmpty()) "${routes.size} active school routes" else "School bus routes"
                )
            }
            if (isLoading && routes.isEmpty()) {
                item { SkeletonList(count = 3, cardHeight = 92.dp) }
            } else if (routes.isEmpty()) {
                item {
                    EmptyStateCard(
                        icon = Icons.Default.DirectionsBus,
                        title = "No Active Buses Right Now",
                        subtitle = "Live locations will show up here once buses start their routes.",
                        actionLabel = "Refresh",
                        onAction = onRefresh
                    )
                }
            } else {
                items(routes, key = { it.id.ifBlank { it.routeName + it.busNumber } }) { route ->
                    val delayed = route.delayMinutes > 0
                    EditorialAccentCard(
                        accentColor = if (delayed) colors.accentAmber else colors.accentEmerald,
                        contentPadding = PaddingValues(14.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(
                                modifier = Modifier.weight(1f),
                                verticalArrangement = Arrangement.spacedBy(5.dp)
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    Text(
                                        text = route.routeName.ifBlank { "Campus Route" },
                                        style = MaterialTheme.typography.titleSmall,
                                        color = colors.textPrimary,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                        modifier = Modifier.weight(1f, fill = false)
                                    )
                                    StatusPill(
                                        label = if (delayed) "+${route.delayMinutes}m Delay" else "On Time",
                                        tone = if (delayed) StatusTone.WARNING else StatusTone.SUCCESS
                                    )
                                }
                                if (route.busNumber.isNotBlank()) {
                                    Text(
                                        text = "Bus ${route.busNumber}${if (route.driverName.isNotBlank()) " • ${route.driverName}" else ""}",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = colors.textSecondary
                                    )
                                }
                                Text(
                                    text = route.currentStop.ifBlank { "On route" },
                                    style = MaterialTheme.typography.labelSmall,
                                    color = if (delayed) colors.accentAmber else colors.accentEmerald,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                            Spacer(modifier = Modifier.width(12.dp))
                            MiniRouteMapThumbnail()
                        }
                    }
                }
            }
            item { Spacer(modifier = Modifier.height(12.dp)) }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun StudentsDirectoryScreen(
    session: UserSession,
    students: List<StudentRecord>,
    isLoading: Boolean,
    isSubmitting: Boolean,
    allowLifecycleActions: Boolean,
    showVaultChecklist: Boolean = false,
    onRefresh: (search: String, classFilter: String, sectionFilter: String) -> Unit,
    onAdmitStudent: (
        fullName: String,
        className: String,
        section: String,
        rollNumber: String,
        guardianName: String,
        guardianPhone: String,
        email: String,
        vaultDocs: List<String>,
        onDone: () -> Unit
    ) -> Unit,
    onTransferDivision: (studentId: String, newClass: String, newSection: String, reason: String, onDone: () -> Unit) -> Unit,
    onWithdrawStudent: (studentId: String, reason: String, onDone: () -> Unit) -> Unit
) {
    val context = LocalContext.current
    var searchQuery by remember { mutableStateOf("") }
    var selectedClass by remember { mutableStateOf("") }
    var selectedSection by remember { mutableStateOf("") }

    var showAdmitDialog by remember { mutableStateOf(false) }
    var transferTarget by remember { mutableStateOf<StudentRecord?>(null) }
    var withdrawTarget by remember { mutableStateOf<StudentRecord?>(null) }
    var digitalIdTarget by remember { mutableStateOf<StudentRecord?>(null) }

    val availableClasses = remember(students) {
        students.map { it.className }.filter { it.isNotBlank() }.distinct().sorted()
    }
    val availableSections = remember(students) {
        students.map { it.section }.filter { it.isNotBlank() }.distinct().sorted()
    }

    val filtered = remember(students, searchQuery, selectedClass, selectedSection) {
        students.filter { s ->
            val matchesSearch = searchQuery.isBlank() ||
                s.fullName.contains(searchQuery, ignoreCase = true) ||
                s.rollNumber.contains(searchQuery, ignoreCase = true) ||
                s.admissionNumber.contains(searchQuery, ignoreCase = true)
            val matchesClass = selectedClass.isBlank() || s.className.equals(selectedClass, true)
            val matchesSection = selectedSection.isBlank() || s.section.equals(selectedSection, true)
            matchesSearch && matchesClass && matchesSection
        }
    }

    Scaffold(
        floatingActionButton = {
            FloatingActionButton(
                onClick = { showAdmitDialog = true },
                containerColor = MaterialTheme.colorScheme.primary,
                contentColor = MaterialTheme.colorScheme.onPrimary,
                modifier = Modifier
                    .padding(bottom = 58.dp)
                    .testTag("admit_student_fab")
            ) {
                Icon(Icons.Default.PersonAdd, contentDescription = "Admit new student")
            }
        }
    ) { padding ->
        PullToRefreshBox(
            isRefreshing = isLoading,
            onRefresh = { onRefresh(searchQuery, selectedClass, selectedSection) },
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
        ) {
            LazyColumn(
                modifier = Modifier
                    .fillMaxSize()
                    .testTag("students_directory_list"),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                item {
                    OutlinedTextField(
                        value = searchQuery,
                        onValueChange = { searchQuery = it },
                        placeholder = { Text("Search name, roll no, or admission ID...") },
                        leadingIcon = { Icon(Icons.Default.Search, contentDescription = null) },
                        singleLine = true,
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("student_search_input")
                    )
                }

                if (availableClasses.isNotEmpty() || availableSections.isNotEmpty()) {
                    item {
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            item {
                                FilterChip(
                                    selected = selectedClass.isBlank() && selectedSection.isBlank(),
                                    onClick = {
                                        selectedClass = ""
                                        selectedSection = ""
                                    },
                                    label = { Text("All (${students.size})") }
                                )
                            }
                            items(availableClasses) { cls ->
                                FilterChip(
                                    selected = selectedClass == cls,
                                    onClick = { selectedClass = if (selectedClass == cls) "" else cls },
                                    label = { Text("Class $cls") }
                                )
                            }
                            items(availableSections) { sec ->
                                FilterChip(
                                    selected = selectedSection == sec,
                                    onClick = { selectedSection = if (selectedSection == sec) "" else sec },
                                    label = { Text("Sec $sec") }
                                )
                            }
                        }
                    }
                }

                if (isLoading && students.isEmpty()) {
                    item { SkeletonList(count = 4, cardHeight = 104.dp) }
                } else if (filtered.isEmpty()) {
                    item {
                        EmptyStateCard(
                            icon = Icons.Default.Groups,
                            title = "No Students Found",
                            subtitle = "Pull down to refresh or tap + to add a student.",
                            actionLabel = "Refresh",
                            onAction = { onRefresh(searchQuery, selectedClass, selectedSection) }
                        )
                    }
                } else {
                    items(filtered, key = { it.id.ifBlank { it.fullName } }) { student ->
                        OrbitusCard {
                            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(student.fullName, style = MaterialTheme.typography.titleMedium)
                                        Text(
                                            text = buildString {
                                                if (student.className.isNotBlank()) append("Class ${student.className}")
                                                if (student.section.isNotBlank()) append("-${student.section}")
                                                if (student.rollNumber.isNotBlank()) append(" • Roll ${student.rollNumber}")
                                            }.ifBlank { "Enrolled Student" },
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                    StatusPill(
                                        label = student.status.replaceFirstChar { it.uppercase() },
                                        tone = if (student.status.equals("active", true)) StatusTone.SUCCESS else StatusTone.WARNING
                                    )
                                }

                                if (student.guardianName.isNotBlank() || student.guardianPhone.isNotBlank()) {
                                    Text(
                                        text = "Guardian: ${student.guardianName} ${if (student.guardianPhone.isNotBlank()) "(${student.guardianPhone})" else ""}".trim(),
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }

                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    OutlinedButton(
                                        onClick = { digitalIdTarget = student },
                                        contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp),
                                        modifier = Modifier.testTag("student_digital_id_${student.id}")
                                    ) {
                                        Icon(Icons.Default.Badge, contentDescription = null, modifier = Modifier.size(16.dp))
                                        Spacer(modifier = Modifier.width(4.dp))
                                        Text("Digital ID")
                                    }

                                    if (allowLifecycleActions) {
                                        OutlinedButton(
                                            onClick = { transferTarget = student },
                                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 6.dp),
                                            modifier = Modifier.testTag("student_transfer_${student.id}")
                                        ) {
                                            Icon(Icons.Default.SwapHoriz, contentDescription = null, modifier = Modifier.size(16.dp))
                                            Spacer(modifier = Modifier.width(4.dp))
                                            Text("Transfer")
                                        }
                                        TextButton(
                                            onClick = { withdrawTarget = student },
                                            colors = ButtonDefaults.textButtonColors(contentColor = MaterialTheme.colorScheme.error),
                                            modifier = Modifier.testTag("student_withdraw_${student.id}")
                                        ) {
                                            Icon(Icons.Default.PersonOff, contentDescription = null, modifier = Modifier.size(16.dp))
                                            Spacer(modifier = Modifier.width(4.dp))
                                            Text("TC / Withdraw")
                                        }
                                    }
                                }
                            }
                        }
                    }
                    item { Spacer(modifier = Modifier.height(72.dp)) }
                }
            }
        }
    }

    if (showAdmitDialog) {
        AdmitStudentDialog(
            isSubmitting = isSubmitting,
            showVaultChecklist = showVaultChecklist,
            onDismiss = { showAdmitDialog = false },
            onConfirm = { name, cls, sec, roll, gName, gPhone, mail, docs ->
                onAdmitStudent(name, cls, sec, roll, gName, gPhone, mail, docs) {
                    showAdmitDialog = false
                }
            }
        )
    }

    transferTarget?.let { student ->
        var newClass by remember(student) { mutableStateOf(student.className) }
        var newSection by remember(student) { mutableStateOf(student.section) }
        var reason by remember(student) { mutableStateOf("") }
        AlertDialog(
            onDismissRequest = { transferTarget = null },
            title = { Text("Division Transfer") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("Transfer ${student.fullName} to a new class/section.")
                    OutlinedTextField(
                        value = newClass,
                        onValueChange = { newClass = it },
                        label = { Text("New Class / Grade") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = newSection,
                        onValueChange = { newSection = it },
                        label = { Text("New Section / Division") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = reason,
                        onValueChange = { reason = it },
                        label = { Text("Reason") },
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        onTransferDivision(student.id, newClass, newSection, reason) {
                            transferTarget = null
                        }
                    },
                    enabled = !isSubmitting && newClass.isNotBlank() && newSection.isNotBlank()
                ) {
                    Text("Confirm Transfer")
                }
            },
            dismissButton = {
                TextButton(onClick = { transferTarget = null }) { Text("Cancel") }
            }
        )
    }

    withdrawTarget?.let { student ->
        var reason by remember(student) { mutableStateOf("") }
        AlertDialog(
            onDismissRequest = { withdrawTarget = null },
            title = { Text("Withdraw Student & Issue TC") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("Mark ${student.fullName} as withdrawn and generate transfer clearance.")
                    OutlinedTextField(
                        value = reason,
                        onValueChange = { reason = it },
                        label = { Text("Withdrawal Reason") },
                        placeholder = { Text("Relocation / Transfer Certificate") },
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        onWithdrawStudent(student.id, reason) { withdrawTarget = null }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error),
                    enabled = !isSubmitting
                ) {
                    Text("Confirm Withdrawal")
                }
            },
            dismissButton = {
                TextButton(onClick = { withdrawTarget = null }) { Text("Cancel") }
            }
        )
    }

    digitalIdTarget?.let { student ->
        AlertDialog(
            onDismissRequest = { digitalIdTarget = null },
            title = { Text("Digital Student ID") },
            text = {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text(session.schoolName, style = MaterialTheme.typography.titleMedium)
                    QrCodeCanvas(
                        data = "orbitus://student/${student.id}?roll=${student.rollNumber}",
                        modifier = Modifier.size(150.dp)
                    )
                    InfoKeyValueRow("Student", student.fullName)
                    InfoKeyValueRow("Class / Sec", "${student.className} ${student.section}".trim().ifBlank { "—" })
                    InfoKeyValueRow("Roll No", student.rollNumber.ifBlank { "—" }, monospace = true)
                    InfoKeyValueRow("Admission No", student.admissionNumber.ifBlank { student.id.take(10) }, monospace = true)
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        OrbitusPrintHelper.printDocument(
                            context = context,
                            jobName = "Orbitus_ID_${student.fullName}",
                            title = "Official Student Identity Card",
                            schoolName = session.schoolName,
                            lines = listOf(
                                "Student Name" to student.fullName,
                                "Class & Section" to "${student.className} ${student.section}".trim(),
                                "Roll Number" to student.rollNumber.ifBlank { "N/A" },
                                "Admission No" to student.admissionNumber.ifBlank { student.id },
                                "Guardian" to student.guardianName.ifBlank { "N/A" },
                                "Contact" to student.guardianPhone.ifBlank { "N/A" },
                                "Status" to student.status.uppercase()
                            )
                        )
                    }
                ) {
                    Icon(Icons.Default.Print, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Print Profile")
                }
            },
            dismissButton = {
                TextButton(onClick = { digitalIdTarget = null }) { Text("Close") }
            }
        )
    }
}

@Composable
private fun AdmitStudentDialog(
    isSubmitting: Boolean,
    showVaultChecklist: Boolean,
    onDismiss: () -> Unit,
    onConfirm: (String, String, String, String, String, String, String, List<String>) -> Unit
) {
    var fullName by remember { mutableStateOf("") }
    var className by remember { mutableStateOf("") }
    var section by remember { mutableStateOf("") }
    var rollNumber by remember { mutableStateOf("") }
    var guardianName by remember { mutableStateOf("") }
    var guardianPhone by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    val vaultOptions = listOf("Birth Certificate", "Transfer Certificate", "ID Proof", "Medical Form", "Passport Photo")
    val checkedDocs = remember { mutableStateListOf<String>() }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("New Student Admission") },
        text = {
            LazyColumn(
                verticalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                item {
                    OutlinedTextField(
                        value = fullName,
                        onValueChange = { fullName = it },
                        label = { Text("Student Full Name *") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                item {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(
                            value = className,
                            onValueChange = { className = it },
                            label = { Text("Class *") },
                            singleLine = true,
                            modifier = Modifier.weight(1f)
                        )
                        OutlinedTextField(
                            value = section,
                            onValueChange = { section = it },
                            label = { Text("Section") },
                            singleLine = true,
                            modifier = Modifier.weight(1f)
                        )
                    }
                }
                item {
                    OutlinedTextField(
                        value = rollNumber,
                        onValueChange = { rollNumber = it },
                        label = { Text("Roll Number") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                item {
                    OutlinedTextField(
                        value = guardianName,
                        onValueChange = { guardianName = it },
                        label = { Text("Guardian Name") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                item {
                    OutlinedTextField(
                        value = guardianPhone,
                        onValueChange = { guardianPhone = it },
                        label = { Text("Guardian Phone") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                item {
                    OutlinedTextField(
                        value = email,
                        onValueChange = { email = it },
                        label = { Text("Student/Parent Email") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                if (showVaultChecklist) {
                    item {
                        Spacer(modifier = Modifier.height(4.dp))
                        Text("Admission Vault Checklist", style = MaterialTheme.typography.labelLarge)
                    }
                    items(vaultOptions) { doc ->
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Checkbox(
                                checked = doc in checkedDocs,
                                onCheckedChange = { checked ->
                                    if (checked) checkedDocs.add(doc) else checkedDocs.remove(doc)
                                }
                            )
                            Text(doc, style = MaterialTheme.typography.bodyMedium)
                        }
                    }
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    onConfirm(fullName, className, section, rollNumber, guardianName, guardianPhone, email, checkedDocs.toList())
                },
                enabled = !isSubmitting && fullName.isNotBlank() && className.isNotBlank()
            ) {
                Text("Admit Student")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Cancel") }
        }
    )
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun NoticesFeedScreen(
    notices: List<NoticeItem>,
    isLoading: Boolean,
    isSubmitting: Boolean,
    canPublish: Boolean,
    onRefresh: () -> Unit,
    onPublishNotice: (title: String, content: String, category: String, priority: String, targetRoles: List<String>, onDone: () -> Unit) -> Unit
) {
    var showComposer by remember { mutableStateOf(false) }

    Scaffold(
        floatingActionButton = {
            if (canPublish) {
                FloatingActionButton(
                    onClick = { showComposer = true },
                    containerColor = MaterialTheme.colorScheme.primary,
                    contentColor = MaterialTheme.colorScheme.onPrimary,
                    modifier = Modifier
                        .padding(bottom = 58.dp)
                        .testTag("compose_notice_fab")
                ) {
                    Icon(Icons.Default.Add, contentDescription = "Compose Notice")
                }
            }
        }
    ) { padding ->
        PullToRefreshBox(
            isRefreshing = isLoading,
            onRefresh = onRefresh,
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
        ) {
            LazyColumn(
                modifier = Modifier
                    .fillMaxSize()
                    .testTag("notices_feed_list"),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                item {
                    SectionHeader(
                        title = "School Notices",
                        subtitle = "${notices.size} announcements"
                    )
                }

                if (isLoading && notices.isEmpty()) {
                    item { SkeletonList(count = 4, cardHeight = 110.dp) }
                } else if (notices.isEmpty()) {
                    item {
                        EmptyStateCard(
                            icon = Icons.Default.Campaign,
                            title = "No Notices Yet",
                            subtitle = "Pull down to check for new school announcements.",
                            actionLabel = "Refresh",
                            onAction = onRefresh
                        )
                    }
                } else {
                    items(notices, key = { it.id }) { notice ->
                        val tone = when (notice.priority.lowercase()) {
                            "urgent", "high" -> StatusTone.DANGER
                            "medium" -> StatusTone.WARNING
                            else -> StatusTone.INFO
                        }
                        OrbitusCard {
                            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        StatusPill(label = notice.category, tone = StatusTone.NEUTRAL)
                                        StatusPill(label = notice.priority.uppercase(), tone = tone)
                                    }
                                    if (notice.createdAt.isNotBlank()) {
                                        Text(
                                            text = notice.createdAt.take(10),
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                }
                                Text(notice.title, style = MaterialTheme.typography.titleMedium)
                                Text(
                                    text = notice.content,
                                    style = MaterialTheme.typography.bodyMedium,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                if (notice.targetRoles.isNotEmpty() || notice.authorName.isNotBlank()) {
                                    HorizontalDivider(color = OrbitusThemeExtras.semantic.cardBorder)
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween
                                    ) {
                                        if (notice.targetRoles.isNotEmpty()) {
                                            Text(
                                                text = "For: ${notice.targetRoles.joinToString(", ")}",
                                                style = MaterialTheme.typography.labelSmall,
                                                color = MaterialTheme.colorScheme.primary
                                            )
                                        }
                                        if (notice.authorName.isNotBlank()) {
                                            Text(
                                                text = "By ${notice.authorName}",
                                                style = MaterialTheme.typography.labelSmall,
                                                color = MaterialTheme.colorScheme.onSurfaceVariant
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                    item { Spacer(modifier = Modifier.height(72.dp)) }
                }
            }
        }
    }

    if (showComposer) {
        var title by remember { mutableStateOf("") }
        var content by remember { mutableStateOf("") }
        var category by remember { mutableStateOf("Academic") }
        var priority by remember { mutableStateOf("normal") }
        val allRoles = listOf("all", "teacher", "student", "parent", "driver")
        val selectedRoles = remember { mutableStateListOf("all") }

        AlertDialog(
            onDismissRequest = { showComposer = false },
            title = { Text("Publish Notice") },
            text = {
                LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    item {
                        OutlinedTextField(
                            value = title,
                            onValueChange = { title = it },
                            label = { Text("Title *") },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                    item {
                        OutlinedTextField(
                            value = content,
                            onValueChange = { content = it },
                            label = { Text("Content *") },
                            minLines = 3,
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                    item {
                        Text("Category", style = MaterialTheme.typography.labelMedium)
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            items(listOf("Academic", "General", "Events", "Transport", "Fees")) { cat ->
                                FilterChip(
                                    selected = category == cat,
                                    onClick = { category = cat },
                                    label = { Text(cat) }
                                )
                            }
                        }
                    }
                    item {
                        Text("Priority", style = MaterialTheme.typography.labelMedium)
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            listOf("normal", "high", "urgent").forEach { pri ->
                                FilterChip(
                                    selected = priority == pri,
                                    onClick = { priority = pri },
                                    label = { Text(pri.replaceFirstChar { it.uppercase() }) }
                                )
                            }
                        }
                    }
                    item {
                        Text("Target Roles", style = MaterialTheme.typography.labelMedium)
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            items(allRoles) { role ->
                                FilterChip(
                                    selected = role in selectedRoles,
                                    onClick = {
                                        if (role in selectedRoles) selectedRoles.remove(role)
                                        else selectedRoles.add(role)
                                    },
                                    label = { Text(role.replaceFirstChar { it.uppercase() }) }
                                )
                            }
                        }
                    }
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        onPublishNotice(
                            title,
                            content,
                            category,
                            priority,
                            selectedRoles.ifEmpty { listOf("all") }
                        ) { showComposer = false }
                    },
                    enabled = !isSubmitting && title.isNotBlank() && content.isNotBlank()
                ) {
                    Text("Publish")
                }
            },
            dismissButton = {
                TextButton(onClick = { showComposer = false }) { Text("Cancel") }
            }
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AdminOperationsHubScreen(
    approvals: List<ApprovalItem>,
    incidents: List<IncidentRecord>,
    staff: List<StaffMember>,
    libraryBooks: List<LibraryBook>,
    isLoading: Boolean,
    isSubmitting: Boolean = false,
    onRefresh: () -> Unit,
    onResolveApproval: (id: String, decision: String) -> Unit,
    onAddLibraryBook: (title: String, author: String, isbn: String, rackNumber: String, copies: Int, onDone: () -> Unit) -> Unit = { _, _, _, _, _, _ -> },
    onIssueOrReturnBook: (book: LibraryBook, action: String, borrowerName: String, dueDate: String, onDone: () -> Unit) -> Unit = { _, _, _, _, _ -> }
) {
    var tabIndex by remember { mutableIntStateOf(0) }
    val tabs = listOf("Approvals", "Incidents", "Staff", "Library")
    var showAddBookDialog by remember { mutableStateOf(false) }
    var issueTargetBook by remember { mutableStateOf<LibraryBook?>(null) }

    Column(modifier = Modifier.fillMaxSize()) {
        ScrollableTabRow(selectedTabIndex = tabIndex, edgePadding = 16.dp) {
            tabs.forEachIndexed { idx, label ->
                Tab(
                    selected = tabIndex == idx,
                    onClick = { tabIndex = idx },
                    text = { Text(label) }
                )
            }
        }
        PullToRefreshBox(
            isRefreshing = isLoading,
            onRefresh = onRefresh,
            modifier = Modifier.fillMaxSize()
        ) {
            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                when (tabIndex) {
                    0 -> {
                        if (approvals.isEmpty()) {
                            item {
                                EmptyStateCard(
                                    icon = Icons.Default.TaskAlt,
                                    title = "No Pending Approvals",
                                    subtitle = "Pull to refresh approval requests.",
                                    actionLabel = "Refresh",
                                    onAction = onRefresh
                                )
                            }
                        } else {
                            items(approvals, key = { it.id }) { item ->
                                OrbitusCard {
                                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.SpaceBetween
                                        ) {
                                            Text(item.title, style = MaterialTheme.typography.titleMedium, modifier = Modifier.weight(1f))
                                            StatusPill(
                                                label = item.status.uppercase(),
                                                tone = when (item.status.lowercase()) {
                                                    "approved" -> StatusTone.SUCCESS
                                                    "rejected" -> StatusTone.DANGER
                                                    else -> StatusTone.WARNING
                                                }
                                            )
                                        }
                                        if (item.details.isNotBlank()) {
                                            Text(item.details, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                        }
                                        if (item.status.equals("pending", true)) {
                                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                                Button(
                                                    onClick = { onResolveApproval(item.id, "approved") },
                                                    modifier = Modifier.weight(1f)
                                                ) {
                                                    Icon(Icons.Default.CheckCircle, contentDescription = null, modifier = Modifier.size(16.dp))
                                                    Spacer(modifier = Modifier.width(6.dp))
                                                    Text("Approve")
                                                }
                                                OutlinedButton(
                                                    onClick = { onResolveApproval(item.id, "rejected") },
                                                    modifier = Modifier.weight(1f)
                                                ) {
                                                    Text("Reject")
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                    1 -> {
                        if (incidents.isEmpty()) {
                            item {
                                EmptyStateCard(
                                    icon = Icons.Default.ReportProblem,
                                    title = "No Open Incidents",
                                    subtitle = "Safety & transport incidents appear here.",
                                    actionLabel = "Refresh",
                                    onAction = onRefresh
                                )
                            }
                        } else {
                            items(incidents, key = { it.id }) { inc ->
                                OrbitusCard {
                                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.SpaceBetween
                                        ) {
                                            Text(inc.title, style = MaterialTheme.typography.titleMedium, modifier = Modifier.weight(1f))
                                            StatusPill(
                                                label = inc.severity.uppercase(),
                                                tone = if (inc.severity.equals("high", true) || inc.severity.equals("critical", true)) StatusTone.DANGER else StatusTone.WARNING
                                            )
                                        }
                                        Text(inc.description, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                        Text("${inc.category} • ${inc.status}", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                                    }
                                }
                            }
                        }
                    }
                    2 -> {
                        if (staff.isEmpty()) {
                            item {
                                EmptyStateCard(
                                    icon = Icons.Default.Groups,
                                    title = "No Staff Listed Yet",
                                    subtitle = "Pull down to refresh the staff list.",
                                    actionLabel = "Refresh",
                                    onAction = onRefresh
                                )
                            }
                        } else {
                            items(staff, key = { it.id }) { member ->
                                OrbitusCard {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(member.fullName, style = MaterialTheme.typography.titleMedium)
                                            Text(
                                                text = listOf(member.role, member.department).filter { it.isNotBlank() }.joinToString(" • "),
                                                style = MaterialTheme.typography.bodySmall,
                                                color = MaterialTheme.colorScheme.onSurfaceVariant
                                            )
                                            if (member.email.isNotBlank()) {
                                                Text(member.email, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                    else -> {
                        item {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text("Library Catalog", style = MaterialTheme.typography.titleMedium)
                                    Text(
                                        text = "${libraryBooks.size} titles • ${libraryBooks.count { it.status.equals("available", true) }} available",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                                Button(
                                    onClick = { showAddBookDialog = true },
                                    contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp),
                                    modifier = Modifier.testTag("add_library_book_button")
                                ) {
                                    Icon(Icons.Default.Add, contentDescription = null, modifier = Modifier.size(16.dp))
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("Add Book")
                                }
                            }
                        }
                        if (libraryBooks.isEmpty()) {
                            item {
                                EmptyStateCard(
                                    icon = Icons.Default.MenuBook,
                                    title = "No Library Books Yet",
                                    subtitle = "Add your first title or pull down to refresh the catalog.",
                                    actionLabel = "Add Book",
                                    onAction = { showAddBookDialog = true }
                                )
                            }
                        } else {
                            items(libraryBooks, key = { it.id }) { book ->
                                val isAvailable = book.status.equals("available", true)
                                val detailsLine = listOfNotNull(
                                    book.rackNumber.takeIf { it.isNotBlank() }?.let { "Rack $it" },
                                    book.isbn.takeIf { it.isNotBlank() }?.let { "ISBN $it" },
                                    if (book.copies > 1) "${book.copies} copies" else null
                                ).joinToString(" • ")

                                OrbitusCard {
                                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                            verticalAlignment = Alignment.Top
                                        ) {
                                            Column(modifier = Modifier.weight(1f)) {
                                                Text(book.title, style = MaterialTheme.typography.titleMedium)
                                                if (book.author.isNotBlank()) {
                                                    Text(book.author, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                                }
                                                if (detailsLine.isNotBlank()) {
                                                    Text(detailsLine, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                                }
                                                if (book.borrowerName.isNotBlank() || book.dueDate.isNotBlank()) {
                                                    val loanText = listOfNotNull(
                                                        book.borrowerName.takeIf { it.isNotBlank() }?.let { "Issued to $it" },
                                                        book.dueDate.takeIf { it.isNotBlank() }?.let { "Due ${it.take(10)}" }
                                                    ).joinToString(" • ")
                                                    Text(loanText, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                                                }
                                            }
                                            Spacer(modifier = Modifier.width(8.dp))
                                            StatusPill(
                                                label = book.status.uppercase(),
                                                tone = if (isAvailable) StatusTone.SUCCESS else StatusTone.WARNING
                                            )
                                        }
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.End
                                        ) {
                                            if (isAvailable) {
                                                OutlinedButton(
                                                    onClick = { issueTargetBook = book },
                                                    enabled = !isSubmitting,
                                                    contentPadding = PaddingValues(horizontal = 14.dp, vertical = 6.dp),
                                                    modifier = Modifier.testTag("issue_book_${book.id}")
                                                ) {
                                                    Text("Issue Book")
                                                }
                                            } else {
                                                Button(
                                                    onClick = { onIssueOrReturnBook(book, "return", "", "") {} },
                                                    enabled = !isSubmitting,
                                                    contentPadding = PaddingValues(horizontal = 14.dp, vertical = 6.dp),
                                                    modifier = Modifier.testTag("return_book_${book.id}")
                                                ) {
                                                    Icon(Icons.Default.CheckCircle, contentDescription = null, modifier = Modifier.size(16.dp))
                                                    Spacer(modifier = Modifier.width(6.dp))
                                                    Text("Mark Returned")
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
                item { Spacer(modifier = Modifier.height(72.dp)) }
            }
        }
    }

    if (showAddBookDialog) {
        AddLibraryBookDialog(
            isSubmitting = isSubmitting,
            onDismiss = { showAddBookDialog = false },
            onSave = { title, author, isbn, rack, copies ->
                onAddLibraryBook(title, author, isbn, rack, copies) { showAddBookDialog = false }
            }
        )
    }

    issueTargetBook?.let { book ->
        IssueLibraryBookDialog(
            book = book,
            isSubmitting = isSubmitting,
            onDismiss = { issueTargetBook = null },
            onConfirm = { borrower, dueDate ->
                onIssueOrReturnBook(book, "issue", borrower, dueDate) { issueTargetBook = null }
            }
        )
    }
}

@Composable
private fun AddLibraryBookDialog(
    isSubmitting: Boolean,
    onDismiss: () -> Unit,
    onSave: (title: String, author: String, isbn: String, rack: String, copies: Int) -> Unit
) {
    var title by remember { mutableStateOf("") }
    var author by remember { mutableStateOf("") }
    var isbn by remember { mutableStateOf("") }
    var rackNumber by remember { mutableStateOf("") }
    var copiesText by remember { mutableStateOf("1") }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Add Library Book") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(value = title, onValueChange = { title = it }, label = { Text("Book Title *") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(value = author, onValueChange = { author = it }, label = { Text("Author") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(value = isbn, onValueChange = { isbn = it }, label = { Text("ISBN") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = rackNumber, onValueChange = { rackNumber = it }, label = { Text("Rack / Shelf") }, placeholder = { Text("A-12") }, singleLine = true, modifier = Modifier.weight(1f))
                    OutlinedTextField(value = copiesText, onValueChange = { copiesText = it.filter { c -> c.isDigit() } }, label = { Text("Copies") }, singleLine = true, modifier = Modifier.weight(1f))
                }
            }
        },
        confirmButton = {
            Button(
                onClick = { onSave(title, author, isbn, rackNumber, copiesText.toIntOrNull()?.coerceAtLeast(1) ?: 1) },
                enabled = !isSubmitting && title.isNotBlank()
            ) {
                Text("Save Book")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Cancel") }
        }
    )
}

@Composable
private fun IssueLibraryBookDialog(
    book: LibraryBook,
    isSubmitting: Boolean,
    onDismiss: () -> Unit,
    onConfirm: (borrowerName: String, dueDate: String) -> Unit
) {
    var borrowerName by remember(book) { mutableStateOf("") }
    var dueDate by remember(book) { mutableStateOf("") }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Issue Book") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(book.title, style = MaterialTheme.typography.titleSmall, color = MaterialTheme.colorScheme.primary)
                OutlinedTextField(value = borrowerName, onValueChange = { borrowerName = it }, label = { Text("Student / Staff Name *") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(value = dueDate, onValueChange = { dueDate = it }, label = { Text("Return Due Date") }, placeholder = { Text("YYYY-MM-DD") }, singleLine = true, modifier = Modifier.fillMaxWidth())
            }
        },
        confirmButton = {
            Button(
                onClick = { onConfirm(borrowerName, dueDate) },
                enabled = !isSubmitting && borrowerName.isNotBlank()
            ) {
                Text("Confirm Issue")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Cancel") }
        }
    )
}
