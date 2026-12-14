package com.example.ui.screens

import android.Manifest
import android.annotation.SuppressLint
import android.content.pm.PackageManager
import android.os.Looper
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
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
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.DirectionsBus
import androidx.compose.material.icons.filled.GpsFixed
import androidx.compose.material.icons.filled.GpsOff
import androidx.compose.material.icons.filled.People
import androidx.compose.material.icons.filled.ReportProblem
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.material.icons.filled.Send
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.pulltorefresh.PullToRefreshBox
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
import com.example.data.model.BoardingStudentItem
import com.example.data.model.BusRouteInfo
import com.example.data.model.IncidentRecord
import com.example.data.model.TelemetryPing
import com.example.ui.components.EmptyStateCard
import com.example.ui.components.InfoKeyValueRow
import com.example.ui.components.OrbitusCard
import com.example.ui.components.SectionHeader
import com.example.ui.components.StatusPill
import com.example.ui.components.StatusTone
import com.example.ui.theme.OrbitusThemeExtras
import com.google.android.gms.location.LocationCallback
import com.google.android.gms.location.LocationRequest
import com.google.android.gms.location.LocationResult
import com.google.android.gms.location.LocationServices
import com.google.android.gms.location.Priority
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

@SuppressLint("MissingPermission")
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DriverTripConsoleScreen(
    routes: List<BusRouteInfo>,
    selectedRouteId: String,
    isBroadcasting: Boolean,
    pingCount: Int,
    delayMinutes: Int,
    lastPing: TelemetryPing?,
    isLoading: Boolean,
    onRefreshRoutes: () -> Unit,
    onSelectRoute: (String) -> Unit,
    onToggleBroadcast: (Boolean) -> Unit,
    onSetDelayMinutes: (Int) -> Unit,
    onLocationPing: (TelemetryPing) -> Unit,
    onPermissionDenied: () -> Unit
) {
    val context = LocalContext.current
    val semantic = OrbitusThemeExtras.semantic
    val activeRoute = routes.firstOrNull { it.id == selectedRouteId } ?: routes.firstOrNull()
    var manualRouteCode by remember(activeRoute) { mutableStateOf(activeRoute?.busNumber ?: "BUS-01") }

    val locationPermissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestMultiplePermissions()
    ) { permissions ->
        val granted = permissions[Manifest.permission.ACCESS_FINE_LOCATION] == true ||
            permissions[Manifest.permission.ACCESS_COARSE_LOCATION] == true
        if (granted) {
            onToggleBroadcast(true)
        } else {
            onPermissionDenied()
        }
    }

    // Real 10-second FusedLocationProviderClient GPS streaming while Trip is active
    DisposableEffect(isBroadcasting, selectedRouteId, manualRouteCode) {
        if (!isBroadcasting) {
            onDispose { }
        } else {
            val hasPermission = ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.ACCESS_FINE_LOCATION
            ) == PackageManager.PERMISSION_GRANTED || ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.ACCESS_COARSE_LOCATION
            ) == PackageManager.PERMISSION_GRANTED

            if (!hasPermission) {
                onToggleBroadcast(false)
                onDispose { }
            } else {
                val client = LocationServices.getFusedLocationProviderClient(context)
                val request = LocationRequest.Builder(Priority.PRIORITY_HIGH_ACCURACY, 10_000L)
                    .setMinUpdateIntervalMillis(8_000L)
                    .build()

                val isoFormat = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US).apply {
                    timeZone = TimeZone.getTimeZone("UTC")
                }

                val callback = object : LocationCallback() {
                    override fun onLocationResult(result: LocationResult) {
                        val loc = result.lastLocation ?: return
                        onLocationPing(
                            TelemetryPing(
                                busId = activeRoute?.busNumber?.ifBlank { manualRouteCode } ?: manualRouteCode,
                                routeId = selectedRouteId.ifBlank { manualRouteCode },
                                lat = loc.latitude,
                                lng = loc.longitude,
                                speedMps = loc.speed,
                                headingDeg = loc.bearing,
                                delayMinutes = delayMinutes,
                                timestampIso = isoFormat.format(Date(loc.time))
                            )
                        )
                    }
                }
                client.requestLocationUpdates(request, callback, Looper.getMainLooper())
                onDispose {
                    client.removeLocationUpdates(callback)
                }
            }
        }
    }

    PullToRefreshBox(
        isRefreshing = isLoading,
        onRefresh = onRefreshRoutes,
        modifier = Modifier.fillMaxSize()
    ) {
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .testTag("driver_trip_console_list"),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            item {
                SectionHeader(
                    title = "My Bus Trip",
                    subtitle = "Shares your live route with parents and the school"
                )
            }

            item {
                OrbitusCard {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text("Assigned Bus / Route", style = MaterialTheme.typography.titleMedium)
                        if (routes.isNotEmpty()) {
                            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                items(routes, key = { it.id }) { route ->
                                    FilterChip(
                                        selected = route.id == selectedRouteId,
                                        onClick = { onSelectRoute(route.id) },
                                        label = { Text("${route.busNumber} • ${route.routeName}") }
                                    )
                                }
                            }
                        } else {
                            OutlinedTextField(
                                value = manualRouteCode,
                                onValueChange = { manualRouteCode = it },
                                label = { Text("Bus / Route ID") },
                                leadingIcon = { Icon(Icons.Default.DirectionsBus, contentDescription = null) },
                                singleLine = true,
                                modifier = Modifier.fillMaxWidth()
                            )
                        }
                    }
                }
            }

            item {
                Button(
                    onClick = {
                        if (isBroadcasting) {
                            onToggleBroadcast(false)
                        } else {
                            val fineGranted = ContextCompat.checkSelfPermission(
                                context,
                                Manifest.permission.ACCESS_FINE_LOCATION
                            ) == PackageManager.PERMISSION_GRANTED
                            if (fineGranted) {
                                onToggleBroadcast(true)
                            } else {
                                locationPermissionLauncher.launch(
                                    arrayOf(
                                        Manifest.permission.ACCESS_FINE_LOCATION,
                                        Manifest.permission.ACCESS_COARSE_LOCATION
                                    )
                                )
                            }
                        }
                    },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (isBroadcasting) semantic.danger else MaterialTheme.colorScheme.primary
                    ),
                    shape = MaterialTheme.shapes.large,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(64.dp)
                        .testTag("driver_gps_toggle_button")
                ) {
                    Icon(
                        imageVector = if (isBroadcasting) Icons.Default.GpsOff else Icons.Default.GpsFixed,
                        contentDescription = null,
                        modifier = Modifier.size(24.dp)
                    )
                    Spacer(modifier = Modifier.width(10.dp))
                    Text(
                        text = if (isBroadcasting) "End Trip" else "Start Trip",
                        style = MaterialTheme.typography.titleMedium
                    )
                }
            }

            // Quick Route Delay Alert
            item {
                OrbitusCard {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Icon(Icons.Default.Schedule, contentDescription = null, tint = semantic.warning)
                            Text("Running Late?", style = MaterialTheme.typography.titleMedium)
                        }
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            items(listOf(0, 10, 20, 30)) { mins ->
                                FilterChip(
                                    selected = delayMinutes == mins,
                                    onClick = { onSetDelayMinutes(mins) },
                                    label = { Text(if (mins == 0) "On Time" else "+$mins min") }
                                )
                            }
                        }
                    }
                }
            }

            // Trip Status Summary
            item {
                OrbitusCard {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text("Trip Status", style = MaterialTheme.typography.titleMedium)
                            StatusPill(
                                label = if (isBroadcasting) "ON ROUTE" else "NOT STARTED",
                                tone = if (isBroadcasting) StatusTone.SUCCESS else StatusTone.NEUTRAL
                            )
                        }
                        InfoKeyValueRow(
                            "Location Sharing",
                            if (isBroadcasting && lastPing != null) {
                                "Active"
                            } else if (isBroadcasting) {
                                "Finding location..."
                            } else {
                                "Paused"
                            }
                        )
                        InfoKeyValueRow(
                            "Schedule",
                            if (delayMinutes > 0) "+$delayMinutes min delay" else "On Time"
                        )
                    }
                }
                Spacer(modifier = Modifier.height(96.dp))
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DriverBoardingScreen(
    students: List<BoardingStudentItem>,
    isLoading: Boolean,
    onRefresh: () -> Unit,
    onToggleBoarded: (BoardingStudentItem) -> Unit
) {
    val boardedCount = students.count { it.boarded }
    PullToRefreshBox(
        isRefreshing = isLoading,
        onRefresh = onRefresh,
        modifier = Modifier.fillMaxSize()
    ) {
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .testTag("driver_boarding_list"),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            item {
                SectionHeader(
                    title = "Student Boarding",
                    subtitle = "$boardedCount of ${students.size} students on board"
                )
            }
            if (students.isEmpty()) {
                item {
                    EmptyStateCard(
                        icon = Icons.Default.People,
                        title = "No Students Listed",
                        subtitle = "Pick your route in My Bus Trip or pull down to refresh.",
                        actionLabel = "Refresh",
                        onAction = onRefresh
                    )
                }
            } else {
                items(students, key = { it.id }) { item ->
                    OrbitusCard(onClick = { onToggleBoarded(item) }, contentPadding = PaddingValues(12.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier.weight(1f)
                            ) {
                                Checkbox(
                                    checked = item.boarded,
                                    onCheckedChange = { onToggleBoarded(item) }
                                )
                                Column {
                                    Text(item.studentName, style = MaterialTheme.typography.titleSmall)
                                    Text(
                                        text = "Stop: ${item.stopName}",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                            }
                            StatusPill(
                                label = if (item.boarded) "BOARDED" else "WAITING",
                                tone = if (item.boarded) StatusTone.SUCCESS else StatusTone.WARNING
                            )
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
fun DriverSafetyIncidentScreen(
    incidents: List<IncidentRecord>,
    isSubmitting: Boolean,
    onRefresh: () -> Unit,
    onReportIncident: (title: String, description: String, category: String, severity: String, onDone: () -> Unit) -> Unit
) {
    var title by remember { mutableStateOf("") }
    var description by remember { mutableStateOf("") }
    var category by remember { mutableStateOf("Transport") }
    var severity by remember { mutableStateOf("medium") }

    PullToRefreshBox(
        isRefreshing = false,
        onRefresh = onRefresh,
        modifier = Modifier.fillMaxSize()
    ) {
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .testTag("driver_safety_list"),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            item {
                OrbitusCard {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Icon(Icons.Default.ReportProblem, contentDescription = null, tint = MaterialTheme.colorScheme.error)
                            Text("Report Safety / Route Incident", style = MaterialTheme.typography.titleMedium)
                        }

                        OutlinedTextField(
                            value = title,
                            onValueChange = { title = it },
                            label = { Text("Incident Title *") },
                            placeholder = { Text("e.g. Heavy traffic diversion on Main Rd") },
                            singleLine = true,
                            modifier = Modifier
                                .fillMaxWidth()
                                .testTag("incident_title_input")
                        )

                        OutlinedTextField(
                            value = description,
                            onValueChange = { description = it },
                            label = { Text("Details *") },
                            minLines = 3,
                            modifier = Modifier
                                .fillMaxWidth()
                                .testTag("incident_desc_input")
                        )

                        Text("Category", style = MaterialTheme.typography.labelMedium)
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            items(listOf("Transport", "Mechanical", "Traffic", "Medical", "Student Safety")) { cat ->
                                FilterChip(
                                    selected = category == cat,
                                    onClick = { category = cat },
                                    label = { Text(cat) }
                                )
                            }
                        }

                        Text("Severity", style = MaterialTheme.typography.labelMedium)
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            listOf("low", "medium", "high", "critical").forEach { sev ->
                                FilterChip(
                                    selected = severity == sev,
                                    onClick = { severity = sev },
                                    label = { Text(sev.replaceFirstChar { it.uppercase() }) }
                                )
                            }
                        }

                        Button(
                            onClick = {
                                onReportIncident(title, description, category, severity) {
                                    title = ""
                                    description = ""
                                }
                            },
                            enabled = !isSubmitting && title.isNotBlank() && description.isNotBlank(),
                            shape = MaterialTheme.shapes.medium,
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(50.dp)
                                .testTag("submit_incident_button")
                        ) {
                            Icon(Icons.Default.Send, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(modifier = Modifier.width(8.dp))
                            Text(if (isSubmitting) "Sending..." else "Send Report")
                        }
                    }
                }
            }

            item {
                SectionHeader(title = "Recent Reports", subtitle = "${incidents.size} logged incidents")
            }

            items(incidents, key = { it.id }) { inc ->
                OrbitusCard {
                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(inc.title, style = MaterialTheme.typography.titleSmall, modifier = Modifier.weight(1f))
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
            item { Spacer(modifier = Modifier.height(72.dp)) }
        }
    }
}
