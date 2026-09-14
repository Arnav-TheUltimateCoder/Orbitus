import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../api";

export default function Layout({ children }) {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [orgName, setOrgName] = useState(user?.org_name || `Workspace #${user?.org_id || "—"}`);
  const [theme, setTheme] = useState(() => localStorage.getItem("orbitus-theme") || "light");

  // Apply theme on mount + toggle
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Fetch real org name
  useEffect(() => {
    if (!user?.org_id) return;
    if (user.org_name) { setOrgName(user.org_name); return; }
    apiFetch("/api/auth/organizations")
      .then(orgs => {
        const org = orgs.find(o => o.id === user.org_id);
        if (org) {
          setOrgName(org.name);
          updateUser({ ...user, org_name: org.name });
        }
      })
      .catch(() => {});
  }, [user?.org_id]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("orbitus-theme", next);
  };

  const handleLogout = () => { logout(); navigate("/login"); };

  const isAdmin = user?.role === "admin";
  const displayRole = user?.role === "admin" ? "Principal / HM" : user?.role;

  const hours = new Date().getHours();
  const greeting =
    hours < 12 ? "Good morning" : hours < 17 ? "Good afternoon" : "Good evening";

  const navItems = [
    { to: "/dashboard",     icon: "📊", label: "Overview",       section: "Main" },
    { to: "/attendance",    icon: "📅", label: "Attendance",      section: "Main" },
    { to: "/grades",        icon: "📝", label: "Grade Pulse",     section: "Main" },
    { to: "/exam-schedule", icon: "📋", label: "Exam Schedule",   section: "Academics" },
    { to: "/homework",      icon: "✏️",  label: "Homework",        section: "Academics" },
    { to: "/notices",       icon: "📢", label: "Notices",         section: "Academics" },
    { to: "/transit",       icon: "🚌", label: "Live Transit",    section: "Campus" },
    { to: "/chat",          icon: "💬", label: "Council Chat",    section: "Campus" },
    { to: "/billing",       icon: "💳", label: "Fees & Billing",  section: "Campus" },
    { to: "/fee-structure", icon: "🧾", label: "Fee Structure",   section: "Campus" },
    { to: "/parent-report", icon: "📄", label: "Progress Report", section: "Campus" },
    ...(isAdmin ? [{ to: "/admin", icon: "⚙️", label: "Principal Desk", section: "Campus" }] : []),
  ];

  const sections = ["Main", "Academics", "Campus"];

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className="sidebar glass-panel">
        <div className="brand">
          <div className="brand-mark">OB</div>
          <div>
            <strong>Orbitus</strong>
            <br />
            <small>SaaS Portal</small>
          </div>
        </div>

        <nav className="nav-list">
          {sections.map(section => (
            <div key={section}>
              <span className="nav-section-label">{section}</span>
              {navItems.filter(n => n.section === section).map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-card">
          <strong style={{ fontSize: "0.85rem" }}>{user?.name}</strong>
          <p style={{ fontSize: "0.74rem", margin: "5px 0 10px", textTransform: "uppercase", letterSpacing: "0.04em", color: "var(--muted)" }}>
            {user?.role}
          </p>
          <button className="small-button" style={{ width: "100%" }} onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Stage */}
      <main className="main-stage">
        {/* Topbar */}
        <div className="topbar">
          <div>
            <h1>{greeting}, {user?.name?.split(" ")[0]}.</h1>
            <span className="eyebrow">{orgName}</span>
          </div>
          <div className="topbar-actions">
            <div className="role-badge">
              Logged as:{" "}
              <strong style={{ textTransform: "uppercase", color: "var(--accent)" }}>
                {displayRole}
              </strong>
            </div>
            <button className="icon-button" aria-label="Toggle Theme" onClick={toggleTheme}>
              🌗
            </button>
          </div>
        </div>

        {/* Page Content */}
        {children}
      </main>
    </div>
  );
}
