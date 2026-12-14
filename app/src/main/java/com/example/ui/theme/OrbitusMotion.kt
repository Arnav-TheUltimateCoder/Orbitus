package com.example.ui.theme

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.LocalIndication
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Box
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/**
 * Cohesive 120Hz motion tokens and tactile micro-interaction utilities for Orbitus Mobile.
 */
object OrbitusMotion {
    val SnappySpring = spring<Float>(
        dampingRatio = 0.85f,
        stiffness = 400f
    )

    val TactilePressSpring = spring<Float>(
        dampingRatio = 0.75f,
        stiffness = 500f
    )

    val ContainerSizeSpring = spring<IntSize>(
        dampingRatio = 0.85f,
        stiffness = 380f
    )

    val ThemeColorSpec = tween<Color>(
        durationMillis = 280,
        easing = FastOutSlowInEasing
    )

    val ThemeRotationSpec = spring<Float>(
        dampingRatio = 0.82f,
        stiffness = 380f
    )

    const val AuthCrossSlideMs = 220
    const val OtpSheetEnterMs = 240
    const val OtpDigitPopMs = 140
    const val OtpSuccessHoldMs = 250L
}

/**
 * Tactile 120Hz press-scale modifier that scales down to 0.97f on touch down
 * and fires a crisp TextHandleMove haptic pulse on release click.
 */
fun Modifier.bounceClick(
    enabled: Boolean = true,
    pressedScale: Float = 0.97f,
    onClick: () -> Unit
): Modifier = composed {
    val interactionSource = remember { MutableInteractionSource() }
    val isPressed by interactionSource.collectIsPressedAsState()
    val haptic = LocalHapticFeedback.current
    val scale by animateFloatAsState(
        targetValue = if (isPressed && enabled) pressedScale else 1f,
        animationSpec = OrbitusMotion.TactilePressSpring,
        label = "orbitus_bounce_scale"
    )

    this
        .graphicsLayer {
            scaleX = scale
            scaleY = scale
        }
        .clickable(
            interactionSource = interactionSource,
            indication = LocalIndication.current,
            enabled = enabled
        ) {
            haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
            onClick()
        }
}

/**
 * Subtle staggered upward entrance (14.dp slide + fadeIn) driven by SnappySpring
 * for Dashboard sections after login without shifting final resting coordinates.
 */
@Composable
fun StaggeredEntrance(
    delayMillis: Int,
    modifier: Modifier = Modifier,
    slideOffset: Dp = 14.dp,
    content: @Composable () -> Unit
) {
    val density = LocalDensity.current
    val initialOffsetPx = with(density) { slideOffset.toPx() }
    val alpha = remember { Animatable(0f) }
    val translationY = remember { Animatable(initialOffsetPx) }

    LaunchedEffect(Unit) {
        if (delayMillis > 0) delay(delayMillis.toLong())
        launch {
            alpha.animateTo(
                targetValue = 1f,
                animationSpec = tween(durationMillis = 260, easing = FastOutSlowInEasing)
            )
        }
        launch {
            translationY.animateTo(
                targetValue = 0f,
                animationSpec = OrbitusMotion.SnappySpring
            )
        }
    }

    Box(
        modifier = modifier.graphicsLayer {
            this.alpha = alpha.value
            this.translationY = translationY.value
        }
    ) {
        content()
    }
}
