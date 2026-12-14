package com.example.ui.components

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ui.theme.InterFontFamily
import com.example.ui.theme.OrbitusTheme
import dev.chrisbanes.haze.HazeState

/**
 * Shared navigation destination contract supporting stroke (outlined) inactive icons
 * and solid (filled) active icons across Light and Dark themes.
 */
data class OrbitusNavDestination(
    val route: String,
    val label: String,
    val outlinedIcon: ImageVector,
    val filledIcon: ImageVector,
    val opensDrawer: Boolean = false
)

/**
 * Floating stadium-pill bottom navigation dock with 4 equal tab slots and a
 * solid indigo-to-violet active gradient capsule, keeping locked 1:1 geometry
 * across Light and Dark modes.
 */
@Composable
fun OrbitusBottomNav(
    tabs: List<OrbitusNavDestination>,
    activeRoute: String,
    onSelectTab: (OrbitusNavDestination) -> Unit,
    modifier: Modifier = Modifier,
    hazeState: HazeState? = null
) {
    val colors = OrbitusTheme.colors
    val glassTokens = FrostedGlassDefaults.tokens(colors.isDark)
    val haptic = LocalHapticFeedback.current
    val activeGradient = remember(colors.accentPrimary, colors.accentViolet) {
        Brush.horizontalGradient(
            colors = listOf(colors.accentPrimary, colors.accentViolet)
        )
    }

    Box(
        modifier = modifier
            .fillMaxWidth()
            .navigationBarsPadding()
            .padding(horizontal = 16.dp, vertical = 10.dp),
        contentAlignment = Alignment.Center
    ) {
        FrostedGlassSurface(
            hazeState = hazeState,
            shape = CircleShape,
            isDark = colors.isDark,
            modifier = Modifier
                .fillMaxWidth()
                .widthIn(max = 520.dp)
                .height(64.dp)
                .testTag("orbitus_floating_bottom_nav")
        ) {
            Row(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(horizontal = 8.dp, vertical = 7.dp),
                horizontalArrangement = Arrangement.spacedBy(4.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                tabs.forEach { tab ->
                    val selected = !tab.opensDrawer && activeRoute == tab.route
                    val inactiveTint = if (colors.isDark) {
                        glassTokens.placeholderContent
                    } else {
                        glassTokens.primaryContent.copy(alpha = 0.72f)
                    }
                    val contentTint by animateColorAsState(
                        targetValue = if (selected) Color.White else inactiveTint,
                        animationSpec = tween(durationMillis = 200),
                        label = "dock_tab_tint_${tab.route}"
                    )
                    val pillScale by animateFloatAsState(
                        targetValue = if (selected) 1f else 0.92f,
                        animationSpec = spring(dampingRatio = 0.85f, stiffness = 420f),
                        label = "dock_pill_scale_${tab.route}"
                    )
                    val pillAlpha by animateFloatAsState(
                        targetValue = if (selected) 1f else 0f,
                        animationSpec = spring(dampingRatio = 0.85f, stiffness = 420f),
                        label = "dock_pill_alpha_${tab.route}"
                    )
                    val interactionSource = remember(tab.route) { MutableInteractionSource() }

                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp)
                            .minimumInteractiveComponentSize()
                            .clip(CircleShape)
                            .clickable(
                                interactionSource = interactionSource,
                                indication = null
                            ) {
                                haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                                onSelectTab(tab)
                            }
                            .testTag("nav_tab_${tab.route}"),
                        contentAlignment = Alignment.Center
                    ) {
                        // Active indigo-violet gradient capsule
                        if (pillAlpha > 0.01f) {
                            Box(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .graphicsLayer {
                                        alpha = pillAlpha
                                        scaleX = pillScale
                                        scaleY = pillScale
                                    }
                                    .clip(CircleShape)
                                    .background(activeGradient)
                            )
                        }

                        Column(
                            modifier = Modifier.padding(horizontal = 4.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center
                        ) {
                            Icon(
                                imageVector = if (selected) tab.filledIcon else tab.outlinedIcon,
                                contentDescription = tab.label,
                                tint = contentTint,
                                modifier = Modifier.size(20.dp)
                            )
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = tab.label,
                                fontFamily = InterFontFamily,
                                fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Medium,
                                fontSize = 11.sp,
                                lineHeight = 13.sp,
                                color = contentTint,
                                maxLines = 1,
                                softWrap = false,
                                overflow = TextOverflow.Ellipsis
                            )
                        }
                    }
                }
            }
        }
    }
}
