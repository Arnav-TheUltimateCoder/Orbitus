package com.example.ui.screens

import android.content.Intent
import android.net.Uri
import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.Email
import androidx.compose.material.icons.outlined.Groups
import androidx.compose.material.icons.outlined.Key
import androidx.compose.material.icons.outlined.MenuBook
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material.icons.outlined.School
import androidx.compose.material.icons.outlined.Shield
import androidx.compose.material.icons.outlined.Visibility
import androidx.compose.material.icons.outlined.VisibilityOff
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.data.config.OrbitusConfig
import com.example.ui.components.OrbitusOrbitalLoader
import com.example.ui.theme.DarkAccentCoral
import com.example.ui.theme.DarkAccentEmerald
import com.example.ui.theme.DarkAccentPrimary
import com.example.ui.theme.InterFontFamily
import com.example.ui.theme.OrbitusMotion
import com.example.ui.theme.PlusJakartaFontFamily
import com.example.ui.theme.bounceClick
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.roundToInt

private val LoginBgBase = Color(0xFF0A0D14)
private val LoginFieldBg = Color(0xFF131723)
private val LoginFieldBorder = Color(0xFF283044)
private val LoginFocusViolet = Color(0xFF7B4DFF)
private val LoginMutedText = Color(0xFF8C95A8)
private val LoginLabelText = Color(0xFFE5EAF4)
private val LoginDividerColor = Color(0xFF1E2436)
private val LoginPillBg = Color(0xFF151926)
private val LoginCtaBlue = Color(0xFF4254FF)
private val LoginCtaViolet = Color(0xFF8A3DFF)
private val LoginStrongEmerald = DarkAccentEmerald
private val LoginGoldAccent = Color(0xFFEAB308)

private enum class AuthScreenMode {
    LOGIN,
    ACTIVATE,
    EMAIL_OTP
}

private data class SandboxDemoAccount(
    val label: String,
    val email: String,
    val icon: ImageVector,
    val testTag: String
)

private val PilotSandboxAccounts = listOf(
    SandboxDemoAccount("Admin", "admin@pilot.orbitus.study", Icons.Outlined.Shield, "sandbox_demo_admin"),
    SandboxDemoAccount("Teacher", "teacher@pilot.orbitus.study", Icons.Outlined.MenuBook, "sandbox_demo_teacher"),
    SandboxDemoAccount("Parent", "parent@pilot.orbitus.study", Icons.Outlined.Groups, "sandbox_demo_parent"),
    SandboxDemoAccount("Student", "student@pilot.orbitus.study", Icons.Outlined.School, "sandbox_demo_student")
)

private enum class PasswordStrength(val label: String, val bars: Int, val color: Color) {
    WEAK("Weak", 1, DarkAccentCoral),
    FAIR("Fair", 2, Color(0xFFFBBF24)),
    STRONG("Strong", 3, LoginStrongEmerald)
}

private fun evaluatePasswordStrength(pw: String): PasswordStrength {
    var score = 0
    if (pw.length >= 6) score++
    if (pw.length >= 10) score++
    if (pw.any { it.isDigit() } && pw.any { it.isUpperCase() || !it.isLetterOrDigit() }) score++
    return when {
        score >= 3 -> PasswordStrength.STRONG
        score == 2 -> PasswordStrength.FAIR
        else -> PasswordStrength.WEAK
    }
}

@Composable
fun LoginScreen(
    isLoading: Boolean,
    activeOAuthProvider: String?,
    otpSentToEmail: String?,
    otpVerifiedSuccess: Boolean,
    otpErrorTick: Int,
    errorMessage: String?,
    animateEntrance: Boolean = true,
    showDockedHeaderLogo: Boolean = true,
    onHeaderLogoPositioned: (Rect) -> Unit = {},
    onGoogleNativeSignIn: () -> Unit,
    onOAuthSignIn: (provider: String) -> String?,
    onPasswordSignIn: (email: String, password: String) -> Unit,
    onActivateAccount: (email: String, fullName: String, password: String) -> Unit,
    onSendOtp: (email: String) -> Unit,
    onVerifyOtp: (email: String, otp: String) -> Unit,
    onResetOtp: () -> Unit,
    onSandboxDemoSignIn: (email: String) -> Unit
) {
    val context = LocalContext.current
    val density = LocalDensity.current
    var authMode by remember { mutableStateOf(AuthScreenMode.LOGIN) }
    var email by remember { mutableStateOf("") }
    var fullName by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var passwordVisible by remember { mutableStateOf(false) }
    var otpCode by remember { mutableStateOf("") }
    var localValidationError by remember { mutableStateOf<String?>(null) }
    var localErrorTick by remember { mutableIntStateOf(0) }

    // If backend/ViewModel enters OTP sent state (e.g., after Activate Account), show Email OTP screen
    LaunchedEffect(otpSentToEmail) {
        if (!otpSentToEmail.isNullOrBlank()) {
            authMode = AuthScreenMode.EMAIL_OTP
        }
    }

    BackHandler(enabled = authMode != AuthScreenMode.LOGIN) {
        if (authMode == AuthScreenMode.EMAIL_OTP) {
            otpCode = ""
            onResetOtp()
        }
        localValidationError = null
        authMode = AuthScreenMode.LOGIN
    }

    // Choreographed 35ms staggered cascade behind the docking logo
    val badgeProgress = remember { Animatable(0f) }
    val heroProgress = remember { Animatable(0f) }
    val titleProgress = remember { Animatable(0f) }
    val fieldsProgress = remember { Animatable(0f) }
    val actionsProgress = remember { Animatable(0f) }

    LaunchedEffect(animateEntrance) {
        if (animateEntrance) {
            coroutineScope {
                launch {
                    badgeProgress.animateTo(
                        targetValue = 1f,
                        animationSpec = tween(durationMillis = 260, easing = FastOutSlowInEasing)
                    )
                }
                // 1. 3D student illustration card (0ms offset, 0.96f -> 1.0f scale + 14.dp rise)
                launch {
                    heroProgress.animateTo(
                        targetValue = 1f,
                        animationSpec = tween(durationMillis = 300, easing = FastOutSlowInEasing)
                    )
                }
                // 2. Welcome Back! title & subtitle (35ms stagger)
                launch {
                    delay(35L)
                    titleProgress.animateTo(
                        targetValue = 1f,
                        animationSpec = tween(durationMillis = 280, easing = FastOutSlowInEasing)
                    )
                }
                // 3. School Official Email & Password fields (70ms stagger)
                launch {
                    delay(70L)
                    fieldsProgress.animateTo(
                        targetValue = 1f,
                        animationSpec = tween(durationMillis = 280, easing = FastOutSlowInEasing)
                    )
                }
                // 4. Sign In button, Google/Microsoft OAuth, and Explore Sandbox Demo footer (105ms stagger)
                launch {
                    delay(105L)
                    actionsProgress.animateTo(
                        targetValue = 1f,
                        animationSpec = tween(durationMillis = 280, easing = FastOutSlowInEasing)
                    )
                }
            }
        }
    }

    val badgeSlidePx = with(density) { (-10.dp * (1f - badgeProgress.value)).toPx() }
    val cascadeRiseDistancePx = with(density) { 14.dp.toPx() }

    val displayedError = errorMessage ?: localValidationError
    val passwordStrength = remember(password) { evaluatePasswordStrength(password) }
    val combinedOtpErrorTick = otpErrorTick + localErrorTick

    val inputColors = OutlinedTextFieldDefaults.colors(
        focusedContainerColor = LoginFieldBg,
        unfocusedContainerColor = LoginFieldBg,
        disabledContainerColor = LoginFieldBg.copy(alpha = 0.72f),
        focusedBorderColor = LoginFocusViolet,
        unfocusedBorderColor = LoginFieldBorder,
        focusedTextColor = Color.White,
        unfocusedTextColor = Color.White,
        focusedPlaceholderColor = LoginMutedText,
        unfocusedPlaceholderColor = LoginMutedText,
        focusedLeadingIconColor = LoginFocusViolet,
        unfocusedLeadingIconColor = LoginMutedText,
        focusedTrailingIconColor = Color.White,
        unfocusedTrailingIconColor = LoginMutedText,
        cursorColor = LoginFocusViolet
    )

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(LoginBgBase)
            .drawBehind {
                drawCircle(
                    brush = Brush.radialGradient(
                        colors = listOf(Color(0xFF4C2A6A).copy(alpha = 0.34f), Color.Transparent),
                        center = Offset(size.width * 0.78f, size.height * 0.22f),
                        radius = size.width * 0.78f
                    ),
                    center = Offset(size.width * 0.78f, size.height * 0.22f),
                    radius = size.width * 0.78f
                )
                drawCircle(
                    brush = Brush.radialGradient(
                        colors = listOf(Color(0xFF282468).copy(alpha = 0.32f), Color.Transparent),
                        center = Offset(size.width * 0.16f, size.height * 0.32f),
                        radius = size.width * 0.70f
                    ),
                    center = Offset(size.width * 0.16f, size.height * 0.32f),
                    radius = size.width * 0.70f
                )
                drawCircle(
                    brush = Brush.radialGradient(
                        colors = listOf(Color(0xFF341C58).copy(alpha = 0.22f), Color.Transparent),
                        center = Offset(size.width * 0.18f, size.height * 0.88f),
                        radius = size.width * 0.65f
                    ),
                    center = Offset(size.width * 0.18f, size.height * 0.88f),
                    radius = size.width * 0.65f
                )
            }
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .statusBarsPadding()
                .imePadding()
                .navigationBarsPadding()
                .verticalScroll(rememberScrollState()),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            // 1. Pinned Top Header Row: 36.dp Circular Logo Slot (x=16.dp, y=16.dp) + sliding SCHOOL PORTAL Pill
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Image(
                    painter = painterResource(id = R.drawable.ic_orbitus_logo),
                    contentDescription = "Orbitus Logo",
                    contentScale = ContentScale.Crop,
                    modifier = Modifier
                        .size(36.dp)
                        .onGloballyPositioned { coords ->
                            onHeaderLogoPositioned(coords.boundsInRoot())
                        }
                        .graphicsLayer { alpha = if (showDockedHeaderLogo) 1f else 0f }
                        .clip(CircleShape)
                        .border(1.dp, Color(0xFF35405A), CircleShape)
                        .testTag("login_header_logo")
                )
                Surface(
                    shape = RoundedCornerShape(999.dp),
                    color = LoginPillBg,
                    border = BorderStroke(1.dp, LoginFieldBorder),
                    modifier = Modifier
                        .graphicsLayer {
                            alpha = badgeProgress.value
                            translationX = badgeSlidePx
                        }
                        .testTag("login_school_portal_badge")
                ) {
                    Text(
                        text = "SCHOOL PORTAL",
                        fontFamily = PlusJakartaFontFamily,
                        fontWeight = FontWeight.Medium,
                        fontSize = 11.sp,
                        letterSpacing = 1.4.sp,
                        color = Color(0xFFD0D7E6),
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 7.dp)
                    )
                }
            }

            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .widthIn(max = 440.dp)
                    .padding(horizontal = 24.dp, vertical = 4.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                // 2. Pinned 3D Campus Hero Illustration (0ms cascade offset, 0.96f -> 1.0f scale + 14.dp rise)
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(max = 206.dp)
                        .aspectRatio(920f / 488f)
                        .graphicsLayer {
                            val p = heroProgress.value
                            alpha = p
                            translationY = cascadeRiseDistancePx * (1f - p)
                            val s = 0.96f + 0.04f * p
                            scaleX = s
                            scaleY = s
                        }
                        .clip(RoundedCornerShape(20.dp)),
                    contentAlignment = Alignment.Center
                ) {
                    Image(
                        painter = painterResource(id = R.drawable.img_login_student_hero),
                        contentDescription = "Student reading illustration",
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .fillMaxSize()
                            .clip(RoundedCornerShape(20.dp))
                            .graphicsLayer {
                                scaleX = 1.07f
                                scaleY = 1.07f
                            }
                    )
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(
                                Brush.verticalGradient(
                                    0.0f to LoginBgBase.copy(alpha = 0.72f),
                                    0.14f to Color.Transparent,
                                    0.84f to Color.Transparent,
                                    1.0f to LoginBgBase.copy(alpha = 0.88f)
                                )
                            )
                    )
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(
                                Brush.horizontalGradient(
                                    0.0f to LoginBgBase.copy(alpha = 0.76f),
                                    0.09f to Color.Transparent,
                                    0.91f to Color.Transparent,
                                    1.0f to LoginBgBase.copy(alpha = 0.72f)
                                )
                            )
                    )
                }

                Spacer(modifier = Modifier.height(14.dp))

                // 3. Animated Form Container (smooth spring height + directional slide transitions)
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .animateContentSize(animationSpec = OrbitusMotion.ContainerSizeSpring),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    AnimatedContent(
                        targetState = authMode,
                        transitionSpec = {
                            when {
                                targetState == AuthScreenMode.EMAIL_OTP -> {
                                    (slideInVertically(
                                        animationSpec = tween(OrbitusMotion.OtpSheetEnterMs, easing = FastOutSlowInEasing),
                                        initialOffsetY = { it / 5 }
                                    ) + fadeIn(tween(OrbitusMotion.OtpSheetEnterMs)))
                                        .togetherWith(
                                            slideOutVertically(
                                                animationSpec = tween(180),
                                                targetOffsetY = { -it / 8 }
                                            ) + fadeOut(tween(160))
                                        )
                                }
                                initialState == AuthScreenMode.EMAIL_OTP -> {
                                    (slideInVertically(
                                        animationSpec = tween(OrbitusMotion.OtpSheetEnterMs, easing = FastOutSlowInEasing),
                                        initialOffsetY = { -it / 6 }
                                    ) + fadeIn(tween(OrbitusMotion.OtpSheetEnterMs)))
                                        .togetherWith(
                                            slideOutVertically(
                                                animationSpec = tween(180),
                                                targetOffsetY = { it / 5 }
                                            ) + fadeOut(tween(160))
                                        )
                                }
                                targetState == AuthScreenMode.ACTIVATE -> {
                                    (slideInHorizontally(
                                        animationSpec = tween(OrbitusMotion.AuthCrossSlideMs, easing = FastOutSlowInEasing),
                                        initialOffsetX = { it / 3 }
                                    ) + fadeIn(tween(OrbitusMotion.AuthCrossSlideMs)))
                                        .togetherWith(
                                            slideOutHorizontally(
                                                animationSpec = tween(OrbitusMotion.AuthCrossSlideMs, easing = FastOutSlowInEasing),
                                                targetOffsetX = { -it / 3 }
                                            ) + fadeOut(tween(180))
                                        )
                                }
                                else -> {
                                    (slideInHorizontally(
                                        animationSpec = tween(OrbitusMotion.AuthCrossSlideMs, easing = FastOutSlowInEasing),
                                        initialOffsetX = { -it / 3 }
                                    ) + fadeIn(tween(OrbitusMotion.AuthCrossSlideMs)))
                                        .togetherWith(
                                            slideOutHorizontally(
                                                animationSpec = tween(OrbitusMotion.AuthCrossSlideMs, easing = FastOutSlowInEasing),
                                                targetOffsetX = { it / 3 }
                                            ) + fadeOut(tween(180))
                                        )
                                }
                            }
                        },
                        label = "auth_mode_cross_slide"
                    ) { mode ->
                        when (mode) {
                            AuthScreenMode.LOGIN -> {
                                LoginFormSection(
                                    email = email,
                                    onEmailChange = {
                                        email = it
                                        localValidationError = null
                                    },
                                    password = password,
                                    onPasswordChange = {
                                        password = it
                                        localValidationError = null
                                    },
                                    passwordVisible = passwordVisible,
                                    onTogglePasswordVisible = { passwordVisible = !passwordVisible },
                                    passwordStrength = passwordStrength,
                                    isLoading = isLoading,
                                    activeOAuthProvider = activeOAuthProvider,
                                    inputColors = inputColors,
                                    titleProgress = titleProgress.value,
                                    fieldsProgress = fieldsProgress.value,
                                    actionsProgress = actionsProgress.value,
                                    cascadeRisePx = cascadeRiseDistancePx,
                                    onSubmit = {
                                        if (email.isBlank() || password.isBlank()) {
                                            localValidationError = "Please enter your school email and password."
                                        } else {
                                            localValidationError = null
                                            onPasswordSignIn(email, password)
                                        }
                                    },
                                    onOpenOtp = {
                                        localValidationError = null
                                        otpCode = ""
                                        onResetOtp()
                                        authMode = AuthScreenMode.EMAIL_OTP
                                    }
                                )
                            }

                            AuthScreenMode.ACTIVATE -> {
                                ActivateAccountSection(
                                    email = email,
                                    onEmailChange = {
                                        email = it
                                        localValidationError = null
                                    },
                                    fullName = fullName,
                                    onFullNameChange = {
                                        fullName = it
                                        localValidationError = null
                                    },
                                    password = password,
                                    onPasswordChange = {
                                        password = it
                                        localValidationError = null
                                    },
                                    passwordVisible = passwordVisible,
                                    onTogglePasswordVisible = { passwordVisible = !passwordVisible },
                                    passwordStrength = passwordStrength,
                                    isLoading = isLoading,
                                    inputColors = inputColors,
                                    onSubmit = {
                                        if (email.isBlank() || !email.contains("@") || fullName.isBlank() || password.length < 6) {
                                            localValidationError = "Enter a valid school email, full name, and 6+ character password."
                                        } else {
                                            localValidationError = null
                                            onActivateAccount(email, fullName, password)
                                        }
                                    }
                                )
                            }

                            AuthScreenMode.EMAIL_OTP -> {
                                EmailOtpVerificationSection(
                                    email = email,
                                    onEmailChange = {
                                        email = it
                                        localValidationError = null
                                    },
                                    otpSentToEmail = otpSentToEmail,
                                    otpCode = otpCode,
                                    onOtpCodeChange = { next ->
                                        otpCode = next
                                        localValidationError = null
                                        if (next.length == 6 && !otpSentToEmail.isNullOrBlank() && !isLoading) {
                                            onVerifyOtp(otpSentToEmail, next)
                                        }
                                    },
                                    otpVerifiedSuccess = otpVerifiedSuccess,
                                    otpErrorTick = combinedOtpErrorTick,
                                    isLoading = isLoading,
                                    inputColors = inputColors,
                                    onSendCode = {
                                        if (!email.contains("@")) {
                                            localValidationError = "Please enter a valid school email address."
                                        } else {
                                            localValidationError = null
                                            otpCode = ""
                                            onSendOtp(email)
                                        }
                                    },
                                    onResendCode = { targetEmail ->
                                        localValidationError = null
                                        otpCode = ""
                                        onSendOtp(targetEmail)
                                    },
                                    onEditEmail = {
                                        otpCode = ""
                                        localValidationError = null
                                        onResetOtp()
                                    },
                                    onVerifyCode = { targetEmail ->
                                        if (otpCode.length < 6) {
                                            localValidationError = "Enter all 6 digits sent to your school email."
                                            localErrorTick++
                                        } else {
                                            localValidationError = null
                                            onVerifyOtp(targetEmail, otpCode)
                                        }
                                    },
                                    onBackToPassword = {
                                        otpCode = ""
                                        localValidationError = null
                                        onResetOtp()
                                        authMode = AuthScreenMode.LOGIN
                                    }
                                )
                            }
                        }
                    }

                    AnimatedVisibility(visible = !displayedError.isNullOrBlank()) {
                        Surface(
                            color = Color(0xFF33181C),
                            shape = RoundedCornerShape(12.dp),
                            border = BorderStroke(1.dp, Color(0xFF7F1D1D)),
                            modifier = Modifier.padding(top = 12.dp)
                        ) {
                            Text(
                                text = displayedError.orEmpty(),
                                style = MaterialTheme.typography.bodySmall,
                                color = Color(0xFFFCA5A5),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(12.dp)
                            )
                        }
                    }
                }

                // OAuth & Sandbox section shown on Login and Activate screens (105ms cascade offset)
                AnimatedVisibility(visible = authMode != AuthScreenMode.EMAIL_OTP) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .graphicsLayer {
                                val p = actionsProgress.value
                                alpha = p
                                translationY = cascadeRiseDistancePx * (1f - p)
                            },
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Spacer(modifier = Modifier.height(16.dp))

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            HorizontalDivider(modifier = Modifier.weight(1f), color = LoginDividerColor)
                            Text(
                                text = if (authMode == AuthScreenMode.ACTIVATE) "Or sign up with" else "Or sign in with",
                                fontFamily = InterFontFamily,
                                fontWeight = FontWeight.Normal,
                                fontSize = 12.sp,
                                color = LoginMutedText
                            )
                            HorizontalDivider(modifier = Modifier.weight(1f), color = LoginDividerColor)
                        }

                        Spacer(modifier = Modifier.height(14.dp))

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            OAuthProviderButton(
                                label = "Google",
                                isLoading = isLoading && activeOAuthProvider == "google",
                                enabled = !isLoading,
                                icon = { GoogleBrandMark(modifier = Modifier.size(18.dp)) },
                                onClick = {
                                    localValidationError = null
                                    onGoogleNativeSignIn()
                                },
                                modifier = Modifier
                                    .weight(1f)
                                    .testTag("oauth_google_button")
                            )
                            OAuthProviderButton(
                                label = "Microsoft",
                                isLoading = isLoading && activeOAuthProvider == "azure",
                                enabled = !isLoading,
                                icon = { MicrosoftBrandMark(modifier = Modifier.size(17.dp)) },
                                onClick = {
                                    localValidationError = null
                                    val url = onOAuthSignIn("azure")
                                    if (url != null && OrbitusConfig.isSafeExternalUrl(url)) {
                                        runCatching {
                                            context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
                                        }
                                    }
                                },
                                modifier = Modifier
                                    .weight(1f)
                                    .testTag("oauth_microsoft_button")
                            )
                        }

                        if (OrbitusConfig.isDevMode && authMode == AuthScreenMode.LOGIN) {
                            Spacer(modifier = Modifier.height(18.dp))
                            Column(
                                modifier = Modifier.fillMaxWidth(),
                                verticalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                Text(
                                    text = "EXPLORE SANDBOX DEMO",
                                    fontFamily = PlusJakartaFontFamily,
                                    fontWeight = FontWeight.SemiBold,
                                    fontSize = 10.sp,
                                    letterSpacing = 1.6.sp,
                                    color = LoginMutedText
                                )
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                                ) {
                                    SandboxRolePillButton(
                                        account = PilotSandboxAccounts[0],
                                        enabled = !isLoading,
                                        onClick = {
                                            email = PilotSandboxAccounts[0].email
                                            localValidationError = null
                                            onSandboxDemoSignIn(PilotSandboxAccounts[0].email)
                                        },
                                        modifier = Modifier.weight(1f)
                                    )
                                    SandboxRolePillButton(
                                        account = PilotSandboxAccounts[1],
                                        enabled = !isLoading,
                                        onClick = {
                                            email = PilotSandboxAccounts[1].email
                                            localValidationError = null
                                            onSandboxDemoSignIn(PilotSandboxAccounts[1].email)
                                        },
                                        modifier = Modifier.weight(1f)
                                    )
                                }
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                                ) {
                                    SandboxRolePillButton(
                                        account = PilotSandboxAccounts[2],
                                        enabled = !isLoading,
                                        onClick = {
                                            email = PilotSandboxAccounts[2].email
                                            localValidationError = null
                                            onSandboxDemoSignIn(PilotSandboxAccounts[2].email)
                                        },
                                        modifier = Modifier.weight(1f)
                                    )
                                    SandboxRolePillButton(
                                        account = PilotSandboxAccounts[3],
                                        enabled = !isLoading,
                                        onClick = {
                                            email = PilotSandboxAccounts[3].email
                                            localValidationError = null
                                            onSandboxDemoSignIn(PilotSandboxAccounts[3].email)
                                        },
                                        modifier = Modifier.weight(1f)
                                    )
                                }
                            }
                        }

                        Spacer(modifier = Modifier.height(18.dp))

                        // Toggle between Login <-> Activate Account
                        Text(
                            text = buildAnnotatedString {
                                if (authMode == AuthScreenMode.LOGIN) {
                                    withStyle(SpanStyle(color = LoginMutedText)) {
                                        append("First time at your school? ")
                                    }
                                    withStyle(
                                        SpanStyle(
                                            color = Color(0xFFD5DDF0),
                                            fontWeight = FontWeight.Medium,
                                            textDecoration = TextDecoration.Underline
                                        )
                                    ) {
                                        append("Activate Account")
                                    }
                                } else {
                                    withStyle(SpanStyle(color = LoginMutedText)) {
                                        append("Already have an account? ")
                                    }
                                    withStyle(
                                        SpanStyle(
                                            color = Color(0xFFD5DDF0),
                                            fontWeight = FontWeight.Medium,
                                            textDecoration = TextDecoration.Underline
                                        )
                                    ) {
                                        append("Sign in")
                                    }
                                }
                            },
                            fontFamily = InterFontFamily,
                            fontSize = 13.sp,
                            modifier = Modifier
                                .clip(RoundedCornerShape(8.dp))
                                .bounceClick(enabled = !isLoading) {
                                    localValidationError = null
                                    authMode = if (authMode == AuthScreenMode.LOGIN) {
                                        AuthScreenMode.ACTIVATE
                                    } else {
                                        AuthScreenMode.LOGIN
                                    }
                                }
                                .padding(horizontal = 10.dp, vertical = 6.dp)
                                .testTag("toggle_activate_login_link")
                        )

                        // External School Onboarding link -> https://orbitus.study/register
                        Text(
                            text = "Need to register a new school? ↗",
                            fontFamily = InterFontFamily,
                            fontSize = 12.sp,
                            color = LoginMutedText,
                            modifier = Modifier
                                .clip(RoundedCornerShape(8.dp))
                                .clickable {
                                    val target = OrbitusConfig.registerSchoolUrl
                                    if (OrbitusConfig.isSafeExternalUrl(target)) {
                                        runCatching {
                                            context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(target)))
                                        }
                                    }
                                }
                                .padding(horizontal = 10.dp, vertical = 6.dp)
                                .testTag("register_school_link")
                        )

                        // Privacy Policy & Terms links
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "Privacy Policy",
                                fontFamily = InterFontFamily,
                                fontSize = 11.sp,
                                color = LoginMutedText.copy(alpha = 0.82f),
                                modifier = Modifier
                                    .clip(RoundedCornerShape(6.dp))
                                    .clickable {
                                        val target = OrbitusConfig.privacyPolicyUrl
                                        if (OrbitusConfig.isSafeExternalUrl(target)) {
                                            runCatching {
                                                context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(target)))
                                            }
                                        }
                                    }
                                    .padding(horizontal = 6.dp, vertical = 4.dp)
                                    .testTag("login_privacy_policy_link")
                            )
                            Text(
                                text = "•",
                                fontSize = 11.sp,
                                color = LoginMutedText.copy(alpha = 0.5f)
                            )
                            Text(
                                text = "Terms",
                                fontFamily = InterFontFamily,
                                fontSize = 11.sp,
                                color = LoginMutedText.copy(alpha = 0.82f),
                                modifier = Modifier
                                    .clip(RoundedCornerShape(6.dp))
                                    .clickable {
                                        val target = OrbitusConfig.termsOfServiceUrl
                                        if (OrbitusConfig.isSafeExternalUrl(target)) {
                                            runCatching {
                                                context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(target)))
                                            }
                                        }
                                    }
                                    .padding(horizontal = 6.dp, vertical = 4.dp)
                                    .testTag("login_terms_link")
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(8.dp))
            }
        }
    }
}

@Composable
private fun LoginFormSection(
    email: String,
    onEmailChange: (String) -> Unit,
    password: String,
    onPasswordChange: (String) -> Unit,
    passwordVisible: Boolean,
    onTogglePasswordVisible: () -> Unit,
    passwordStrength: PasswordStrength,
    isLoading: Boolean,
    activeOAuthProvider: String?,
    inputColors: androidx.compose.material3.TextFieldColors,
    titleProgress: Float = 1f,
    fieldsProgress: Float = 1f,
    actionsProgress: Float = 1f,
    cascadeRisePx: Float = 0f,
    onSubmit: () -> Unit,
    onOpenOtp: () -> Unit
) {
    Column(
        modifier = Modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        // Stagger slot 2 (35ms): Welcome Back! title & subtitle
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .graphicsLayer {
                    alpha = titleProgress
                    translationY = cascadeRisePx * (1f - titleProgress)
                },
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = "Welcome Back!",
                fontFamily = PlusJakartaFontFamily,
                fontWeight = FontWeight.Bold,
                fontSize = 30.sp,
                letterSpacing = (-0.5).sp,
                color = Color.White,
                textAlign = TextAlign.Center
            )
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = "Verify your school credentials to continue",
                fontFamily = InterFontFamily,
                fontSize = 13.sp,
                color = LoginMutedText,
                textAlign = TextAlign.Center
            )
        }

        Spacer(modifier = Modifier.height(20.dp))

        // Stagger slot 3 (70ms): School Official Email & Password fields
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .graphicsLayer {
                    alpha = fieldsProgress
                    translationY = cascadeRisePx * (1f - fieldsProgress)
                },
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            LabeledEmailField(
                email = email,
                onEmailChange = onEmailChange,
                enabled = !isLoading,
                imeAction = ImeAction.Next,
                inputColors = inputColors
            )

            Spacer(modifier = Modifier.height(14.dp))

            LabeledPasswordField(
                password = password,
                onPasswordChange = onPasswordChange,
                passwordVisible = passwordVisible,
                onTogglePasswordVisible = onTogglePasswordVisible,
                passwordStrength = passwordStrength,
                enabled = !isLoading,
                inputColors = inputColors,
                onDone = onSubmit
            )
        }

        Spacer(modifier = Modifier.height(18.dp))

        // Stagger slot 4 (105ms): Sign In button & OTP link
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .graphicsLayer {
                    alpha = actionsProgress
                    translationY = cascadeRisePx * (1f - actionsProgress)
                },
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            GradientPrimaryAuthButton(
                text = if (isLoading && activeOAuthProvider == null) "Signing In..." else "Sign In",
                isLoading = isLoading && activeOAuthProvider == null,
                enabled = !isLoading,
                onClick = onSubmit,
                modifier = Modifier.testTag("login_submit_button")
            )

            Spacer(modifier = Modifier.height(10.dp))

            Text(
                text = "Prefer passwordless Email OTP?",
                fontFamily = InterFontFamily,
                fontSize = 12.sp,
                color = LoginMutedText,
                modifier = Modifier
                    .clip(RoundedCornerShape(8.dp))
                    .bounceClick(enabled = !isLoading, onClick = onOpenOtp)
                    .padding(horizontal = 10.dp, vertical = 4.dp)
                    .testTag("toggle_otp_mode_link")
            )
        }
    }
}

@Composable
private fun ActivateAccountSection(
    email: String,
    onEmailChange: (String) -> Unit,
    fullName: String,
    onFullNameChange: (String) -> Unit,
    password: String,
    onPasswordChange: (String) -> Unit,
    passwordVisible: Boolean,
    onTogglePasswordVisible: () -> Unit,
    passwordStrength: PasswordStrength,
    isLoading: Boolean,
    inputColors: androidx.compose.material3.TextFieldColors,
    onSubmit: () -> Unit
) {
    Column(
        modifier = Modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(
            text = "Activate Account",
            fontFamily = PlusJakartaFontFamily,
            fontWeight = FontWeight.Bold,
            fontSize = 30.sp,
            letterSpacing = (-0.5).sp,
            color = Color.White,
            textAlign = TextAlign.Center
        )
        Spacer(modifier = Modifier.height(6.dp))
        Text(
            text = "Verify your school credentials to continue",
            fontFamily = InterFontFamily,
            fontSize = 13.sp,
            color = LoginMutedText,
            textAlign = TextAlign.Center
        )

        Spacer(modifier = Modifier.height(20.dp))

        LabeledEmailField(
            email = email,
            onEmailChange = onEmailChange,
            enabled = !isLoading,
            imeAction = ImeAction.Next,
            inputColors = inputColors
        )

        Spacer(modifier = Modifier.height(14.dp))

        Column(
            modifier = Modifier.fillMaxWidth(),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Text(
                text = "Full Name",
                fontFamily = InterFontFamily,
                fontWeight = FontWeight.Medium,
                fontSize = 13.sp,
                color = LoginLabelText
            )
            OutlinedTextField(
                value = fullName,
                onValueChange = onFullNameChange,
                placeholder = {
                    Text(
                        text = "Your full name",
                        fontFamily = InterFontFamily,
                        fontSize = 14.sp
                    )
                },
                leadingIcon = {
                    Icon(
                        imageVector = Icons.Outlined.Person,
                        contentDescription = null,
                        modifier = Modifier.size(19.dp)
                    )
                },
                singleLine = true,
                enabled = !isLoading,
                shape = RoundedCornerShape(12.dp),
                colors = inputColors,
                keyboardOptions = KeyboardOptions(
                    keyboardType = KeyboardType.Text,
                    imeAction = ImeAction.Next
                ),
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("activate_fullname_input")
            )
        }

        Spacer(modifier = Modifier.height(14.dp))

        LabeledPasswordField(
            password = password,
            onPasswordChange = onPasswordChange,
            passwordVisible = passwordVisible,
            onTogglePasswordVisible = onTogglePasswordVisible,
            passwordStrength = passwordStrength,
            enabled = !isLoading,
            inputColors = inputColors,
            onDone = onSubmit
        )

        Spacer(modifier = Modifier.height(18.dp))

        GradientPrimaryAuthButton(
            text = if (isLoading) "Creating Account..." else "Create Account",
            isLoading = isLoading,
            enabled = !isLoading,
            onClick = onSubmit,
            modifier = Modifier.testTag("activate_submit_button")
        )
    }
}

@Composable
private fun EmailOtpVerificationSection(
    email: String,
    onEmailChange: (String) -> Unit,
    otpSentToEmail: String?,
    otpCode: String,
    onOtpCodeChange: (String) -> Unit,
    otpVerifiedSuccess: Boolean,
    otpErrorTick: Int,
    isLoading: Boolean,
    inputColors: androidx.compose.material3.TextFieldColors,
    onSendCode: () -> Unit,
    onResendCode: (String) -> Unit,
    onEditEmail: () -> Unit,
    onVerifyCode: (String) -> Unit,
    onBackToPassword: () -> Unit
) {
    val isCodeSent = !otpSentToEmail.isNullOrBlank()
    val targetEmail = otpSentToEmail.orEmpty()

    Column(
        modifier = Modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text(
            text = if (isCodeSent) "Verify 6-Digit Code" else "Email Verification",
            fontFamily = PlusJakartaFontFamily,
            fontWeight = FontWeight.Bold,
            fontSize = 28.sp,
            letterSpacing = (-0.5).sp,
            color = Color.White,
            textAlign = TextAlign.Center
        )
        Spacer(modifier = Modifier.height(6.dp))
        Text(
            text = if (isCodeSent) {
                "Enter the 6-digit verification code sent to your inbox"
            } else {
                "We will send a secure one-time code to your school email"
            },
            fontFamily = InterFontFamily,
            fontSize = 13.sp,
            color = LoginMutedText,
            textAlign = TextAlign.Center
        )

        Spacer(modifier = Modifier.height(20.dp))

        AnimatedContent(
            targetState = isCodeSent,
            transitionSpec = {
                (slideInVertically(tween(OrbitusMotion.OtpSheetEnterMs, easing = FastOutSlowInEasing)) { it / 4 } +
                    fadeIn(tween(OrbitusMotion.OtpSheetEnterMs)))
                    .togetherWith(fadeOut(tween(160)))
            },
            label = "otp_step_transition"
        ) { sent ->
            if (!sent) {
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    LabeledEmailField(
                        email = email,
                        onEmailChange = onEmailChange,
                        enabled = !isLoading,
                        imeAction = ImeAction.Done,
                        inputColors = inputColors,
                        onDone = onSendCode
                    )

                    GradientPrimaryAuthButton(
                        text = if (isLoading) "Sending 6-Digit Code..." else "Send 6-Digit Code",
                        isLoading = isLoading,
                        enabled = !isLoading,
                        onClick = onSendCode,
                        modifier = Modifier.testTag("send_otp_button")
                    )
                }
            } else {
                var resendSeconds by remember(targetEmail) { mutableIntStateOf(30) }
                var resendCycle by remember(targetEmail) { mutableIntStateOf(0) }

                LaunchedEffect(targetEmail, resendCycle) {
                    resendSeconds = 30
                    while (resendSeconds > 0) {
                        delay(1000L)
                        resendSeconds--
                    }
                }

                val ringProgress by animateFloatAsState(
                    targetValue = resendSeconds / 30f,
                    animationSpec = tween(durationMillis = 900, easing = LinearEasing),
                    label = "otp_countdown_progress"
                )

                Column(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(18.dp)
                ) {
                    // Target Email Chip with Edit Action
                    Surface(
                        shape = RoundedCornerShape(999.dp),
                        color = LoginFieldBg,
                        border = BorderStroke(1.dp, LoginFieldBorder),
                        modifier = Modifier
                            .clip(RoundedCornerShape(999.dp))
                            .bounceClick(enabled = !isLoading && !otpVerifiedSuccess, onClick = onEditEmail)
                            .testTag("change_email_button")
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Outlined.Email,
                                contentDescription = null,
                                tint = DarkAccentPrimary,
                                modifier = Modifier.size(16.dp)
                            )
                            Text(
                                text = targetEmail,
                                fontFamily = InterFontFamily,
                                fontWeight = FontWeight.Medium,
                                fontSize = 13.sp,
                                color = Color.White,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                                modifier = Modifier.weight(1f, fill = false)
                            )
                            Icon(
                                imageVector = Icons.Outlined.Edit,
                                contentDescription = "Edit email",
                                tint = LoginMutedText,
                                modifier = Modifier.size(15.dp)
                            )
                        }
                    }

                    // 6 Individual Rounded OTP Digit Boxes (48dp x 54dp, 12dp radius, shake, pop, emerald check)
                    OtpSixDigitPinInput(
                        code = otpCode,
                        onCodeChange = onOtpCodeChange,
                        isSuccess = otpVerifiedSuccess,
                        errorTick = otpErrorTick,
                        enabled = !isLoading && !otpVerifiedSuccess,
                        onComplete = { onVerifyCode(targetEmail) }
                    )

                    // Brief emerald verified checkmark confirmation
                    AnimatedVisibility(
                        visible = otpVerifiedSuccess,
                        enter = scaleIn(initialScale = 0.8f, animationSpec = tween(160)) + fadeIn(tween(160)),
                        exit = fadeOut(tween(120))
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Default.CheckCircle,
                                contentDescription = "Verified",
                                tint = DarkAccentEmerald,
                                modifier = Modifier.size(20.dp)
                            )
                            Text(
                                text = "Code verified — opening portal",
                                fontFamily = PlusJakartaFontFamily,
                                fontWeight = FontWeight.SemiBold,
                                fontSize = 13.sp,
                                color = DarkAccentEmerald
                            )
                        }
                    }

                    GradientPrimaryAuthButton(
                        text = when {
                            otpVerifiedSuccess -> "Verified"
                            isLoading -> "Verifying Code..."
                            else -> "Verify & Sign In"
                        },
                        isLoading = isLoading && !otpVerifiedSuccess,
                        enabled = !isLoading && !otpVerifiedSuccess,
                        onClick = { onVerifyCode(targetEmail) },
                        modifier = Modifier.testTag("verify_otp_button")
                    )

                    // 30s Countdown Ring + Resend Code Button
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        if (resendSeconds > 0) {
                            Box(contentAlignment = Alignment.Center) {
                                CircularProgressIndicator(
                                    progress = { ringProgress },
                                    modifier = Modifier.size(20.dp),
                                    color = DarkAccentPrimary,
                                    trackColor = LoginFieldBorder,
                                    strokeWidth = 2.dp
                                )
                            }
                            Text(
                                text = "Resend Code in ${resendSeconds}s",
                                fontFamily = InterFontFamily,
                                fontSize = 13.sp,
                                color = LoginMutedText
                            )
                        } else {
                            Surface(
                                shape = RoundedCornerShape(999.dp),
                                color = DarkAccentPrimary.copy(alpha = 0.14f),
                                border = BorderStroke(1.dp, DarkAccentPrimary.copy(alpha = 0.35f)),
                                modifier = Modifier
                                    .clip(RoundedCornerShape(999.dp))
                                    .bounceClick(enabled = !isLoading) {
                                        resendCycle++
                                        onResendCode(targetEmail)
                                    }
                                    .testTag("resend_otp_button")
                            ) {
                                Text(
                                    text = "Resend Code",
                                    fontFamily = PlusJakartaFontFamily,
                                    fontWeight = FontWeight.SemiBold,
                                    fontSize = 12.sp,
                                    color = DarkAccentPrimary,
                                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 7.dp)
                                )
                            }
                        }
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            modifier = Modifier
                .clip(RoundedCornerShape(8.dp))
                .bounceClick(enabled = !isLoading, onClick = onBackToPassword)
                .padding(horizontal = 12.dp, vertical = 6.dp)
                .testTag("back_to_password_login_link")
        ) {
            Icon(
                imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                contentDescription = null,
                tint = LoginMutedText,
                modifier = Modifier.size(15.dp)
            )
            Text(
                text = "Back to Password Sign In",
                fontFamily = InterFontFamily,
                fontSize = 13.sp,
                color = LoginMutedText
            )
        }
    }
}

@Composable
private fun OtpSixDigitPinInput(
    code: String,
    onCodeChange: (String) -> Unit,
    isSuccess: Boolean,
    errorTick: Int,
    enabled: Boolean,
    onComplete: () -> Unit
) {
    val haptic = LocalHapticFeedback.current
    val focusRequester = remember { FocusRequester() }
    val keyboardController = LocalSoftwareKeyboardController.current
    var isFocused by remember { mutableStateOf(false) }
    var flashErrorBorder by remember { mutableStateOf(false) }
    val shakeOffset = remember { Animatable(0f) }

    LaunchedEffect(Unit) {
        delay(120L)
        runCatching { focusRequester.requestFocus() }
    }

    // 3-cycle horizontal shake (±8.dp over 280ms) + coral flash + LongPress haptic on invalid OTP
    LaunchedEffect(errorTick) {
        if (errorTick > 0) {
            flashErrorBorder = true
            haptic.performHapticFeedback(HapticFeedbackType.LongPress)
            val offsets = listOf(8f, -8f, 8f, -8f, 6f, -6f, 0f)
            val stepMs = 280 / offsets.size
            for (target in offsets) {
                shakeOffset.animateTo(
                    targetValue = target,
                    animationSpec = tween(durationMillis = stepMs, easing = LinearEasing)
                )
            }
            delay(360L)
            flashErrorBorder = false
        }
    }

    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .fillMaxWidth()
            .offset { IntOffset(shakeOffset.value.dp.roundToPx(), 0) }
    ) {
        // Hidden single BasicTextField handles auto-advance, backspace, and full 6-digit clipboard paste natively
        BasicTextField(
            value = code,
            onValueChange = { raw ->
                val digits = raw.filter { it.isDigit() }.take(6)
                if (digits != code) {
                    if (digits.length > code.length) {
                        haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                    }
                    onCodeChange(digits)
                }
            },
            enabled = enabled,
            singleLine = true,
            cursorBrush = SolidColor(Color.Transparent),
            textStyle = TextStyle(color = Color.Transparent, fontSize = 1.sp),
            keyboardOptions = KeyboardOptions(
                keyboardType = KeyboardType.NumberPassword,
                imeAction = ImeAction.Done
            ),
            keyboardActions = KeyboardActions(onDone = { onComplete() }),
            modifier = Modifier
                .size(1.dp)
                .alpha(0f)
                .focusRequester(focusRequester)
                .onFocusChanged { isFocused = it.isFocused }
                .testTag("otp_code_input")
        )

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clickable(enabled = enabled) {
                    focusRequester.requestFocus()
                    keyboardController?.show()
                },
            horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
            verticalAlignment = Alignment.CenterVertically
        ) {
            for (index in 0 until 6) {
                val char = code.getOrNull(index)?.toString().orEmpty()
                val isActiveBox = enabled && isFocused && (index == code.length || (code.length == 6 && index == 5))

                val targetBorder = when {
                    isSuccess -> DarkAccentEmerald
                    flashErrorBorder -> DarkAccentCoral
                    isActiveBox -> DarkAccentPrimary
                    char.isNotEmpty() -> Color(0xFF42516F)
                    else -> LoginFieldBorder
                }
                val animatedBorder by animateColorAsState(
                    targetValue = targetBorder,
                    animationSpec = tween(durationMillis = 160),
                    label = "otp_box_border_$index"
                )
                val targetBg = when {
                    isSuccess -> DarkAccentEmerald.copy(alpha = 0.12f)
                    flashErrorBorder -> DarkAccentCoral.copy(alpha = 0.10f)
                    isActiveBox -> DarkAccentPrimary.copy(alpha = 0.08f)
                    else -> LoginFieldBg
                }
                val animatedBg by animateColorAsState(
                    targetValue = targetBg,
                    animationSpec = tween(durationMillis = 160),
                    label = "otp_box_bg_$index"
                )

                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = animatedBg,
                    border = BorderStroke(
                        width = if (isActiveBox || isSuccess || flashErrorBorder) 1.5.dp else 1.dp,
                        color = animatedBorder
                    ),
                    modifier = Modifier
                        .size(width = 48.dp, height = 54.dp)
                        .testTag("otp_box_$index")
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        AnimatedContent(
                            targetState = char,
                            transitionSpec = {
                                (scaleIn(initialScale = 0.8f, animationSpec = tween(OrbitusMotion.OtpDigitPopMs)) +
                                    fadeIn(tween(OrbitusMotion.OtpDigitPopMs)))
                                    .togetherWith(fadeOut(tween(90)))
                            },
                            label = "otp_digit_pop_$index"
                        ) { digit ->
                            if (digit.isNotEmpty()) {
                                Text(
                                    text = digit,
                                    fontFamily = PlusJakartaFontFamily,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 22.sp,
                                    style = TextStyle(fontFeatureSettings = "tnum"),
                                    color = if (isSuccess) DarkAccentEmerald else Color.White
                                )
                            } else if (isActiveBox) {
                                Box(
                                    modifier = Modifier
                                        .width(2.dp)
                                        .height(20.dp)
                                        .clip(RoundedCornerShape(1.dp))
                                        .background(DarkAccentPrimary)
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun LabeledEmailField(
    email: String,
    onEmailChange: (String) -> Unit,
    enabled: Boolean,
    imeAction: ImeAction,
    inputColors: androidx.compose.material3.TextFieldColors,
    onDone: (() -> Unit)? = null
) {
    Column(
        modifier = Modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Text(
            text = "School Official Email",
            fontFamily = InterFontFamily,
            fontWeight = FontWeight.Medium,
            fontSize = 13.sp,
            color = LoginLabelText
        )
        OutlinedTextField(
            value = email,
            onValueChange = onEmailChange,
            placeholder = {
                Text(
                    text = "you@school.edu",
                    fontFamily = InterFontFamily,
                    fontSize = 14.sp
                )
            },
            leadingIcon = {
                Icon(
                    imageVector = Icons.Outlined.Email,
                    contentDescription = null,
                    modifier = Modifier.size(19.dp)
                )
            },
            singleLine = true,
            enabled = enabled,
            shape = RoundedCornerShape(12.dp),
            colors = inputColors,
            keyboardOptions = KeyboardOptions(
                keyboardType = KeyboardType.Email,
                imeAction = imeAction
            ),
            keyboardActions = KeyboardActions(
                onDone = { onDone?.invoke() }
            ),
            modifier = Modifier
                .fillMaxWidth()
                .testTag("login_email_input")
        )
    }
}

@Composable
private fun LabeledPasswordField(
    password: String,
    onPasswordChange: (String) -> Unit,
    passwordVisible: Boolean,
    onTogglePasswordVisible: () -> Unit,
    passwordStrength: PasswordStrength,
    enabled: Boolean,
    inputColors: androidx.compose.material3.TextFieldColors,
    onDone: () -> Unit
) {
    Column(
        modifier = Modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Text(
            text = "Password",
            fontFamily = InterFontFamily,
            fontWeight = FontWeight.Medium,
            fontSize = 13.sp,
            color = LoginLabelText
        )
        OutlinedTextField(
            value = password,
            onValueChange = onPasswordChange,
            placeholder = {
                Text(
                    text = "••••••••••••",
                    fontFamily = InterFontFamily,
                    fontSize = 14.sp,
                    letterSpacing = 2.sp
                )
            },
            leadingIcon = {
                Icon(
                    imageVector = Icons.Outlined.Key,
                    contentDescription = null,
                    modifier = Modifier.size(19.dp)
                )
            },
            trailingIcon = {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.padding(end = 8.dp)
                ) {
                    IconButton(
                        onClick = onTogglePasswordVisible,
                        modifier = Modifier.size(36.dp)
                    ) {
                        Icon(
                            imageVector = if (passwordVisible) {
                                Icons.Outlined.VisibilityOff
                            } else {
                                Icons.Outlined.Visibility
                            },
                            contentDescription = if (passwordVisible) "Hide password" else "Show password",
                            modifier = Modifier.size(18.dp)
                        )
                    }
                    if (password.isNotEmpty()) {
                        Spacer(modifier = Modifier.width(2.dp))
                        PasswordStrengthBadge(strength = passwordStrength)
                    }
                }
            },
            visualTransformation = if (passwordVisible) {
                VisualTransformation.None
            } else {
                PasswordVisualTransformation()
            },
            singleLine = true,
            enabled = enabled,
            shape = RoundedCornerShape(12.dp),
            colors = inputColors,
            keyboardOptions = KeyboardOptions(
                keyboardType = KeyboardType.Password,
                imeAction = ImeAction.Done
            ),
            keyboardActions = KeyboardActions(onDone = { onDone() }),
            modifier = Modifier
                .fillMaxWidth()
                .testTag("login_password_input")
        )
    }
}

@Composable
private fun PasswordStrengthBadge(strength: PasswordStrength) {
    Surface(
        shape = RoundedCornerShape(999.dp),
        color = strength.color.copy(alpha = 0.12f),
        border = BorderStroke(1.dp, strength.color.copy(alpha = 0.28f))
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(3.dp)
        ) {
            repeat(3) { idx ->
                Box(
                    modifier = Modifier
                        .width(8.dp)
                        .height(2.5.dp)
                        .clip(RoundedCornerShape(999.dp))
                        .background(
                            if (idx < strength.bars) strength.color else strength.color.copy(alpha = 0.25f)
                        )
                )
            }
            Spacer(modifier = Modifier.width(3.dp))
            Text(
                text = strength.label,
                fontFamily = InterFontFamily,
                fontWeight = FontWeight.Medium,
                fontSize = 10.sp,
                color = strength.color
            )
        }
    }
}

@Composable
private fun GradientPrimaryAuthButton(
    text: String,
    isLoading: Boolean,
    enabled: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val shape = RoundedCornerShape(14.dp)
    val gradient = Brush.horizontalGradient(
        colors = listOf(LoginCtaBlue, Color(0xFF6B46FF), LoginCtaViolet)
    )
    Box(
        contentAlignment = Alignment.Center,
        modifier = modifier
            .fillMaxWidth()
            .height(54.dp)
            .clip(shape)
            .background(
                brush = gradient,
                alpha = if (enabled) 1f else 0.72f
            )
            .bounceClick(enabled = enabled, onClick = onClick)
    ) {
        AnimatedContent(
            targetState = isLoading to text,
            transitionSpec = {
                fadeIn(tween(150)).togetherWith(fadeOut(tween(120)))
            },
            label = "primary_cta_morph"
        ) { (loading, label) ->
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.Center
            ) {
                if (loading) {
                    OrbitusOrbitalLoader(
                        size = 20.dp,
                        primaryColor = Color.White,
                        accentColor = Color(0xFFE0E7FF),
                        strokeWidth = 2.dp,
                        showNucleus = false
                    )
                    Spacer(modifier = Modifier.width(10.dp))
                }
                Text(
                    text = label,
                    fontFamily = PlusJakartaFontFamily,
                    fontWeight = FontWeight.SemiBold,
                    fontSize = 15.sp,
                    color = Color.White
                )
            }
        }
    }
}

@Composable
private fun OAuthProviderButton(
    label: String,
    isLoading: Boolean,
    enabled: Boolean,
    icon: @Composable () -> Unit,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        shape = RoundedCornerShape(12.dp),
        color = LoginFieldBg,
        border = BorderStroke(1.dp, LoginFieldBorder),
        modifier = modifier
            .height(50.dp)
            .clip(RoundedCornerShape(12.dp))
            .bounceClick(enabled = enabled, onClick = onClick)
    ) {
        Row(
            modifier = Modifier.fillMaxSize(),
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically
        ) {
            if (isLoading) {
                OrbitusOrbitalLoader(
                    size = 18.dp,
                    primaryColor = Color.White,
                    accentColor = LoginFocusViolet,
                    strokeWidth = 2.dp,
                    showNucleus = false
                )
            } else {
                icon()
            }
            Spacer(modifier = Modifier.width(10.dp))
            Text(
                text = label,
                fontFamily = PlusJakartaFontFamily,
                fontWeight = FontWeight.SemiBold,
                fontSize = 14.sp,
                color = Color.White
            )
        }
    }
}

@Composable
private fun SandboxRolePillButton(
    account: SandboxDemoAccount,
    enabled: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        shape = RoundedCornerShape(12.dp),
        color = LoginFieldBg,
        border = BorderStroke(1.dp, LoginFieldBorder),
        modifier = modifier
            .height(46.dp)
            .clip(RoundedCornerShape(12.dp))
            .bounceClick(enabled = enabled, onClick = onClick)
            .testTag(account.testTag)
    ) {
        Row(
            modifier = Modifier.fillMaxSize(),
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                imageVector = account.icon,
                contentDescription = null,
                tint = LoginGoldAccent,
                modifier = Modifier.size(16.dp)
            )
            Spacer(modifier = Modifier.width(8.dp))
            Text(
                text = account.label,
                fontFamily = PlusJakartaFontFamily,
                fontWeight = FontWeight.SemiBold,
                fontSize = 13.sp,
                color = Color.White
            )
        }
    }
}

@Composable
private fun GoogleBrandMark(modifier: Modifier = Modifier) {
    Canvas(modifier = modifier) {
        val strokeWidth = size.minDimension * 0.21f
        val inset = strokeWidth / 2f
        val arcSize = Size(size.width - strokeWidth, size.height - strokeWidth)
        val topLeft = Offset(inset, inset)

        drawArc(
            color = Color(0xFFEA4335),
            startAngle = -145f,
            sweepAngle = 105f,
            useCenter = false,
            topLeft = topLeft,
            size = arcSize,
            style = Stroke(width = strokeWidth, cap = StrokeCap.Butt)
        )
        drawArc(
            color = Color(0xFFFBBC05),
            startAngle = 150f,
            sweepAngle = 68f,
            useCenter = false,
            topLeft = topLeft,
            size = arcSize,
            style = Stroke(width = strokeWidth, cap = StrokeCap.Butt)
        )
        drawArc(
            color = Color(0xFF34A853),
            startAngle = 45f,
            sweepAngle = 108f,
            useCenter = false,
            topLeft = topLeft,
            size = arcSize,
            style = Stroke(width = strokeWidth, cap = StrokeCap.Butt)
        )
        drawArc(
            color = Color(0xFF4285F4),
            startAngle = -5f,
            sweepAngle = 54f,
            useCenter = false,
            topLeft = topLeft,
            size = arcSize,
            style = Stroke(width = strokeWidth, cap = StrokeCap.Butt)
        )
        drawLine(
            color = Color(0xFF4285F4),
            start = Offset(size.width * 0.52f, size.height * 0.50f),
            end = Offset(size.width * 0.94f, size.height * 0.50f),
            strokeWidth = strokeWidth,
            cap = StrokeCap.Butt
        )
    }
}

@Composable
private fun MicrosoftBrandMark(modifier: Modifier = Modifier) {
    Canvas(modifier = modifier) {
        val gap = size.minDimension * 0.10f
        val tile = (size.minDimension - gap) / 2f
        val r = CornerRadius(1.dp.toPx(), 1.dp.toPx())

        drawRoundRect(Color(0xFFF25022), Offset(0f, 0f), Size(tile, tile), r)
        drawRoundRect(Color(0xFF7FBA00), Offset(tile + gap, 0f), Size(tile, tile), r)
        drawRoundRect(Color(0xFF00A4EF), Offset(0f, tile + gap), Size(tile, tile), r)
        drawRoundRect(Color(0xFFFFB900), Offset(tile + gap, tile + gap), Size(tile, tile), r)
    }
}
