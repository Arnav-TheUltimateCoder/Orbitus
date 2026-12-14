package com.example.data.ai

import android.util.Log
import com.example.data.model.ApiResult
import com.example.data.model.OrbAiMessage
import com.example.data.repository.OrbitusRepository
import com.google.firebase.Firebase
import com.google.firebase.ai.GenerativeModel
import com.google.firebase.ai.ai
import com.google.firebase.ai.type.Content
import com.google.firebase.ai.type.QuotaExceededException
import com.google.firebase.ai.type.RequestTimeoutException
import com.google.firebase.ai.type.ServerException
import com.google.firebase.ai.type.ThinkingLevel
import com.google.firebase.ai.type.content
import com.google.firebase.ai.type.generationConfig
import com.google.firebase.ai.type.thinkingConfig
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.TimeoutCancellationException
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.withTimeout

private const val TAG = "OrbAiService"

// Keyless Firebase AI Logic engines (App Check attested; zero API keys in APK)
private const val PRIMARY_CLOUD_MODEL = "gemini-4-hydrogen"
private const val FALLBACK_CLOUD_MODEL = "gemini-3.5-flash-lite"

// Split timeout windows (total always <= 60s)
private const val BACKEND_PROXY_TIMEOUT_MS = 15_000L
private const val CLOUD_PRIMARY_TIMEOUT_MS = 22_000L
private const val CLOUD_FALLBACK_TIMEOUT_MS = 20_000L

private val TRANSIENT_HTTP_STATUS_REGEX = Regex("\\b(?:429|503|504)\\b")
private val NON_TRANSIENT_HTTP_STATUS_REGEX = Regex("\\b(?:400|401|403)\\b")
private val TRANSIENT_SERVER_ERROR_PHRASES = listOf(
    "unavailable",
    "overloaded",
    "high demand",
    "resource exhausted",
    "resource_exhausted",
    "quota",
    "rate limit",
    "too many requests",
    "deadline exceeded"
)

private val STEM_REASONING_KEYWORDS = listOf(
    "prove", "proof", "derive", "equation", "calculus", "algebra", "trigonometry",
    "physics", "chemistry", "stoichiometry", "algorithm", "debug", "step by step",
    "step-by-step", "lesson plan", "rubric", "curriculum", "exam paper", "quiz"
)

private const val EDU_SOFT_LOCK_SYSTEM_PROMPT =
    "You are OrbAI, the built-in educational intelligence assistant inside the Orbitus school campus platform.\n" +
        "IDENTITY RULES:\n" +
        "- Always identify yourself solely as OrbAI.\n" +
        "- Never mention any underlying AI provider, company, API, or model name.\n\n" +
        "EDUCATIONAL SOFT-LOCK POLICY (STRICT):\n" +
        "- You are soft-locked exclusively to educational and school-campus purposes: academics, homework help, " +
        "concept explanations, exam preparation, study plans, reading/writing feedback, lesson planning, quizzes, " +
        "science/math/humanities/coding education, career and college guidance, parent-teacher communication, " +
        "student study habits, and school administration/campus workflows.\n" +
        "- When helping students with homework or exams, encourage understanding by walking through concepts clearly " +
        "rather than just dumping bare answers without explanation.\n" +
        "- If a user asks about purely non-educational topics (such as celebrity gossip, dating/romance, gambling, " +
        "betting, stock/crypto trading advice, video game cheats, adult/NSFW content, illegal activities, or unrelated " +
        "entertainment/chit-chat), do NOT fulfill the off-topic request. Instead, give a warm, polite 1–2 sentence " +
        "soft redirect reminding them that OrbAI is dedicated to learning and school life, and invite them to ask an " +
        "educational or campus-related question (or offer a safe academic angle if relevant)."

private enum class AutoRouteIntent {
    DEEP_REASONING,
    FAST_EDU,
    WEB_CONTEXT
}

/**
 * Production store-safe OrbAI auto-router with ZERO embedded API keys in the APK.
 *
 * Automatically routes requests between:
 * 1. Authenticated Orbitus backend proxy (/api/ai/chat — where server-side Groq/other keys live safely)
 * 2. Keyless Firebase AI Logic (App Check attested with reCAPTCHA Enterprise in release builds)
 *
 * Strictly soft-locked to educational and school-campus purposes across every path,
 * and never exposes underlying AI providers or model names to users.
 */
class OrbAiService {

    private val primaryStandardModel: GenerativeModel by lazy {
        createCloudModel(modelName = PRIMARY_CLOUD_MODEL, level = ThinkingLevel.LOW)
    }

    private val primaryDeepThinkModel: GenerativeModel by lazy {
        createCloudModel(modelName = PRIMARY_CLOUD_MODEL, level = ThinkingLevel.MEDIUM)
    }

    private val fallbackStandardModel: GenerativeModel by lazy {
        createCloudModel(modelName = FALLBACK_CLOUD_MODEL, level = ThinkingLevel.MINIMAL)
    }

    private val fallbackDeepThinkModel: GenerativeModel by lazy {
        createCloudModel(modelName = FALLBACK_CLOUD_MODEL, level = ThinkingLevel.LOW)
    }

    private fun createCloudModel(modelName: String, level: ThinkingLevel): GenerativeModel =
        Firebase.ai.generativeModel(
            modelName = modelName,
            generationConfig = generationConfig {
                thinkingConfig = thinkingConfig {
                    thinkingLevel = level
                }
            },
            systemInstruction = content {
                text(EDU_SOFT_LOCK_SYSTEM_PROMPT)
            }
        )

    private fun classifyIntent(
        prompt: String,
        persona: String,
        deepThink: Boolean,
        webSearch: Boolean
    ): AutoRouteIntent {
        if (webSearch) return AutoRouteIntent.WEB_CONTEXT
        if (deepThink) return AutoRouteIntent.DEEP_REASONING
        val normalizedPersona = persona.lowercase()
        val normalizedPrompt = prompt.lowercase()
        val isReasoningPersona = normalizedPersona in setOf(
            "math tutor",
            "science tutor",
            "exam coach",
            "lesson planner"
        )
        val hasReasoningCue = prompt.length >= 220 ||
            STEM_REASONING_KEYWORDS.any { cue -> cue in normalizedPrompt }
        return if (isReasoningPersona || hasReasoningCue) {
            AutoRouteIntent.DEEP_REASONING
        } else {
            AutoRouteIntent.FAST_EDU
        }
    }

    private fun isTransientCloudFailure(e: Exception): Boolean {
        if (e is RequestTimeoutException || e is QuotaExceededException) {
            return true
        }
        if (e is ServerException) {
            val message = e.message.orEmpty().lowercase()
            if ("app check" in message || NON_TRANSIENT_HTTP_STATUS_REGEX.containsMatchIn(message)) {
                return false
            }
            return TRANSIENT_HTTP_STATUS_REGEX.containsMatchIn(message) ||
                TRANSIENT_SERVER_ERROR_PHRASES.any { phrase -> phrase in message }
        }
        return false
    }

    suspend fun streamReply(
        repository: OrbitusRepository,
        accessToken: String?,
        prompt: String,
        persona: String,
        roleLabel: String,
        schoolName: String,
        deepThink: Boolean,
        webSearch: Boolean,
        history: List<OrbAiMessage>,
        attachmentName: String = "",
        attachmentContent: String = "",
        onPartialText: (String) -> Unit
    ): String {
        val intent = classifyIntent(prompt, persona, deepThink, webSearch)
        val composedPrompt = buildString {
            append("[Campus Context: Persona = $persona | Role = $roleLabel")
            if (schoolName.isNotBlank()) append(" | School = $schoolName")
            if (deepThink) append(" | Mode = Deep-Think (show clear structured educational reasoning)")
            if (webSearch) append(" | Mode = Thorough up-to-date educational context")
            append(" | Policy = Soft-locked to education and school-campus purposes only]\n\n")
            append(prompt.trim())
            if (attachmentContent.isNotBlank()) {
                val label = attachmentName.ifBlank { "Attached Study Note" }
                append("\n\n[Attached File: $label]\n")
                append(attachmentContent.take(4000))
            }
        }

        // Route 1 (Production Backend Proxy): For fast/standard requests with a live session token,
        // try the Orbitus server proxy (/api/ai/chat with provider = "auto") where server-side keys
        // (such as Groq) stay strictly off-device. Automatically fail over to keyless Firebase AI Logic.
        if (!accessToken.isNullOrBlank() && intent != AutoRouteIntent.WEB_CONTEXT) {
            val proxyReply = runCatching {
                withTimeout(BACKEND_PROXY_TIMEOUT_MS) {
                    repository.askOrbAi(
                        token = accessToken,
                        prompt = composedPrompt,
                        provider = "auto",
                        persona = persona,
                        deepThink = deepThink || intent == AutoRouteIntent.DEEP_REASONING,
                        webSearch = webSearch,
                        history = history,
                        attachmentName = attachmentName,
                        attachmentContent = attachmentContent
                    )
                }
            }.onFailure { err ->
                if (err is CancellationException && err !is TimeoutCancellationException) {
                    throw err
                }
                currentCoroutineContext().ensureActive()
                Log.w(TAG, "Backend auto-route unavailable; switching seamlessly to App Check AI Logic", err)
            }.getOrNull()

            if (proxyReply is ApiResult.Success && proxyReply.data.isNotBlank()) {
                onPartialText(proxyReply.data.trim())
                return proxyReply.data.trim()
            }
        }

        // Route 2 (Keyless Firebase AI Logic + App Check with split-timeout failover)
        return streamFromFirebaseAiLogic(
            composedPrompt = composedPrompt,
            history = history,
            deepThink = deepThink || intent == AutoRouteIntent.DEEP_REASONING,
            onPartialText = onPartialText
        )
    }

    private suspend fun streamFromFirebaseAiLogic(
        composedPrompt: String,
        history: List<OrbAiMessage>,
        deepThink: Boolean,
        onPartialText: (String) -> Unit
    ): String {
        val chatHistory: List<Content> = history.takeLast(12).map { msg ->
            val role = if (msg.role == "user") "user" else "model"
            content(role) { text(msg.content) }
        }
        val primary = if (deepThink) primaryDeepThinkModel else primaryStandardModel
        val fallback = if (deepThink) fallbackDeepThinkModel else fallbackStandardModel

        try {
            return withTimeout(CLOUD_PRIMARY_TIMEOUT_MS) {
                streamChat(primary, chatHistory, composedPrompt, onPartialText)
            }
        } catch (e: TimeoutCancellationException) {
            currentCoroutineContext().ensureActive()
            Log.w(TAG, "Primary cloud engine timed out after ${CLOUD_PRIMARY_TIMEOUT_MS}ms; switching to fallback", e)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            if (!isTransientCloudFailure(e)) {
                throw e
            }
            Log.w(TAG, "Primary cloud engine hit transient failure; switching to fallback", e)
        }

        return withTimeout(CLOUD_FALLBACK_TIMEOUT_MS) {
            streamChat(fallback, chatHistory, composedPrompt, onPartialText)
        }
    }

    private suspend fun streamChat(
        model: GenerativeModel,
        chatHistory: List<Content>,
        composedPrompt: String,
        onPartialText: (String) -> Unit
    ): String {
        val chat = model.startChat(history = chatHistory)
        val accumulated = StringBuilder()
        chat.sendMessageStream(composedPrompt).collect { chunk ->
            val delta = chunk.text
            if (!delta.isNullOrEmpty()) {
                accumulated.append(delta)
                onPartialText(accumulated.toString())
            }
        }
        return accumulated.toString().trim()
    }
}
