package com.example.ui.screens

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.Image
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
import androidx.compose.material.icons.filled.Assignment
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Badge
import androidx.compose.material.icons.filled.DirectionsBus
import androidx.compose.material.icons.filled.FolderShared
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.OpenInNew
import androidx.compose.material.icons.filled.Print
import androidx.compose.material.icons.filled.QrCode2
import androidx.compose.material.icons.filled.Quiz
import androidx.compose.material.icons.filled.Receipt
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.material.icons.filled.Share
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.ScrollableTabRow
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.data.config.OrbitusConfig
import com.example.data.model.AssignmentItem
import com.example.data.model.BusRouteInfo
import com.example.data.model.InvoiceRecord
import com.example.data.model.LibraryBook
import com.example.data.model.QuizItem
import com.example.data.model.StudentAttendanceSummary
import com.example.data.model.StudentServiceRecord
import com.example.data.model.TeacherScheduleItem
import com.example.data.model.UserSession
import com.example.ui.components.EmptyStateCard
import com.example.ui.components.InfoKeyValueRow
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
import androidx.compose.material.icons.outlined.Assignment
import androidx.compose.material.icons.outlined.Badge
import androidx.compose.material.icons.outlined.EventAvailable
import androidx.compose.material.icons.outlined.Notifications
import androidx.compose.material3.Surface
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.sp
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
fun StudentAndParentHomeScreen(
    session: UserSession,
    isParent: Boolean,
    attendance: StudentAttendanceSummary,
    invoices: List<InvoiceRecord>,
    notices: List<com.example.data.model.NoticeItem>,
    timetable: List<TeacherScheduleItem>,
    busRoutes: List<BusRouteInfo>,
    assignmentsCount: Int,
    isLoading: Boolean,
    onRefresh: () -> Unit,
    onOpenFees: () -> Unit,
    onOpenNotices: () -> Unit,
    onOpenAcademics: () -> Unit,
    onOpenBusTrack: () -> Unit
) {
    FamilyFlagshipDashboard(
        session = session,
        isParent = isParent,
        attendance = attendance,
        invoices = invoices,
        notices = notices,
        timetable = timetable,
        busRoutes = busRoutes,
        assignmentsCount = assignmentsCount,
        isLoading = isLoading,
        onRefresh = onRefresh,
        onOpenFees = onOpenFees,
        onOpenNotices = onOpenNotices,
        onOpenAcademics = onOpenAcademics,
        onOpenBusTrack = onOpenBusTrack
    )
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun StudentAcademicsLibraryScreen(
    timetable: List<TeacherScheduleItem> = emptyList(),
    assignments: List<AssignmentItem>,
    quizzes: List<QuizItem>,
    books: List<LibraryBook>,
    isLoading: Boolean,
    onRefresh: () -> Unit
) {
    var tab by remember { mutableIntStateOf(0) }
    val tabs = listOf("Timetable", "Homework", "Quizzes", "Library")

    Column(modifier = Modifier.fillMaxSize()) {
        ScrollableTabRow(selectedTabIndex = tab, edgePadding = 16.dp) {
            tabs.forEachIndexed { idx, label ->
                Tab(selected = tab == idx, onClick = { tab = idx }, text = { Text(label) })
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
                when (tab) {
                    0 -> {
                        if (timetable.isEmpty()) {
                            item {
                                EmptyStateCard(
                                    icon = Icons.Default.Schedule,
                                    title = "No Timetable Published",
                                    subtitle = "Pull down to check today's class schedule.",
                                    actionLabel = "Refresh",
                                    onAction = onRefresh
                                )
                            }
                        } else {
                            items(timetable, key = { it.id }) { slot ->
                                OrbitusCard {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Column(
                                            modifier = Modifier.weight(1f),
                                            verticalArrangement = Arrangement.spacedBy(2.dp)
                                        ) {
                                            Text(slot.subject, style = MaterialTheme.typography.titleMedium)
                                            val meta = listOfNotNull(
                                                slot.period.takeIf { it.isNotBlank() },
                                                slot.room.takeIf { it.isNotBlank() }?.let { "Room $it" }
                                            ).joinToString(" • ")
                                            if (meta.isNotBlank()) {
                                                Text(
                                                    text = meta,
                                                    style = MaterialTheme.typography.bodySmall,
                                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                                )
                                            }
                                        }
                                        StatusPill(
                                            label = slot.timeRange.ifBlank { "Scheduled" },
                                            tone = StatusTone.INFO
                                        )
                                    }
                                }
                            }
                        }
                    }
                    1 -> {
                        if (assignments.isEmpty()) {
                            item {
                                EmptyStateCard(
                                    icon = Icons.Default.Assignment,
                                    title = "No Pending Homework",
                                    subtitle = "Pull to refresh class assignments.",
                                    actionLabel = "Refresh",
                                    onAction = onRefresh
                                )
                            }
                        } else {
                            items(assignments, key = { it.id }) { hw ->
                                OrbitusCard {
                                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.SpaceBetween
                                        ) {
                                            Text(hw.title, style = MaterialTheme.typography.titleMedium, modifier = Modifier.weight(1f))
                                            StatusPill(label = hw.dueDate.take(10).ifBlank { "Active" }, tone = StatusTone.INFO)
                                        }
                                        Text(hw.subject, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                                        if (hw.description.isNotBlank()) {
                                            Text(hw.description, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                        }
                                    }
                                }
                            }
                        }
                    }
                    2 -> {
                        if (quizzes.isEmpty()) {
                            item {
                                EmptyStateCard(
                                    icon = Icons.Default.Quiz,
                                    title = "No Quizzes Right Now",
                                    subtitle = "Quizzes shared by your teachers will appear here.",
                                    actionLabel = "Refresh",
                                    onAction = onRefresh
                                )
                            }
                        } else {
                            items(quizzes, key = { it.id }) { q ->
                                OrbitusCard {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(q.title, style = MaterialTheme.typography.titleMedium)
                                            Text("${q.subject} • ${q.questionCount} questions", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                        }
                                        StatusPill(label = q.status.uppercase(), tone = StatusTone.SUCCESS)
                                    }
                                }
                            }
                        }
                    }
                    else -> {
                        if (books.isEmpty()) {
                            item {
                                EmptyStateCard(
                                    icon = Icons.Default.MenuBook,
                                    title = "No Issued Library Books",
                                    subtitle = "Your borrowed books and return dates appear here.",
                                    actionLabel = "Refresh",
                                    onAction = onRefresh
                                )
                            }
                        } else {
                            items(books, key = { it.id }) { book ->
                                OrbitusCard {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(book.title, style = MaterialTheme.typography.titleMedium)
                                            val subtitle = listOfNotNull(
                                                book.author.takeIf { it.isNotBlank() },
                                                book.rackNumber.takeIf { it.isNotBlank() }?.let { "Rack $it" }
                                            ).joinToString(" • ")
                                            if (subtitle.isNotBlank()) {
                                                Text(subtitle, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                            }
                                            if (book.dueDate.isNotBlank()) {
                                                Text("Return by ${book.dueDate.take(10)}", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                                            }
                                        }
                                        StatusPill(label = book.status.uppercase(), tone = StatusTone.INFO)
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

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun StudentServicesScreen(
    session: UserSession? = null,
    services: List<StudentServiceRecord>,
    isLoading: Boolean,
    onRefresh: () -> Unit,
    onOpenFees: () -> Unit,
    onOpenOrbAi: () -> Unit
) {
    val context = LocalContext.current
    val categories = listOf("All", "Vault", "Report Cards", "Permission Slips", "Clubs", "Lost & Found", "Infirmary", "Safety")
    var selectedCategory by remember { mutableStateOf("All") }
    var showIdDialog by remember { mutableStateOf(false) }

    val filtered = remember(services, selectedCategory) {
        if (selectedCategory == "All") {
            services
        } else {
            val key = selectedCategory.lowercase().replace("&", "").trim()
            services.filter { svc ->
                val haystack = "${svc.category} ${svc.title} ${svc.subtitle}".lowercase()
                when (selectedCategory) {
                    "Vault" -> haystack.contains("vault") || haystack.contains("doc") || haystack.contains("certificate")
                    "Report Cards" -> haystack.contains("report") || haystack.contains("grade") || haystack.contains("mark")
                    "Permission Slips" -> haystack.contains("permission") || haystack.contains("slip") || haystack.contains("consent")
                    "Lost & Found" -> haystack.contains("lost") || haystack.contains("found")
                    else -> haystack.contains(key)
                }
            }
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
            item {
                SectionHeader(
                    title = "Student Services",
                    subtitle = "Digital Vault, Report Cards, Permission Slips, Clubs, Lost & Found, Infirmary"
                )
            }
            item {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    Button(onClick = onOpenFees, modifier = Modifier.weight(1f)) {
                        Text("Receipts", maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                    OutlinedButton(onClick = onOpenOrbAi, modifier = Modifier.weight(1f)) {
                        Text("OrbAI Tutor", maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                    if (session != null) {
                        OutlinedButton(
                            onClick = { showIdDialog = true },
                            modifier = Modifier.testTag("student_digital_id_button")
                        ) {
                            Icon(Icons.Default.Badge, contentDescription = "My Student ID", modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("ID")
                        }
                    }
                }
            }
            item {
                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(categories) { category ->
                        FilterChip(
                            selected = selectedCategory == category,
                            onClick = { selectedCategory = category },
                            label = { Text(category) },
                            modifier = Modifier.testTag("student_service_filter_${category.lowercase().replace(" ", "_")}")
                        )
                    }
                }
            }
            if (filtered.isEmpty()) {
                item {
                    EmptyStateCard(
                        icon = Icons.Default.FolderShared,
                        title = if (selectedCategory == "All") "Nothing Here Yet" else "No $selectedCategory Items",
                        subtitle = "Documents, report cards, and permission slips show up here. Full records are available on the web portal.",
                        actionLabel = "Refresh",
                        onAction = onRefresh
                    )
                }
            } else {
                items(filtered, key = { it.id }) { svc ->
                    OrbitusCard {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                StatusPill(label = svc.category.uppercase(), tone = StatusTone.INFO)
                                Spacer(modifier = Modifier.height(4.dp))
                                Text(svc.title, style = MaterialTheme.typography.titleMedium)
                                if (svc.subtitle.isNotBlank()) {
                                    Text(svc.subtitle, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                            }
                            StatusPill(label = svc.status.uppercase(), tone = StatusTone.SUCCESS)
                        }
                    }
                }
            }
            item { Spacer(modifier = Modifier.height(72.dp)) }
        }
    }

    if (showIdDialog && session != null) {
        AlertDialog(
            onDismissRequest = { showIdDialog = false },
            title = { Text("Digital Student ID") },
            text = {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(session.schoolName, style = MaterialTheme.typography.titleMedium)
                    QrCodeCanvas(
                        data = "orbitus://student/${session.userId.ifBlank { session.email }}?roll=${session.rollNumber}",
                        modifier = Modifier.size(160.dp)
                    )
                    InfoKeyValueRow("Student", session.fullName.ifBlank { session.email })
                    InfoKeyValueRow("Class / Sec", "${session.className} ${session.sectionName}".trim().ifBlank { "—" })
                    InfoKeyValueRow("Roll No", session.rollNumber.ifBlank { "—" }, monospace = true)
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        OrbitusPrintHelper.printDocument(
                            context = context,
                            jobName = "Orbitus_Student_ID",
                            title = "Official Student Identity Card",
                            schoolName = session.schoolName,
                            lines = listOf(
                                "Student Name" to session.fullName.ifBlank { session.email },
                                "Class & Section" to "${session.className} ${session.sectionName}".trim().ifBlank { "N/A" },
                                "Roll Number" to session.rollNumber.ifBlank { "N/A" },
                                "Email" to session.email.ifBlank { "N/A" }
                            )
                        )
                    }
                ) {
                    Icon(Icons.Default.Print, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Print ID")
                }
            },
            dismissButton = {
                TextButton(onClick = { showIdDialog = false }) { Text("Close") }
            }
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PersonalFeesScreen(
    session: UserSession,
    invoices: List<InvoiceRecord>,
    isLoading: Boolean,
    onRefresh: () -> Unit
) {
    val context = LocalContext.current
    var qrInvoice by remember { mutableStateOf<InvoiceRecord?>(null) }
    var receiptInvoice by remember { mutableStateOf<InvoiceRecord?>(null) }

    PullToRefreshBox(
        isRefreshing = isLoading,
        onRefresh = onRefresh,
        modifier = Modifier.fillMaxSize()
    ) {
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .testTag("personal_fees_list"),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            item {
                SectionHeader(
                    title = "Fees & Receipts",
                    subtitle = "Your fee summary and receipts"
                )
            }

            if (isLoading && invoices.isEmpty()) {
                item { SkeletonList(count = 3, cardHeight = 110.dp) }
            } else if (invoices.isEmpty()) {
                item {
                    EmptyStateCard(
                        icon = Icons.Default.Receipt,
                        title = "No Fee Invoices Yet",
                        subtitle = "Pull down to check for updates, or view full billing history on the web portal.",
                        actionLabel = "Refresh",
                        onAction = onRefresh
                    )
                }
            } else {
                items(invoices, key = { it.id }) { inv ->
                    val isPaid = inv.status.equals("paid", true)
                    OrbitusCard {
                        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(inv.title, style = MaterialTheme.typography.titleMedium)
                                    Text(
                                        text = "${inv.invoiceNumber}${if (inv.dueDate.isNotBlank()) " • Due ${inv.dueDate.take(10)}" else ""}",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                                Text(
                                    text = formatCurrency(inv.amount, inv.currencySymbol),
                                    style = MaterialTheme.typography.titleLarge,
                                    color = MaterialTheme.colorScheme.primary
                                )
                            }

                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                StatusPill(
                                    label = inv.status.uppercase(),
                                    tone = if (isPaid) StatusTone.SUCCESS else StatusTone.WARNING
                                )
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    if (!isPaid) {
                                        Button(
                                            onClick = { qrInvoice = inv },
                                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                                            modifier = Modifier.testTag("pay_upi_qr_${inv.id}")
                                        ) {
                                            Icon(Icons.Default.QrCode2, contentDescription = null, modifier = Modifier.size(16.dp))
                                            Spacer(modifier = Modifier.width(6.dp))
                                            Text("Pay UPI QR")
                                        }
                                    }
                                    OutlinedButton(
                                        onClick = { receiptInvoice = inv },
                                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                                        modifier = Modifier.testTag("view_receipt_${inv.id}")
                                    ) {
                                        Icon(Icons.Default.Receipt, contentDescription = null, modifier = Modifier.size(16.dp))
                                        Spacer(modifier = Modifier.width(6.dp))
                                        Text("Receipt")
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

    qrInvoice?.let { inv ->
        val upiId = inv.upiId.ifBlank { "${session.subdomainSlug.ifBlank { "orbitus" }}@upi" }
        val upiUri = inv.upiUri.takeIf { OrbitusConfig.isSafeExternalUrl(it) }
            ?: "upi://pay?pa=${Uri.encode(upiId)}&pn=${Uri.encode(session.schoolName)}&am=${inv.amount}&cu=INR&tn=${Uri.encode(inv.invoiceNumber)}"

        AlertDialog(
            onDismissRequest = { qrInvoice = null },
            title = { Text("UPI QR Payment") },
            text = {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = "${inv.title} • ${formatCurrency(inv.amount, inv.currencySymbol)}",
                        style = MaterialTheme.typography.titleMedium
                    )
                    QrCodeCanvas(
                        data = upiUri,
                        modifier = Modifier.size(200.dp)
                    )
                    Text(
                        text = "Scan with any UPI app or tap Pay via UPI App below.",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    InfoKeyValueRow("UPI ID", upiId, monospace = true)
                    InfoKeyValueRow("Invoice", inv.invoiceNumber, monospace = true)
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        if (OrbitusConfig.isSafeExternalUrl(upiUri)) {
                            runCatching {
                                context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(upiUri)))
                            }
                        }
                    }
                ) {
                    Icon(Icons.Default.OpenInNew, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Open UPI App")
                }
            },
            dismissButton = {
                TextButton(onClick = { qrInvoice = null }) { Text("Close") }
            }
        )
    }

    receiptInvoice?.let { inv ->
        AlertDialog(
            onDismissRequest = { receiptInvoice = null },
            title = { Text("Official Fee Receipt") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(session.schoolName, style = MaterialTheme.typography.titleMedium)
                    HorizontalDivider(color = OrbitusThemeExtras.semantic.cardBorder)
                    InfoKeyValueRow("Receipt / Invoice", inv.invoiceNumber, monospace = true)
                    InfoKeyValueRow("Student", inv.studentName.ifBlank { session.fullName })
                    InfoKeyValueRow("Fee Head", inv.title)
                    InfoKeyValueRow("Amount", formatCurrency(inv.amount, inv.currencySymbol))
                    InfoKeyValueRow("Status", inv.status.uppercase())
                    if (inv.paidAt.isNotBlank()) {
                        InfoKeyValueRow("Paid Date", inv.paidAt.take(10))
                    }
                }
            },
            confirmButton = {
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    OutlinedButton(
                        onClick = {
                            val summary = """
                                ${session.schoolName} — Fee Receipt
                                Invoice: ${inv.invoiceNumber}
                                Student: ${inv.studentName.ifBlank { session.fullName }}
                                Fee: ${inv.title}
                                Amount: ${formatCurrency(inv.amount, inv.currencySymbol)}
                                Status: ${inv.status.uppercase()}
                            """.trimIndent()
                            OrbitusPrintHelper.sharePlainText(context, "Fee Receipt ${inv.invoiceNumber}", summary)
                        }
                    ) {
                        Icon(Icons.Default.Share, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Share")
                    }
                    Button(
                        onClick = {
                            OrbitusPrintHelper.printDocument(
                                context = context,
                                jobName = "Orbitus_Receipt_${inv.invoiceNumber}",
                                title = "Official Fee Payment Receipt",
                                schoolName = session.schoolName,
                                lines = listOf(
                                    "Invoice Number" to inv.invoiceNumber,
                                    "Student Name" to inv.studentName.ifBlank { session.fullName },
                                    "Fee Description" to inv.title,
                                    "Amount" to formatCurrency(inv.amount, inv.currencySymbol),
                                    "Status" to inv.status.uppercase(),
                                    "Paid Date" to inv.paidAt.take(10).ifBlank { inv.dueDate.take(10).ifBlank { "N/A" } }
                                )
                            )
                        }
                    ) {
                        Icon(Icons.Default.Print, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Print")
                    }
                }
            },
            dismissButton = {
                TextButton(onClick = { receiptInvoice = null }) { Text("Close") }
            }
        )
    }
}
