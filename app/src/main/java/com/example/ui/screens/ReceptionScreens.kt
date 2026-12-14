package com.example.ui.screens

import androidx.compose.foundation.layout.Arrangement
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
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ExitToApp
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Badge
import androidx.compose.material.icons.filled.EventAvailable
import androidx.compose.material.icons.filled.MeetingRoom
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import com.example.data.model.AppointmentRecord
import com.example.data.model.VisitorRecord
import com.example.ui.components.EmptyStateCard
import com.example.ui.components.KpiMetricCard
import com.example.ui.components.OrbitusCard
import com.example.ui.components.SectionHeader
import com.example.ui.components.SkeletonList
import com.example.ui.components.StatusPill
import com.example.ui.components.StatusTone
import com.example.ui.theme.OrbitusThemeExtras

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ReceptionHomeScreen(
    visitors: List<VisitorRecord>,
    appointments: List<AppointmentRecord>,
    isLoading: Boolean,
    onRefresh: () -> Unit,
    onCheckoutVisitor: (VisitorRecord) -> Unit,
    onOpenVisitors: () -> Unit,
    onOpenAppointments: () -> Unit
) {
    val semantic = OrbitusThemeExtras.semantic
    val activeVisitors = remember(visitors) { visitors.filter { it.isActive } }

    PullToRefreshBox(
        isRefreshing = isLoading,
        onRefresh = onRefresh,
        modifier = Modifier.fillMaxSize()
    ) {
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .testTag("reception_home_list"),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    KpiMetricCard(
                        title = "Active Visitors",
                        value = "${activeVisitors.size}",
                        subtitle = "Currently on campus",
                        icon = Icons.Default.Badge,
                        accentColor = semantic.success,
                        containerColor = semantic.successContainer,
                        modifier = Modifier.weight(1f)
                    )
                    KpiMetricCard(
                        title = "Appointments",
                        value = "${appointments.size}",
                        subtitle = "Scheduled meetings",
                        icon = Icons.Default.EventAvailable,
                        accentColor = MaterialTheme.colorScheme.primary,
                        containerColor = MaterialTheme.colorScheme.primaryContainer,
                        modifier = Modifier.weight(1f)
                    )
                }
            }

            item {
                SectionHeader(
                    title = "On Campus Now",
                    actionLabel = "Manage All",
                    onActionClick = onOpenVisitors
                )
            }

            if (activeVisitors.isEmpty()) {
                item {
                    EmptyStateCard(
                        icon = Icons.Default.MeetingRoom,
                        title = "No Active Gate Passes",
                        subtitle = "Visitors checked in at the front desk appear here.",
                        actionLabel = "Open Gate Log",
                        onAction = onOpenVisitors
                    )
                }
            } else {
                items(activeVisitors.take(4), key = { it.id.ifBlank { it.visitorName } }) { visitor ->
                    OrbitusCard {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(visitor.visitorName, style = MaterialTheme.typography.titleMedium)
                                Text(
                                    text = "${visitor.purpose} • Host: ${visitor.hostName.ifBlank { "Front Desk" }}",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                if (visitor.badgeNumber.isNotBlank()) {
                                    Text("Badge #${visitor.badgeNumber}", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                                }
                            }
                            OutlinedButton(onClick = { onCheckoutVisitor(visitor) }) {
                                Text("Checkout")
                            }
                        }
                    }
                }
            }

            item {
                SectionHeader(
                    title = "Today's Appointments",
                    actionLabel = "Schedule",
                    onActionClick = onOpenAppointments
                )
            }

            items(appointments.take(3), key = { it.id.ifBlank { it.guestName } }) { appt ->
                OrbitusCard {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(appt.guestName, style = MaterialTheme.typography.titleSmall)
                            Text(
                                text = "${appt.purpose} • ${appt.scheduledTime}",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        StatusPill(label = appt.status.uppercase(), tone = StatusTone.INFO)
                    }
                }
            }
            item { Spacer(modifier = Modifier.height(72.dp)) }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ReceptionVisitorsScreen(
    visitors: List<VisitorRecord>,
    isLoading: Boolean,
    isSubmitting: Boolean,
    onRefresh: () -> Unit,
    onCheckInVisitor: (name: String, phone: String, purpose: String, host: String, badge: String, onDone: () -> Unit) -> Unit,
    onCheckoutVisitor: (VisitorRecord) -> Unit
) {
    var showCheckInDialog by remember { mutableStateOf(false) }

    Scaffold(
        floatingActionButton = {
            FloatingActionButton(
                onClick = { showCheckInDialog = true },
                containerColor = MaterialTheme.colorScheme.primary,
                contentColor = MaterialTheme.colorScheme.onPrimary,
                modifier = Modifier
                    .padding(bottom = 58.dp)
                    .testTag("visitor_checkin_fab")
            ) {
                Icon(Icons.Default.Add, contentDescription = "Issue Gate Pass")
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
                    .testTag("visitors_list"),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                item {
                    SectionHeader(
                        title = "Gate Visitor Log",
                        subtitle = "${visitors.count { it.isActive }} active on campus"
                    )
                }

                if (isLoading && visitors.isEmpty()) {
                    item { SkeletonList(count = 4, cardHeight = 96.dp) }
                } else if (visitors.isEmpty()) {
                    item {
                        EmptyStateCard(
                            icon = Icons.Default.Badge,
                            title = "No Visitors Yet",
                            subtitle = "Tap + to check in a visitor. Works offline too.",
                            actionLabel = "Refresh",
                            onAction = onRefresh
                        )
                    }
                } else {
                    items(visitors, key = { it.id.ifBlank { "${it.visitorName}_${it.badgeNumber}" } }) { visitor ->
                        OrbitusCard {
                            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(visitor.visitorName, style = MaterialTheme.typography.titleMedium)
                                        Text(
                                            text = listOf(visitor.phone, "Badge #${visitor.badgeNumber.ifBlank { "—" }}").filter { it.isNotBlank() }.joinToString(" • "),
                                            style = MaterialTheme.typography.labelSmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                    StatusPill(
                                        label = if (visitor.isActive) "ON CAMPUS" else "CHECKED OUT",
                                        tone = if (visitor.isActive) StatusTone.SUCCESS else StatusTone.NEUTRAL
                                    )
                                }
                                Text(
                                    text = "Purpose: ${visitor.purpose.ifBlank { "General Visit" }} • Host: ${visitor.hostName.ifBlank { "Reception" }}",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                                if (visitor.isActive) {
                                    OutlinedButton(
                                        onClick = { onCheckoutVisitor(visitor) },
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .testTag("checkout_visitor_${visitor.id}")
                                    ) {
                                        Icon(Icons.AutoMirrored.Filled.ExitToApp, contentDescription = null, modifier = Modifier.size(16.dp))
                                        Spacer(modifier = Modifier.width(6.dp))
                                        Text("One-Tap Checkout")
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

    if (showCheckInDialog) {
        var name by remember { mutableStateOf("") }
        var phone by remember { mutableStateOf("") }
        var purpose by remember { mutableStateOf("") }
        var host by remember { mutableStateOf("") }
        var badge by remember { mutableStateOf("") }

        AlertDialog(
            onDismissRequest = { showCheckInDialog = false },
            title = { Text("Issue Visitor Gate Pass") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text("Visitor Name *") }, singleLine = true)
                    OutlinedTextField(value = phone, onValueChange = { phone = it }, label = { Text("Phone Number *") }, singleLine = true)
                    OutlinedTextField(value = purpose, onValueChange = { purpose = it }, label = { Text("Purpose of Visit *") }, singleLine = true)
                    OutlinedTextField(value = host, onValueChange = { host = it }, label = { Text("Host Staff Member") }, singleLine = true)
                    OutlinedTextField(value = badge, onValueChange = { badge = it }, label = { Text("Badge Number") }, singleLine = true)
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        onCheckInVisitor(name, phone, purpose, host, badge) { showCheckInDialog = false }
                    },
                    enabled = !isSubmitting && name.isNotBlank() && purpose.isNotBlank()
                ) {
                    Text("Check In")
                }
            },
            dismissButton = {
                TextButton(onClick = { showCheckInDialog = false }) { Text("Cancel") }
            }
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ReceptionAppointmentsScreen(
    appointments: List<AppointmentRecord>,
    isLoading: Boolean,
    isSubmitting: Boolean,
    title: String = "Scheduled Appointments",
    canUpdateStatus: Boolean = true,
    onRefresh: () -> Unit,
    onCreateAppointment: (guestName: String, phone: String, purpose: String, host: String, scheduledTime: String, notes: String, onDone: () -> Unit) -> Unit,
    onUpdateStatus: (appointmentId: String, status: String) -> Unit
) {
    var showCreateDialog by remember { mutableStateOf(false) }

    Scaffold(
        floatingActionButton = {
            FloatingActionButton(
                onClick = { showCreateDialog = true },
                containerColor = MaterialTheme.colorScheme.primary,
                contentColor = MaterialTheme.colorScheme.onPrimary,
                modifier = Modifier
                    .padding(bottom = 58.dp)
                    .testTag("create_appointment_fab")
            ) {
                Icon(Icons.Default.Add, contentDescription = "Book Appointment")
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
                    .testTag("appointments_list"),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                item {
                    SectionHeader(
                        title = title,
                        subtitle = "${appointments.size} scheduled meetings"
                    )
                }

                if (isLoading && appointments.isEmpty()) {
                    item { SkeletonList(count = 4, cardHeight = 96.dp) }
                } else if (appointments.isEmpty()) {
                    item {
                        EmptyStateCard(
                            icon = Icons.Default.EventAvailable,
                            title = "No Appointments Scheduled",
                            subtitle = "Tap + to book a parent/guest meeting.",
                            actionLabel = "Refresh",
                            onAction = onRefresh
                        )
                    }
                } else {
                    items(appointments, key = { it.id.ifBlank { "${it.guestName}_${it.scheduledTime}" } }) { appt ->
                        val tone = when (appt.status.lowercase()) {
                            "completed", "confirmed" -> StatusTone.SUCCESS
                            "cancelled" -> StatusTone.DANGER
                            else -> StatusTone.INFO
                        }
                        OrbitusCard {
                            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(appt.guestName, style = MaterialTheme.typography.titleMedium)
                                        Text(
                                            text = "${appt.scheduledTime.ifBlank { "Scheduled" }} • Host: ${appt.hostName.ifBlank { "School Desk" }}",
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                    }
                                    StatusPill(label = appt.status.uppercase(), tone = tone)
                                }
                                if (appt.purpose.isNotBlank()) {
                                    Text(appt.purpose, style = MaterialTheme.typography.bodySmall)
                                }
                                if (canUpdateStatus && !appt.status.equals("completed", true) && !appt.status.equals("cancelled", true)) {
                                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        OutlinedButton(
                                            onClick = { onUpdateStatus(appt.id, "completed") },
                                            modifier = Modifier.weight(1f)
                                        ) {
                                            Text("Mark Completed")
                                        }
                                        TextButton(
                                            onClick = { onUpdateStatus(appt.id, "cancelled") }
                                        ) {
                                            Text("Cancel")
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

    if (showCreateDialog) {
        var guest by remember { mutableStateOf("") }
        var phone by remember { mutableStateOf("") }
        var purpose by remember { mutableStateOf("") }
        var host by remember { mutableStateOf("") }
        var time by remember { mutableStateOf("") }
        var notes by remember { mutableStateOf("") }

        AlertDialog(
            onDismissRequest = { showCreateDialog = false },
            title = { Text("Book Meeting / PTM") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = guest, onValueChange = { guest = it }, label = { Text("Parent / Guest Name *") }, singleLine = true)
                    OutlinedTextField(value = phone, onValueChange = { phone = it }, label = { Text("Phone") }, singleLine = true)
                    OutlinedTextField(value = purpose, onValueChange = { purpose = it }, label = { Text("Purpose / PTM Topic *") }, singleLine = true)
                    OutlinedTextField(value = host, onValueChange = { host = it }, label = { Text("Host Staff / Teacher") }, singleLine = true)
                    OutlinedTextField(value = time, onValueChange = { time = it }, label = { Text("Date & Time (e.g. 2026-12-15 10:30)") }, singleLine = true)
                    OutlinedTextField(value = notes, onValueChange = { notes = it }, label = { Text("Notes") }, singleLine = true)
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        onCreateAppointment(guest, phone, purpose, host, time, notes) { showCreateDialog = false }
                    },
                    enabled = !isSubmitting && guest.isNotBlank() && purpose.isNotBlank()
                ) {
                    Text("Schedule")
                }
            },
            dismissButton = {
                TextButton(onClick = { showCreateDialog = false }) { Text("Cancel") }
            }
        )
    }
}
