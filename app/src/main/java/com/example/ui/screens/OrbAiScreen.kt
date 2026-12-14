package com.example.ui.screens

import android.app.Activity
import android.content.Intent
import android.provider.OpenableColumns
import android.speech.RecognizerIntent
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.AttachFile
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.DeleteSweep
import androidx.compose.material.icons.filled.Psychology
import androidx.compose.material.icons.filled.Public
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.model.OrbAiMessage
import com.example.data.model.OrbitusRole
import com.example.ui.components.FrostedGlassDefaults
import com.example.ui.components.FrostedGlassPromptBar
import com.example.ui.components.FrostedGlassSurface
import com.example.ui.theme.InterFontFamily
import com.example.ui.theme.OrbitusTheme
import com.example.ui.theme.OrbitusThemeExtras
import com.example.ui.theme.PlusJakartaFontFamily
import dev.chrisbanes.haze.HazeState
import dev.chrisbanes.haze.hazeSource
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

private data class OrbAiStarterPrompt(
    val title: String,
    val prompt: String
)

private fun starterPromptsForRole(role: OrbitusRole): List<OrbAiStarterPrompt> = when (role) {
    OrbitusRole.ADMIN -> listOf(
        OrbAiStarterPrompt(
            title = "Draft a school circular",
            prompt = "Draft a clear, warm school notice announcing upcoming parent-teacher meetings and timings."
        ),
        OrbAiStarterPrompt(
            title = "Attendance action plan",
            prompt = "Suggest a practical weekly follow-up checklist for sections with declining attendance."
        ),
        OrbAiStarterPrompt(
            title = "Staff briefing agenda",
            prompt = "Create a concise 20-minute Monday morning staff briefing agenda covering academics, safety, and operations."
        ),
        OrbAiStarterPrompt(
            title = "Exam schedule memo",
            prompt = "Write a structured memo to teachers outlining mid-term exam preparation milestones."
        )
    )
    OrbitusRole.TEACHER -> listOf(
        OrbAiStarterPrompt(
            title = "Generate a 5-question quiz",
            prompt = "Create a 5-question multiple-choice quiz with answer key on photosynthesis for middle school students."
        ),
        OrbAiStarterPrompt(
            title = "40-minute lesson plan",
            prompt = "Design a 40-minute interactive lesson plan with a warm-up, core concept activity, and exit ticket."
        ),
        OrbAiStarterPrompt(
            title = "Simplify a tough concept",
            prompt = "Explain Newton's three laws of motion using everyday classroom examples."
        ),
        OrbAiStarterPrompt(
            title = "Parent progress update",
            prompt = "Draft a supportive, constructive progress message to a parent about improving homework consistency."
        )
    )
    OrbitusRole.STUDENT -> listOf(
        OrbAiStarterPrompt(
            title = "Explain step-by-step",
            prompt = "Explain quadratic equations step-by-step with two solved practice examples."
        ),
        OrbAiStarterPrompt(
            title = "Quick revision flashcards",
            prompt = "Turn the key causes and effects of the Industrial Revolution into 6 quick revision flashcards."
        ),
        OrbAiStarterPrompt(
            title = "Practice quiz me",
            prompt = "Quiz me with 5 short science questions and wait for my answers one by one."
        ),
        OrbAiStarterPrompt(
            title = "Build a study plan",
            prompt = "Create a balanced 7-day exam revision timetable with short breaks and active recall."
        )
    )
    OrbitusRole.PARENT -> listOf(
        OrbAiStarterPrompt(
            title = "Homework help guide",
            prompt = "How can I help my child build a calm, distraction-free daily homework routine?"
        ),
        OrbAiStarterPrompt(
            title = "PTM questions checklist",
            prompt = "Give me 6 thoughtful questions to ask teachers during our upcoming parent-teacher meeting."
        ),
        OrbAiStarterPrompt(
            title = "Exam week support",
            prompt = "Share simple ways to support my child's sleep, focus, and confidence during exam week."
        ),
        OrbAiStarterPrompt(
            title = "Write a leave request",
            prompt = "Draft a polite 2-day school leave application email to the class teacher for a family event."
        )
    )
    else -> listOf(
        OrbAiStarterPrompt(
            title = "Draft a campus announcement",
            prompt = "Write a concise campus update reminding families about morning gate timings and visitor passes."
        ),
        OrbAiStarterPrompt(
            title = "Organize a daily checklist",
            prompt = "Create a clean morning-to-evening campus operations checklist for front desk and coordination."
        ),
        OrbAiStarterPrompt(
            title = "Summarize attached notes",
            prompt = "Summarize the key points and action items from the notes I attach."
        ),
        OrbAiStarterPrompt(
            title = "Polish a formal email",
            prompt = "Help me write a clear, professional response to a parent inquiry about school timings."
        )
    )
}

/**
 * Dedicated full-screen OrbAI workspace page.
 * Strictly branded as OrbAI — never exposes underlying AI providers or model names.
 */
@Composable
fun OrbAiScreen(
    role: OrbitusRole,
    userName: String,
    messages: List<OrbAiMessage>,
    persona: String,
    deepThink: Boolean,
    webSearch: Boolean,
    isLoading: Boolean,
    onBack: () -> Unit,
    onPersonaChange: (String) -> Unit,
    onDeepThinkChange: (Boolean) -> Unit,
    onWebSearchChange: (Boolean) -> Unit,
    onClearHistory: () -> Unit,
    onSendPrompt: (prompt: String, attachmentName: String, attachmentContent: String) -> Unit
) {
    val colors = OrbitusTheme.colors
    val semantic = OrbitusThemeExtras.semantic
    val glassTokens = FrostedGlassDefaults.tokens(colors.isDark)
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val listState = rememberLazyListState()
    val chatHazeState = remember { HazeState() }

    var input by remember { mutableStateOf("") }
    var attachedName by remember { mutableStateOf("") }
    var attachedContent by remember { mutableStateOf("") }
    var helperHint by remember { mutableStateOf<String?>(null) }

    val personas = remember {
        listOf(
            "General Assistant",
            "Lesson Planner",
            "Math Tutor",
            "Science Tutor",
            "Admin Ops",
            "Exam Coach"
        )
    }
    val starterPrompts = remember(role) { starterPromptsForRole(role) }

    val accentGradient = remember(colors.accentPrimary, colors.accentViolet) {
        Brush.linearGradient(colors = listOf(colors.accentPrimary, colors.accentViolet))
    }

    LaunchedEffect(messages.size, isLoading) {
        val totalItems = messages.size + (if (isLoading) 1 else 0)
        if (totalItems > 0) {
            listState.animateScrollToItem(totalItems)
        }
    }

    val voiceLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.StartActivityForResult()
    ) { result ->
        if (result.resultCode == Activity.RESULT_OK) {
            val spoken = result.data
                ?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)
                ?.firstOrNull()
                ?.trim()
            if (!spoken.isNullOrBlank()) {
                input = if (input.isBlank()) spoken else "$input $spoken"
                helperHint = null
            }
        }
    }

    val documentLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.OpenDocument()
    ) { uri ->
        if (uri != null) {
            scope.launch {
                val read = withContext(Dispatchers.IO) {
                    runCatching {
                        var fileName = "note.txt"
                        context.contentResolver.query(
                            uri,
                            arrayOf(OpenableColumns.DISPLAY_NAME),
                            null,
                            null,
                            null
                        )?.use { cursor ->
                            if (cursor.moveToFirst()) {
                                fileName = cursor.getString(0).orEmpty().ifBlank { fileName }
                            }
                        }
                        val text = context.contentResolver.openInputStream(uri)?.bufferedReader()?.use { reader ->
                            val buf = CharArray(4096)
                            val count = reader.read(buf)
                            if (count > 0) String(buf, 0, count) else ""
                        }.orEmpty()
                        fileName to text
                    }.getOrNull()
                }
                if (read != null && read.second.isNotBlank()) {
                    attachedName = read.first
                    attachedContent = read.second
                    helperHint = null
                } else {
                    helperHint = "Could not read text from that file. Try a text, markdown, or CSV note."
                }
            }
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .testTag("orbai_dedicated_screen")
    ) {
        // Dedicated OrbAI Header
        Surface(
            color = colors.bgSurface.copy(alpha = if (colors.isDark) 0.72f else 0.88f),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .statusBarsPadding()
                    .padding(horizontal = 12.dp, vertical = 10.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        IconButton(
                            onClick = onBack,
                            modifier = Modifier
                                .minimumInteractiveComponentSize()
                                .testTag("orbai_back_button")
                        ) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                                contentDescription = "Back to campus portal",
                                tint = colors.textPrimary
                            )
                        }

                        Box(
                            modifier = Modifier
                                .size(38.dp)
                                .clip(CircleShape)
                                .background(accentGradient),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = Icons.Default.AutoAwesome,
                                contentDescription = null,
                                tint = Color.White,
                                modifier = Modifier.size(20.dp)
                            )
                        }

                        Column(verticalArrangement = Arrangement.spacedBy(1.dp)) {
                            Text(
                                text = "OrbAI",
                                fontFamily = PlusJakartaFontFamily,
                                fontWeight = FontWeight.Bold,
                                fontSize = 18.sp,
                                color = colors.textPrimary,
                                maxLines = 1
                            )
                            Text(
                                text = "$persona • Edu Mode",
                                fontFamily = InterFontFamily,
                                fontWeight = FontWeight.Medium,
                                fontSize = 12.sp,
                                color = colors.textSecondary,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                    }

                    IconButton(
                        onClick = onClearHistory,
                        enabled = messages.isNotEmpty() && !isLoading,
                        modifier = Modifier
                            .minimumInteractiveComponentSize()
                            .testTag("orbai_clear_history")
                    ) {
                        Icon(
                            imageVector = Icons.Default.DeleteSweep,
                            contentDescription = "Start new conversation",
                            tint = if (messages.isNotEmpty() && !isLoading) {
                                colors.textPrimary
                            } else {
                                colors.textSecondary.copy(alpha = 0.4f)
                            }
                        )
                    }
                }

                // Capability toggles + Persona switcher (zero underlying AI provider exposure)
                LazyRow(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    contentPadding = PaddingValues(horizontal = 4.dp)
                ) {
                    item {
                        FilterChip(
                            selected = deepThink,
                            onClick = { onDeepThinkChange(!deepThink) },
                            label = { Text("Deep-Think", maxLines = 1) },
                            leadingIcon = {
                                Icon(
                                    imageVector = Icons.Default.Psychology,
                                    contentDescription = null,
                                    modifier = Modifier.size(16.dp)
                                )
                            },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = colors.accentPrimary.copy(alpha = 0.18f),
                                selectedLabelColor = colors.accentPrimary,
                                selectedLeadingIconColor = colors.accentPrimary
                            ),
                            modifier = Modifier.testTag("orbai_deep_think_toggle")
                        )
                    }
                    item {
                        FilterChip(
                            selected = webSearch,
                            onClick = { onWebSearchChange(!webSearch) },
                            label = { Text("Web Search", maxLines = 1) },
                            leadingIcon = {
                                Icon(
                                    imageVector = Icons.Default.Public,
                                    contentDescription = null,
                                    modifier = Modifier.size(16.dp)
                                )
                            },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = colors.accentViolet.copy(alpha = 0.18f),
                                selectedLabelColor = colors.accentViolet,
                                selectedLeadingIconColor = colors.accentViolet
                            ),
                            modifier = Modifier.testTag("orbai_web_search_toggle")
                        )
                    }
                    items(personas) { item ->
                        FilterChip(
                            selected = persona == item,
                            onClick = { onPersonaChange(item) },
                            label = { Text(item, maxLines = 1) },
                            modifier = Modifier.testTag("orbai_persona_${item.lowercase().replace(" ", "_")}")
                        )
                    }
                }
            }
        }

        HorizontalDivider(color = colors.borderHairline)

        // Conversation Canvas with Live-Blurred Floating Frosted-Glass Prompt Bar
        Box(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
        ) {
            LazyColumn(
                state = listState,
                modifier = Modifier
                    .fillMaxSize()
                    .hazeSource(state = chatHazeState),
                contentPadding = PaddingValues(
                    start = 16.dp,
                    end = 16.dp,
                    top = 20.dp,
                    bottom = 128.dp
                ),
                verticalArrangement = Arrangement.spacedBy(12.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                if (messages.isEmpty()) {
                    item(key = "orbai_hero_empty_state") {
                        val firstName = userName
                            .substringBefore(" ")
                            .substringBefore("@")
                            .replaceFirstChar { it.uppercase() }
                            .ifBlank { "there" }

                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .widthIn(max = 560.dp)
                                .padding(top = 12.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(14.dp)
                        ) {
                            // Ambient Orbital Emblem
                            Box(
                                modifier = Modifier
                                    .size(72.dp)
                                    .clip(CircleShape)
                                    .background(
                                        Brush.radialGradient(
                                            colors = listOf(
                                                colors.accentPrimary.copy(alpha = 0.28f),
                                                colors.accentViolet.copy(alpha = 0.10f),
                                                Color.Transparent
                                            )
                                        )
                                    ),
                                contentAlignment = Alignment.Center
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(52.dp)
                                        .clip(CircleShape)
                                        .background(accentGradient),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = Icons.Default.AutoAwesome,
                                        contentDescription = "OrbAI",
                                        tint = Color.White,
                                        modifier = Modifier.size(26.dp)
                                    )
                                }
                            }

                            Column(
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Text(
                                    text = "Hi $firstName, how can OrbAI help?",
                                    fontFamily = PlusJakartaFontFamily,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 22.sp,
                                    lineHeight = 28.sp,
                                    color = colors.textPrimary,
                                    textAlign = TextAlign.Center
                                )
                                Text(
                                    text = "Your private campus intelligence for lessons, study prep, circulars, notes, and daily questions.",
                                    fontFamily = InterFontFamily,
                                    fontSize = 14.sp,
                                    lineHeight = 20.sp,
                                    color = colors.textSecondary,
                                    textAlign = TextAlign.Center,
                                    modifier = Modifier.padding(horizontal = 8.dp)
                                )
                            }

                            Spacer(modifier = Modifier.height(6.dp))

                            Column(
                                modifier = Modifier.fillMaxWidth(),
                                verticalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                starterPrompts.chunked(2).forEach { rowItems ->
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                                    ) {
                                        rowItems.forEach { starter ->
                                            Surface(
                                                shape = RoundedCornerShape(16.dp),
                                                color = colors.bgSurface,
                                                border = BorderStroke(1.dp, colors.borderHairline),
                                                modifier = Modifier
                                                    .weight(1f)
                                                    .clip(RoundedCornerShape(16.dp))
                                                    .clickable(enabled = !isLoading) {
                                                        onSendPrompt(starter.prompt, "", "")
                                                    }
                                                    .testTag("orbai_starter_${starter.title.lowercase().replace(" ", "_")}")
                                            ) {
                                                Column(
                                                    modifier = Modifier.padding(14.dp),
                                                    verticalArrangement = Arrangement.spacedBy(6.dp)
                                                ) {
                                                    Icon(
                                                        imageVector = Icons.Default.AutoAwesome,
                                                        contentDescription = null,
                                                        tint = colors.accentPrimary,
                                                        modifier = Modifier.size(16.dp)
                                                    )
                                                    Text(
                                                        text = starter.title,
                                                        fontFamily = PlusJakartaFontFamily,
                                                        fontWeight = FontWeight.SemiBold,
                                                        fontSize = 13.sp,
                                                        color = colors.textPrimary,
                                                        maxLines = 2,
                                                        overflow = TextOverflow.Ellipsis
                                                    )
                                                    Text(
                                                        text = starter.prompt,
                                                        fontFamily = InterFontFamily,
                                                        fontSize = 12.sp,
                                                        lineHeight = 16.sp,
                                                        color = colors.textSecondary,
                                                        maxLines = 2,
                                                        overflow = TextOverflow.Ellipsis
                                                    )
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                items(messages, key = { it.id }) { msg ->
                    val isUser = msg.role == "user"
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .widthIn(max = 640.dp),
                        horizontalArrangement = if (isUser) Arrangement.End else Arrangement.Start
                    ) {
                        Surface(
                            shape = RoundedCornerShape(
                                topStart = 18.dp,
                                topEnd = 18.dp,
                                bottomStart = if (isUser) 18.dp else 6.dp,
                                bottomEnd = if (isUser) 6.dp else 18.dp
                            ),
                            color = if (isUser) colors.accentPrimary else colors.bgSurface,
                            border = if (isUser) null else BorderStroke(1.dp, colors.borderHairline),
                            modifier = Modifier.fillMaxWidth(if (isUser) 0.84f else 0.90f)
                        ) {
                            Column(
                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
                                verticalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                if (!isUser) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        Icon(
                                            imageVector = Icons.Default.AutoAwesome,
                                            contentDescription = null,
                                            tint = colors.accentPrimary,
                                            modifier = Modifier.size(14.dp)
                                        )
                                        Text(
                                            text = "OrbAI",
                                            fontFamily = PlusJakartaFontFamily,
                                            fontWeight = FontWeight.SemiBold,
                                            fontSize = 12.sp,
                                            color = colors.accentPrimary
                                        )
                                        if (msg.deepThinkUsed) {
                                            Surface(
                                                shape = CircleShape,
                                                color = colors.accentPrimary.copy(alpha = 0.14f)
                                            ) {
                                                Text(
                                                    text = "Deep-Think",
                                                    style = MaterialTheme.typography.labelSmall,
                                                    color = colors.accentPrimary,
                                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp)
                                                )
                                            }
                                        }
                                        if (msg.webSearchUsed) {
                                            Surface(
                                                shape = CircleShape,
                                                color = semantic.infoContainer
                                            ) {
                                                Text(
                                                    text = "Web",
                                                    style = MaterialTheme.typography.labelSmall,
                                                    color = semantic.info,
                                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp)
                                                )
                                            }
                                        }
                                    }
                                } else if (msg.attachmentName.isNotBlank()) {
                                    Surface(
                                        shape = CircleShape,
                                        color = Color.White.copy(alpha = 0.18f)
                                    ) {
                                        Row(
                                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                                        ) {
                                            Icon(
                                                imageVector = Icons.Default.AttachFile,
                                                contentDescription = null,
                                                tint = Color.White,
                                                modifier = Modifier.size(12.dp)
                                            )
                                            Text(
                                                text = msg.attachmentName,
                                                style = MaterialTheme.typography.labelSmall,
                                                color = Color.White,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                        }
                                    }
                                }

                                Text(
                                    text = msg.content,
                                    fontFamily = InterFontFamily,
                                    fontSize = 14.5.sp,
                                    lineHeight = 21.sp,
                                    color = if (isUser) Color.White else colors.textPrimary
                                )
                            }
                        }
                    }
                }

                if (isLoading) {
                    item(key = "orbai_loading_indicator") {
                        val thinkingLabel = when {
                            deepThink && webSearch -> "OrbAI is reasoning & searching the web..."
                            deepThink -> "OrbAI is reasoning deeply..."
                            webSearch -> "OrbAI is searching the web..."
                            else -> "OrbAI is thinking..."
                        }
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .widthIn(max = 640.dp)
                                .padding(vertical = 4.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            CircularProgressIndicator(
                                strokeWidth = 2.dp,
                                color = colors.accentPrimary,
                                modifier = Modifier.size(16.dp)
                            )
                            Text(
                                text = thinkingLabel,
                                fontFamily = InterFontFamily,
                                fontSize = 13.sp,
                                color = colors.textSecondary
                            )
                        }
                    }
                }
            }

            // Floating Adaptive Frosted-Glass Prompt Bar Overlay
            Column(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .fillMaxWidth()
                    .widthIn(max = 640.dp)
                    .imePadding()
                    .navigationBarsPadding()
                    .padding(horizontal = 16.dp, vertical = 12.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                if (attachedName.isNotBlank()) {
                    FrostedGlassSurface(
                        hazeState = chatHazeState,
                        shape = CircleShape,
                        elevation = 6.dp
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Default.AttachFile,
                                contentDescription = null,
                                tint = glassTokens.primaryContent,
                                modifier = Modifier.size(15.dp)
                            )
                            Text(
                                text = attachedName,
                                style = MaterialTheme.typography.labelMedium,
                                color = glassTokens.primaryContent,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                                modifier = Modifier.weight(1f, fill = false)
                            )
                            IconButton(
                                onClick = {
                                    attachedName = ""
                                    attachedContent = ""
                                },
                                modifier = Modifier.size(22.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Default.Close,
                                    contentDescription = "Remove attachment",
                                    tint = glassTokens.placeholderContent,
                                    modifier = Modifier.size(14.dp)
                                )
                            }
                        }
                    }
                }

                helperHint?.let { hint ->
                    Text(
                        text = hint,
                        style = MaterialTheme.typography.labelSmall,
                        color = MaterialTheme.colorScheme.error,
                        modifier = Modifier.padding(horizontal = 8.dp)
                    )
                }

                val canSend = (input.isNotBlank() || attachedContent.isNotBlank()) && !isLoading
                FrostedGlassPromptBar(
                    value = input,
                    onValueChange = { input = it },
                    onSend = {
                        if (canSend) {
                            onSendPrompt(input, attachedName, attachedContent)
                            input = ""
                            attachedName = ""
                            attachedContent = ""
                            helperHint = null
                        }
                    },
                    onAttachClick = {
                        documentLauncher.launch(arrayOf("text/*", "application/json", "text/csv", "text/markdown"))
                    },
                    onVoiceClick = {
                        val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                            putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                            putExtra(RecognizerIntent.EXTRA_PROMPT, "Speak to OrbAI")
                        }
                        runCatching { voiceLauncher.launch(intent) }
                            .onFailure { helperHint = "Voice input is not available on this device." }
                    },
                    hazeState = chatHazeState,
                    placeholder = "Message OrbAI...",
                    enabled = !isLoading,
                    canSend = canSend
                )
            }
        }
    }
}
