package com.example.ui.screens

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.ui.theme.InterFontFamily
import com.example.ui.theme.OrbitusTheme
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin

/**
 * Flagship ~2.1-second native Compose starting splash screen for Orbitus.
 * Features continuous 120Hz alive motion (revolving tilted orbital satellites +
 * sweeping diagonal specular metallic sheen) and a spatial shared-element logo glide
 * directly into the Login header's top-left 36.dp circular slot (or smooth exit to Dashboard).
 */
@Composable
fun OrbitusSplashScreen(
    isSessionReady: Boolean,
    dockToLoginHeader: Boolean = false,
    loginLogoTargetBounds: Rect? = null,
    onBeginExit: () -> Unit = {},
    onStartLoginCascade: () -> Unit = {},
    onSplashFinished: () -> Unit,
    modifier: Modifier = Modifier
) {
    val colors = OrbitusTheme.colors
    val haptic = LocalHapticFeedback.current
    val density = LocalDensity.current
    val latestSessionReady by rememberUpdatedState(isSessionReady)
    val latestDockToLogin by rememberUpdatedState(dockToLoginHeader)
    val latestOnBeginExit by rememberUpdatedState(onBeginExit)
    val latestOnStartCascade by rememberUpdatedState(onStartLoginCascade)
    val latestOnFinished by rememberUpdatedState(onSplashFinished)

    // Phase 1: Outer containment ring (0ms - 400ms)
    val outerSweep = remember { Animatable(0f) }
    val outerScale = remember { Animatable(0.88f) }

    // Phase 2: Interlocking orbital rings convergence (200ms - 750ms)
    val ringOffsetDp = remember { Animatable(28f) }
    val ringAlpha = remember { Animatable(0f) }

    // Phase 3: Central core sphere & tilted satellite orbit (460ms - 950ms)
    val coreScale = remember { Animatable(0f) }
    val orbitAlpha = remember { Animatable(0f) }

    // Phase 4: Editorial wordmark & tagline reveal (760ms - 1220ms)
    val wordmarkInProgress = remember { Animatable(0f) }
    val wordmarkOutAlpha = remember { Animatable(1f) }

    // Phase 5: Shared-element glide to Login header (450ms) OR Dashboard smooth exit
    val dockProgress = remember { Animatable(0f) }
    val backdropAlpha = remember { Animatable(1f) }
    val dashboardExitScale = remember { Animatable(1f) }
    val dashboardExitAlpha = remember { Animatable(1f) }

    // Continuous 120Hz alive motion: revolving satellites + sweeping diagonal specular sheen
    val infiniteTransition = rememberInfiniteTransition(label = "orbitus_splash_alive_motion")
    val satelliteOrbitAngle by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = (2.0 * PI).toFloat(),
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 2600, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "satellite_angle"
    )
    val specularSheenPhase by infiniteTransition.animateFloat(
        initialValue = -0.65f,
        targetValue = 1.65f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1650, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "specular_sheen"
    )
    val coreAuraPulse by infiniteTransition.animateFloat(
        initialValue = 0.80f,
        targetValue = 1.05f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1150, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "core_aura_pulse"
    )

    LaunchedEffect(Unit) {
        coroutineScope {
            // Phase 1: Outer containment ring draws in (0ms - 400ms)
            launch {
                outerSweep.animateTo(
                    targetValue = 360f,
                    animationSpec = tween(durationMillis = 400, easing = FastOutSlowInEasing)
                )
            }
            launch {
                outerScale.animateTo(
                    targetValue = 1f,
                    animationSpec = tween(durationMillis = 400, easing = FastOutSlowInEasing)
                )
            }

            // Phase 2: Two metallic rings interlock (200ms - 750ms)
            launch {
                delay(200L)
                launch {
                    ringAlpha.animateTo(
                        targetValue = 1f,
                        animationSpec = tween(durationMillis = 220, easing = FastOutSlowInEasing)
                    )
                }
                ringOffsetDp.animateTo(
                    targetValue = 0f,
                    animationSpec = spring(dampingRatio = 0.78f, stiffness = 380f)
                )
            }

            // Tactile lock-in haptic at 750ms
            launch {
                delay(750L)
                haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
            }

            // Phase 3: Central core & tilted -28° satellite orbit (460ms - 950ms)
            launch {
                delay(460L)
                launch {
                    coreScale.animateTo(
                        targetValue = 1f,
                        animationSpec = spring(dampingRatio = 0.65f, stiffness = 420f)
                    )
                }
                delay(80L)
                orbitAlpha.animateTo(
                    targetValue = 1f,
                    animationSpec = tween(durationMillis = 400, easing = FastOutSlowInEasing)
                )
            }

            // Phase 4: Center O R B I T U S wordmark & SCHOOL PORTAL subtitle (760ms - 1220ms)
            launch {
                delay(760L)
                wordmarkInProgress.animateTo(
                    targetValue = 1f,
                    animationSpec = tween(durationMillis = 460, easing = FastOutSlowInEasing)
                )
            }

            // Phase 5: Hold alive with revolving satellites & specular sheen, then dock (~1520ms -> ~2080ms)
            launch {
                delay(1520L)
                if (!latestSessionReady) {
                    snapshotFlow { latestSessionReady }.first { it }
                }

                // Mount destination behind splash so shared-element glide has live target coordinates
                latestOnBeginExit()

                if (latestDockToLogin) {
                    // Wait a single frame for LoginScreen to report exact header logo bounds
                    delay(16L)
                    coroutineScope {
                        // Fade out large center wordmark & subtitle cleanly (180ms)
                        launch {
                            wordmarkOutAlpha.animateTo(
                                targetValue = 0f,
                                animationSpec = tween(durationMillis = 180, easing = FastOutSlowInEasing)
                            )
                        }
                        // Dissolve obsidian splash backdrop seamlessly into Login's obsidian canvas
                        launch {
                            delay(50L)
                            backdropAlpha.animateTo(
                                targetValue = 0f,
                                animationSpec = tween(durationMillis = 360, easing = FastOutSlowInEasing)
                            )
                        }
                        // Glide emblem from center 112.dp directly into top-left 36.dp Login header (450ms)
                        launch {
                            delay(60L)
                            dockProgress.animateTo(
                                targetValue = 1f,
                                animationSpec = tween(durationMillis = 450, easing = FastOutSlowInEasing)
                            )
                        }
                        // Kick off the 35ms staggered Login UI cascade right as the logo approaches dock
                        launch {
                            delay(240L)
                            latestOnStartCascade()
                        }
                    }
                    latestOnFinished()
                } else {
                    // Authenticated session -> smooth crossfade into Dashboard
                    coroutineScope {
                        launch {
                            wordmarkOutAlpha.animateTo(
                                targetValue = 0f,
                                animationSpec = tween(durationMillis = 180, easing = FastOutSlowInEasing)
                            )
                        }
                        launch {
                            delay(80L)
                            launch {
                                dashboardExitScale.animateTo(
                                    targetValue = 1.03f,
                                    animationSpec = tween(durationMillis = 280, easing = FastOutSlowInEasing)
                                )
                            }
                            launch {
                                dashboardExitAlpha.animateTo(
                                    targetValue = 0f,
                                    animationSpec = tween(durationMillis = 280, easing = FastOutSlowInEasing)
                                )
                            }
                        }
                    }
                    latestOnFinished()
                }
            }
        }
    }

    val isDark = colors.isDark
    val metallicStops = remember(isDark) {
        if (isDark) {
            listOf(
                Color(0xFFF8FAFC),
                Color(0xFF94A3B8),
                Color(0xFFCBD5E1),
                Color(0xFF64748B),
                Color(0xFFF8FAFC)
            )
        } else {
            listOf(
                Color(0xFF334155),
                Color(0xFF64748B),
                Color(0xFF94A3B8),
                Color(0xFF475569),
                Color(0xFF334155)
            )
        }
    }
    val outerRingStops = remember(isDark) {
        if (isDark) {
            listOf(
                Color(0xFFCBD5E1),
                Color(0xFF64748B),
                Color(0xFFE2E8F0),
                Color(0xFF475569),
                Color(0xFFCBD5E1)
            )
        } else {
            listOf(
                Color(0xFF475569),
                Color(0xFF94A3B8),
                Color(0xFF334155),
                Color(0xFF64748B),
                Color(0xFF475569)
            )
        }
    }

    val statusBarTopPx = WindowInsets.statusBars.getTop(density).toFloat()

    BoxWithConstraints(
        modifier = modifier
            .fillMaxSize()
            .graphicsLayer {
                alpha = dashboardExitAlpha.value
                scaleX = dashboardExitScale.value
                scaleY = dashboardExitScale.value
            }
            .testTag("orbitus_splash_screen")
    ) {
        val rootWidthPx = with(density) { maxWidth.toPx() }
        val rootHeightPx = with(density) { maxHeight.toPx() }

        // Start geometry: 112.dp interlocking emblem centered slightly above vertical midpoint
        val startSizeDp = 112.dp
        val startSizePx = with(density) { startSizeDp.toPx() }
        val startCenterX = rootWidthPx * 0.5f
        val startCenterY = rootHeightPx * 0.44f

        // Target geometry: exact measured Login top-left logo slot (or deterministic 36.dp at x=16.dp, y=16.dp)
        val fallbackTargetSizePx = with(density) { 36.dp.toPx() }
        val fallbackTargetLeftPx = with(density) { 16.dp.toPx() }
        val fallbackTargetTopPx = statusBarTopPx + with(density) { 16.dp.toPx() }
        val targetSizePx = loginLogoTargetBounds?.width?.takeIf { it > 0f } ?: fallbackTargetSizePx
        val targetCenterX = loginLogoTargetBounds?.center?.x ?: (fallbackTargetLeftPx + fallbackTargetSizePx * 0.5f)
        val targetCenterY = loginLogoTargetBounds?.center?.y ?: (fallbackTargetTopPx + fallbackTargetSizePx * 0.5f)

        val glide = dockProgress.value
        val currentSizePx = lerpFloat(startSizePx, targetSizePx, glide)
        val currentSizeDp = with(density) { currentSizePx.toDp() }
        val currentCenterX = lerpFloat(startCenterX, targetCenterX, glide)
        val currentCenterY = lerpFloat(startCenterY, targetCenterY, glide)

        // Subtle crossfade from procedural metallic canvas to the docked circular emblem in final 28% of glide
        val dockedBadgeAlpha = ((glide - 0.72f) / 0.28f).coerceIn(0f, 1f)
        val haloFadeAlpha = (1f - glide * 2.2f).coerceIn(0f, 1f)

        // 1. Obsidian / Warm Parchment Canvas + Ambient Radial Backdrop (dissolves cleanly into LoginScreen)
        val bgAlpha = backdropAlpha.value
        if (bgAlpha > 0.005f) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .graphicsLayer { alpha = bgAlpha }
                    .background(colors.bgCanvas)
            ) {
                Canvas(modifier = Modifier.fillMaxSize()) {
                    val glowCenter = Offset(size.width * 0.5f, size.height * 0.44f)
                    val glowRadius = size.minDimension * 0.62f
                    val ambientBrush = if (isDark) {
                        Brush.radialGradient(
                            colors = listOf(
                                Color(0xFF635BFF).copy(alpha = 0.14f),
                                Color(0xFF1E293B).copy(alpha = 0.34f),
                                Color.Transparent
                            ),
                            center = glowCenter,
                            radius = glowRadius
                        )
                    } else {
                        Brush.radialGradient(
                            colors = listOf(
                                Color(0xFF3B49DF).copy(alpha = 0.08f),
                                Color(0xFF3B49DF).copy(alpha = 0.03f),
                                Color.Transparent
                            ),
                            center = glowCenter,
                            radius = glowRadius
                        )
                    }
                    drawCircle(
                        brush = ambientBrush,
                        radius = glowRadius,
                        center = glowCenter
                    )
                }
            }
        }

        // 2. Center Editorial Wordmark & Subtitle (fades out cleanly in 180ms before logo docks)
        val wordmarkCombinedAlpha = wordmarkInProgress.value * wordmarkOutAlpha.value
        if (wordmarkCombinedAlpha > 0.005f) {
            val wordmarkSlidePx = with(density) { (12.dp * (1f - wordmarkInProgress.value)).toPx() }
            val wordmarkExitDropPx = with(density) { (5.dp * (1f - wordmarkOutAlpha.value)).toPx() }
            val wordmarkTopPx = startCenterY + startSizePx * 0.5f + with(density) { 26.dp.toPx() }

            Column(
                modifier = Modifier
                    .align(Alignment.TopCenter)
                    .offset {
                        IntOffset(
                            x = 0,
                            y = (wordmarkTopPx + wordmarkSlidePx + wordmarkExitDropPx).roundToInt()
                        )
                    }
                    .graphicsLayer { alpha = wordmarkCombinedAlpha },
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Text(
                    text = "O R B I T U S",
                    fontFamily = InterFontFamily,
                    fontSize = 24.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 6.sp,
                    color = colors.textPrimary,
                    modifier = Modifier.testTag("orbitus_splash_wordmark")
                )
                Text(
                    text = "SCHOOL PORTAL",
                    fontFamily = InterFontFamily,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.SemiBold,
                    letterSpacing = 2.5.sp,
                    color = if (isDark) colors.accentPrimary else colors.textSecondary,
                    modifier = Modifier.testTag("orbitus_splash_tagline")
                )
            }
        }

        // 3. Flying Shared-Element Emblem (112.dp center -> 36.dp top-left Login header)
        Box(
            modifier = Modifier
                .offset {
                    IntOffset(
                        x = (currentCenterX - currentSizePx * 0.5f).roundToInt(),
                        y = (currentCenterY - currentSizePx * 0.5f).roundToInt()
                    )
                }
                .size(currentSizeDp)
                .testTag("orbitus_splash_emblem"),
            contentAlignment = Alignment.Center
        ) {
            // Procedural 120Hz brushed silver interlocking rings + revolving satellites + specular light sheen
            Canvas(
                modifier = Modifier
                    .fillMaxSize()
                    .graphicsLayer { alpha = 1f - dockedBadgeAlpha * 0.85f }
            ) {
                val dim = size.minDimension
                val cx = size.width / 2f
                val cy = size.height / 2f
                val center = Offset(cx, cy)

                // Ultra-subtle radial hairline halo ring (fades out as emblem glides to dock)
                if (haloFadeAlpha > 0.01f) {
                    val haloRadius = dim * 0.55f * outerScale.value
                    drawCircle(
                        color = colors.borderHairline.copy(alpha = colors.borderHairline.alpha * haloFadeAlpha),
                        radius = haloRadius,
                        center = center,
                        style = Stroke(width = 1.dp.toPx())
                    )
                }

                // Phase 1: Outer containment metallic ring sweeping 0° -> 360°
                val containmentRadius = dim * 0.48f * outerScale.value
                val containmentTopLeft = Offset(cx - containmentRadius, cy - containmentRadius)
                val containmentSize = Size(containmentRadius * 2f, containmentRadius * 2f)
                val containmentStrokePx = (dim * 0.019f).coerceAtLeast(1.dp.toPx())
                if (outerSweep.value > 0.5f) {
                    drawArc(
                        brush = Brush.sweepGradient(colors = outerRingStops, center = center),
                        startAngle = -90f,
                        sweepAngle = outerSweep.value,
                        useCenter = false,
                        topLeft = containmentTopLeft,
                        size = containmentSize,
                        style = Stroke(width = containmentStrokePx, cap = StrokeCap.Round)
                    )
                }

                // Phase 2: Two interlocking metallic silver-platinum rings converging from ±28.dp
                val alphaRings = ringAlpha.value
                if (alphaRings > 0.01f) {
                    val ringRadius = dim * 0.258f
                    val baseSeparation = ringRadius * 0.45f
                    val animatedOffsetPx = ringOffsetDp.value.dp.toPx() * (1f - glide)
                    val leftCenter = Offset(cx - baseSeparation - animatedOffsetPx, cy)
                    val rightCenter = Offset(cx + baseSeparation + animatedOffsetPx, cy)
                    val mainStrokePx = (dim * 0.072f).coerceAtLeast(2.2.dp.toPx())
                    val innerBevelPx = (dim * 0.014f).coerceAtLeast(0.7.dp.toPx())

                    // Diagonal specular light sheen brush sweeping smoothly across the silver rings
                    val sheenOffset = specularSheenPhase * dim
                    val sheenBrush = Brush.linearGradient(
                        colors = listOf(
                            Color.Transparent,
                            Color.White.copy(alpha = if (isDark) 0.58f * alphaRings else 0.72f * alphaRings),
                            Color(0xFFE0E7FF).copy(alpha = if (isDark) 0.34f * alphaRings else 0.42f * alphaRings),
                            Color.Transparent
                        ),
                        start = Offset(sheenOffset - dim * 0.34f, sheenOffset - dim * 0.26f),
                        end = Offset(sheenOffset + dim * 0.14f, sheenOffset + dim * 0.22f)
                    )

                    // Left Ring (brushed metallic + inner bevel + diagonal specular sheen)
                    drawCircle(
                        brush = Brush.sweepGradient(colors = metallicStops, center = leftCenter),
                        radius = ringRadius,
                        center = leftCenter,
                        alpha = alphaRings,
                        style = Stroke(width = mainStrokePx)
                    )
                    drawCircle(
                        brush = sheenBrush,
                        radius = ringRadius,
                        center = leftCenter,
                        style = Stroke(width = mainStrokePx),
                        blendMode = BlendMode.SrcOver
                    )
                    drawCircle(
                        color = if (isDark) Color.White.copy(alpha = 0.28f * alphaRings) else Color.White.copy(alpha = 0.45f * alphaRings),
                        radius = ringRadius - mainStrokePx * 0.36f,
                        center = leftCenter,
                        style = Stroke(width = innerBevelPx)
                    )

                    // Right Ring (brushed metallic + inner bevel + diagonal specular sheen)
                    drawCircle(
                        brush = Brush.sweepGradient(colors = metallicStops, center = rightCenter),
                        radius = ringRadius,
                        center = rightCenter,
                        alpha = alphaRings,
                        style = Stroke(width = mainStrokePx)
                    )
                    drawCircle(
                        brush = sheenBrush,
                        radius = ringRadius,
                        center = rightCenter,
                        style = Stroke(width = mainStrokePx),
                        blendMode = BlendMode.SrcOver
                    )
                    drawCircle(
                        color = if (isDark) Color.White.copy(alpha = 0.28f * alphaRings) else Color.White.copy(alpha = 0.45f * alphaRings),
                        radius = ringRadius - mainStrokePx * 0.36f,
                        center = rightCenter,
                        style = Stroke(width = innerBevelPx)
                    )

                    // Clean over-under weave crossover arc (upper-right arc of left ring overlaps right ring)
                    val leftTopLeft = Offset(leftCenter.x - ringRadius, leftCenter.y - ringRadius)
                    val ringBoxSize = Size(ringRadius * 2f, ringRadius * 2f)
                    drawArc(
                        color = colors.bgCanvas.copy(alpha = 0.48f * alphaRings),
                        startAngle = -68f,
                        sweepAngle = 52f,
                        useCenter = false,
                        topLeft = leftTopLeft,
                        size = ringBoxSize,
                        style = Stroke(width = mainStrokePx + (dim * 0.018f), cap = StrokeCap.Butt)
                    )
                    drawArc(
                        brush = Brush.sweepGradient(colors = metallicStops, center = leftCenter),
                        startAngle = -72f,
                        sweepAngle = 60f,
                        useCenter = false,
                        topLeft = leftTopLeft,
                        size = ringBoxSize,
                        alpha = alphaRings,
                        style = Stroke(width = mainStrokePx, cap = StrokeCap.Butt)
                    )
                    drawArc(
                        brush = sheenBrush,
                        startAngle = -72f,
                        sweepAngle = 60f,
                        useCenter = false,
                        topLeft = leftTopLeft,
                        size = ringBoxSize,
                        style = Stroke(width = mainStrokePx, cap = StrokeCap.Butt)
                    )
                    val innerR = ringRadius - mainStrokePx * 0.36f
                    drawArc(
                        color = if (isDark) Color.White.copy(alpha = 0.32f * alphaRings) else Color.White.copy(alpha = 0.46f * alphaRings),
                        startAngle = -70f,
                        sweepAngle = 56f,
                        useCenter = false,
                        topLeft = Offset(leftCenter.x - innerR, leftCenter.y - innerR),
                        size = Size(innerR * 2f, innerR * 2f),
                        style = Stroke(width = innerBevelPx, cap = StrokeCap.Butt)
                    )
                }

                // Phase 3: Central 3D-shaded core sphere + radial aura pulse
                val cScale = coreScale.value.coerceAtLeast(0f)
                if (cScale > 0.01f) {
                    val coreRadius = dim * 0.095f * cScale
                    val auraRadius = coreRadius * 2.4f * coreAuraPulse

                    drawCircle(
                        brush = Brush.radialGradient(
                            colors = listOf(
                                colors.accentPrimary.copy(alpha = if (isDark) 0.34f else 0.18f),
                                colors.accentViolet.copy(alpha = if (isDark) 0.15f else 0.06f),
                                Color.Transparent
                            ),
                            center = center,
                            radius = auraRadius
                        ),
                        radius = auraRadius,
                        center = center
                    )

                    val specularCenter = Offset(cx - coreRadius * 0.32f, cy - coreRadius * 0.32f)
                    val sphereColors = if (isDark) {
                        listOf(
                            Color(0xFFFFFFFF),
                            Color(0xFFE2E8F0),
                            Color(0xFF94A3B8),
                            Color(0xFF4F46E5)
                        )
                    } else {
                        listOf(
                            Color(0xFFFFFFFF),
                            Color(0xFFCBD5E1),
                            Color(0xFF635BFF),
                            Color(0xFF1E293B)
                        )
                    }
                    drawCircle(
                        brush = Brush.radialGradient(
                            colors = sphereColors,
                            center = specularCenter,
                            radius = coreRadius * 1.45f
                        ),
                        radius = coreRadius,
                        center = center
                    )
                }

                // Phase 3b: Continuously revolving satellite nodes on tilted -28° orbit
                val oAlpha = orbitAlpha.value
                if (oAlpha > 0.01f) {
                    val rx = dim * 0.285f
                    val ry = dim * 0.098f
                    val orbitStrokePx = (dim * 0.012f).coerceAtLeast(0.75.dp.toPx())
                    rotate(degrees = -28f, pivot = center) {
                        drawOval(
                            color = (if (isDark) Color(0xFFCBD5E1) else Color(0xFF475569)).copy(alpha = 0.58f * oAlpha),
                            topLeft = Offset(cx - rx, cy - ry),
                            size = Size(rx * 2f, ry * 2f),
                            style = Stroke(width = orbitStrokePx)
                        )

                        val nodeAngles = listOf(satelliteOrbitAngle, satelliteOrbitAngle + PI.toFloat())
                        val nodeRadius = (dim * 0.028f).coerceAtLeast(1.4.dp.toPx())
                        nodeAngles.forEachIndexed { idx, angle ->
                            val nx = cx + cos(angle) * rx
                            val ny = cy + sin(angle) * ry
                            val nodeCenter = Offset(nx, ny)
                            val accentDot = if (idx == 0) colors.accentPrimary else colors.accentViolet

                            drawCircle(
                                color = accentDot.copy(alpha = 0.34f * oAlpha),
                                radius = nodeRadius * 2.0f,
                                center = nodeCenter
                            )
                            drawCircle(
                                brush = Brush.radialGradient(
                                    colors = if (isDark) {
                                        listOf(Color.White, Color(0xFFCBD5E1), Color(0xFF64748B))
                                    } else {
                                        listOf(Color.White, Color(0xFF64748B), Color(0xFF1E293B))
                                    },
                                    center = Offset(nx - nodeRadius * 0.3f, ny - nodeRadius * 0.3f),
                                    radius = nodeRadius * 1.5f
                                ),
                                radius = nodeRadius,
                                center = nodeCenter,
                                alpha = oAlpha
                            )
                        }
                    }
                }
            }

            // Seamless final morph into the exact docked top-left circular Login header emblem
            if (dockedBadgeAlpha > 0.01f) {
                Image(
                    painter = painterResource(id = R.drawable.ic_orbitus_logo),
                    contentDescription = null,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .fillMaxSize()
                        .graphicsLayer { alpha = dockedBadgeAlpha }
                        .clip(CircleShape)
                        .border(1.dp, Color(0xFF35405A), CircleShape)
                )
            }
        }
    }
}

private fun lerpFloat(start: Float, end: Float, fraction: Float): Float =
    start + (end - start) * fraction
