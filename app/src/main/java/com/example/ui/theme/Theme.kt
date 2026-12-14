package com.example.ui.theme

import androidx.compose.animation.animateColorAsState
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

/**
 * Unified 1:1 design token contract across Light Mode (Warm Editorial Parchment)
 * and Dark Mode (Deep Obsidian). All shared UI and dashboards read exclusively
 * from these tokens so both themes share identical geometry and coordinates.
 */
@Immutable
data class OrbitusColors(
    val isDark: Boolean,
    val bgCanvas: Color,
    val bgSurface: Color,
    val bgSurfaceSubtle: Color,
    val borderHairline: Color,
    val textPrimary: Color,
    val textSecondary: Color,
    val accentPrimary: Color,
    val accentViolet: Color,
    val accentEmerald: Color,
    val accentAmber: Color,
    val accentCoral: Color
)

private val LightOrbitusColors = OrbitusColors(
    isDark = false,
    bgCanvas = LightBgCanvas,
    bgSurface = LightBgSurface,
    bgSurfaceSubtle = LightBgSurfaceSubtle,
    borderHairline = LightBorderHairline,
    textPrimary = LightTextPrimary,
    textSecondary = LightTextSecondary,
    accentPrimary = LightAccentPrimary,
    accentViolet = LightAccentViolet,
    accentEmerald = LightAccentEmerald,
    accentAmber = LightAccentAmber,
    accentCoral = LightAccentCoral
)

private val DarkOrbitusColors = OrbitusColors(
    isDark = true,
    bgCanvas = DarkBgCanvas,
    bgSurface = DarkBgSurface,
    bgSurfaceSubtle = DarkBgSurfaceSubtle,
    borderHairline = DarkBorderHairline,
    textPrimary = DarkTextPrimary,
    textSecondary = DarkTextSecondary,
    accentPrimary = DarkAccentPrimary,
    accentViolet = DarkAccentViolet,
    accentEmerald = DarkAccentEmerald,
    accentAmber = DarkAccentAmber,
    accentCoral = DarkAccentCoral
)

val LocalOrbitusPalette = staticCompositionLocalOf { LightOrbitusColors }

object OrbitusTheme {
    val colors: OrbitusColors
        @Composable get() = LocalOrbitusPalette.current
}

/**
 * Semantic compatibility bridge for secondary role screens (Teacher, Reception,
 * Accountant, Driver, OrbAI) mapped directly to the unified editorial palette.
 */
@Immutable
data class OrbitusSemanticColors(
    val isDark: Boolean,
    val success: Color,
    val successContainer: Color,
    val onSuccessContainer: Color,
    val warning: Color,
    val warningContainer: Color,
    val onWarningContainer: Color,
    val danger: Color,
    val dangerContainer: Color,
    val onDangerContainer: Color,
    val info: Color,
    val infoContainer: Color,
    val onInfoContainer: Color,
    val cardBorder: Color,
    val glowCyan: Color,
    val glowIndigo: Color,
    val broadcastSurface: Color,
    val broadcastBorder: Color,
    val editorialIndigo: Color,
    val editorialAmber: Color,
    val editorialAmberSoft: Color,
    val editorialEmerald: Color,
    val editorialEmeraldSoft: Color,
    val editorialCoral: Color,
    val editorialSlate: Color,
    val shimmerBase: Color,
    val shimmerHighlight: Color,
    val heroDarkSurface: Color
)

private val LightSemanticColors = OrbitusSemanticColors(
    isDark = false,
    success = LightAccentEmerald,
    successContainer = Color(0xFFDCFCE7),
    onSuccessContainer = Color(0xFF14532D),
    warning = LightAccentAmber,
    warningContainer = Color(0xFFFEF3C7),
    onWarningContainer = Color(0xFF78350F),
    danger = LightAccentCoral,
    dangerContainer = Color(0xFFFEE2E2),
    onDangerContainer = Color(0xFF991B1B),
    info = LightAccentPrimary,
    infoContainer = Color(0xFFE0E7FF),
    onInfoContainer = Color(0xFF1E1B4B),
    cardBorder = LightBorderHairline,
    glowCyan = LightAccentPrimary,
    glowIndigo = LightAccentPrimary,
    broadcastSurface = LightBgSurfaceSubtle,
    broadcastBorder = LightBorderHairline,
    editorialIndigo = LightAccentPrimary,
    editorialAmber = LightAccentAmber,
    editorialAmberSoft = Color(0xFFFEF3C7),
    editorialEmerald = LightAccentEmerald,
    editorialEmeraldSoft = Color(0xFFDCFCE7),
    editorialCoral = LightAccentCoral,
    editorialSlate = LightTextSecondary,
    shimmerBase = LightBorderHairline,
    shimmerHighlight = LightBgSurfaceSubtle,
    heroDarkSurface = DarkBgSurface
)

private val DarkSemanticColors = OrbitusSemanticColors(
    isDark = true,
    success = DarkAccentEmerald,
    successContainer = Color(0xFF0E2A22),
    onSuccessContainer = DarkAccentEmerald,
    warning = DarkAccentAmber,
    warningContainer = Color(0xFF2B2110),
    onWarningContainer = DarkAccentAmber,
    danger = DarkAccentCoral,
    dangerContainer = Color(0xFF33181C),
    onDangerContainer = DarkAccentCoral,
    info = DarkAccentPrimary,
    infoContainer = Color(0xFF112636),
    onInfoContainer = DarkAccentPrimary,
    cardBorder = DarkBorderHairline,
    glowCyan = DarkAccentPrimary,
    glowIndigo = DarkAccentPrimary,
    broadcastSurface = DarkBgSurfaceSubtle,
    broadcastBorder = DarkBorderHairline,
    editorialIndigo = DarkAccentPrimary,
    editorialAmber = DarkAccentAmber,
    editorialAmberSoft = Color(0xFF2B2110),
    editorialEmerald = DarkAccentEmerald,
    editorialEmeraldSoft = Color(0xFF0E2A22),
    editorialCoral = DarkAccentCoral,
    editorialSlate = DarkTextSecondary,
    shimmerBase = DarkBgSurfaceSubtle,
    shimmerHighlight = DarkBorderHairline,
    heroDarkSurface = DarkBgSurface
)

val LocalOrbitusColors = staticCompositionLocalOf { LightSemanticColors }

private val OrbitusLightColorScheme = lightColorScheme(
    primary = LightAccentPrimary,
    onPrimary = PureWhite,
    primaryContainer = Color(0xFFE0E7FF),
    onPrimaryContainer = Color(0xFF1E1B4B),
    secondary = LightTextPrimary,
    onSecondary = PureWhite,
    secondaryContainer = LightBgSurfaceSubtle,
    onSecondaryContainer = LightTextPrimary,
    tertiary = LightAccentEmerald,
    onTertiary = PureWhite,
    tertiaryContainer = Color(0xFFDCFCE7),
    onTertiaryContainer = Color(0xFF14532D),
    background = LightBgCanvas,
    onBackground = LightTextPrimary,
    surface = LightBgSurface,
    onSurface = LightTextPrimary,
    surfaceVariant = LightBgSurfaceSubtle,
    onSurfaceVariant = LightTextSecondary,
    surfaceContainerLowest = LightBgSurface,
    surfaceContainerLow = LightBgCanvas,
    surfaceContainer = LightBgSurfaceSubtle,
    surfaceContainerHigh = LightBorderHairline,
    outline = LightBorderHairline,
    outlineVariant = LightBorderHairline,
    error = LightAccentCoral,
    onError = PureWhite,
    errorContainer = Color(0xFFFEE2E2),
    onErrorContainer = Color(0xFF991B1B)
)

private val OrbitusDarkColorScheme = darkColorScheme(
    primary = DarkAccentPrimary,
    onPrimary = PureWhite,
    primaryContainer = Color(0xFF1F2347),
    onPrimaryContainer = DarkTextPrimary,
    secondary = DarkTextPrimary,
    onSecondary = DarkBgCanvas,
    secondaryContainer = DarkBgSurfaceSubtle,
    onSecondaryContainer = DarkTextPrimary,
    tertiary = DarkAccentEmerald,
    onTertiary = DarkBgCanvas,
    tertiaryContainer = Color(0xFF0E2A22),
    onTertiaryContainer = DarkAccentEmerald,
    background = DarkBgCanvas,
    onBackground = DarkTextPrimary,
    surface = DarkBgSurface,
    onSurface = DarkTextPrimary,
    surfaceVariant = DarkBgSurfaceSubtle,
    onSurfaceVariant = DarkTextSecondary,
    surfaceContainerLowest = DarkBgCanvas,
    surfaceContainerLow = DarkBgCanvas,
    surfaceContainer = DarkBgSurface,
    surfaceContainerHigh = DarkBgSurfaceSubtle,
    outline = DarkBorderHairline,
    outlineVariant = DarkBorderHairline,
    error = DarkAccentCoral,
    onError = PureWhite,
    errorContainer = Color(0xFF33181C),
    onErrorContainer = DarkAccentCoral
)

private val OrbitusShapes = Shapes(
    extraSmall = RoundedCornerShape(8.dp),
    small = RoundedCornerShape(10.dp),
    medium = RoundedCornerShape(12.dp),
    large = RoundedCornerShape(16.dp),
    extraLarge = RoundedCornerShape(24.dp)
)

object OrbitusThemeExtras {
    val semantic: OrbitusSemanticColors
        @Composable get() = LocalOrbitusColors.current
}

@Composable
fun OrbitusTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    val targetPalette = if (darkTheme) DarkOrbitusColors else LightOrbitusColors
    val bgCanvas by androidx.compose.animation.animateColorAsState(
        targetValue = targetPalette.bgCanvas,
        animationSpec = OrbitusMotion.ThemeColorSpec,
        label = "theme_bg_canvas"
    )
    val bgSurface by androidx.compose.animation.animateColorAsState(
        targetValue = targetPalette.bgSurface,
        animationSpec = OrbitusMotion.ThemeColorSpec,
        label = "theme_bg_surface"
    )
    val bgSurfaceSubtle by androidx.compose.animation.animateColorAsState(
        targetValue = targetPalette.bgSurfaceSubtle,
        animationSpec = OrbitusMotion.ThemeColorSpec,
        label = "theme_bg_surface_subtle"
    )
    val borderHairline by androidx.compose.animation.animateColorAsState(
        targetValue = targetPalette.borderHairline,
        animationSpec = OrbitusMotion.ThemeColorSpec,
        label = "theme_border_hairline"
    )
    val textPrimary by androidx.compose.animation.animateColorAsState(
        targetValue = targetPalette.textPrimary,
        animationSpec = OrbitusMotion.ThemeColorSpec,
        label = "theme_text_primary"
    )
    val textSecondary by androidx.compose.animation.animateColorAsState(
        targetValue = targetPalette.textSecondary,
        animationSpec = OrbitusMotion.ThemeColorSpec,
        label = "theme_text_secondary"
    )
    val accentPrimary by androidx.compose.animation.animateColorAsState(
        targetValue = targetPalette.accentPrimary,
        animationSpec = OrbitusMotion.ThemeColorSpec,
        label = "theme_accent_primary"
    )
    val accentViolet by androidx.compose.animation.animateColorAsState(
        targetValue = targetPalette.accentViolet,
        animationSpec = OrbitusMotion.ThemeColorSpec,
        label = "theme_accent_violet"
    )
    val accentEmerald by androidx.compose.animation.animateColorAsState(
        targetValue = targetPalette.accentEmerald,
        animationSpec = OrbitusMotion.ThemeColorSpec,
        label = "theme_accent_emerald"
    )
    val accentAmber by androidx.compose.animation.animateColorAsState(
        targetValue = targetPalette.accentAmber,
        animationSpec = OrbitusMotion.ThemeColorSpec,
        label = "theme_accent_amber"
    )
    val accentCoral by androidx.compose.animation.animateColorAsState(
        targetValue = targetPalette.accentCoral,
        animationSpec = OrbitusMotion.ThemeColorSpec,
        label = "theme_accent_coral"
    )

    val animatedPalette = OrbitusColors(
        isDark = darkTheme,
        bgCanvas = bgCanvas,
        bgSurface = bgSurface,
        bgSurfaceSubtle = bgSurfaceSubtle,
        borderHairline = borderHairline,
        textPrimary = textPrimary,
        textSecondary = textSecondary,
        accentPrimary = accentPrimary,
        accentViolet = accentViolet,
        accentEmerald = accentEmerald,
        accentAmber = accentAmber,
        accentCoral = accentCoral
    )

    val baseScheme = if (darkTheme) OrbitusDarkColorScheme else OrbitusLightColorScheme
    val animatedColorScheme = baseScheme.copy(
        primary = accentPrimary,
        tertiary = accentEmerald,
        background = bgCanvas,
        onBackground = textPrimary,
        surface = bgSurface,
        onSurface = textPrimary,
        surfaceVariant = bgSurfaceSubtle,
        onSurfaceVariant = textSecondary,
        outline = borderHairline,
        outlineVariant = borderHairline,
        error = accentCoral
    )
    val semanticColors = if (darkTheme) DarkSemanticColors else LightSemanticColors

    val view = androidx.compose.ui.platform.LocalView.current
    if (!view.isInEditMode) {
        androidx.compose.runtime.SideEffect {
            val window = (view.context as? android.app.Activity)?.window ?: return@SideEffect
            val insetsController = androidx.core.view.WindowCompat.getInsetsController(window, view)
            insetsController.isAppearanceLightStatusBars = !darkTheme
            insetsController.isAppearanceLightNavigationBars = !darkTheme
        }
    }

    CompositionLocalProvider(
        LocalOrbitusPalette provides animatedPalette,
        LocalOrbitusColors provides semanticColors
    ) {
        MaterialTheme(
            colorScheme = animatedColorScheme,
            typography = Typography,
            shapes = OrbitusShapes,
            content = content
        )
    }
}

@Composable
fun MyApplicationTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    OrbitusTheme(darkTheme = darkTheme, content = content)
}
