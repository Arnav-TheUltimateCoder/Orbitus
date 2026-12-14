package com.example.ui.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.CloudOff
import androidx.compose.material.icons.filled.CloudSync
import androidx.compose.material.icons.filled.KeyboardArrowDown
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.Sync
import androidx.compose.material.icons.filled.VerifiedUser
import androidx.compose.material.icons.outlined.DarkMode
import androidx.compose.material.icons.outlined.LightMode
import androidx.compose.material.icons.outlined.Notifications
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import android.content.Intent
import android.net.Uri
import androidx.compose.material.icons.automirrored.outlined.HelpOutline
import androidx.compose.material.icons.outlined.Description
import androidx.compose.material.icons.outlined.Language
import androidx.compose.material.icons.outlined.PrivacyTip
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalContext
import com.example.BuildConfig
import com.example.R
import com.example.data.config.OrbitusConfig
import com.example.data.local.OutboxMutationEntity
import com.example.data.model.ConnectionState
import com.example.data.model.NoticeItem
import com.example.data.model.UserSession
import com.example.ui.theme.JetBrainsMonoFontFamily
import com.example.ui.theme.OrbitusMotion
import com.example.ui.theme.OrbitusTheme
import com.example.ui.theme.OrbitusThemeExtras
import com.example.ui.theme.bounceClick
import com.example.util.QrCodeGenerator
import java.text.NumberFormat
import java.util.Locale

@Composable
fun MidnightAmbientBackground(
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit
) {
    val colors = OrbitusTheme.colors
    val primaryGlowAlpha = if (colors.isDark) 0.24f else 0.06f
    val violetGlowAlpha = if (colors.isDark) 0.12f else 0.025f

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(colors.bgCanvas)
            .drawBehind {
                val glowRadius = size.width * 0.98f
                drawCircle(
                    brush = Brush.radialGradient(
                        colors = listOf(
                            colors.accentPrimary.copy(alpha = primaryGlowAlpha),
                            colors.accentViolet.copy(alpha = violetGlowAlpha),
                            Color.Transparent
                        ),
                        center = Offset(size.width * 0.62f, size.height * 0.05f),
                        radius = glowRadius
                    ),
                    radius = glowRadius,
                    center = Offset(size.width * 0.62f, size.height * 0.05f)
                )
            }
    ) {
        content()
    }
}

/**
 * Bespoke Orbitus metallic orbital loader featuring counter-rotating brushed silver/cyan
 * and warm gold arcs with a gently breathing center nucleus (used during login & bootstrap).
 */
@Composable
fun OrbitusOrbitalLoader(
    modifier: Modifier = Modifier,
    size: Dp = 44.dp,
    primaryColor: Color = Color(0xFF38BDF8),
    accentColor: Color = Color(0xFFEAB308),
    strokeWidth: Dp = 2.6.dp,
    showNucleus: Boolean = true
) {
    val transition = rememberInfiniteTransition(label = "orbitus_orbital_loader")
    val outerAngle by transition.animateFloat(
        initialValue = 0f,
        targetValue = 360f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1400, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "outer_orbit_angle"
    )
    val innerAngle by transition.animateFloat(
        initialValue = 360f,
        targetValue = 0f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1950, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "inner_orbit_angle"
    )
    val pulse by transition.animateFloat(
        initialValue = 0.72f,
        targetValue = 1.0f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 900, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "nucleus_pulse"
    )

    Canvas(modifier = modifier.size(size)) {
        val strokePx = strokeWidth.toPx()
        val outerInset = strokePx / 2f
        val outerSize = Size(this.size.width - strokePx, this.size.height - strokePx)

        drawArc(
            color = primaryColor.copy(alpha = 0.14f),
            startAngle = 0f,
            sweepAngle = 360f,
            useCenter = false,
            topLeft = Offset(outerInset, outerInset),
            size = outerSize,
            style = Stroke(width = strokePx, cap = StrokeCap.Round)
        )

        rotate(degrees = outerAngle) {
            drawArc(
                brush = Brush.sweepGradient(
                    colors = listOf(
                        Color.Transparent,
                        primaryColor.copy(alpha = 0.45f),
                        primaryColor,
                        Color.White.copy(alpha = 0.9f)
                    )
                ),
                startAngle = 0f,
                sweepAngle = 215f,
                useCenter = false,
                topLeft = Offset(outerInset, outerInset),
                size = outerSize,
                style = Stroke(width = strokePx, cap = StrokeCap.Round)
            )
        }

        val innerGap = strokePx * 2.3f
        if (this.size.minDimension > innerGap * 2.5f) {
            val innerSize = Size(this.size.width - innerGap * 2f, this.size.height - innerGap * 2f)
            rotate(degrees = innerAngle) {
                drawArc(
                    brush = Brush.sweepGradient(
                        colors = listOf(
                            Color.Transparent,
                            accentColor.copy(alpha = 0.55f),
                            accentColor
                        )
                    ),
                    startAngle = 45f,
                    sweepAngle = 175f,
                    useCenter = false,
                    topLeft = Offset(innerGap, innerGap),
                    size = innerSize,
                    style = Stroke(width = strokePx * 0.85f, cap = StrokeCap.Round)
                )
            }
        }

        if (showNucleus) {
            val coreRadius = (this.size.minDimension * 0.11f) * pulse
            drawCircle(
                color = accentColor.copy(alpha = 0.28f * pulse),
                radius = coreRadius * 1.9f,
                center = center
            )
            drawCircle(
                color = Color.White.copy(alpha = 0.92f),
                radius = coreRadius,
                center = center
            )
        }
    }
}

/**
 * Unified flagship header matching the Login & Email Verification visual system
 * with locked 1:1 component coordinates across Light and Dark themes.
 */
@Composable
fun OrbitusTopBar(
    session: UserSession,
    connectionState: ConnectionState,
    pendingOutboxCount: Int,
    isSyncing: Boolean,
    darkTheme: Boolean,
    hasUnreadNotices: Boolean = false,
    onOpenDrawer: () -> Unit,
    onOpenNotices: () -> Unit,
    onToggleTheme: () -> Unit,
    onSyncClick: () -> Unit,
    onOpenOrbAi: (() -> Unit)? = null,
    modifier: Modifier = Modifier
) {
    val colors = OrbitusTheme.colors
    val isOnline = connectionState != ConnectionState.OFFLINE
    val statusText = when {
        connectionState == ConnectionState.WAKING_SERVER -> "Connecting"
        !isOnline -> "Offline"
        isSyncing -> "Syncing"
        else -> "Online"
    }
    val statusAccent = when {
        connectionState == ConnectionState.WAKING_SERVER -> colors.accentPrimary
        !isOnline -> colors.accentCoral
        pendingOutboxCount > 0 || isSyncing -> colors.accentAmber
        else -> colors.accentEmerald
    }
    val displayName = session.fullName.ifBlank {
        session.email.substringBefore("@").replaceFirstChar { it.uppercase() }.ifBlank { "Orbitus User" }
    }
    val initials = displayName
        .split(" ")
        .filter { it.isNotBlank() }
        .take(2)
        .joinToString("") { it.first().uppercaseChar().toString() }
        .ifBlank { "OR" }

    Surface(
        color = Color.Transparent,
        modifier = modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .statusBarsPadding()
                .padding(horizontal = 16.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            // Row 1: Circular Orbitus Emblem (36.dp) + SCHOOL PORTAL Pill Badge
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Image(
                    painter = painterResource(id = R.drawable.ic_orbitus_logo),
                    contentDescription = "Orbitus Portal",
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .size(36.dp)
                        .clip(CircleShape)
                        .border(1.dp, colors.borderHairline, CircleShape)
                        .clickable(onClick = onOpenDrawer)
                        .testTag("top_bar_brand_emblem")
                )

                Surface(
                    shape = CircleShape,
                    color = colors.bgSurface.copy(alpha = 0.78f),
                    border = BorderStroke(1.dp, colors.borderHairline),
                    modifier = Modifier.testTag("top_bar_school_portal_badge")
                ) {
                    Text(
                        text = "SCHOOL PORTAL",
                        style = MaterialTheme.typography.labelSmall,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Medium,
                        letterSpacing = 1.4.sp,
                        color = colors.textSecondary,
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 5.dp),
                        maxLines = 1
                    )
                }

                if (onOpenOrbAi != null) {
                    Spacer(modifier = Modifier.weight(1f))
                    val orbAiGradient = remember(colors.accentPrimary, colors.accentViolet) {
                        Brush.horizontalGradient(listOf(colors.accentPrimary, colors.accentViolet))
                    }
                    Box(
                        modifier = Modifier
                            .minimumInteractiveComponentSize()
                            .clip(CircleShape)
                            .clickable(onClick = onOpenOrbAi)
                            .testTag("topbar_orbai_button"),
                        contentAlignment = Alignment.Center
                    ) {
                        Row(
                            modifier = Modifier
                                .clip(CircleShape)
                                .background(orbAiGradient)
                                .padding(horizontal = 12.dp, vertical = 6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(5.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Default.AutoAwesome,
                                contentDescription = "Open OrbAI",
                                tint = Color.White,
                                modifier = Modifier.size(14.dp)
                            )
                            Text(
                                text = "OrbAI",
                                style = MaterialTheme.typography.labelSmall,
                                fontSize = 11.5.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = Color.White,
                                maxLines = 1
                            )
                        }
                    }
                }
            }

            // Row 2: Avatar + Name/Role (left) | Online Pill + Bell + Theme Toggle (right)
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .minimumInteractiveComponentSize()
                        .clickable(onClick = onOpenDrawer)
                        .testTag("open_modules_drawer_button")
                ) {
                    Surface(
                        shape = CircleShape,
                        color = colors.accentPrimary.copy(alpha = 0.16f),
                        border = BorderStroke(1.dp, colors.borderHairline),
                        modifier = Modifier.size(42.dp)
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Text(
                                text = initials,
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.Bold,
                                color = colors.textPrimary
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.width(8.dp))

                Column(
                    modifier = Modifier.weight(1f),
                    verticalArrangement = Arrangement.spacedBy(1.dp)
                ) {
                    Text(
                        text = displayName,
                        style = MaterialTheme.typography.titleMedium,
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold,
                        color = colors.textPrimary,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    Text(
                        text = session.role.displayName,
                        style = MaterialTheme.typography.bodySmall,
                        fontSize = 12.sp,
                        color = colors.textSecondary,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }

                Spacer(modifier = Modifier.width(6.dp))

                // Green • Online Status Pill
                Surface(
                    shape = CircleShape,
                    color = statusAccent.copy(alpha = 0.14f),
                    border = BorderStroke(1.dp, statusAccent.copy(alpha = 0.30f)),
                    onClick = onSyncClick,
                    modifier = Modifier.testTag("top_bar_sync_button")
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 9.dp, vertical = 5.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(5.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(6.dp)
                                .clip(CircleShape)
                                .background(statusAccent)
                        )
                        Text(
                            text = statusText,
                            style = MaterialTheme.typography.labelSmall,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = statusAccent,
                            maxLines = 1
                        )
                    }
                }

                Spacer(modifier = Modifier.width(2.dp))

                // Circular Notification Bell (38.dp inside 48.dp touch target)
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .minimumInteractiveComponentSize()
                        .bounceClick(onClick = onOpenNotices)
                        .testTag("top_bar_notices_button")
                ) {
                    Box {
                        Surface(
                            shape = CircleShape,
                            color = colors.bgSurface,
                            border = BorderStroke(1.dp, colors.borderHairline),
                            modifier = Modifier.size(38.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(
                                    imageVector = Icons.Outlined.Notifications,
                                    contentDescription = "School Notices",
                                    tint = colors.textPrimary,
                                    modifier = Modifier.size(19.dp)
                                )
                            }
                        }
                        if (hasUnreadNotices) {
                            Box(
                                modifier = Modifier
                                    .align(Alignment.TopEnd)
                                    .padding(top = 2.dp, end = 2.dp)
                                    .size(8.dp)
                                    .clip(CircleShape)
                                    .background(colors.accentViolet)
                                    .border(1.5.dp, colors.bgCanvas, CircleShape)
                            )
                        }
                    }
                }

                // Circular Sun/Moon Theme Toggle (38.dp inside 48.dp touch target)
                val themeIconRotation by animateFloatAsState(
                    targetValue = if (darkTheme) 180f else 0f,
                    animationSpec = OrbitusMotion.ThemeRotationSpec,
                    label = "theme_toggle_rotation"
                )
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .minimumInteractiveComponentSize()
                        .bounceClick(onClick = onToggleTheme)
                        .testTag("theme_toggle_button")
                ) {
                    Surface(
                        shape = CircleShape,
                        color = colors.bgSurface,
                        border = BorderStroke(1.dp, colors.borderHairline),
                        modifier = Modifier.size(38.dp)
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(
                                imageVector = if (darkTheme) Icons.Outlined.LightMode else Icons.Outlined.DarkMode,
                                contentDescription = if (darkTheme) "Switch to Light Mode" else "Switch to Dark Mode",
                                tint = colors.textPrimary,
                                modifier = Modifier
                                    .size(19.dp)
                                    .graphicsLayer { rotationZ = themeIconRotation }
                            )
                        }
                    }
                }
            }

            // Row 3: School Selector Dropdown Chip directly below avatar
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Surface(
                    shape = RoundedCornerShape(10.dp),
                    color = colors.bgSurface,
                    border = BorderStroke(1.dp, colors.borderHairline),
                    onClick = onOpenDrawer,
                    modifier = Modifier.testTag("school_selector_chip")
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Text(
                            text = session.schoolName.ifBlank { "Orbitus Campus" },
                            style = MaterialTheme.typography.labelMedium,
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Medium,
                            color = colors.textPrimary,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier.weight(1f, fill = false)
                        )
                        Icon(
                            imageVector = Icons.Default.KeyboardArrowDown,
                            contentDescription = "Open campus menu",
                            tint = colors.textSecondary,
                            modifier = Modifier.size(16.dp)
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun OfflineStatusBanner(
    isOnline: Boolean,
    pendingOutboxCount: Int,
    isSyncing: Boolean,
    onSyncNow: () -> Unit
) {
    val colors = OrbitusTheme.colors
    val showBanner = !isOnline || pendingOutboxCount > 0
    val bannerAccent = if (!isOnline) colors.accentAmber else colors.accentPrimary

    AnimatedVisibility(
        visible = showBanner,
        enter = expandVertically(),
        exit = shrinkVertically()
    ) {
        Surface(
            color = bannerAccent.copy(alpha = 0.12f),
            modifier = Modifier
                .fillMaxWidth()
                .testTag("offline_status_banner")
        ) {
            Column {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(
                        modifier = Modifier.weight(1f),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Icon(
                            imageVector = if (!isOnline) Icons.Default.CloudOff else Icons.Default.Sync,
                            contentDescription = null,
                            tint = bannerAccent,
                            modifier = Modifier.size(16.dp)
                        )
                        Text(
                            text = if (!isOnline) {
                                if (pendingOutboxCount > 0) {
                                    "You're offline • $pendingOutboxCount saved to sync later"
                                } else {
                                    "You're offline"
                                }
                            } else {
                                "$pendingOutboxCount ${if (pendingOutboxCount == 1) "update" else "updates"} ready to sync"
                            },
                            style = MaterialTheme.typography.labelMedium,
                            color = colors.textPrimary
                        )
                    }
                    if (isOnline && pendingOutboxCount > 0) {
                        OutlinedButton(
                            onClick = onSyncNow,
                            enabled = !isSyncing,
                            border = BorderStroke(1.dp, bannerAccent.copy(alpha = 0.45f)),
                            contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                            modifier = Modifier.testTag("banner_sync_now_button")
                        ) {
                            Text(
                                text = if (isSyncing) "Syncing" else "Sync Now",
                                style = MaterialTheme.typography.labelSmall,
                                color = bannerAccent
                            )
                        }
                    }
                }
                HorizontalDivider(thickness = 1.dp, color = colors.borderHairline)
            }
        }
    }
}

/**
 * Tactile flagship card: 14.dp rounded corners, 1.dp hairline border, crisp surface fill.
 */
@Composable
fun OrbitusCard(
    modifier: Modifier = Modifier,
    onClick: (() -> Unit)? = null,
    @Suppress("UNUSED_PARAMETER") glowBorder: Boolean = false,
    contentPadding: PaddingValues = PaddingValues(14.dp),
    content: @Composable () -> Unit
) {
    val colors = OrbitusTheme.colors
    val shape = RoundedCornerShape(14.dp)
    Surface(
        modifier = modifier
            .fillMaxWidth()
            .clip(shape)
            .let { if (onClick != null) it.clickable(onClick = onClick) else it },
        shape = shape,
        color = colors.bgSurface,
        border = BorderStroke(1.dp, colors.borderHairline)
    ) {
        Box(modifier = Modifier.padding(contentPadding)) {
            content()
        }
    }
}

/**
 * Category card with an optional crisp 3.dp solid left accent stripe, 14.dp rounded corners,
 * and 1.dp hairline border. Identical geometry across Light and Dark modes.
 */
@Composable
fun EditorialAccentCard(
    accentColor: Color,
    modifier: Modifier = Modifier,
    onClick: (() -> Unit)? = null,
    contentPadding: PaddingValues = PaddingValues(14.dp),
    content: @Composable () -> Unit
) {
    val colors = OrbitusTheme.colors
    val shape = RoundedCornerShape(14.dp)
    val hasStripe = accentColor.alpha > 0f

    Surface(
        modifier = modifier
            .fillMaxWidth()
            .clip(shape)
            .let { if (onClick != null) it.clickable(onClick = onClick) else it },
        shape = shape,
        color = colors.bgSurface,
        border = BorderStroke(1.dp, colors.borderHairline)
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .clip(shape)
                .drawBehind {
                    if (hasStripe) {
                        drawRect(
                            color = accentColor,
                            topLeft = Offset.Zero,
                            size = Size(3.dp.toPx(), size.height)
                        )
                    }
                }
                .padding(start = if (hasStripe) 3.dp else 0.dp)
                .padding(contentPadding)
        ) {
            content()
        }
    }
}

@Composable
fun EditorialQuickActionCard(
    label: String,
    icon: ImageVector,
    accentColor: Color,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val colors = OrbitusTheme.colors
    val shape = RoundedCornerShape(14.dp)

    Surface(
        shape = shape,
        color = colors.bgSurface,
        border = BorderStroke(1.dp, colors.borderHairline),
        modifier = modifier
            .clip(shape)
            .bounceClick(onClick = onClick)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 6.dp, vertical = 14.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(9.dp)
        ) {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .size(38.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(accentColor.copy(alpha = 0.16f))
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = label,
                    tint = accentColor,
                    modifier = Modifier.size(20.dp)
                )
            }
            Text(
                text = label,
                style = MaterialTheme.typography.labelMedium,
                fontSize = 12.sp,
                fontWeight = FontWeight.Medium,
                color = colors.textPrimary,
                textAlign = TextAlign.Center,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}

@Composable
fun EditorialNoticeCard(
    notice: NoticeItem,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val colors = OrbitusTheme.colors
    val isUrgent = notice.priority.equals("urgent", ignoreCase = true) ||
        notice.priority.equals("high", ignoreCase = true)
    val metaLine = buildString {
        if (notice.authorName.isNotBlank()) append("by ${notice.authorName}")
        if (notice.createdAt.isNotBlank()) {
            if (isNotEmpty()) append(" • ")
            append(notice.createdAt.take(10))
        }
        if (notice.targetRoles.isNotEmpty()) {
            if (isNotEmpty()) append(" • ")
            append(notice.targetRoles.joinToString(", "))
        }
    }.ifBlank { notice.content.take(64) }

    val shape = RoundedCornerShape(14.dp)
    Surface(
        shape = shape,
        color = colors.bgSurface,
        border = BorderStroke(1.dp, colors.borderHairline),
        modifier = modifier
            .fillMaxWidth()
            .clip(shape)
            .bounceClick(onClick = onClick)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 13.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(5.dp)
            ) {
                if (isUrgent) {
                    Surface(
                        shape = CircleShape,
                        color = colors.accentCoral
                    ) {
                        Text(
                            text = "Urgent",
                            style = MaterialTheme.typography.labelSmall,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = Color.White,
                            maxLines = 1,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 2.dp)
                        )
                    }
                }
                Text(
                    text = notice.title,
                    style = MaterialTheme.typography.titleSmall,
                    fontSize = 15.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = colors.textPrimary,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                if (metaLine.isNotBlank()) {
                    Text(
                        text = metaLine,
                        style = MaterialTheme.typography.bodySmall,
                        fontSize = 12.sp,
                        color = colors.textSecondary,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }
            Spacer(modifier = Modifier.width(8.dp))
            Icon(
                imageVector = Icons.AutoMirrored.Filled.KeyboardArrowRight,
                contentDescription = "View notice details",
                tint = colors.textSecondary,
                modifier = Modifier.size(18.dp)
            )
        }
    }
}

/**
 * Rounded 5-segment horizontal attendance progress bar with smooth indigo-to-violet gradient fill.
 */
@Composable
fun SegmentedProgressBar(
    percentage: Float,
    modifier: Modifier = Modifier,
    accentColor: Color = OrbitusTheme.colors.accentPrimary,
    secondaryAccentColor: Color = OrbitusTheme.colors.accentViolet,
    segments: Int = 5
) {
    val colors = OrbitusTheme.colors
    val clamped = percentage.coerceIn(0f, 100f) / 100f
    val totalFill = clamped * segments

    Row(
        modifier = modifier
            .fillMaxWidth()
            .height(6.dp),
        horizontalArrangement = Arrangement.spacedBy(3.dp)
    ) {
        for (index in 0 until segments) {
            val segFill = (totalFill - index).coerceIn(0f, 1f)
            val startFraction = index.toFloat() / segments.toFloat()
            val endFraction = (index + 1).toFloat() / segments.toFloat()
            val segStart = androidx.compose.ui.graphics.lerp(accentColor, secondaryAccentColor, startFraction)
            val segEnd = androidx.compose.ui.graphics.lerp(accentColor, secondaryAccentColor, endFraction)
            Box(
                modifier = Modifier
                    .weight(1f)
                    .fillMaxHeight()
                    .clip(RoundedCornerShape(999.dp))
                    .background(colors.bgSurfaceSubtle)
            ) {
                if (segFill > 0f) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth(segFill)
                            .fillMaxHeight()
                            .clip(RoundedCornerShape(999.dp))
                            .background(Brush.horizontalGradient(listOf(segStart, segEnd)))
                    )
                }
            }
        }
    }
}

@Composable
fun SegmentedAttendanceBar(
    present: Int,
    late: Int,
    absent: Int,
    modifier: Modifier = Modifier
) {
    val total = (present + late + absent).coerceAtLeast(1)
    val pct = (present.toFloat() / total.toFloat()) * 100f
    SegmentedProgressBar(percentage = pct, modifier = modifier)
}

@Composable
fun AttendanceProgressRing(
    percentage: Float,
    modifier: Modifier = Modifier
) {
    val colors = OrbitusTheme.colors
    Canvas(modifier = modifier.size(44.dp)) {
        val strokeWidth = 4.5.dp.toPx()
        drawArc(
            color = colors.bgSurfaceSubtle,
            startAngle = 0f,
            sweepAngle = 360f,
            useCenter = false,
            style = Stroke(width = strokeWidth, cap = StrokeCap.Round)
        )
        drawArc(
            color = colors.accentPrimary,
            startAngle = -90f,
            sweepAngle = (percentage.coerceIn(0f, 100f) / 100f) * 360f,
            useCenter = false,
            style = Stroke(width = strokeWidth, cap = StrokeCap.Round)
        )
    }
}

/**
 * Crisp 56.dp rounded square vector map preview with dark slate grid,
 * indigo-violet route line, and location pin driven purely by OrbitusTheme.colors.
 */
@Composable
fun MiniRouteMapThumbnail(modifier: Modifier = Modifier) {
    val colors = OrbitusTheme.colors
    Surface(
        modifier = modifier.size(56.dp),
        shape = RoundedCornerShape(12.dp),
        color = colors.bgSurfaceSubtle,
        border = BorderStroke(1.dp, colors.borderHairline)
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            // Subtle campus zone block
            drawRoundRect(
                color = colors.accentEmerald.copy(alpha = 0.14f),
                topLeft = Offset(size.width * 0.44f, size.height * 0.14f),
                size = Size(size.width * 0.30f, size.height * 0.24f),
                cornerRadius = CornerRadius(4.dp.toPx(), 4.dp.toPx())
            )
            // Architectural street grid
            val roadColor = colors.borderHairline
            drawLine(roadColor, Offset(0f, size.height * 0.22f), Offset(size.width, size.height * 0.42f), strokeWidth = 2.6f)
            drawLine(roadColor, Offset(0f, size.height * 0.62f), Offset(size.width, size.height * 0.78f), strokeWidth = 2.6f)
            drawLine(roadColor, Offset(size.width * 0.28f, 0f), Offset(size.width * 0.16f, size.height), strokeWidth = 2.4f)
            drawLine(roadColor, Offset(size.width * 0.68f, 0f), Offset(size.width * 0.54f, size.height), strokeWidth = 2.4f)

            // Route polyline with violet-indigo gradient
            val routePath = Path().apply {
                moveTo(size.width * 0.22f, size.height * 0.76f)
                lineTo(size.width * 0.36f, size.height * 0.62f)
                lineTo(size.width * 0.54f, size.height * 0.74f)
                lineTo(size.width * 0.74f, size.height * 0.34f)
            }
            drawPath(
                path = routePath,
                brush = Brush.linearGradient(
                    colors = listOf(colors.accentPrimary, colors.accentViolet),
                    start = Offset(size.width * 0.22f, size.height * 0.76f),
                    end = Offset(size.width * 0.74f, size.height * 0.34f)
                ),
                style = Stroke(width = 2.6.dp.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round)
            )

            // Origin dot
            val origin = Offset(size.width * 0.22f, size.height * 0.76f)
            drawCircle(color = colors.bgSurface, radius = 4.dp.toPx(), center = origin)
            drawCircle(
                color = colors.accentViolet,
                radius = 4.dp.toPx(),
                center = origin,
                style = Stroke(width = 1.8.dp.toPx())
            )

            // Destination violet location pin
            val pinCenter = Offset(size.width * 0.74f, size.height * 0.28f)
            val pinTip = Offset(size.width * 0.74f, size.height * 0.42f)
            val pinRadius = 5.4.dp.toPx()
            val pinPath = Path().apply {
                moveTo(pinTip.x, pinTip.y)
                lineTo(pinCenter.x - pinRadius * 0.78f, pinCenter.y + pinRadius * 0.35f)
                lineTo(pinCenter.x + pinRadius * 0.78f, pinCenter.y + pinRadius * 0.35f)
                close()
            }
            drawPath(path = pinPath, color = colors.accentViolet)
            drawCircle(color = colors.accentViolet, radius = pinRadius, center = pinCenter)
            drawCircle(color = colors.bgSurface, radius = 2.1.dp.toPx(), center = pinCenter)
        }
    }
}

@Composable
fun KpiMetricCard(
    title: String,
    value: String,
    subtitle: String,
    icon: ImageVector,
    accentColor: Color,
    containerColor: Color,
    modifier: Modifier = Modifier,
    trailingContent: (@Composable () -> Unit)? = null
) {
    val colors = OrbitusTheme.colors
    EditorialAccentCard(
        accentColor = accentColor,
        modifier = modifier,
        contentPadding = PaddingValues(12.dp)
    ) {
        Column(
            modifier = Modifier.fillMaxWidth(),
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Text(
                text = title.uppercase(Locale.US),
                style = MaterialTheme.typography.labelSmall,
                letterSpacing = 0.6.sp,
                color = colors.textSecondary,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = value,
                        style = MaterialTheme.typography.headlineMedium,
                        color = colors.textPrimary,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    Spacer(modifier = Modifier.height(2.dp))
                    Text(
                        text = subtitle,
                        style = MaterialTheme.typography.bodySmall,
                        color = colors.textSecondary,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
                if (trailingContent != null) {
                    trailingContent()
                } else {
                    Surface(
                        shape = RoundedCornerShape(8.dp),
                        color = containerColor,
                        modifier = Modifier.size(32.dp)
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(
                                imageVector = icon,
                                contentDescription = title,
                                tint = accentColor,
                                modifier = Modifier.size(16.dp)
                            )
                        }
                    }
                }
            }
        }
    }
}

enum class StatusTone { SUCCESS, WARNING, DANGER, INFO, NEUTRAL }

@Composable
fun StatusPill(
    label: String,
    tone: StatusTone = StatusTone.NEUTRAL,
    modifier: Modifier = Modifier
) {
    val colors = OrbitusTheme.colors
    val (bg, fg) = when (tone) {
        StatusTone.SUCCESS -> colors.accentEmerald.copy(alpha = 0.14f) to colors.accentEmerald
        StatusTone.WARNING -> colors.accentAmber.copy(alpha = 0.14f) to colors.accentAmber
        StatusTone.DANGER -> colors.accentCoral.copy(alpha = 0.14f) to colors.accentCoral
        StatusTone.INFO -> colors.accentPrimary.copy(alpha = 0.14f) to colors.accentPrimary
        StatusTone.NEUTRAL -> colors.bgSurfaceSubtle to colors.textSecondary
    }
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(999.dp),
        color = bg
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            fontWeight = FontWeight.Medium,
            color = fg,
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
            maxLines = 1
        )
    }
}

@Composable
fun SectionHeader(
    title: String,
    subtitle: String? = null,
    actionLabel: String? = null,
    onActionClick: (() -> Unit)? = null,
    modifier: Modifier = Modifier
) {
    val colors = OrbitusTheme.colors
    Row(
        modifier = modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = title,
                style = MaterialTheme.typography.titleMedium,
                fontSize = 17.sp,
                fontWeight = FontWeight.Bold,
                color = colors.textPrimary
            )
            if (!subtitle.isNullOrBlank()) {
                Text(
                    text = subtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = colors.textSecondary
                )
            }
        }
        if (actionLabel != null && onActionClick != null) {
            Text(
                text = actionLabel,
                style = MaterialTheme.typography.labelLarge,
                fontSize = 14.sp,
                fontWeight = FontWeight.SemiBold,
                color = colors.accentViolet,
                modifier = Modifier
                    .clip(RoundedCornerShape(8.dp))
                    .clickable(onClick = onActionClick)
                    .padding(horizontal = 6.dp, vertical = 4.dp)
            )
        }
    }
}

@Composable
fun SkeletonList(count: Int = 4, cardHeight: Dp = 96.dp) {
    val colors = OrbitusTheme.colors
    val transition = rememberInfiniteTransition(label = "skeleton_shimmer")
    val progress by transition.animateFloat(
        initialValue = 0f,
        targetValue = 1000f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1200, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "shimmer_x"
    )
    val brush = Brush.linearGradient(
        colors = listOf(colors.bgSurfaceSubtle, colors.borderHairline, colors.bgSurfaceSubtle),
        start = Offset(progress - 300f, 0f),
        end = Offset(progress, 200f)
    )

    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        repeat(count) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(cardHeight)
                    .clip(RoundedCornerShape(12.dp))
                    .background(brush)
            )
        }
    }
}

@Composable
fun EmptyStateCard(
    icon: ImageVector,
    title: String,
    subtitle: String,
    actionLabel: String? = null,
    onAction: (() -> Unit)? = null
) {
    val colors = OrbitusTheme.colors
    OrbitusCard {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 18.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Surface(
                shape = CircleShape,
                color = colors.accentPrimary.copy(alpha = 0.12f),
                modifier = Modifier.size(48.dp)
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Icon(
                        imageVector = icon,
                        contentDescription = null,
                        tint = colors.accentPrimary,
                        modifier = Modifier.size(24.dp)
                    )
                }
            }
            Text(
                text = title,
                style = MaterialTheme.typography.titleMedium,
                color = colors.textPrimary
            )
            Text(
                text = subtitle,
                style = MaterialTheme.typography.bodySmall,
                color = colors.textSecondary,
                textAlign = TextAlign.Center
            )
            if (actionLabel != null && onAction != null) {
                Spacer(modifier = Modifier.height(2.dp))
                OutlinedButton(
                    onClick = onAction,
                    border = BorderStroke(1.dp, colors.borderHairline)
                ) {
                    Icon(Icons.Default.Refresh, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(actionLabel)
                }
            }
        }
    }
}

@Composable
fun QrCodeCanvas(
    data: String,
    modifier: Modifier = Modifier,
    moduleColor: Color = Color(0xFF0F172A),
    backgroundColor: Color = Color.White
) {
    val colors = OrbitusTheme.colors
    val matrix = remember(data) { QrCodeGenerator.encode(data) }
    Surface(
        modifier = modifier
            .aspectRatio(1f)
            .border(1.dp, colors.borderHairline, RoundedCornerShape(10.dp)),
        shape = RoundedCornerShape(10.dp),
        color = backgroundColor
    ) {
        Canvas(
            modifier = Modifier
                .fillMaxSize()
                .padding(8.dp)
        ) {
            val count = matrix.size
            if (count == 0) return@Canvas
            val cellSize = minOf(size.width, size.height) / count
            val offsetX = (size.width - cellSize * count) / 2f
            val offsetY = (size.height - cellSize * count) / 2f
            for (r in 0 until count) {
                for (c in 0 until count) {
                    if (matrix[r][c]) {
                        drawRect(
                            color = moduleColor,
                            topLeft = Offset(offsetX + c * cellSize, offsetY + r * cellSize),
                            size = Size(cellSize + 0.5f, cellSize + 0.5f)
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun ProfileAndMoreScreen(
    session: UserSession,
    pendingOutbox: List<OutboxMutationEntity>,
    isOnline: Boolean,
    isSyncing: Boolean,
    showSchoolBranding: Boolean,
    onSyncNow: () -> Unit,
    onSignOut: () -> Unit
) {
    val colors = OrbitusTheme.colors
    val semantic = OrbitusThemeExtras.semantic
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .testTag("profile_screen_list"),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            EditorialAccentCard(accentColor = colors.accentPrimary) {
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(14.dp)
                    ) {
                        Surface(
                            shape = CircleShape,
                            color = colors.accentPrimary.copy(alpha = 0.14f),
                            modifier = Modifier.size(52.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Text(
                                    text = session.fullName
                                        .ifBlank { session.email }
                                        .take(2)
                                        .uppercase(),
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.Bold,
                                    color = colors.accentPrimary
                                )
                            }
                        }
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = session.fullName.ifBlank { "Orbitus User" },
                                style = MaterialTheme.typography.titleLarge,
                                color = colors.textPrimary
                            )
                            Text(
                                text = session.email.ifBlank { "Signed in via Orbitus" },
                                style = MaterialTheme.typography.bodySmall,
                                color = colors.textSecondary
                            )
                        }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        StatusPill(label = session.role.displayName, tone = StatusTone.INFO)
                        if (session.className.isNotBlank()) {
                            val classLabel = listOf("Class ${session.className}", session.sectionName)
                                .filter { it.isNotBlank() }
                                .joinToString("-")
                            StatusPill(label = classLabel, tone = StatusTone.NEUTRAL)
                        }
                    }
                }
            }
        }

        if (showSchoolBranding || session.schoolName.isNotBlank()) {
            item {
                OrbitusCard {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Default.School,
                                contentDescription = null,
                                tint = colors.accentPrimary
                            )
                            Text(
                                text = "Your School",
                                style = MaterialTheme.typography.titleMedium,
                                color = colors.textPrimary
                            )
                        }
                        HorizontalDivider(color = colors.borderHairline)
                        InfoKeyValueRow("School", session.schoolName)
                        if (session.rollNumber.isNotBlank()) {
                            InfoKeyValueRow("Roll Number", session.rollNumber)
                        }
                        Text(
                            text = "For full records and school settings, visit the Orbitus web portal.",
                            style = MaterialTheme.typography.bodySmall,
                            color = colors.textSecondary
                        )
                    }
                }
            }
        }

        if (pendingOutbox.isNotEmpty()) {
            item {
                OrbitusCard {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Default.CloudSync,
                                    contentDescription = null,
                                    tint = colors.accentPrimary
                                )
                                Text("Pending Updates", style = MaterialTheme.typography.titleMedium, color = colors.textPrimary)
                            }
                            StatusPill(
                                label = "${pendingOutbox.size} Waiting",
                                tone = StatusTone.WARNING
                            )
                        }
                        Text(
                            text = "Saved on your phone while offline. They will sync automatically when you're connected.",
                            style = MaterialTheme.typography.bodySmall,
                            color = colors.textSecondary
                        )
                        OutlinedButton(
                            onClick = onSyncNow,
                            enabled = isOnline && !isSyncing,
                            border = BorderStroke(1.dp, colors.borderHairline),
                            modifier = Modifier
                                .fillMaxWidth()
                                .testTag("profile_sync_now_button")
                        ) {
                            Icon(Icons.Default.Sync, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(modifier = Modifier.width(8.dp))
                            Text(if (isSyncing) "Syncing..." else "Sync Now")
                        }
                    }
                }
            }
        }

        item {
            val context = LocalContext.current
            fun openSafeLink(url: String) {
                if (OrbitusConfig.isSafeExternalUrl(url)) {
                    runCatching {
                        context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                    }
                }
            }
            OrbitusCard {
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(
                        text = "Help & Privacy",
                        style = MaterialTheme.typography.titleMedium,
                        color = colors.textPrimary,
                        modifier = Modifier.padding(bottom = 4.dp)
                    )
                    ProfileActionLinkRow(
                        label = "Open Orbitus Web Portal",
                        icon = Icons.Outlined.Language,
                        testTag = "profile_open_web_portal",
                        onClick = { openSafeLink(OrbitusConfig.apiBaseUrl) }
                    )
                    HorizontalDivider(color = colors.borderHairline)
                    ProfileActionLinkRow(
                        label = "Privacy Policy",
                        icon = Icons.Outlined.PrivacyTip,
                        testTag = "profile_privacy_policy",
                        onClick = { openSafeLink(OrbitusConfig.privacyPolicyUrl) }
                    )
                    HorizontalDivider(color = colors.borderHairline)
                    ProfileActionLinkRow(
                        label = "Terms of Service",
                        icon = Icons.Outlined.Description,
                        testTag = "profile_terms_of_service",
                        onClick = { openSafeLink(OrbitusConfig.termsOfServiceUrl) }
                    )
                    HorizontalDivider(color = colors.borderHairline)
                    ProfileActionLinkRow(
                        label = "Support & Account Requests",
                        icon = Icons.AutoMirrored.Outlined.HelpOutline,
                        testTag = "profile_support_help",
                        onClick = { openSafeLink(OrbitusConfig.supportUrl) }
                    )
                }
            }
        }

        item {
            Button(
                onClick = onSignOut,
                colors = ButtonDefaults.buttonColors(
                    containerColor = colors.accentCoral,
                    contentColor = Color.White
                ),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(50.dp)
                    .testTag("sign_out_button")
            ) {
                Icon(Icons.AutoMirrored.Filled.Logout, contentDescription = null)
                Spacer(modifier = Modifier.width(8.dp))
                Text("Sign Out of Orbitus")
            }
            Spacer(modifier = Modifier.height(10.dp))
            Text(
                text = "Orbitus v${BuildConfig.VERSION_NAME}",
                style = MaterialTheme.typography.labelSmall,
                color = colors.textSecondary,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(modifier = Modifier.height(96.dp))
        }
    }
}

@Composable
private fun ProfileActionLinkRow(
    label: String,
    icon: ImageVector,
    testTag: String,
    onClick: () -> Unit
) {
    val colors = OrbitusTheme.colors
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .minimumInteractiveComponentSize()
            .clip(RoundedCornerShape(8.dp))
            .clickable(onClick = onClick)
            .padding(vertical = 10.dp, horizontal = 2.dp)
            .testTag(testTag),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(
            imageVector = icon,
            contentDescription = null,
            tint = colors.textSecondary,
            modifier = Modifier.size(19.dp)
        )
        Spacer(modifier = Modifier.width(12.dp))
        Text(
            text = label,
            style = MaterialTheme.typography.bodyMedium,
            color = colors.textPrimary,
            modifier = Modifier.weight(1f)
        )
        Icon(
            imageVector = Icons.AutoMirrored.Filled.KeyboardArrowRight,
            contentDescription = label,
            tint = colors.textSecondary,
            modifier = Modifier.size(18.dp)
        )
    }
}

@Composable
fun InfoKeyValueRow(
    label: String,
    value: String,
    monospace: Boolean = false
) {
    val colors = OrbitusTheme.colors
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.bodyMedium,
            color = colors.textSecondary
        )
        Text(
            text = value,
            style = if (monospace) {
                MaterialTheme.typography.bodySmall.copy(fontFamily = JetBrainsMonoFontFamily)
            } else {
                MaterialTheme.typography.labelLarge
            },
            color = colors.textPrimary,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}

fun formatCurrency(amount: Double, symbol: String = "₹"): String {
    val formatter = NumberFormat.getNumberInstance(Locale.US).apply {
        maximumFractionDigits = if (amount % 1.0 == 0.0) 0 else 2
        minimumFractionDigits = 0
    }
    return "$symbol${formatter.format(amount)}"
}

fun formatCompactCurrency(amount: Double, symbol: String = "₹"): String {
    val abs = kotlin.math.abs(amount)
    val sign = if (amount < 0) "-" else ""
    return when {
        symbol == "₹" && abs >= 10_000_000 ->
            "$sign$symbol${String.format(Locale.US, "%.2f", abs / 10_000_000.0)}Cr"
        symbol == "₹" && abs >= 100_000 ->
            "$sign$symbol${String.format(Locale.US, "%.2f", abs / 100_000.0)}L"
        abs >= 1_000_000 ->
            "$sign$symbol${String.format(Locale.US, "%.2f", abs / 1_000_000.0)}M"
        abs >= 10_000 ->
            "$sign$symbol${String.format(Locale.US, "%.1f", abs / 1_000.0)}K"
        else -> formatCurrency(amount, symbol)
    }
}
