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
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Assignment
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.CalendarToday
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.DoneAll
import androidx.compose.material.icons.filled.Grade
import androidx.compose.material.icons.filled.HowToReg
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Quiz
import androidx.compose.material.icons.filled.Save
import androidx.compose.material.icons.filled.Schedule
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SegmentedButton
import androidx.compose.material3.SegmentedButtonDefaults
import androidx.compose.material3.SingleChoiceSegmentedButtonRow
import androidx.compose.material3.Switch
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
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import com.example.data.model.AssignmentItem
import com.example.data.model.AttendanceStatus
import com.example.data.model.AttendanceStudentRow
import com.example.data.model.QuizItem
import com.example.data.model.TeacherScheduleItem
import com.example.ui.components.EmptyStateCard
import com.example.ui.components.OrbitusCard
import com.example.ui.components.SectionHeader
import com.example.ui.components.SkeletonList
import com.example.ui.components.StatusPill
import com.example.ui.components.StatusTone

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TeacherHomeScreen(
    schedule: List<TeacherScheduleItem>,
    isLoading: Boolean,
    onRefresh: () -> Unit,
    onLaunchAttendance: (className: String, section: String) -> Unit,
    onOpenAcademics: () -> Unit,
    onOpenOrbAi: () -> Unit
) {
    PullToRefreshBox(
        isRefreshing = isLoading,
        onRefresh = onRefresh,
        modifier = Modifier.fillMaxSize()
    ) {
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .testTag("teacher_home_list"),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            item {
                OrbitusCard {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text("Your Day", style = MaterialTheme.typography.titleLarge)
                        Text(
                            text = "Take attendance, share quizzes, or plan your next class.",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Button(
                                onClick = { onLaunchAttendance("", "") },
                                modifier = Modifier
                                    .weight(1f)
                                    .height(48.dp)
                                    .testTag("teacher_quick_attendance")
                            ) {
                                Icon(Icons.Default.HowToReg, contentDescription = null, modifier = Modifier.size(18.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("Attendance")
                            }
                            OutlinedButton(
                                onClick = onOpenAcademics,
                                modifier = Modifier
                                    .weight(1f)
                                    .height(48.dp)
                            ) {
                                Icon(Icons.Default.Quiz, contentDescription = null, modifier = Modifier.size(18.dp))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text("Quiz Studio")
                            }
                        }
                        OutlinedButton(
                            onClick = onOpenOrbAi,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Icon(Icons.Default.AutoAwesome, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(modifier = Modifier.width(8.dp))
                            Text("Ask OrbAI Lesson Planner")
                        }
                    }
                }
            }

            item {
                SectionHeader(
                    title = "Today's Timetable",
                    subtitle = "${schedule.size} assigned sessions"
                )
            }

            if (isLoading && schedule.isEmpty()) {
                item { SkeletonList(count = 3, cardHeight = 88.dp) }
            } else if (schedule.isEmpty()) {
                item {
                    EmptyStateCard(
                        icon = Icons.Default.Schedule,
                        title = "No Classes Scheduled",
                        subtitle = "Pull down to check for your timetable.",
                        actionLabel = "Refresh",
                        onAction = onRefresh
                    )
                }
            } else {
                items(schedule, key = { it.id }) { slot ->
                    OrbitusCard(onClick = { onLaunchAttendance(slot.className, slot.section) }) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    StatusPill(label = slot.period, tone = StatusTone.INFO)
                                    if (slot.timeRange.isNotBlank()) {
                                        StatusPill(label = slot.timeRange, tone = StatusTone.NEUTRAL)
                                    }
                                }
                                Text(slot.subject, style = MaterialTheme.typography.titleMedium)
                                Text(
                                    text = buildString {
                                        if (slot.className.isNotBlank()) append("Class ${slot.className}")
                                        if (slot.section.isNotBlank()) append("-${slot.section}")
                                        if (slot.room.isNotBlank()) append(" • Room ${slot.room}")
                                    }.ifBlank { "Assigned Section" },
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                )
                            }
                            OutlinedButton(onClick = { onLaunchAttendance(slot.className, slot.section) }) {
                                Text("Roll Call")
                            }
                        }
                    }
                }
            }
            item { Spacer(modifier = Modifier.height(72.dp)) }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TeacherAttendanceScreen(
    date: String,
    className: String,
    section: String,
    sealed: Boolean,
    rows: List<AttendanceStudentRow>,
    isLoading: Boolean,
    isSubmitting: Boolean,
    onApplyFilters: (date: String, className: String, section: String) -> Unit,
    onToggleSealed: (Boolean) -> Unit,
    onStatusChange: (studentId: String, AttendanceStatus) -> Unit,
    onMarkAllPresent: () -> Unit,
    onSubmitAttendance: () -> Unit
) {
    var dateInput by remember(date) { mutableStateOf(date) }
    var classInput by remember(className) { mutableStateOf(className) }
    var sectionInput by remember(section) { mutableStateOf(section) }

    val presentCount = rows.count { it.status == AttendanceStatus.PRESENT }
    val absentCount = rows.count { it.status == AttendanceStatus.ABSENT }
    val lateCount = rows.count { it.status == AttendanceStatus.LATE }

    PullToRefreshBox(
        isRefreshing = isLoading,
        onRefresh = { onApplyFilters(dateInput, classInput, sectionInput) },
        modifier = Modifier.fillMaxSize()
    ) {
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .testTag("teacher_attendance_list"),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            item {
                OrbitusCard {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        SectionHeader(title = "Daily Attendance", subtitle = "Saves automatically, even offline")
                        OutlinedTextField(
                            value = dateInput,
                            onValueChange = { dateInput = it },
                            label = { Text("Date (YYYY-MM-DD)") },
                            leadingIcon = { Icon(Icons.Default.CalendarToday, contentDescription = null) },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth()
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            OutlinedTextField(
                                value = classInput,
                                onValueChange = { classInput = it },
                                label = { Text("Class") },
                                singleLine = true,
                                modifier = Modifier.weight(1f)
                            )
                            OutlinedTextField(
                                value = sectionInput,
                                onValueChange = { sectionInput = it },
                                label = { Text("Section") },
                                singleLine = true,
                                modifier = Modifier.weight(1f)
                            )
                        }
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            OutlinedButton(
                                onClick = { onApplyFilters(dateInput, classInput, sectionInput) },
                                modifier = Modifier
                                    .weight(1f)
                                    .testTag("load_attendance_button")
                            ) {
                                Text("Load Class")
                            }
                            OutlinedButton(
                                onClick = onMarkAllPresent,
                                enabled = rows.isNotEmpty(),
                                modifier = Modifier
                                    .weight(1f)
                                    .testTag("mark_all_present_button")
                            ) {
                                Icon(Icons.Default.DoneAll, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(4.dp))
                                Text("All Present")
                            }
                        }

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Icon(Icons.Default.Lock, contentDescription = null, modifier = Modifier.size(16.dp))
                                Text("Finalize attendance on save", style = MaterialTheme.typography.bodyMedium)
                            }
                            Switch(
                                checked = sealed,
                                onCheckedChange = onToggleSealed,
                                modifier = Modifier.testTag("finalize_attendance_switch")
                            )
                        }
                    }
                }
            }

            if (rows.isNotEmpty()) {
                item {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        StatusPill(label = "Present: $presentCount", tone = StatusTone.SUCCESS)
                        StatusPill(label = "Absent: $absentCount", tone = StatusTone.DANGER)
                        StatusPill(label = "Late: $lateCount", tone = StatusTone.WARNING)
                    }
                }
            }

            if (isLoading && rows.isEmpty()) {
                item { SkeletonList(count = 4, cardHeight = 96.dp) }
            } else if (rows.isEmpty()) {
                item {
                    EmptyStateCard(
                        icon = Icons.Default.HowToReg,
                        title = "No Students Loaded",
                        subtitle = "Choose a class and section, then tap Load Class.",
                        actionLabel = "Load Class",
                        onAction = { onApplyFilters(dateInput, classInput, sectionInput) }
                    )
                }
            } else {
                items(rows, key = { it.studentId.ifBlank { it.studentName } }) { student ->
                    OrbitusCard(contentPadding = PaddingValues(12.dp)) {
                        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(student.studentName, style = MaterialTheme.typography.titleMedium)
                                    Text(
                                        text = "Roll ${student.rollNumber.ifBlank { "—" }} • ${student.className} ${student.section}".trim(),
                                        style = MaterialTheme.typography.labelSmall,
                                        color = MaterialTheme.colorScheme.onSurfaceVariant
                                    )
                                }
                                StatusPill(
                                    label = student.status.label,
                                    tone = when (student.status) {
                                        AttendanceStatus.PRESENT -> StatusTone.SUCCESS
                                        AttendanceStatus.ABSENT -> StatusTone.DANGER
                                        AttendanceStatus.LATE -> StatusTone.WARNING
                                    }
                                )
                            }

                            SingleChoiceSegmentedButtonRow(modifier = Modifier.fillMaxWidth()) {
                                AttendanceStatus.entries.forEachIndexed { idx, option ->
                                    SegmentedButton(
                                        selected = student.status == option,
                                        onClick = { onStatusChange(student.studentId, option) },
                                        shape = SegmentedButtonDefaults.itemShape(idx, AttendanceStatus.entries.size),
                                        modifier = Modifier.testTag("att_${student.studentId}_${option.apiValue}")
                                    ) {
                                        Text(option.label)
                                    }
                                }
                            }
                        }
                    }
                }

                item {
                    Button(
                        onClick = onSubmitAttendance,
                        enabled = !isSubmitting,
                        shape = MaterialTheme.shapes.medium,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(52.dp)
                            .testTag("submit_attendance_button")
                    ) {
                        Icon(Icons.Default.Save, contentDescription = null)
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(if (isSubmitting) "Saving..." else "Save Attendance (${rows.size})")
                    }
                    Spacer(modifier = Modifier.height(96.dp))
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TeacherAcademicsScreen(
    quizzes: List<QuizItem>,
    assignments: List<AssignmentItem>,
    isLoading: Boolean,
    isSubmitting: Boolean,
    onRefresh: () -> Unit,
    onCreateQuiz: (title: String, subject: String, className: String, questionCount: Int, dueDate: String, onDone: () -> Unit) -> Unit,
    onCreateAssignment: (title: String, subject: String, className: String, dueDate: String, description: String, onDone: () -> Unit) -> Unit,
    onSubmitGrade: (studentId: String, subject: String, examTitle: String, score: Double, maxScore: Double, remarks: String, onDone: () -> Unit) -> Unit
) {
    var tab by remember { mutableIntStateOf(0) }
    var showCreateQuiz by remember { mutableStateOf(false) }
    var showCreateAssignment by remember { mutableStateOf(false) }
    var showGradeDialog by remember { mutableStateOf(false) }

    Scaffold(
        floatingActionButton = {
            FloatingActionButton(
                onClick = {
                    when (tab) {
                        0 -> showCreateQuiz = true
                        1 -> showCreateAssignment = true
                        else -> showGradeDialog = true
                    }
                },
                containerColor = MaterialTheme.colorScheme.primary,
                contentColor = MaterialTheme.colorScheme.onPrimary,
                modifier = Modifier
                    .padding(bottom = 58.dp)
                    .testTag("teacher_academics_fab")
            ) {
                Icon(Icons.Default.Add, contentDescription = "Create academic item")
            }
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
        ) {
            TabRow(selectedTabIndex = tab) {
                Tab(selected = tab == 0, onClick = { tab = 0 }, text = { Text("Quizzes") })
                Tab(selected = tab == 1, onClick = { tab = 1 }, text = { Text("Homework") })
                Tab(selected = tab == 2, onClick = { tab = 2 }, text = { Text("Grades") })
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
                            if (quizzes.isEmpty()) {
                                item {
                                    EmptyStateCard(
                                        icon = Icons.Default.Quiz,
                                        title = "No Quizzes Yet",
                                        subtitle = "Tap + to create a quiz or pull down to refresh.",
                                        actionLabel = "Refresh",
                                        onAction = onRefresh
                                    )
                                }
                            } else {
                                items(quizzes, key = { it.id }) { quiz ->
                                    OrbitusCard {
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Column(modifier = Modifier.weight(1f)) {
                                                Text(quiz.title, style = MaterialTheme.typography.titleMedium)
                                                Text(
                                                    text = listOf(quiz.subject, quiz.className, "${quiz.questionCount} Qs").filter { it.isNotBlank() }.joinToString(" • "),
                                                    style = MaterialTheme.typography.bodySmall,
                                                    color = MaterialTheme.colorScheme.onSurfaceVariant
                                                )
                                            }
                                            StatusPill(label = quiz.status.uppercase(), tone = StatusTone.INFO)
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
                                        title = "No Homework Assignments",
                                        subtitle = "Tap + to assign homework to a section.",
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
                                                StatusPill(label = hw.dueDate.take(10).ifBlank { "Open" }, tone = StatusTone.WARNING)
                                            }
                                            Text("${hw.subject} • ${hw.className}", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                                            if (hw.description.isNotBlank()) {
                                                Text(hw.description, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                            }
                                        }
                                    }
                                }
                            }
                        }
                        else -> {
                            item {
                                OrbitusCard {
                                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                                        Text("Enter Grades", style = MaterialTheme.typography.titleMedium)
                                        Text(
                                            text = "Add exam or quiz scores here — they save automatically even if you're offline. Full gradebooks are available on the web portal.",
                                            style = MaterialTheme.typography.bodySmall,
                                            color = MaterialTheme.colorScheme.onSurfaceVariant
                                        )
                                        Button(
                                            onClick = { showGradeDialog = true },
                                            modifier = Modifier.fillMaxWidth()
                                        ) {
                                            Icon(Icons.Default.Grade, contentDescription = null)
                                            Spacer(modifier = Modifier.width(8.dp))
                                            Text("Add Score")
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

    if (showCreateQuiz) {
        var title by remember { mutableStateOf("") }
        var subject by remember { mutableStateOf("") }
        var cls by remember { mutableStateOf("") }
        var qCount by remember { mutableStateOf("10") }
        var due by remember { mutableStateOf("") }
        AlertDialog(
            onDismissRequest = { showCreateQuiz = false },
            title = { Text("Create Curriculum Quiz") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = title, onValueChange = { title = it }, label = { Text("Quiz Title *") }, singleLine = true)
                    OutlinedTextField(value = subject, onValueChange = { subject = it }, label = { Text("Subject *") }, singleLine = true)
                    OutlinedTextField(value = cls, onValueChange = { cls = it }, label = { Text("Class / Section") }, singleLine = true)
                    OutlinedTextField(value = qCount, onValueChange = { qCount = it.filter { c -> c.isDigit() } }, label = { Text("Questions Count") }, singleLine = true)
                    OutlinedTextField(value = due, onValueChange = { due = it }, label = { Text("Due Date (YYYY-MM-DD)") }, singleLine = true)
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        onCreateQuiz(title, subject, cls, qCount.toIntOrNull() ?: 10, due) { showCreateQuiz = false }
                    },
                    enabled = !isSubmitting && title.isNotBlank() && subject.isNotBlank()
                ) { Text("Publish Quiz") }
            },
            dismissButton = { TextButton(onClick = { showCreateQuiz = false }) { Text("Cancel") } }
        )
    }

    if (showCreateAssignment) {
        var title by remember { mutableStateOf("") }
        var subject by remember { mutableStateOf("") }
        var cls by remember { mutableStateOf("") }
        var due by remember { mutableStateOf("") }
        var desc by remember { mutableStateOf("") }
        AlertDialog(
            onDismissRequest = { showCreateAssignment = false },
            title = { Text("Assign Homework") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = title, onValueChange = { title = it }, label = { Text("Title *") }, singleLine = true)
                    OutlinedTextField(value = subject, onValueChange = { subject = it }, label = { Text("Subject *") }, singleLine = true)
                    OutlinedTextField(value = cls, onValueChange = { cls = it }, label = { Text("Class") }, singleLine = true)
                    OutlinedTextField(value = due, onValueChange = { due = it }, label = { Text("Due Date") }, singleLine = true)
                    OutlinedTextField(value = desc, onValueChange = { desc = it }, label = { Text("Instructions") }, minLines = 2)
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        onCreateAssignment(title, subject, cls, due, desc) { showCreateAssignment = false }
                    },
                    enabled = !isSubmitting && title.isNotBlank() && subject.isNotBlank()
                ) { Text("Assign") }
            },
            dismissButton = { TextButton(onClick = { showCreateAssignment = false }) { Text("Cancel") } }
        )
    }

    if (showGradeDialog) {
        var studentId by remember { mutableStateOf("") }
        var subject by remember { mutableStateOf("") }
        var exam by remember { mutableStateOf("") }
        var score by remember { mutableStateOf("") }
        var maxScore by remember { mutableStateOf("100") }
        var remarks by remember { mutableStateOf("") }
        AlertDialog(
            onDismissRequest = { showGradeDialog = false },
            title = { Text("Record Student Grade") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(value = studentId, onValueChange = { studentId = it }, label = { Text("Student ID / Roll No *") }, singleLine = true)
                    OutlinedTextField(value = subject, onValueChange = { subject = it }, label = { Text("Subject *") }, singleLine = true)
                    OutlinedTextField(value = exam, onValueChange = { exam = it }, label = { Text("Assessment Title *") }, singleLine = true)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedTextField(value = score, onValueChange = { score = it }, label = { Text("Score *") }, singleLine = true, modifier = Modifier.weight(1f))
                        OutlinedTextField(value = maxScore, onValueChange = { maxScore = it }, label = { Text("Max") }, singleLine = true, modifier = Modifier.weight(1f))
                    }
                    OutlinedTextField(value = remarks, onValueChange = { remarks = it }, label = { Text("Remarks") }, singleLine = true)
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        val s = score.toDoubleOrNull() ?: return@Button
                        val m = maxScore.toDoubleOrNull() ?: 100.0
                        onSubmitGrade(studentId, subject, exam, s, m, remarks) { showGradeDialog = false }
                    },
                    enabled = !isSubmitting && studentId.isNotBlank() && subject.isNotBlank() && score.toDoubleOrNull() != null
                ) {
                    Icon(Icons.Default.CheckCircle, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Save Grade")
                }
            },
            dismissButton = { TextButton(onClick = { showGradeDialog = false }) { Text("Cancel") } }
        )
    }
}
