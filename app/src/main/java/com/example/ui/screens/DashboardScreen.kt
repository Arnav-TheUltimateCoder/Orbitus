package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Campaign
import androidx.compose.material.icons.outlined.Assignment
import androidx.compose.material.icons.outlined.Badge
import androidx.compose.material.icons.outlined.Campaign
import androidx.compose.material.icons.outlined.CurrencyRupee
import androidx.compose.material.icons.outlined.EventAvailable
import androidx.compose.material.icons.outlined.PersonAdd
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.model.BusRouteInfo
import com.example.data.model.DashboardSummary
import com.example.data.model.InvoiceRecord
import com.example.data.model.NoticeItem
import com.example.data.model.StudentAttendanceSummary
import com.example.data.model.TeacherScheduleItem
import com.example.data.model.UserSession
import com.example.ui.components.EditorialAccentCard
import com.example.ui.components.EditorialNoticeCard
import com.example.ui.components.EditorialQuickActionCard
import com.example.ui.components.EmptyStateCard
import com.example.ui.components.MiniRouteMapThumbnail
import com.example.ui.components.SectionHeader
import com.example.ui.components.SegmentedProgressBar
import com.example.ui.components.SkeletonList
import com.example.ui.components.formatCompactCurrency
import com.example.ui.theme.OrbitusTheme
import com.example.ui.theme.StaggeredEntrance
import com.example.ui.theme.bounceClick
import com.example.util.OrbitusPrintHelper
import java.text.NumberFormat
import java.util.Locale

data class DashboardQuickServiceItem(
    val label: String,
    val icon: ImageVector,
    val accentColor: Color,
    val testTag: String,
    val onClick: () -> Unit
)

/**
 * Unified flagship Dashboard screen matching the Orbitus Login & Email Verification
 * visual system (#0A0D14 obsidian canvas, #141926 dark slate cards, #252E42 hairline borders,
 * #635BFF -> #8B5CF6 indigo-violet accents) with strict 1:1 layout and coordinate parity in Light Mode.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun OrbitusDashboardScreen(
    listTestTag: String,
    isLoading: Boolean,
    showSkeleton: Boolean,
    attendancePercent: Float,
    attendanceLeftMeta: String,
    attendanceRightMeta: String,
    feesCardTitle: String,
    feesAmountText: String,
    feesSubLabel: String,
    feesActionLabel: String,
    busSubtitle: String,
    busHeadline: String,
    busDetailLine: String,
    quickServices: List<DashboardQuickServiceItem>,
    notices: List<NoticeItem>,
    onRefresh: () -> Unit,
    onOpenAttendance: () -> Unit,
    onOpenFees: () -> Unit,
    onOpenBusTrack: () -> Unit,
    onOpenNotices: () -> Unit
) {
    val colors = OrbitusTheme.colors
    val cardShape = RoundedCornerShape(14.dp)

    PullToRefreshBox(
        isRefreshing = isLoading,
        onRefresh = onRefresh,
        modifier = Modifier.fillMaxSize()
    ) {
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .testTag(listTestTag),
            contentPadding = PaddingValues(start = 16.dp, top = 8.dp, end = 16.dp, bottom = 96.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            if (showSkeleton) {
                item { SkeletonList(count = 4, cardHeight = 96.dp) }
            } else {
                // Section 1: 2-Column KPI Cards (12.dp gap, locked equal height & coordinates)
                item {
                    StaggeredEntrance(delayMillis = 50) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(IntrinsicSize.Min),
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            // Left KPI: ATTENDANCE
                            Surface(
                                shape = cardShape,
                                color = colors.bgSurface,
                                border = BorderStroke(1.dp, colors.borderHairline),
                                modifier = Modifier
                                    .weight(1f)
                                    .fillMaxHeight()
                                    .clip(cardShape)
                                    .bounceClick(onClick = onOpenAttendance)
                                    .testTag("dashboard_kpi_attendance")
                            ) {
                                Column(
                                    modifier = Modifier
                                        .fillMaxSize()
                                        .padding(14.dp),
                                    verticalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                        Text(
                                            text = "ATTENDANCE",
                                            style = MaterialTheme.typography.labelSmall,
                                            fontSize = 11.sp,
                                            fontWeight = FontWeight.SemiBold,
                                            letterSpacing = 0.8.sp,
                                            color = colors.textSecondary,
                                            maxLines = 1
                                        )
                                        Text(
                                            text = "${String.format(Locale.US, "%.1f", attendancePercent)}%",
                                            style = MaterialTheme.typography.headlineMedium.copy(
                                                fontSize = 26.sp,
                                                fontWeight = FontWeight.Bold,
                                                fontFeatureSettings = "tnum"
                                            ),
                                            color = colors.textPrimary,
                                            maxLines = 1
                                        )
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Text(
                                                text = attendanceLeftMeta,
                                                style = MaterialTheme.typography.bodySmall,
                                                fontSize = 11.sp,
                                                color = colors.textSecondary,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis,
                                                modifier = Modifier.weight(1f, fill = false)
                                            )
                                            if (attendanceRightMeta.isNotBlank()) {
                                                Spacer(modifier = Modifier.width(6.dp))
                                                Text(
                                                    text = attendanceRightMeta,
                                                    style = MaterialTheme.typography.bodySmall.copy(
                                                        fontFeatureSettings = "tnum"
                                                    ),
                                                    fontSize = 11.sp,
                                                    color = colors.textSecondary,
                                                    maxLines = 1,
                                                    overflow = TextOverflow.Ellipsis
                                                )
                                            }
                                        }
                                    }

                                    Spacer(modifier = Modifier.height(10.dp))

                                    SegmentedProgressBar(
                                        percentage = attendancePercent,
                                        accentColor = colors.accentPrimary,
                                        secondaryAccentColor = colors.accentViolet
                                    )
                                }
                            }

                            // Right KPI: COLLECTED FEES / FEE STATUS
                            Surface(
                                shape = cardShape,
                                color = colors.bgSurface,
                                border = BorderStroke(1.dp, colors.borderHairline),
                                modifier = Modifier
                                    .weight(1f)
                                    .fillMaxHeight()
                                    .clip(cardShape)
                                    .bounceClick(onClick = onOpenFees)
                                    .testTag("dashboard_kpi_fees")
                            ) {
                                Column(
                                    modifier = Modifier
                                        .fillMaxSize()
                                        .padding(14.dp),
                                    verticalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                        Text(
                                            text = feesCardTitle,
                                            style = MaterialTheme.typography.labelSmall,
                                            fontSize = 11.sp,
                                            fontWeight = FontWeight.SemiBold,
                                            letterSpacing = 0.8.sp,
                                            color = colors.textSecondary,
                                            maxLines = 1
                                        )
                                        Text(
                                            text = feesAmountText,
                                            style = MaterialTheme.typography.headlineMedium.copy(
                                                fontSize = 26.sp,
                                                fontWeight = FontWeight.Bold,
                                                fontFeatureSettings = "tnum"
                                            ),
                                            color = colors.textPrimary,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                    }

                                    Spacer(modifier = Modifier.height(10.dp))

                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text(
                                            text = feesSubLabel,
                                            style = MaterialTheme.typography.bodySmall.copy(
                                                fontFeatureSettings = "tnum"
                                            ),
                                            fontSize = 12.sp,
                                            color = colors.textSecondary,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis,
                                            modifier = Modifier.weight(1f)
                                        )
                                        Spacer(modifier = Modifier.width(6.dp))
                                        Box(
                                            modifier = Modifier
                                                .clip(CircleShape)
                                                .background(
                                                    Brush.horizontalGradient(
                                                        colors = listOf(
                                                            colors.accentPrimary,
                                                            colors.accentViolet,
                                                            Color(0xFFD99B38)
                                                        )
                                                    )
                                                )
                                                .bounceClick(onClick = onOpenFees)
                                                .padding(horizontal = 11.dp, vertical = 5.dp)
                                                .testTag("dashboard_fee_receipt_pill"),
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Text(
                                                text = feesActionLabel,
                                                style = MaterialTheme.typography.labelSmall,
                                                fontSize = 11.sp,
                                                fontWeight = FontWeight.SemiBold,
                                                color = Color.White,
                                                maxLines = 1
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                // Section 2: Full-Width Live Bus Tracking Card (3.dp Emerald Stripe + 56.dp Map Preview)
                item {
                    StaggeredEntrance(delayMillis = 100) {
                        EditorialAccentCard(
                            accentColor = colors.accentEmerald,
                            onClick = onOpenBusTrack,
                            contentPadding = PaddingValues(14.dp),
                            modifier = Modifier.testTag("dashboard_live_transit_card")
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(
                                    modifier = Modifier.weight(1f),
                                    verticalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    Text(
                                        text = busSubtitle,
                                        style = MaterialTheme.typography.bodySmall,
                                        fontSize = 13.sp,
                                        fontWeight = FontWeight.Medium,
                                        color = colors.textSecondary,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                    Text(
                                        text = busHeadline,
                                        style = MaterialTheme.typography.titleLarge.copy(
                                            fontSize = 18.sp,
                                            fontWeight = FontWeight.Bold,
                                            fontFeatureSettings = "tnum"
                                        ),
                                        color = colors.textPrimary,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis
                                    )
                                    Text(
                                        text = busDetailLine,
                                        style = MaterialTheme.typography.bodySmall,
                                        fontSize = 12.sp,
                                        color = colors.textSecondary,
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

                // Section 3: 4-Column Quick Services Grid
                item {
                    StaggeredEntrance(delayMillis = 150) {
                        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            Text(
                                text = "Quick Services",
                                style = MaterialTheme.typography.titleMedium,
                                fontSize = 17.sp,
                                fontWeight = FontWeight.Bold,
                                color = colors.textPrimary
                            )
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                quickServices.forEach { item ->
                                    EditorialQuickActionCard(
                                        label = item.label,
                                        icon = item.icon,
                                        accentColor = item.accentColor,
                                        onClick = item.onClick,
                                        modifier = Modifier
                                            .weight(1f)
                                            .testTag(item.testTag)
                                    )
                                }
                            }
                        }
                    }
                }

                // Section 4: School Notices Header + Up to 2 Compact Notice Cards
                item {
                    StaggeredEntrance(delayMillis = 150) {
                        SectionHeader(
                            title = "School Notices",
                            actionLabel = "View All",
                            onActionClick = onOpenNotices
                        )
                    }
                }

                if (notices.isEmpty()) {
                    item {
                        EmptyStateCard(
                            icon = Icons.Default.Campaign,
                            title = "No school notices yet",
                            subtitle = "New announcements from your school will appear here.",
                            actionLabel = "Refresh",
                            onAction = onRefresh
                        )
                    }
                } else {
                    items(notices.take(2), key = { it.id }) { notice ->
                        EditorialNoticeCard(
                            notice = notice,
                            onClick = onOpenNotices
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun AdminFlagshipDashboard(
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
    val colors = OrbitusTheme.colors
    val primaryBus = busRoutes.firstOrNull()
    val totalBuses = maxOf(summary.activeBusesCount, busRoutes.size)
    val activeBuses = if (summary.activeBusesCount > 0) summary.activeBusesCount else busRoutes.size
    val totalFeeVolume = summary.feeCollectionsAmount + summary.pendingFeesAmount
    val recoveryPercent = if (totalFeeVolume > 0.0) {
        ((summary.feeCollectionsAmount / totalFeeVolume) * 100.0).toInt().coerceIn(0, 100)
    } else {
        0
    }
    val numberFormat = NumberFormat.getIntegerInstance(Locale.US)

    val attendanceLeft = when {
        summary.presentToday > 0 && summary.attendancePercent >= 90.0 -> "On track"
        summary.presentToday > 0 -> "Today"
        else -> "Today's rate"
    }
    val attendanceRight = when {
        summary.presentToday > 0 -> "${numberFormat.format(summary.presentToday)} Marked"
        summary.totalStudents > 0 -> "${numberFormat.format(summary.totalStudents)} Enrolled"
        else -> ""
    }

    val feesSubLabel = when {
        recoveryPercent > 0 -> "$recoveryPercent% Rec."
        summary.pendingFeesAmount > 0 -> "Due ${formatCompactCurrency(summary.pendingFeesAmount, summary.currencySymbol)}"
        else -> "Fee Ledger"
    }

    val busSubtitle = buildString {
        append("Live Bus Tracking")
        primaryBus?.routeName?.takeIf { it.isNotBlank() }?.let { append(" • $it") }
    }
    val busHeadline = if (totalBuses > 0) {
        "$activeBuses / $totalBuses Buses Active"
    } else {
        "Ready to Track"
    }
    val busDetail = primaryBus?.let { bus ->
        val statusLabel = if (bus.delayMinutes > 0) "+${bus.delayMinutes}m Delay" else "On Time"
        val stopLabel = bus.currentStop.ifBlank { "On route" }
        buildString {
            if (bus.busNumber.isNotBlank()) append("${bus.busNumber} • ")
            append("$statusLabel • $stopLabel")
        }
    } ?: "Tap to see active school bus routes and stops"

    OrbitusDashboardScreen(
        listTestTag = "admin_home_list",
        isLoading = isLoading,
        showSkeleton = isLoading && summary.totalStudents == 0 && notices.isEmpty(),
        attendancePercent = summary.attendancePercent.toFloat(),
        attendanceLeftMeta = attendanceLeft,
        attendanceRightMeta = attendanceRight,
        feesCardTitle = "COLLECTED FEES",
        feesAmountText = formatCompactCurrency(summary.feeCollectionsAmount, summary.currencySymbol),
        feesSubLabel = feesSubLabel,
        feesActionLabel = "Receipt",
        busSubtitle = busSubtitle,
        busHeadline = busHeadline,
        busDetailLine = busDetail,
        quickServices = listOf(
            DashboardQuickServiceItem(
                label = "Admission",
                icon = Icons.Outlined.PersonAdd,
                accentColor = colors.accentPrimary,
                testTag = "admin_quick_students",
                onClick = onOpenStudents
            ),
            DashboardQuickServiceItem(
                label = "Attendance",
                icon = Icons.Outlined.EventAvailable,
                accentColor = colors.accentEmerald,
                testTag = "admin_quick_attendance",
                onClick = onOpenAttendance
            ),
            DashboardQuickServiceItem(
                label = "Fee Desk",
                icon = Icons.Outlined.CurrencyRupee,
                accentColor = colors.accentAmber,
                testTag = "admin_quick_fees",
                onClick = onOpenFees
            ),
            DashboardQuickServiceItem(
                label = "Notices",
                icon = Icons.Outlined.Campaign,
                accentColor = colors.accentCoral,
                testTag = "admin_quick_notices",
                onClick = onOpenNotices
            )
        ),
        notices = notices,
        onRefresh = onRefresh,
        onOpenAttendance = onOpenAttendance,
        onOpenFees = onOpenFees,
        onOpenBusTrack = onOpenBusTrack,
        onOpenNotices = onOpenNotices
    )
}

@Composable
fun FamilyFlagshipDashboard(
    session: UserSession,
    isParent: Boolean,
    attendance: StudentAttendanceSummary,
    invoices: List<InvoiceRecord>,
    notices: List<NoticeItem>,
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
    val context = LocalContext.current
    val colors = OrbitusTheme.colors
    val latestInvoice = invoices.firstOrNull()
    val pendingTotal = invoices.filterNot { it.status.equals("paid", true) }.sumOf { it.amount - it.paidAmount }
    val paidTotal = invoices.sumOf { it.paidAmount }
    val currencySymbol = latestInvoice?.currencySymbol ?: "₹"
    val primaryBus = busRoutes.firstOrNull()
    val nextPeriod = timetable.firstOrNull()

    val attendanceLeft = if (attendance.attendancePercent >= 85.0) "On track" else "Term rate"
    val attendanceRight = if (attendance.totalDays > 0) {
        "${attendance.presentDays}/${attendance.totalDays} Days"
    } else {
        ""
    }

    val busSubtitle = buildString {
        append("Live Bus Tracking")
        primaryBus?.routeName?.takeIf { it.isNotBlank() }?.let { append(" • $it") }
    }
    val busHeadline = primaryBus?.let {
        if (it.delayMinutes > 0) "Running +${it.delayMinutes}m Late" else "Bus On Time"
    } ?: nextPeriod?.let { "Next: ${it.subject}" } ?: "Ready to Track"
    val busDetail = primaryBus?.let { bus ->
        val statusLabel = if (bus.delayMinutes > 0) "+${bus.delayMinutes}m Delay" else "On Time"
        val stopLabel = bus.currentStop.ifBlank { "On route" }
        buildString {
            if (bus.busNumber.isNotBlank()) append("${bus.busNumber} • ")
            append("$statusLabel • $stopLabel")
        }
    } ?: "Tap to see live school bus route and stop updates"

    OrbitusDashboardScreen(
        listTestTag = "family_home_list",
        isLoading = isLoading,
        showSkeleton = false,
        attendancePercent = attendance.attendancePercent.toFloat(),
        attendanceLeftMeta = attendanceLeft,
        attendanceRightMeta = attendanceRight,
        feesCardTitle = "FEE STATUS",
        feesAmountText = formatCompactCurrency(if (pendingTotal > 0) pendingTotal else paidTotal, currencySymbol),
        feesSubLabel = if (pendingTotal > 0) "Due Now" else "All Paid",
        feesActionLabel = if (pendingTotal > 0) "Pay" else "Receipt",
        busSubtitle = busSubtitle,
        busHeadline = busHeadline,
        busDetailLine = busDetail,
        quickServices = listOf(
            DashboardQuickServiceItem(
                label = if (isParent) "PTM Desk" else if (assignmentsCount > 0) "Work ($assignmentsCount)" else "Homework",
                icon = if (isParent) Icons.Outlined.EventAvailable else Icons.Outlined.Assignment,
                accentColor = colors.accentPrimary,
                testTag = "family_quick_academics",
                onClick = onOpenAcademics
            ),
            DashboardQuickServiceItem(
                label = "Fee Desk",
                icon = Icons.Outlined.CurrencyRupee,
                accentColor = colors.accentAmber,
                testTag = "family_quick_fees",
                onClick = onOpenFees
            ),
            DashboardQuickServiceItem(
                label = "Notices",
                icon = Icons.Outlined.Campaign,
                accentColor = colors.accentCoral,
                testTag = "family_quick_notices",
                onClick = onOpenNotices
            ),
            DashboardQuickServiceItem(
                label = "Digital ID",
                icon = Icons.Outlined.Badge,
                accentColor = colors.accentEmerald,
                testTag = "family_quick_id",
                onClick = {
                    OrbitusPrintHelper.printDocument(
                        context = context,
                        jobName = "Orbitus_Student_ID",
                        title = "Official Digital Student ID",
                        schoolName = session.schoolName,
                        lines = listOf(
                            "Name" to session.fullName.ifBlank { session.email },
                            "Role" to session.role.displayName,
                            "Class & Section" to "${session.className} ${session.sectionName}".trim().ifBlank { "N/A" },
                            "Roll Number" to session.rollNumber.ifBlank { "N/A" },
                            "School" to session.schoolName
                        )
                    )
                }
            )
        ),
        notices = notices,
        onRefresh = onRefresh,
        onOpenAttendance = onOpenAcademics,
        onOpenFees = onOpenFees,
        onOpenBusTrack = onOpenBusTrack,
        onOpenNotices = onOpenNotices
    )
}
