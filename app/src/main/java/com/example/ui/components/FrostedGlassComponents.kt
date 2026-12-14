package com.example.ui.components

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.ArrowUpward
import androidx.compose.material.icons.filled.Mic
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.theme.InterFontFamily
import com.example.ui.theme.OrbitusTheme
import dev.chrisbanes.haze.HazeState
import dev.chrisbanes.haze.HazeStyle
import dev.chrisbanes.haze.HazeTint
import dev.chrisbanes.haze.hazeEffect

@Immutable
data class FrostedGlassTokens(
    val scrimColor: Color,
    val fallbackBackground: Color,
    val primaryContent: Color,
    val placeholderContent: Color,
    val actionButtonBg: Color,
    val sendActiveBg: Color,
    val sendInactiveBg: Color,
    val sendActiveContent: Color,
    val sendInactiveContent: Color,
    val shadowAmbient: Color,
    val shadowSpot: Color
)

object FrostedGlassDefaults {
    val BlurRadius: Dp = 24.dp
    const val NoiseFactor: Float = 0.03f

    val SpecularBorderBrush: Brush = Brush.verticalGradient(
        colors = listOf(
            Color.White.copy(alpha = 0.28f),
            Color.White.copy(alpha = 0.08f)
        )
    )

    val DarkTokens = FrostedGlassTokens(
        scrimColor = Color(0xFF242218).copy(alpha = 0.56f),
        fallbackBackground = Color(0xFF242218).copy(alpha = 0.84f),
        primaryContent = Color.White.copy(alpha = 0.92f),
        placeholderContent = Color.White.copy(alpha = 0.70f),
        actionButtonBg = Color.White.copy(alpha = 0.12f),
        sendActiveBg = Color.White.copy(alpha = 0.26f),
        sendInactiveBg = Color.White.copy(alpha = 0.08f),
        sendActiveContent = Color.White.copy(alpha = 0.96f),
        sendInactiveContent = Color.White.copy(alpha = 0.42f),
        shadowAmbient = Color.Black.copy(alpha = 0.34f),
        shadowSpot = Color.Black.copy(alpha = 0.42f)
    )

    val LightTokens = FrostedGlassTokens(
        scrimColor = Color(0xFFF5F5F0).copy(alpha = 0.65f),
        fallbackBackground = Color(0xFFF5F5F0).copy(alpha = 0.90f),
        primaryContent = Color(0xFF1A1A1A),
        placeholderContent = Color(0xFF1A1A1A).copy(alpha = 0.58f),
        actionButtonBg = Color(0xFF1A1A1A).copy(alpha = 0.07f),
        sendActiveBg = Color(0xFF1A1A1A).copy(alpha = 0.15f),
        sendInactiveBg = Color(0xFF1A1A1A).copy(alpha = 0.05f),
        sendActiveContent = Color(0xFF1A1A1A),
        sendInactiveContent = Color(0xFF1A1A1A).copy(alpha = 0.36f),
        shadowAmbient = Color.Black.copy(alpha = 0.12f),
        shadowSpot = Color.Black.copy(alpha = 0.16f)
    )

    fun tokens(isDark: Boolean): FrostedGlassTokens = if (isDark) DarkTokens else LightTokens
}

/**
 * Applies a live translucent frosted-glass capsule surface using Haze backdrop blur,
 * warm adaptive dark/light tint scrim, anti-banding noise, and a specular 1.dp
 * top-to-bottom glass edge highlight.
 */
fun Modifier.frostedGlassSurface(
    hazeState: HazeState?,
    isDark: Boolean,
    shape: Shape = CircleShape,
    blurRadius: Dp = FrostedGlassDefaults.BlurRadius,
    noiseFactor: Float = FrostedGlassDefaults.NoiseFactor,
    elevation: Dp = 10.dp
): Modifier {
    val tokens = FrostedGlassDefaults.tokens(isDark)
    val style = HazeStyle(
        backgroundColor = tokens.fallbackBackground,
        tints = listOf(HazeTint(tokens.scrimColor)),
        blurRadius = blurRadius,
        noiseFactor = noiseFactor
    )

    val base = this
        .shadow(
            elevation = elevation,
            shape = shape,
            clip = false,
            ambientColor = tokens.shadowAmbient,
            spotColor = tokens.shadowSpot
        )
        .clip(shape)

    val blurred = if (hazeState != null) {
        base.hazeEffect(state = hazeState, style = style)
    } else {
        base.background(color = tokens.fallbackBackground, shape = shape)
    }

    return blurred.border(
        width = 1.dp,
        brush = FrostedGlassDefaults.SpecularBorderBrush,
        shape = shape
    )
}

/**
 * Reusable adaptive frosted-glass container wrapper.
 */
@Composable
fun FrostedGlassSurface(
    hazeState: HazeState?,
    modifier: Modifier = Modifier,
    shape: Shape = CircleShape,
    blurRadius: Dp = FrostedGlassDefaults.BlurRadius,
    noiseFactor: Float = FrostedGlassDefaults.NoiseFactor,
    elevation: Dp = 10.dp,
    isDark: Boolean = OrbitusTheme.colors.isDark,
    contentAlignment: Alignment = Alignment.Center,
    content: @Composable BoxScope.() -> Unit
) {
    Box(
        modifier = modifier.frostedGlassSurface(
            hazeState = hazeState,
            isDark = isDark,
            shape = shape,
            blurRadius = blurRadius,
            noiseFactor = noiseFactor,
            elevation = elevation
        ),
        contentAlignment = contentAlignment,
        content = content
    )
}

/**
 * Adaptive frosted-glass prompt capsule with a left 40.dp circular '+' attachment trigger,
 * flexible center BasicTextField with placeholder, optional voice input trigger, and a
 * right 40.dp circular upward send button that subtly highlights when input is non-blank.
 */
@Composable
fun FrostedGlassPromptBar(
    value: String,
    onValueChange: (String) -> Unit,
    onSend: () -> Unit,
    onAttachClick: () -> Unit,
    hazeState: HazeState?,
    modifier: Modifier = Modifier,
    placeholder: String = "Message OrbAI...",
    enabled: Boolean = true,
    canSend: Boolean = value.isNotBlank() && enabled,
    onVoiceClick: (() -> Unit)? = null,
    isDark: Boolean = OrbitusTheme.colors.isDark,
    attachTestTag: String = "orbai_attach_button",
    voiceTestTag: String = "orbai_voice_button",
    inputTestTag: String = "orbai_prompt_input",
    sendTestTag: String = "orbai_send_button"
) {
    val tokens = FrostedGlassDefaults.tokens(isDark)
    val sendContainerColor by animateColorAsState(
        targetValue = if (canSend) tokens.sendActiveBg else tokens.sendInactiveBg,
        animationSpec = tween(durationMillis = 180),
        label = "frosted_send_bg"
    )
    val sendIconTint by animateColorAsState(
        targetValue = if (canSend) tokens.sendActiveContent else tokens.sendInactiveContent,
        animationSpec = tween(durationMillis = 180),
        label = "frosted_send_tint"
    )

    FrostedGlassSurface(
        hazeState = hazeState,
        shape = CircleShape,
        isDark = isDark,
        modifier = modifier
            .fillMaxWidth()
            .defaultMinSize(minHeight = 56.dp)
            .testTag("frosted_glass_prompt_bar")
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 6.dp, vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            // Left circular 40.dp '+' attachment button (48.dp minimum interactive target)
            Box(
                modifier = Modifier
                    .minimumInteractiveComponentSize()
                    .clip(CircleShape)
                    .clickable(
                        enabled = enabled,
                        role = Role.Button,
                        onClick = onAttachClick
                    )
                    .testTag(attachTestTag),
                contentAlignment = Alignment.Center
            ) {
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .background(tokens.actionButtonBg)
                        .border(
                            width = 0.75.dp,
                            brush = FrostedGlassDefaults.SpecularBorderBrush,
                            shape = CircleShape
                        ),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Default.Add,
                        contentDescription = "Attach note or file",
                        tint = if (enabled) tokens.primaryContent else tokens.placeholderContent,
                        modifier = Modifier.size(20.dp)
                    )
                }
            }

            // Flexible center BasicTextField
            BasicTextField(
                value = value,
                onValueChange = onValueChange,
                enabled = enabled,
                maxLines = 4,
                textStyle = TextStyle(
                    fontFamily = InterFontFamily,
                    fontWeight = FontWeight.Normal,
                    fontSize = 15.sp,
                    lineHeight = 20.sp,
                    color = tokens.primaryContent
                ),
                cursorBrush = SolidColor(tokens.primaryContent),
                keyboardOptions = KeyboardOptions(
                    capitalization = KeyboardCapitalization.Sentences,
                    imeAction = ImeAction.Send
                ),
                keyboardActions = KeyboardActions(
                    onSend = {
                        if (canSend) onSend()
                    }
                ),
                modifier = Modifier
                    .weight(1f)
                    .padding(horizontal = 4.dp, vertical = 10.dp)
                    .testTag(inputTestTag),
                decorationBox = { innerTextField ->
                    Box(
                        modifier = Modifier.fillMaxWidth(),
                        contentAlignment = Alignment.CenterStart
                    ) {
                        if (value.isEmpty()) {
                            Text(
                                text = placeholder,
                                fontFamily = InterFontFamily,
                                fontWeight = FontWeight.Normal,
                                fontSize = 15.sp,
                                lineHeight = 20.sp,
                                color = tokens.placeholderContent,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                        innerTextField()
                    }
                }
            )

            // Optional voice input trigger preserved cleanly inside capsule
            if (onVoiceClick != null) {
                Box(
                    modifier = Modifier
                        .minimumInteractiveComponentSize()
                        .clip(CircleShape)
                        .clickable(
                            enabled = enabled,
                            role = Role.Button,
                            onClick = onVoiceClick
                        )
                        .testTag(voiceTestTag),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Default.Mic,
                        contentDescription = "Voice input",
                        tint = if (enabled) tokens.placeholderContent else tokens.sendInactiveContent,
                        modifier = Modifier.size(20.dp)
                    )
                }
            }

            // Right circular 40.dp '↑' send button with subtle highlight when active
            Box(
                modifier = Modifier
                    .minimumInteractiveComponentSize()
                    .clip(CircleShape)
                    .clickable(
                        enabled = canSend,
                        role = Role.Button,
                        onClick = onSend
                    )
                    .testTag(sendTestTag),
                contentAlignment = Alignment.Center
            ) {
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .background(sendContainerColor)
                        .then(
                            if (canSend) {
                                Modifier.border(
                                    width = 0.9.dp,
                                    brush = FrostedGlassDefaults.SpecularBorderBrush,
                                    shape = CircleShape
                                )
                            } else {
                                Modifier
                            }
                        ),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Default.ArrowUpward,
                        contentDescription = "Send to OrbAI",
                        tint = sendIconTint,
                        modifier = Modifier.size(20.dp)
                    )
                }
            }
        }
    }
}
