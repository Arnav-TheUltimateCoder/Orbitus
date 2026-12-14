package com.example.ui

import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.AccountBalance
import androidx.compose.material.icons.filled.AccountBalanceWallet
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Badge
import androidx.compose.material.icons.filled.Campaign
import androidx.compose.material.icons.filled.Dashboard
import androidx.compose.material.icons.filled.DirectionsBus
import androidx.compose.material.icons.filled.EventAvailable
import androidx.compose.material.icons.filled.FolderShared
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.HowToReg
import androidx.compose.material.icons.filled.Menu
import androidx.compose.material.icons.filled.MenuBook
import androidx.compose.material.icons.filled.People
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Quiz
import androidx.compose.material.icons.filled.ReceiptLong
import androidx.compose.material.icons.filled.ReportProblem
import androidx.compose.material.icons.filled.TaskAlt
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DrawerValue
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalDrawerSheet
import androidx.compose.material3.ModalNavigationDrawer
import androidx.compose.material3.NavigationDrawerItem
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Snackbar
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.material3.rememberDrawerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.R
import com.example.data.model.ConnectionState
import com.example.data.model.OrbitusRole
import com.example.data.model.UserSession
import androidx.compose.material.icons.outlined.DirectionsBus
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.MenuBook
import androidx.compose.material.icons.outlined.Person
import com.example.ui.components.MidnightAmbientBackground
import com.example.ui.components.OfflineStatusBanner
import com.example.ui.components.OrbitusBottomNav
import com.example.ui.components.OrbitusNavDestination
import com.example.ui.components.OrbitusOrbitalLoader
import com.example.ui.components.OrbitusTopBar
import com.example.ui.components.ProfileAndMoreScreen
import com.example.ui.screens.AccountantExpensesScreen
import com.example.ui.screens.AccountantHomeScreen
import com.example.ui.screens.AccountantInvoicesScreen
import com.example.ui.screens.AdminDashboardScreen
import dev.chrisbanes.haze.HazeState
import dev.chrisbanes.haze.hazeSource
import com.example.ui.screens.AdminOperationsHubScreen
import com.example.ui.screens.CampusBusTrackingScreen
import com.example.ui.screens.DriverBoardingScreen
import com.example.ui.screens.DriverSafetyIncidentScreen
import com.example.ui.screens.DriverTripConsoleScreen
import com.example.ui.screens.LoginScreen
import com.example.ui.screens.NoticesFeedScreen
import com.example.ui.screens.OrbAiScreen
import com.example.ui.screens.OrbitusSplashScreen
import com.example.ui.screens.PersonalFeesScreen
import com.example.ui.screens.ReceptionAppointmentsScreen
import com.example.ui.screens.ReceptionHomeScreen
import com.example.ui.screens.ReceptionVisitorsScreen
import com.example.ui.screens.StudentAcademicsLibraryScreen
import com.example.ui.screens.StudentAndParentHomeScreen
import com.example.ui.screens.StudentServicesScreen
import com.example.ui.screens.StudentsDirectoryScreen
import com.example.ui.screens.TeacherAcademicsScreen
import com.example.ui.screens.TeacherAttendanceScreen
import com.example.ui.screens.TeacherHomeScreen
import com.example.ui.theme.OrbitusTheme
import com.example.ui.theme.OrbitusThemeExtras
import com.example.ui.theme.StaggeredEntrance
import kotlinx.coroutines.launch

private fun primaryTabsForRole(role: OrbitusRole): List<OrbitusNavDestination> = when (role) {
    OrbitusRole.ADMIN -> listOf(
        OrbitusNavDestination("admin_home", "Home", Icons.Outlined.Home, Icons.Filled.Home),
        OrbitusNavDestination("admin_students", "Academics", Icons.Outlined.MenuBook, Icons.Filled.MenuBook),
        OrbitusNavDestination("campus_bus_track", "Bus Track", Icons.Outlined.DirectionsBus, Icons.Filled.DirectionsBus),
        OrbitusNavDestination("admin_more", "Profile", Icons.Outlined.Person, Icons.Filled.Person)
    )
    OrbitusRole.TEACHER -> listOf(
        OrbitusNavDestination("teacher_home", "Home", Icons.Outlined.Home, Icons.Filled.Home),
        OrbitusNavDestination("teacher_attendance", "Attend", Icons.Default.HowToReg, Icons.Default.HowToReg),
        OrbitusNavDestination("teacher_academics", "Academics", Icons.Outlined.MenuBook, Icons.Filled.MenuBook),
        OrbitusNavDestination("profile", "Profile", Icons.Outlined.Person, Icons.Filled.Person)
    )
    OrbitusRole.RECEPTIONIST, OrbitusRole.ADMISSIONS_OFFICER -> listOf(
        OrbitusNavDestination("rec_home", "Home", Icons.Outlined.Home, Icons.Filled.Home),
        OrbitusNavDestination("rec_visitors", "Visitors", Icons.Default.Badge, Icons.Default.Badge),
        OrbitusNavDestination("rec_appointments", "Meetings", Icons.Default.EventAvailable, Icons.Default.EventAvailable),
        OrbitusNavDestination("rec_students", "Students", Icons.Default.Groups, Icons.Default.Groups)
    )
    OrbitusRole.ACCOUNTANT -> listOf(
        OrbitusNavDestination("acc_home", "Home", Icons.Outlined.Home, Icons.Filled.Home),
        OrbitusNavDestination("acc_invoices", "Invoices", Icons.Default.ReceiptLong, Icons.Default.ReceiptLong),
        OrbitusNavDestination("acc_expenses", "Expenses", Icons.Default.AccountBalance, Icons.Default.AccountBalance),
        OrbitusNavDestination("profile", "Profile", Icons.Outlined.Person, Icons.Filled.Person)
    )
    OrbitusRole.STUDENT -> listOf(
        OrbitusNavDestination("student_home", "Home", Icons.Outlined.Home, Icons.Filled.Home),
        OrbitusNavDestination("student_academics", "Academics", Icons.Outlined.MenuBook, Icons.Filled.MenuBook),
        OrbitusNavDestination("campus_bus_track", "Bus Track", Icons.Outlined.DirectionsBus, Icons.Filled.DirectionsBus),
        OrbitusNavDestination("profile", "Profile", Icons.Outlined.Person, Icons.Filled.Person)
    )
    OrbitusRole.PARENT -> listOf(
        OrbitusNavDestination("parent_home", "Home", Icons.Outlined.Home, Icons.Filled.Home),
        OrbitusNavDestination("parent_fees", "Academics", Icons.Outlined.MenuBook, Icons.Filled.MenuBook),
        OrbitusNavDestination("campus_bus_track", "Bus Track", Icons.Outlined.DirectionsBus, Icons.Filled.DirectionsBus),
        OrbitusNavDestination("profile", "Profile", Icons.Outlined.Person, Icons.Filled.Person)
    )
    OrbitusRole.DRIVER -> listOf(
        OrbitusNavDestination("driver_trip", "Trip GPS", Icons.Outlined.DirectionsBus, Icons.Filled.DirectionsBus),
        OrbitusNavDestination("driver_boarding", "Boarding", Icons.Default.People, Icons.Default.People),
        OrbitusNavDestination("driver_safety", "Safety", Icons.Default.ReportProblem, Icons.Default.ReportProblem),
        OrbitusNavDestination("profile", "Profile", Icons.Outlined.Person, Icons.Filled.Person)
    )
}

private fun drawerModulesForRole(role: OrbitusRole): List<OrbitusNavDestination> {
    val base = primaryTabsForRole(role).filterNot { it.opensDrawer }.toMutableList()
    when (role) {
        OrbitusRole.ADMIN -> {
            base.add(OrbitusNavDestination("admin_notices", "School Notices", Icons.Default.Campaign, Icons.Default.Campaign))
            base.add(OrbitusNavDestination("acc_home", "Fees & Billing", Icons.Default.AccountBalanceWallet, Icons.Default.AccountBalanceWallet))
            base.add(OrbitusNavDestination("teacher_attendance", "Attendance", Icons.Default.HowToReg, Icons.Default.HowToReg))
            base.add(OrbitusNavDestination("admin_ops", "School Requests", Icons.Default.TaskAlt, Icons.Default.TaskAlt))
        }
        OrbitusRole.TEACHER -> {
            base.add(OrbitusNavDestination("teacher_notices", "School Notices", Icons.Default.Campaign, Icons.Default.Campaign))
        }
        OrbitusRole.RECEPTIONIST, OrbitusRole.ADMISSIONS_OFFICER -> {
            base.add(OrbitusNavDestination("profile", "Profile", Icons.Outlined.Person, Icons.Filled.Person))
        }
        OrbitusRole.STUDENT -> {
            base.add(OrbitusNavDestination("student_notices", "School Notices", Icons.Default.Campaign, Icons.Default.Campaign))
            base.add(OrbitusNavDestination("student_services", "Student Services", Icons.Default.FolderShared, Icons.Default.FolderShared))
            base.add(OrbitusNavDestination("student_fees", "Fees & Receipts", Icons.Default.ReceiptLong, Icons.Default.ReceiptLong))
        }
        OrbitusRole.PARENT -> {
            base.add(OrbitusNavDestination("parent_notices", "School Notices", Icons.Default.Campaign, Icons.Default.Campaign))
            base.add(OrbitusNavDestination("parent_ptm", "PTM Appointments", Icons.Default.EventAvailable, Icons.Default.EventAvailable))
        }
        else -> Unit
    }
    return base
}

@Composable
fun OrbitusAppRoot(viewModel: OrbitusViewModel = viewModel()) {
    val sessionState by viewModel.sessionState.collectAsStateWithLifecycle()
    val connectionState by viewModel.connectionState.collectAsStateWithLifecycle()
    val uiState by viewModel.uiState.collectAsStateWithLifecycle()
    val isOnline by viewModel.isOnline.collectAsStateWithLifecycle()
    val pendingOutbox by viewModel.pendingOutbox.collectAsStateWithLifecycle()
    val pendingOutboxCount by viewModel.pendingOutboxCount.collectAsStateWithLifecycle()

    // Default Student & Parent to Warm Editorial Cream Light (Screenshot 2),
    // and Admin/Staff/Driver to Midnight Glassmorphic Dark (Screenshot 1),
    // while allowing instant toggle anytime!
    val roleDefaultDark = when (val s = sessionState) {
        is SessionUiState.Authenticated -> s.session.role != OrbitusRole.STUDENT && s.session.role != OrbitusRole.PARENT
        else -> true
    }
    var darkThemeOverride by rememberSaveable { mutableStateOf<Boolean?>(null) }
    val darkTheme = darkThemeOverride ?: roleDefaultDark
    var splashFinished by rememberSaveable { mutableStateOf(false) }
    var splashExiting by rememberSaveable { mutableStateOf(false) }
    var loginCascadeStarted by rememberSaveable { mutableStateOf(false) }
    var loginLogoTargetBounds by remember { mutableStateOf<Rect?>(null) }

    val snackbarHostState = remember { SnackbarHostState() }
    var lastErrorFlag by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        viewModel.snackbar.collect { notice ->
            lastErrorFlag = notice.isError
            snackbarHostState.showSnackbar(notice.message)
        }
    }

    val context = LocalContext.current

    OrbitusTheme(darkTheme = darkTheme) {
        Box(modifier = Modifier.fillMaxSize()) {
            // Mount the destination (Login or Dashboard) as soon as splash begins exiting
            // so the shared-element logo glide lands on the exact measured Login header coordinates.
            if (splashFinished || splashExiting) {
                AnimatedContent(
                    targetState = sessionState,
                    contentKey = { state ->
                        when (state) {
                            SessionUiState.Bootstrapping -> "bootstrapping"
                            SessionUiState.Unauthenticated -> "unauthenticated"
                            is SessionUiState.Authenticated -> "authenticated_${state.session.userId}_${state.session.role.apiValue}"
                        }
                    },
                    transitionSpec = {
                        if (!splashFinished && targetState == SessionUiState.Unauthenticated) {
                            fadeIn(tween(1)) togetherWith fadeOut(tween(1))
                        } else {
                            (fadeIn(tween(320, easing = FastOutSlowInEasing)) +
                                scaleIn(initialScale = 0.98f, animationSpec = tween(320, easing = FastOutSlowInEasing)))
                                .togetherWith(fadeOut(tween(220)))
                        }
                    },
                    label = "root_session_transition"
                ) { s ->
                    when (s) {
                        SessionUiState.Bootstrapping -> {
                            Box(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .background(OrbitusTheme.colors.bgCanvas)
                            )
                        }
                        SessionUiState.Unauthenticated -> {
                            Scaffold(
                                containerColor = Color(0xFF0A0D14),
                                snackbarHost = {
                                    SnackbarHost(snackbarHostState) { data ->
                                        Snackbar(
                                            snackbarData = data,
                                            containerColor = if (lastErrorFlag) MaterialTheme.colorScheme.error else Color(0xFF1D1D24),
                                            contentColor = Color.White
                                        )
                                    }
                                }
                            ) { _ ->
                                LoginScreen(
                                    isLoading = uiState.authLoading,
                                    activeOAuthProvider = uiState.activeOAuthProvider,
                                    otpSentToEmail = uiState.otpSentToEmail,
                                    otpVerifiedSuccess = uiState.otpVerifiedSuccess,
                                    otpErrorTick = uiState.otpErrorTick,
                                    errorMessage = uiState.authError,
                                    animateEntrance = splashFinished || loginCascadeStarted,
                                    showDockedHeaderLogo = splashFinished,
                                    onHeaderLogoPositioned = { rect ->
                                        if (rect.width > 0f) {
                                            loginLogoTargetBounds = rect
                                        }
                                    },
                                    onGoogleNativeSignIn = { viewModel.signInWithGoogleNative(context) },
                                    onOAuthSignIn = viewModel::prepareOAuthLaunchUrl,
                                    onPasswordSignIn = viewModel::signInWithPassword,
                                    onActivateAccount = viewModel::activateAccount,
                                    onSendOtp = viewModel::sendEmailOtp,
                                    onVerifyOtp = viewModel::verifyEmailOtp,
                                    onResetOtp = viewModel::resetOtpFlow,
                                    onSandboxDemoSignIn = viewModel::signInWithSandboxDemo
                                )
                            }
                        }
                        is SessionUiState.Authenticated -> {
                            AuthenticatedOrbitusShell(
                                session = s.session,
                                uiState = uiState,
                                connectionState = connectionState,
                                isOnline = isOnline,
                                pendingOutbox = pendingOutbox,
                                pendingOutboxCount = pendingOutboxCount,
                                darkTheme = darkTheme,
                                snackbarHostState = snackbarHostState,
                                lastErrorFlag = lastErrorFlag,
                                onToggleTheme = { darkThemeOverride = !darkTheme },
                                viewModel = viewModel
                            )
                        }
                    }
                }
            }

            if (!splashFinished) {
                OrbitusSplashScreen(
                    isSessionReady = sessionState != SessionUiState.Bootstrapping,
                    dockToLoginHeader = sessionState == SessionUiState.Unauthenticated,
                    loginLogoTargetBounds = loginLogoTargetBounds,
                    onBeginExit = { splashExiting = true },
                    onStartLoginCascade = { loginCascadeStarted = true },
                    onSplashFinished = {
                        loginCascadeStarted = true
                        splashFinished = true
                    }
                )
            }
        }
    }
}

@Composable
private fun AuthenticatedOrbitusShell(
    session: UserSession,
    uiState: OrbitusAppState,
    connectionState: ConnectionState,
    isOnline: Boolean,
    pendingOutbox: List<com.example.data.local.OutboxMutationEntity>,
    pendingOutboxCount: Int,
    darkTheme: Boolean,
    snackbarHostState: SnackbarHostState,
    lastErrorFlag: Boolean,
    onToggleTheme: () -> Unit,
    viewModel: OrbitusViewModel
) {
    val tabs = remember(session.role) { primaryTabsForRole(session.role) }
    val drawerModules = remember(session.role) { drawerModulesForRole(session.role) }
    val homeRoute = tabs.first().route
    var activeRoute by rememberSaveable(session.role.apiValue) { mutableStateOf(homeRoute) }
    var previousRoute by rememberSaveable(session.role.apiValue) { mutableStateOf(homeRoute) }
    val orbAiRoute = "orbai_studio"
    val isOrbAiDedicatedPage = activeRoute == orbAiRoute
    val openOrbAi: () -> Unit = {
        if (activeRoute != orbAiRoute) {
            previousRoute = activeRoute
        }
        activeRoute = orbAiRoute
    }

    val drawerState = rememberDrawerState(initialValue = DrawerValue.Closed)
    val scope = rememberCoroutineScope()
    val noticesRoute = remember(session.role) {
        when (session.role) {
            OrbitusRole.ADMIN -> "admin_notices"
            OrbitusRole.TEACHER -> "teacher_notices"
            OrbitusRole.STUDENT -> "student_notices"
            OrbitusRole.PARENT -> "parent_notices"
            else -> homeRoute
        }
    }

    BackHandler(enabled = activeRoute != homeRoute) {
        activeRoute = if (isOrbAiDedicatedPage) previousRoute else homeRoute
    }

    ModalNavigationDrawer(
        drawerState = drawerState,
        drawerContent = {
            ModalDrawerSheet {
                Row(
                    modifier = Modifier
                        .statusBarsPadding()
                        .padding(horizontal = 16.dp, vertical = 14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Image(
                        painter = painterResource(id = R.drawable.ic_orbitus_logo),
                        contentDescription = "Orbitus Logo",
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .size(40.dp)
                            .clip(CircleShape)
                    )
                    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(session.schoolName, style = MaterialTheme.typography.titleMedium)
                        Text(
                            text = "${session.fullName.ifBlank { session.email }} • ${session.role.displayName}",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
                HorizontalDivider(color = OrbitusThemeExtras.semantic.cardBorder)
                Spacer(modifier = Modifier.height(8.dp))
                drawerModules.forEach { dest ->
                    NavigationDrawerItem(
                        label = { Text(dest.label) },
                        icon = { Icon(if (activeRoute == dest.route) dest.filledIcon else dest.outlinedIcon, contentDescription = null) },
                        selected = activeRoute == dest.route,
                        onClick = {
                            activeRoute = dest.route
                            scope.launch { drawerState.close() }
                        },
                        modifier = Modifier.padding(horizontal = 12.dp)
                    )
                }
                Spacer(modifier = Modifier.height(8.dp))
                HorizontalDivider(color = OrbitusThemeExtras.semantic.cardBorder)
                Spacer(modifier = Modifier.height(8.dp))
                NavigationDrawerItem(
                    label = { Text("OrbAI") },
                    icon = { Icon(Icons.Default.AutoAwesome, contentDescription = null) },
                    selected = isOrbAiDedicatedPage,
                    onClick = {
                        scope.launch { drawerState.close() }
                        openOrbAi()
                    },
                    modifier = Modifier
                        .padding(horizontal = 12.dp)
                        .testTag("drawer_orbai_item")
                )
                NavigationDrawerItem(
                    label = { Text("Sign Out") },
                    icon = { Icon(Icons.AutoMirrored.Filled.Logout, contentDescription = null) },
                    selected = false,
                    onClick = {
                        scope.launch { drawerState.close() }
                        viewModel.signOut()
                    },
                    modifier = Modifier.padding(horizontal = 12.dp)
                )
            }
        }
    ) {
        MidnightAmbientBackground {
            BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
                val useNavigationRail = maxWidth >= 720.dp

                Scaffold(
                    containerColor = Color.Transparent,
                    topBar = {
                        if (!isOrbAiDedicatedPage) {
                            StaggeredEntrance(delayMillis = 0) {
                                Column {
                                    OrbitusTopBar(
                                        session = session,
                                        connectionState = connectionState,
                                        pendingOutboxCount = pendingOutboxCount,
                                        isSyncing = uiState.isSyncingOutbox,
                                        darkTheme = darkTheme,
                                        hasUnreadNotices = uiState.notices.isNotEmpty(),
                                        onOpenDrawer = { scope.launch { drawerState.open() } },
                                        onOpenNotices = { activeRoute = noticesRoute },
                                        onToggleTheme = onToggleTheme,
                                        onSyncClick = viewModel::triggerManualSync,
                                        onOpenOrbAi = openOrbAi
                                    )
                                    OfflineStatusBanner(
                                        isOnline = isOnline,
                                        pendingOutboxCount = pendingOutboxCount,
                                        isSyncing = uiState.isSyncingOutbox,
                                        onSyncNow = viewModel::triggerManualSync
                                    )
                                }
                            }
                        }
                    },
                    snackbarHost = {
                        SnackbarHost(
                            hostState = snackbarHostState,
                            modifier = Modifier.padding(
                                bottom = when {
                                    isOrbAiDedicatedPage -> 88.dp
                                    useNavigationRail -> 0.dp
                                    else -> 84.dp
                                }
                            )
                        ) { data ->
                            Snackbar(
                                snackbarData = data,
                                containerColor = if (lastErrorFlag) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.inverseSurface,
                                contentColor = if (lastErrorFlag) MaterialTheme.colorScheme.onError else MaterialTheme.colorScheme.inverseOnSurface
                            )
                        }
                    }
                ) { innerPadding ->
                    val bottomNavHazeState = remember { HazeState() }
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(top = if (isOrbAiDedicatedPage) 0.dp else innerPadding.calculateTopPadding())
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxSize()
                                .hazeSource(state = bottomNavHazeState)
                        ) {
                            if (useNavigationRail) {
                                NavigationRail(containerColor = MaterialTheme.colorScheme.surface) {
                                    Spacer(modifier = Modifier.height(12.dp))
                                    tabs.filterNot { it.opensDrawer }.forEach { tab ->
                                        val isTabSelected = activeRoute == tab.route
                                        NavigationRailItem(
                                            selected = isTabSelected,
                                            onClick = { activeRoute = tab.route },
                                            icon = {
                                                Icon(
                                                    imageVector = if (isTabSelected) tab.filledIcon else tab.outlinedIcon,
                                                    contentDescription = tab.label
                                                )
                                            },
                                            label = { Text(tab.label) }
                                        )
                                    }
                                    NavigationRailItem(
                                        selected = isOrbAiDedicatedPage,
                                        onClick = openOrbAi,
                                        icon = {
                                            Icon(
                                                imageVector = Icons.Default.AutoAwesome,
                                                contentDescription = "OrbAI"
                                            )
                                        },
                                        label = { Text("OrbAI") }
                                    )
                                }
                            }

                            Box(modifier = Modifier.weight(1f)) {
                                AnimatedContent(
                                    targetState = activeRoute,
                                    transitionSpec = {
                                        (fadeIn(tween(240, easing = FastOutSlowInEasing)) +
                                            slideInVertically(tween(260, easing = FastOutSlowInEasing)) { it / 28 })
                                            .togetherWith(fadeOut(tween(150)))
                                    },
                                    label = "role_route_transition"
                                ) { targetRoute ->
                                    if (targetRoute == orbAiRoute) {
                                        OrbAiScreen(
                                            role = session.role,
                                            userName = session.fullName.ifBlank { session.email },
                                            messages = uiState.orbAiMessages,
                                            persona = uiState.orbAiPersona,
                                            deepThink = uiState.orbAiDeepThink,
                                            webSearch = uiState.orbAiWebSearch,
                                            isLoading = uiState.orbAiLoading,
                                            onBack = { activeRoute = previousRoute },
                                            onPersonaChange = viewModel::setOrbAiPersona,
                                            onDeepThinkChange = viewModel::setOrbAiDeepThink,
                                            onWebSearchChange = viewModel::setOrbAiWebSearch,
                                            onClearHistory = viewModel::clearOrbAiHistory,
                                            onSendPrompt = viewModel::sendOrbAiPrompt
                                        )
                                    } else {
                                        RoleRouteHost(
                                            route = targetRoute,
                                            session = session,
                                            uiState = uiState,
                                            pendingOutbox = pendingOutbox,
                                            isOnline = isOnline,
                                            onNavigate = { activeRoute = it },
                                            onOpenOrbAi = openOrbAi,
                                            viewModel = viewModel
                                        )
                                    }
                                }
                            }
                        }

                        if (!useNavigationRail && !isOrbAiDedicatedPage) {
                            OrbitusBottomNav(
                                tabs = tabs,
                                activeRoute = activeRoute,
                                onSelectTab = { tab ->
                                    if (tab.opensDrawer) {
                                        scope.launch { drawerState.open() }
                                    } else {
                                        if (tab.route == "campus_bus_track") {
                                            viewModel.refreshTransportRoutes()
                                        }
                                        activeRoute = tab.route
                                    }
                                },
                                modifier = Modifier.align(Alignment.BottomCenter),
                                hazeState = bottomNavHazeState
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun RoleRouteHost(
    route: String,
    session: UserSession,
    uiState: OrbitusAppState,
    pendingOutbox: List<com.example.data.local.OutboxMutationEntity>,
    isOnline: Boolean,
    onNavigate: (String) -> Unit,
    onOpenOrbAi: () -> Unit,
    viewModel: OrbitusViewModel
) {
    when (route) {
        // Admin
        "admin_home" -> AdminDashboardScreen(
            summary = uiState.dashboardSummary,
            notices = uiState.notices,
            busRoutes = uiState.transportRoutes,
            isLoading = uiState.isLoadingHome,
            onRefresh = {
                viewModel.refreshDashboardSummary()
                viewModel.refreshNotices()
                viewModel.refreshTransportRoutes()
                viewModel.refreshAccounting()
            },
            onOpenStudents = { onNavigate("admin_students") },
            onOpenAttendance = {
                viewModel.refreshAttendance()
                onNavigate("teacher_attendance")
            },
            onOpenFees = {
                viewModel.refreshAccounting()
                onNavigate("acc_home")
            },
            onOpenNotices = { onNavigate("admin_notices") },
            onOpenBusTrack = {
                viewModel.refreshTransportRoutes()
                onNavigate("campus_bus_track")
            }
        )
        "campus_bus_track" -> CampusBusTrackingScreen(
            routes = uiState.transportRoutes,
            isLoading = uiState.isLoadingTransport,
            onRefresh = viewModel::refreshTransportRoutes
        )
        "admin_students" -> StudentsDirectoryScreen(
            session = session,
            students = uiState.students,
            isLoading = uiState.isLoadingStudents,
            isSubmitting = uiState.isSubmittingAction,
            allowLifecycleActions = true,
            showVaultChecklist = false,
            onRefresh = viewModel::refreshStudents,
            onAdmitStudent = viewModel::admitStudent,
            onTransferDivision = viewModel::transferStudentDivision,
            onWithdrawStudent = viewModel::withdrawStudent
        )
        "admin_notices" -> NoticesFeedScreen(
            notices = uiState.notices,
            isLoading = uiState.isLoadingNotices,
            isSubmitting = uiState.isSubmittingAction,
            canPublish = true,
            onRefresh = viewModel::refreshNotices,
            onPublishNotice = viewModel::publishNotice
        )
        "admin_ops" -> AdminOperationsHubScreen(
            approvals = uiState.approvals,
            incidents = uiState.incidents,
            staff = uiState.staffDirectory,
            libraryBooks = uiState.libraryBooks,
            isLoading = uiState.isLoadingOperations,
            isSubmitting = uiState.isSubmittingAction,
            onRefresh = viewModel::refreshOperationsHub,
            onResolveApproval = viewModel::resolveApproval,
            onAddLibraryBook = viewModel::addLibraryBook,
            onIssueOrReturnBook = viewModel::issueOrReturnLibraryBook
        )
        "admin_more" -> ProfileAndMoreScreen(
            session = session,
            pendingOutbox = pendingOutbox,
            isOnline = isOnline,
            isSyncing = uiState.isSyncingOutbox,
            showSchoolBranding = true,
            onSyncNow = viewModel::triggerManualSync,
            onSignOut = viewModel::signOut
        )

        // Teacher
        "teacher_home" -> TeacherHomeScreen(
            schedule = uiState.teacherSchedule,
            isLoading = uiState.isLoadingHome,
            onRefresh = viewModel::refreshTeacherSchedule,
            onLaunchAttendance = { cls, sec ->
                if (cls.isNotBlank() || sec.isNotBlank()) {
                    viewModel.updateAttendanceFilters(uiState.attendanceDate, cls, sec)
                }
                onNavigate("teacher_attendance")
            },
            onOpenAcademics = { onNavigate("teacher_academics") },
            onOpenOrbAi = onOpenOrbAi
        )
        "teacher_attendance" -> TeacherAttendanceScreen(
            date = uiState.attendanceDate,
            className = uiState.attendanceClass,
            section = uiState.attendanceSection,
            sealed = uiState.attendanceSealed,
            rows = uiState.attendanceRows,
            isLoading = uiState.isLoadingAttendance,
            isSubmitting = uiState.isSubmittingAction,
            onApplyFilters = viewModel::updateAttendanceFilters,
            onToggleSealed = viewModel::toggleAttendanceSealed,
            onStatusChange = viewModel::setStudentAttendanceStatus,
            onMarkAllPresent = viewModel::markAllPresent,
            onSubmitAttendance = viewModel::submitAttendance
        )
        "teacher_academics" -> TeacherAcademicsScreen(
            quizzes = uiState.quizzes,
            assignments = uiState.assignments,
            isLoading = uiState.isLoadingAcademics,
            isSubmitting = uiState.isSubmittingAction,
            onRefresh = viewModel::refreshAcademics,
            onCreateQuiz = viewModel::createQuiz,
            onCreateAssignment = viewModel::createAssignment,
            onSubmitGrade = viewModel::submitGrade
        )
        "teacher_notices" -> NoticesFeedScreen(
            notices = uiState.notices,
            isLoading = uiState.isLoadingNotices,
            isSubmitting = uiState.isSubmittingAction,
            canPublish = true,
            onRefresh = viewModel::refreshNotices,
            onPublishNotice = viewModel::publishNotice
        )

        // Reception & Admissions
        "rec_home" -> ReceptionHomeScreen(
            visitors = uiState.visitors,
            appointments = uiState.appointments,
            isLoading = uiState.isLoadingVisitors || uiState.isLoadingAppointments,
            onRefresh = {
                viewModel.refreshVisitors()
                viewModel.refreshAppointments()
            },
            onCheckoutVisitor = viewModel::checkoutVisitor,
            onOpenVisitors = { onNavigate("rec_visitors") },
            onOpenAppointments = { onNavigate("rec_appointments") }
        )
        "rec_visitors" -> ReceptionVisitorsScreen(
            visitors = uiState.visitors,
            isLoading = uiState.isLoadingVisitors,
            isSubmitting = uiState.isSubmittingAction,
            onRefresh = viewModel::refreshVisitors,
            onCheckInVisitor = viewModel::checkInVisitor,
            onCheckoutVisitor = viewModel::checkoutVisitor
        )
        "rec_appointments" -> ReceptionAppointmentsScreen(
            appointments = uiState.appointments,
            isLoading = uiState.isLoadingAppointments,
            isSubmitting = uiState.isSubmittingAction,
            onRefresh = viewModel::refreshAppointments,
            onCreateAppointment = viewModel::createAppointment,
            onUpdateStatus = viewModel::updateAppointmentStatus
        )
        "rec_students" -> StudentsDirectoryScreen(
            session = session,
            students = uiState.students,
            isLoading = uiState.isLoadingStudents,
            isSubmitting = uiState.isSubmittingAction,
            allowLifecycleActions = false,
            showVaultChecklist = true,
            onRefresh = viewModel::refreshStudents,
            onAdmitStudent = viewModel::admitStudent,
            onTransferDivision = viewModel::transferStudentDivision,
            onWithdrawStudent = viewModel::withdrawStudent
        )

        // Accountant
        "acc_home" -> AccountantHomeScreen(
            overview = uiState.accountingOverview,
            isLoading = uiState.isLoadingAccounting,
            onRefresh = viewModel::refreshAccounting,
            onOpenInvoices = { onNavigate("acc_invoices") },
            onOpenExpenses = { onNavigate("acc_expenses") }
        )
        "acc_invoices" -> AccountantInvoicesScreen(
            overview = uiState.accountingOverview,
            isLoading = uiState.isLoadingAccounting,
            onRefresh = viewModel::refreshAccounting,
            onReconcileInvoice = viewModel::reconcileInvoice
        )
        "acc_expenses" -> AccountantExpensesScreen(
            overview = uiState.accountingOverview,
            isLoading = uiState.isLoadingAccounting,
            isSubmitting = uiState.isSubmittingAction,
            onRefresh = viewModel::refreshAccounting,
            onCreateExpense = viewModel::createExpense
        )

        // Student & Parent
        "student_home", "parent_home" -> StudentAndParentHomeScreen(
            session = session,
            isParent = session.role == OrbitusRole.PARENT,
            attendance = uiState.studentAttendance,
            invoices = uiState.myInvoices,
            notices = uiState.notices,
            timetable = uiState.teacherSchedule,
            busRoutes = uiState.transportRoutes,
            assignmentsCount = uiState.assignments.size,
            isLoading = uiState.isLoadingHome,
            onRefresh = {
                viewModel.refreshStudentAttendance()
                viewModel.refreshTeacherSchedule()
                viewModel.refreshMyPayments()
                viewModel.refreshNotices()
                viewModel.refreshTransportRoutes()
            },
            onOpenFees = {
                viewModel.refreshMyPayments()
                onNavigate(if (session.role == OrbitusRole.PARENT) "parent_fees" else "student_fees")
            },
            onOpenNotices = {
                onNavigate(if (session.role == OrbitusRole.PARENT) "parent_notices" else "student_notices")
            },
            onOpenAcademics = {
                onNavigate(if (session.role == OrbitusRole.PARENT) "parent_ptm" else "student_academics")
            },
            onOpenBusTrack = {
                viewModel.refreshTransportRoutes()
                onNavigate("campus_bus_track")
            }
        )
        "student_academics" -> StudentAcademicsLibraryScreen(
            timetable = uiState.teacherSchedule,
            assignments = uiState.assignments,
            quizzes = uiState.quizzes,
            books = uiState.libraryBooks,
            isLoading = uiState.isLoadingAcademics,
            onRefresh = {
                viewModel.refreshTeacherSchedule()
                viewModel.refreshAcademics()
                viewModel.refreshLibrary()
            }
        )
        "student_services" -> StudentServicesScreen(
            session = session,
            services = uiState.studentServices,
            isLoading = false,
            onRefresh = viewModel::refreshStudentServices,
            onOpenFees = {
                viewModel.refreshMyPayments()
                onNavigate("student_fees")
            },
            onOpenOrbAi = onOpenOrbAi
        )
        "student_fees", "parent_fees" -> PersonalFeesScreen(
            session = session,
            invoices = uiState.myInvoices,
            isLoading = uiState.isLoadingPayments,
            onRefresh = viewModel::refreshMyPayments
        )
        "student_notices", "parent_notices" -> NoticesFeedScreen(
            notices = uiState.notices,
            isLoading = uiState.isLoadingNotices,
            isSubmitting = false,
            canPublish = false,
            onRefresh = viewModel::refreshNotices,
            onPublishNotice = { _, _, _, _, _, _ -> }
        )
        "parent_ptm" -> ReceptionAppointmentsScreen(
            appointments = uiState.appointments,
            isLoading = uiState.isLoadingAppointments,
            isSubmitting = uiState.isSubmittingAction,
            title = "PTM & Teacher Bookings",
            canUpdateStatus = false,
            onRefresh = viewModel::refreshAppointments,
            onCreateAppointment = viewModel::createAppointment,
            onUpdateStatus = { _, _ -> }
        )

        // Driver
        "driver_trip" -> DriverTripConsoleScreen(
            routes = uiState.transportRoutes,
            selectedRouteId = uiState.selectedRouteId,
            isBroadcasting = uiState.isBroadcastingGps,
            pingCount = uiState.gpsPingCount,
            delayMinutes = uiState.routeDelayMinutes,
            lastPing = uiState.lastTelemetryPing,
            isLoading = uiState.isLoadingTransport,
            onRefreshRoutes = viewModel::refreshTransportRoutes,
            onSelectRoute = viewModel::selectTransportRoute,
            onToggleBroadcast = viewModel::setGpsBroadcasting,
            onSetDelayMinutes = viewModel::setRouteDelayMinutes,
            onLocationPing = viewModel::pushBusTelemetry,
            onPermissionDenied = {
                viewModel.emitNotice("Please allow location access to share live bus updates.", isError = true)
            }
        )
        "driver_boarding" -> DriverBoardingScreen(
            students = uiState.boardingStudents,
            isLoading = uiState.isLoadingTransport,
            onRefresh = { viewModel.refreshBoardingChecklist() },
            onToggleBoarded = viewModel::toggleStudentBoarded
        )
        "driver_safety" -> DriverSafetyIncidentScreen(
            incidents = uiState.incidents,
            isSubmitting = uiState.isSubmittingAction,
            onRefresh = viewModel::refreshIncidents,
            onReportIncident = viewModel::reportIncident
        )

        // Shared Profile
        else -> ProfileAndMoreScreen(
            session = session,
            pendingOutbox = pendingOutbox,
            isOnline = isOnline,
            isSyncing = uiState.isSyncingOutbox,
            showSchoolBranding = session.role == OrbitusRole.ADMIN,
            onSyncNow = viewModel::triggerManualSync,
            onSignOut = viewModel::signOut
        )
    }
}
