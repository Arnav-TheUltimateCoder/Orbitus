// Common JavaScript file for Orbitus SaaS Portal
// Manages authentication, dynamic layouts (sidebar, topbar), themes, and global sockets.

// Enforce dark burgundy theme initialization across all pages
(function initOrbitusTheme() {
  const savedTheme = localStorage.getItem("orbitus-theme") || "dark";
  document.documentElement.setAttribute("data-theme", savedTheme);
})();

document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("orbitus_token");
  const userStr = localStorage.getItem("orbitus_user");
  const currentUser = userStr ? JSON.parse(userStr) : null;
  const isLoginPage = window.location.pathname.includes("login") || window.location.pathname === "/" || window.location.pathname === "/login.html";

  // 1. Auth Route Guards
  if (!token || !currentUser) {
    if (!isLoginPage) {
      window.location.href = "login";
      return;
    }
  } else {
    if (isLoginPage) {
      window.location.href = "dashboard";
      return;
    }
  }

  // 2. Token Validity Verification
  if (token && !isLoginPage) {
    fetch("/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((res) => {
        if (!res.ok) throw new Error("Session expired");
        return res.json();
      })
      .then((data) => {
        // Sync user data if updated
        localStorage.setItem("orbitus_user", JSON.stringify(data.user));
      })
      .catch((err) => {
        console.error(err);
        logout();
      });
  }

  // 3. Render Page Shell (Sidebar & Topbar)
  if (!isLoginPage && currentUser) {
    renderSidebar(currentUser);
    renderTopbar(currentUser);
    setupThemeToggle();
    connectEmergencySocket();
  }
});

// Render Dynamic Sidebar
function renderSidebar(user) {
  const sidebar = document.getElementById("sidebarContainer");
  if (!sidebar) return;

  const currentPath = window.location.pathname;
  const isActive = (path) => {
    const base = path.replace(".html", "");
    return currentPath.endsWith("/" + base) || currentPath.endsWith("/" + path) ? "active" : "";
  };

  let adminNav = "";
  if (user.role === "admin") {
    adminNav = `
      <a href="admin" class="nav-link ${isActive("admin")}">
        <span class="nav-icon">⚙️</span>
        <span>Principal Desk</span>
      </a>
    `;
  }

  sidebar.innerHTML = `
    <div class="brand">
      <div class="brand-mark">OB</div>
      <div>
        <strong>Orbitus</strong><br>
        <small>SaaS Portal</small>
      </div>
    </div>

    <nav class="nav-list">
      <a href="dashboard" class="nav-link ${isActive("dashboard")}">
        <span class="nav-icon">📊</span>
        <span>Overview</span>
      </a>
      <a href="attendance" class="nav-link ${isActive("attendance")}">
        <span class="nav-icon">📅</span>
        <span>Attendance</span>
      </a>
      <a href="grades" class="nav-link ${isActive("grades")}">
        <span class="nav-icon">📝</span>
        <span>Grade Pulse</span>
      </a>
      <a href="notices" class="nav-link ${isActive("notices")}">
        <span class="nav-icon">📢</span>
        <span>Notices</span>
      </a>
      <a href="transit" class="nav-link ${isActive("transit")}">
        <span class="nav-icon">🚌</span>
        <span>Live Transit</span>
      </a>
      <a href="chat" class="nav-link ${isActive("chat")}">
        <span class="nav-icon">💬</span>
        <span>Council Chat</span>
      </a>
      <a href="billing" class="nav-link ${isActive("billing")}">
        <span class="nav-icon">💳</span>
        <span>Tuition & Fees</span>
      </a>
      ${adminNav}
    </nav>

    <div class="sidebar-card">
      <strong>User Profile</strong>
      <p style="font-size: 0.8rem; margin: 8px 0; font-weight: 500;">
        ${user.name}<br>
        <span style="opacity: 0.7; font-size: 0.72rem; text-transform: uppercase;">Role: ${user.role}</span>
      </p>
      <button class="small-button" style="width: 100%; background: var(--accent-strong); color: white;" onclick="logout()">Logout</button>
    </div>
  `;
}

// Render Topbar
function renderTopbar(user) {
  const topbar = document.getElementById("topbarContainer");
  if (!topbar) return;

  const hours = new Date().getHours();
  let timeGreeting = "Good morning";
  if (hours >= 12 && hours < 17) timeGreeting = "Good afternoon";
  else if (hours >= 17) timeGreeting = "Good evening";

  const displayRole = user.role === "admin" ? "Principal / HM" : user.role;

  topbar.innerHTML = `
    <div>
      <h1 id="greeting">${timeGreeting}, ${user.name.split(" ")[0]}.</h1>
      <span class="eyebrow">Greenfield Campus (SaaS Active)</span>
    </div>

    <div class="topbar-actions">
      <div class="role-badge">
        <span>Logged as: <strong style="text-transform: uppercase; color: var(--accent-strong);">${displayRole}</strong></span>
      </div>
      <button id="themeToggle" class="icon-button" aria-label="Toggle Theme">🌗</button>
    </div>
  `;
}

// Theme Handler
function setupThemeToggle() {
  const themeToggle = document.getElementById("themeToggle");
  if (!themeToggle) return;

  // Set default initial theme
  const savedTheme = localStorage.getItem("orbitus-theme") || "light";
  document.documentElement.dataset.theme = savedTheme;

  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("orbitus-theme", next);
  });
}

// Global Emergency WebSocket connection
let emergencyWS;
function connectEmergencySocket() {
  const host = window.location.host;
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const url = `${protocol}//${host}/v1/streaming/safety/emergency`;

  emergencyWS = new WebSocket(url);

  emergencyWS.onmessage = (event) => {
    try {
      const alert = JSON.parse(event.data);
      triggerGlobalEmergencyBanner(alert);
    } catch (e) {
      console.error(e);
    }
  };

  emergencyWS.onclose = () => {
    setTimeout(connectEmergencySocket, 5000); // Auto reconnect
  };
}

function triggerGlobalEmergencyBanner(alert) {
  // Ensure emergency banner exists in DOM
  let banner = document.getElementById("emergencyBanner");
  if (!banner) {
    banner = document.createElement("div");
    banner.id = "emergencyBanner";
    banner.className = "emergency-banner";
    document.body.prepend(banner);
  }

  banner.innerHTML = `
    <span>⚠️ CRITICAL CAMPUS SAFETY BROADCAST [ID: ${alert.alertId}]: ${alert.scope.toUpperCase()} - ${alert.status} ⚠️</span>
    <button class="small-button" style="background: white; color: #cc0000; border: 0; margin-left: 15px;" onclick="clearEmergency()">Dismiss Alert</button>
  `;
  banner.style.display = "flex";
  document.body.classList.add("flashing-emergency");
}

window.clearEmergency = function() {
  document.body.classList.remove("flashing-emergency");
  const banner = document.getElementById("emergencyBanner");
  if (banner) banner.style.display = "none";
};

// Global Logout
window.logout = function() {
  localStorage.removeItem("orbitus_token");
  localStorage.removeItem("orbitus_user");
  window.location.href = "login";
};

// Global API Fetch Helper with Auth Header injected
window.apiFetch = function(url, options = {}) {
  const token = localStorage.getItem("orbitus_token");
  const headers = options.headers || {};
  
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  
  headers["Content-Type"] = "application/json";
  
  return fetch(url, {
    ...options,
    headers
  }).then(async (res) => {
    if (res.status === 401 || res.status === 403) {
      // Session invalid, log out
      logout();
      throw new Error("Unauthorized");
    }
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Request failed");
    }
    return data;
  });
};
