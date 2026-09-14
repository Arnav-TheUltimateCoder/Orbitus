// Common JavaScript file for Orbitus SaaS Portal
// Manages authentication, dynamic layouts (sidebar, topbar), themes, and global sockets.

// Enforce neutral light theme initialization across all pages
(function initOrbitusTheme() {
  const savedTheme = localStorage.getItem("orbitus-theme") || "light";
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
      <span class="nav-section-label">Main</span>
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

      <span class="nav-section-label">Academics</span>
      <a href="exam-schedule" class="nav-link ${isActive("exam-schedule")}">
        <span class="nav-icon">📋</span>
        <span>Exam Schedule</span>
      </a>
      <a href="homework" class="nav-link ${isActive("homework")}">
        <span class="nav-icon">✏️</span>
        <span>Homework</span>
      </a>
      <a href="notices" class="nav-link ${isActive("notices")}">
        <span class="nav-icon">📢</span>
        <span>Notices</span>
      </a>

      <span class="nav-section-label">Campus</span>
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
        <span>Fees & Billing</span>
      </a>
      <a href="fee-structure" class="nav-link ${isActive("fee-structure")}">
        <span class="nav-icon">🧾</span>
        <span>Fee Structure</span>
      </a>
      <a href="parent-report" class="nav-link ${isActive("parent-report")}">
        <span class="nav-icon">📄</span>
        <span>Progress Report</span>
      </a>
      ${adminNav}
    </nav>

    <div class="sidebar-card">
      <strong style="font-size:0.85rem;">${user.name}</strong>
      <p style="font-size: 0.74rem; margin: 5px 0 10px; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted);">${user.role}</p>
      <button class="small-button" style="width: 100%;" onclick="logout()">Sign Out</button>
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

  // Render immediately with org_id, then fetch actual org name
  const orgDisplay = user.org_name || `Workspace #${user.org_id || "—"}`;

  topbar.innerHTML = `
    <div>
      <h1 id="greeting">${timeGreeting}, ${user.name.split(" ")[0]}.</h1>
      <span class="eyebrow" id="orgNameLabel">${orgDisplay}</span>
    </div>

    <div class="topbar-actions">
      <div class="role-badge">
        <span>Logged as: <strong style="text-transform: uppercase; color: var(--accent-strong);">${displayRole}</strong></span>
      </div>
      <button id="themeToggle" class="icon-button" aria-label="Toggle Theme">🌗</button>
    </div>
  `;

  // Fetch real org name and update label
  if (user.org_id) {
    fetch("/api/auth/organizations", {
      headers: { Authorization: `Bearer ${localStorage.getItem("orbitus_token")}` }
    })
      .then(r => r.ok ? r.json() : null)
      .then(orgs => {
        if (!orgs) return;
        const org = orgs.find(o => o.id === user.org_id);
        if (org) {
          const label = document.getElementById("orgNameLabel");
          if (label) label.textContent = org.name;
          // Cache on the user object for future renders
          user.org_name = org.name;
          localStorage.setItem("orbitus_user", JSON.stringify(user));
        }
      })
      .catch(() => {/* org name stays as fallback */});
  }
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

// ============================================
// PREMIUM SAAS UI SYSTEM
// ============================================

// --- Toast Notification System ---
(function initToastContainer() {
  if (document.getElementById('orbitusToastContainer')) return;
  const container = document.createElement('div');
  container.id = 'orbitusToastContainer';
  container.className = 'toast-container';
  document.body.appendChild(container);
})();

window.showToast = function(message, type = 'info') {
  const container = document.getElementById('orbitusToastContainer') || document.body;
  const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || icons.info}</span>
    <span class="toast-body">${message}</span>
    <button class="toast-close" onclick="this.parentElement.classList.add('toast-exit'); setTimeout(() => this.parentElement.remove(), 300);">✕</button>
    <div class="toast-progress"></div>
  `;
  container.appendChild(toast);
  setTimeout(() => {
    if (toast.parentElement) {
      toast.classList.add('toast-exit');
      setTimeout(() => toast.remove(), 300);
    }
  }, 4000);
};

// --- Glassmorphic Modal System ---
window.openModal = function(title, contentHTML) {
  closeModal();
  const overlay = document.createElement('div');
  overlay.className = 'orbitus-modal-overlay';
  overlay.id = 'orbitusModalOverlay';
  overlay.innerHTML = `
    <div class="orbitus-modal">
      <div class="orbitus-modal-header">
        <h3>${title}</h3>
        <button class="orbitus-modal-close" onclick="closeModal()">✕</button>
      </div>
      <div class="orbitus-modal-body">${contentHTML}</div>
    </div>
  `;
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });
  document.body.appendChild(overlay);
  document.addEventListener('keydown', handleModalEscape);
};

window.closeModal = function() {
  const overlay = document.getElementById('orbitusModalOverlay');
  if (overlay) {
    overlay.classList.add('modal-exit');
    setTimeout(() => overlay.remove(), 200);
  }
  document.removeEventListener('keydown', handleModalEscape);
};

function handleModalEscape(e) {
  if (e.key === 'Escape') closeModal();
}

// --- Command Palette (Cmd+K) ---
const CMD_PALETTE_ITEMS = [
  { icon: '📊', label: 'Dashboard Overview', action: () => location.href = '/dashboard', shortcut: 'D' },
  { icon: '📅', label: 'Attendance', action: () => location.href = '/attendance', shortcut: 'A' },
  { icon: '📝', label: 'Grade Pulse', action: () => location.href = '/grades', shortcut: 'G' },
  { icon: '📋', label: 'Exam Schedule', action: () => location.href = '/exam-schedule', shortcut: 'E' },
  { icon: '✏️', label: 'Homework', action: () => location.href = '/homework', shortcut: 'H' },
  { icon: '📢', label: 'Notices', action: () => location.href = '/notices', shortcut: 'N' },
  { icon: '🚌', label: 'Live Transit', action: () => location.href = '/transit', shortcut: 'T' },
  { icon: '💬', label: 'Council Chat', action: () => location.href = '/chat', shortcut: 'C' },
  { icon: '💳', label: 'Fees & Billing', action: () => location.href = '/billing', shortcut: 'F' },
  { icon: '🧾', label: 'Fee Structure', action: () => location.href = '/fee-structure', shortcut: 'S' },
  { icon: '📄', label: 'Progress Report', action: () => location.href = '/parent-report', shortcut: 'R' },
  { icon: '⚙️', label: 'Principal Desk', action: () => location.href = '/admin', shortcut: 'P' },
  { icon: '🩺', label: 'Medical & Health Records', action: () => openModuleModal && openModuleModal('medical') },
  { icon: '⏰', label: 'School Reminders', action: () => openModuleModal && openModuleModal('reminders') },
  { icon: '🏛️', label: 'Student Council', action: () => openModuleModal && openModuleModal('student-council') },
  { icon: '🖼️', label: 'School Gallery', action: () => openModuleModal && openModuleModal('gallery') },
  { icon: '🔒', label: 'Privacy Controls', action: () => openModuleModal && openModuleModal('privacy') },
  { icon: '💳', label: 'Payment Requests', action: () => openModuleModal && openModuleModal('payment-requests') },
  { icon: '📅', label: 'Book Calendly Session', action: () => openCalendlyModal && openCalendlyModal() },
  { icon: '📆', label: 'Export iCal Calendar', action: () => exportOrbitusCalendar && exportOrbitusCalendar() },
  { icon: '🌗', label: 'Toggle Theme', action: () => { const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = next; localStorage.setItem('orbitus-theme', next); } },
  { icon: '🚪', label: 'Logout', action: () => logout() },
];

window.openCommandPalette = function() {
  if (document.getElementById('cmdPaletteOverlay')) return;
  const overlay = document.createElement('div');
  overlay.className = 'cmd-palette-overlay';
  overlay.id = 'cmdPaletteOverlay';
  overlay.innerHTML = `
    <div class="cmd-palette">
      <input class="cmd-palette-input" placeholder="Search modules, pages, actions..." autofocus />
      <div class="cmd-palette-results" id="cmdResults"></div>
      <div class="cmd-palette-footer">↑↓ Navigate &bull; Enter Select &bull; Esc Close</div>
    </div>
  `;
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeCommandPalette();
  });
  document.body.appendChild(overlay);
  const input = overlay.querySelector('.cmd-palette-input');
  renderPaletteResults('', overlay);
  input.addEventListener('input', (e) => renderPaletteResults(e.target.value, overlay));
  input.addEventListener('keydown', handlePaletteKeyboard);
};

window.closeCommandPalette = function() {
  const overlay = document.getElementById('cmdPaletteOverlay');
  if (overlay) overlay.remove();
};

function renderPaletteResults(query, overlay) {
  const container = overlay.querySelector('#cmdResults');
  const filtered = CMD_PALETTE_ITEMS.filter(item =>
    item.label.toLowerCase().includes(query.toLowerCase())
  );
  container.innerHTML = filtered.map((item, i) => `
    <div class="cmd-palette-item ${i === 0 ? 'active' : ''}" data-index="${i}">
      <span class="cmd-icon">${item.icon}</span>
      <span class="cmd-label">${item.label}</span>
      ${item.shortcut ? `<span class="cmd-shortcut">${item.shortcut}</span>` : ''}
    </div>
  `).join('');
  container.querySelectorAll('.cmd-palette-item').forEach((el, idx) => {
    el.addEventListener('click', () => {
      filtered[idx].action();
      closeCommandPalette();
    });
  });
}

function handlePaletteKeyboard(e) {
  const results = document.querySelectorAll('#cmdResults .cmd-palette-item');
  if (!results.length) return;
  let activeIdx = [...results].findIndex(r => r.classList.contains('active'));
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    results[activeIdx]?.classList.remove('active');
    activeIdx = (activeIdx + 1) % results.length;
    results[activeIdx]?.classList.add('active');
    results[activeIdx]?.scrollIntoView({ block: 'nearest' });
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    results[activeIdx]?.classList.remove('active');
    activeIdx = (activeIdx - 1 + results.length) % results.length;
    results[activeIdx]?.classList.add('active');
    results[activeIdx]?.scrollIntoView({ block: 'nearest' });
  } else if (e.key === 'Enter') {
    e.preventDefault();
    results[activeIdx]?.click();
  } else if (e.key === 'Escape') {
    closeCommandPalette();
  }
}

// Global Cmd+K listener
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
    e.preventDefault();
    openCommandPalette();
  }
});

// --- Real-Time Notification WebSocket ---
let notifSocket = null;
let notifUnreadCount = 0;
const notifHistory = [];

function connectNotificationSocket() {
  const host = window.location.host;
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const wsUrl = `${protocol}//${host}/v1/streaming/notifications`;
  const user = JSON.parse(localStorage.getItem('orbitus_user') || '{}');
  if (!user.id) return;

  notifSocket = new WebSocket(wsUrl);

  notifSocket.onopen = () => {
    notifSocket.send(JSON.stringify({ type: 'join', orgId: user.org_id, userId: user.id, userName: user.name }));
  };

  notifSocket.onmessage = (event) => {
    try {
      const msg = JSON.parse(event.data);
      if (msg.type === 'notification') {
        if (msg.event === 'presence:update') {
          updatePresenceIndicators(msg.data);
        } else if (msg.event === 'stats:update') {
          updateLiveStats(msg.data);
        } else {
          notifUnreadCount++;
          notifHistory.unshift(msg);
          if (notifHistory.length > 50) notifHistory.pop();
          updateNotifBadge();
          showToast(msg.data?.message || msg.event, 'info');
        }
      }
    } catch (e) { console.error('Notification parse error:', e); }
  };

  notifSocket.onclose = () => {
    setTimeout(connectNotificationSocket, 5000);
  };
}

function updateNotifBadge() {
  const badge = document.getElementById('notifBadge');
  if (badge) {
    badge.textContent = notifUnreadCount > 9 ? '9+' : notifUnreadCount;
    badge.setAttribute('data-count', notifUnreadCount);
  }
}

function updatePresenceIndicators(data) {
  const el = document.getElementById('onlineUsersCount');
  if (el && data.onlineCount !== undefined) el.textContent = data.onlineCount;
}

function updateLiveStats(data) {
  if (data.attendanceRate) {
    const el = document.getElementById('liveAttendanceRate');
    if (el) el.textContent = data.attendanceRate + '%';
  }
  if (data.feeCollection) {
    const el = document.getElementById('liveFeeCollection');
    if (el) el.textContent = '₹' + data.feeCollection;
  }
}

// --- Notification Bell in Topbar ---
function renderNotifBell() {
  const topbarActions = document.querySelector('.topbar-actions');
  if (!topbarActions || document.getElementById('notifBellContainer')) return;
  const bellContainer = document.createElement('div');
  bellContainer.id = 'notifBellContainer';
  bellContainer.style.cssText = 'position:relative;';
  bellContainer.innerHTML = `
    <div class="notif-bell" onclick="toggleNotifPanel()">
      🔔
      <span class="notif-badge" id="notifBadge" data-count="0"></span>
    </div>
    <div class="notif-panel" id="notifPanel" style="display:none;">
      <div class="notif-panel-header">
        <h4>Notifications</h4>
        <button class="small-button" onclick="markAllNotifRead()" style="font-size:0.7rem;">Mark all read</button>
      </div>
      <div class="notif-panel-body" id="notifPanelBody">
        <div style="text-align:center; padding:30px; color:var(--muted); font-size:0.84rem;">No notifications yet</div>
      </div>
    </div>
  `;
  topbarActions.insertBefore(bellContainer, topbarActions.firstChild);
}

window.toggleNotifPanel = function() {
  const panel = document.getElementById('notifPanel');
  if (!panel) return;
  panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
  if (panel.style.display === 'block') renderNotifItems();
};

function renderNotifItems() {
  const body = document.getElementById('notifPanelBody');
  if (!body) return;
  if (!notifHistory.length) {
    body.innerHTML = '<div style="text-align:center; padding:30px; color:var(--muted); font-size:0.84rem;">No notifications yet</div>';
    return;
  }
  body.innerHTML = notifHistory.slice(0, 20).map(n => {
    const time = n.timestamp ? new Date(n.timestamp).toLocaleTimeString() : '';
    return `
      <div class="notif-item">
        <span class="notif-item-icon">📌</span>
        <div class="notif-item-body">
          <div class="notif-item-title">${n.event || 'Update'}</div>
          <div class="notif-item-desc">${n.data?.message || JSON.stringify(n.data || {})}</div>
          <div class="notif-item-time">${time}</div>
        </div>
      </div>
    `;
  }).join('');
}

window.markAllNotifRead = function() {
  notifUnreadCount = 0;
  updateNotifBadge();
  showToast('All notifications marked as read', 'success');
};

// Initialize real-time features after DOM loads
document.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem('orbitus_token');
  const isLoginPage = window.location.pathname.includes('login') || window.location.pathname === '/' || window.location.pathname === '/login.html';
  if (token && !isLoginPage) {
    setTimeout(() => {
      renderNotifBell();
      connectNotificationSocket();
    }, 500);
  }
});
