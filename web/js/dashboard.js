// Bento Grid & Glassmorphism Dashboard Controller for Orbitus

document.addEventListener("DOMContentLoaded", async () => {
  const user = JSON.parse(localStorage.getItem("orbitus_user"));
  if (!user) {
    window.location.href = "login";
    return;
  }

  // Inject dynamic role action (e.g. Passkeys Setup and 2FA status)
  renderGlobalHeaderActions(user);

  // Compile and draw Bento Grid layout
  const bentoGrid = document.getElementById("dashboardBentoGrid");
  
  if (user.role === "student") {
    await renderStudentDashboard(bentoGrid, user);
  } else if (user.role === "parent") {
    await renderParentDashboard(bentoGrid, user);
  } else if (user.role === "teacher") {
    await renderTeacherDashboard(bentoGrid, user);
  } else if (user.role === "admin") {
    await renderAdminDashboard(bentoGrid, user);
  }

  // Auto-load live activity feed after dashboard renders
  setTimeout(() => {
    if (typeof refreshActivityFeed === 'function') refreshActivityFeed();
  }, 800);
});

// Render Global Header Actions (Security Center & Integrations triggers)
function renderGlobalHeaderActions(user) {
  const container = document.getElementById("globalHeaderActions");
  if (!container) return;

  container.innerHTML = `
    <button class="ghost-button" onclick="openCalendlyModal()" style="display:flex; align-items:center; gap:6px;">
      📅 <span>Book Calendly</span>
    </button>
    <button class="ghost-button" onclick="exportOrbitusCalendar()" style="display:flex; align-items:center; gap:6px;">
      📆 <span>iCal / Google Sync</span>
    </button>
    <button class="ghost-button" onclick="triggerPasskeyRegister()" style="display:flex; align-items:center; gap:6px;">
      🔑 <span>Passkey</span>
    </button>
    <button class="primary-button" onclick="trigger2FASetupModal()" style="display:flex; align-items:center; gap:6px;">
      🛡️ <span>2FA</span>
    </button>
  `;
}

window.openCalendlyModal = async function() {
  openModal('📅 Book Calendly Appointment', `
    <div style="display:flex; flex-direction:column; gap:14px;">
      <label style="font-weight:600; color:var(--text); font-size:0.88rem;">Appointment Type</label>
      <select id="calendlyType" class="form-select" style="padding:10px 14px; border-radius:10px; background:rgba(255,255,255,0.06); border:1px solid var(--line); color:var(--text); font-family:var(--font);">
        <option>Parent-Teacher Consultation</option>
        <option>Principal Office Hours</option>
        <option>AI Tutor Live Review</option>
      </select>
      <label style="font-weight:600; color:var(--text); font-size:0.88rem;">Consultation Notes</label>
      <textarea id="calendlyNotes" rows="3" style="padding:10px 14px; border-radius:10px; background:rgba(255,255,255,0.06); border:1px solid var(--line); color:var(--text); font-family:var(--font); resize:vertical;" placeholder="Discussion topic...">Discussion regarding Q3 academic syllabus and transit updates.</textarea>
      <button class="primary-button" onclick="submitCalendlyBooking()" style="margin-top:6px;">✅ Confirm Booking</button>
    </div>
  `);
};

window.submitCalendlyBooking = async function() {
  const event_type = document.getElementById('calendlyType')?.value;
  const notes = document.getElementById('calendlyNotes')?.value;
  try {
    const res = await apiFetch("/api/platform/integrations/calendly", {
      method: "POST",
      body: JSON.stringify({
        event_type,
        event_date: new Date().toISOString().split("T")[0],
        notes
      })
    });
    closeModal();
    showToast(`Calendly appointment confirmed! ${res.message}`, 'success');
  } catch (err) {
    showToast("Calendly Error: " + err.message, 'error');
  }
};

window.exportOrbitusCalendar = function() {
  const token = localStorage.getItem("orbitus_token");
  fetch("/api/platform/calendar/export", {
    headers: { "Authorization": `Bearer ${token}` }
  })
  .then(res => res.blob())
  .then(blob => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "orbitus_schedule.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
  })
  .catch(err => showToast ? showToast('Calendar Export Error: ' + err.message, 'error') : alert('Calendar Export Error: ' + err.message));
};

function renderLiveStatCards() {
  return `
    <div class="glass-panel span-12" style="margin-bottom:24px; padding:20px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;">
        <h3 style="margin:0; font-size:1.1rem; font-weight:800;">📡 Live Platform Metrics</h3>
        <span class="chip" style="font-size:0.72rem; background:rgba(46,204,113,0.15); color:#2ecc71;">● Real-Time</span>
      </div>
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(160px, 1fr)); gap:14px;">
        <div class="live-stat-card">
          <div class="live-stat-label">Attendance Rate</div>
          <div class="live-stat-value green" id="liveAttendanceRate">94.2%</div>
          <div class="live-stat-sub">Today's campus-wide</div>
        </div>
        <div class="live-stat-card">
          <div class="live-stat-label">Fee Collection</div>
          <div class="live-stat-value accent" id="liveFeeCollection">₹2.4L</div>
          <div class="live-stat-sub">This month</div>
        </div>
        <div class="live-stat-card">
          <div class="live-stat-label">Students Online</div>
          <div class="live-stat-value" id="onlineUsersCount">0</div>
          <div class="live-stat-sub"><span class="presence-dot online"></span> Connected now</div>
        </div>
        <div class="live-stat-card">
          <div class="live-stat-label">Pending Tasks</div>
          <div class="live-stat-value" id="livePendingTasks">3</div>
          <div class="live-stat-sub">Assignments & reviews</div>
        </div>
      </div>
    </div>
  `;
}

function renderActivityFeed() {
  return `
    <div class="glass-panel span-12" style="margin-bottom:24px; padding:20px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <h3 style="margin:0; font-size:1.1rem; font-weight:800;">🕐 Live Activity Feed</h3>
        <button class="small-button" onclick="refreshActivityFeed()">Refresh</button>
      </div>
      <div class="activity-feed" id="activityFeedContainer">
        <div class="skeleton skeleton-card" style="height:60px; margin-bottom:8px;"></div>
        <div class="skeleton skeleton-card" style="height:60px; margin-bottom:8px;"></div>
        <div class="skeleton skeleton-card" style="height:60px;"></div>
      </div>
    </div>
  `;
}

window.refreshActivityFeed = async function() {
  try {
    const data = await apiFetch("/api/activity/feed");
    const container = document.getElementById('activityFeedContainer');
    if (!container) return;
    if (!data.length) {
      container.innerHTML = '<div style="text-align:center; padding:20px; color:var(--muted);">No activity recorded yet.</div>';
      return;
    }
    container.innerHTML = data.map(a => `
      <div class="activity-item">
        <div class="activity-dot"></div>
        <div class="activity-text"><strong>${a.user_name}</strong> ${a.action} → ${a.target}${a.details ? ': ' + a.details : ''}</div>
        <div class="activity-time">${new Date(a.timestamp).toLocaleTimeString()}</div>
      </div>
    `).join('');
  } catch (e) {
    console.warn("Activity feed unavailable:", e.message);
  }
};

let currentGlocalMode = "campus";
window.toggleGlocalMode = function() {
  currentGlocalMode = currentGlocalMode === "campus" ? "global" : "campus";
  const btn = document.getElementById("glocalToggleBtn");
  if (btn) {
    btn.innerHTML = currentGlocalMode === "campus" ? "🏫 Campus Scope" : "🌐 Global Scope";
  }
  showToast(`Switched to ${currentGlocalMode.toUpperCase()} scope`, "info");
};

function renderOperatorGamificationHeader(profile) {
  const xp = profile ? profile.xp : 450;
  const rank = profile ? profile.rank : "Novice Operator";
  const streak = profile ? profile.streak_days : 7;
  const pct = Math.min(100, Math.round((xp / 1000) * 100));

  return `
    <div class="operator-card span-12">
      <div class="operator-header">
        <div class="operator-title">
          <span style="font-size:1.6rem;">⚡</span>
          <div>
            <div style="display:flex; align-items:center; gap:8px;">
              <h3 style="margin:0; font-size:1.15rem; font-weight:800; color:#fff;">Operator Status</h3>
              <span class="rank-badge">${rank}</span>
              <span class="streak-flame">🔥 ${streak} Day Streak</span>
            </div>
            <p style="margin:4px 0 0; font-size:0.8rem; color:var(--muted);">Momentum Titan Engine: Leveling up focus & academic mastery.</p>
          </div>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button class="glocal-toggle" id="glocalToggleBtn" onclick="toggleGlocalMode()">🏫 Campus Scope</button>
          <button class="primary-button" style="padding:8px 16px; font-size:0.82rem;" onclick="logFocusSprintModal()">⚡ Log 25m Focus Sprint (+50 XP)</button>
        </div>
      </div>
      <div class="xp-bar-container">
        <div style="display:flex; justify-content:space-between; font-size:0.75rem; font-weight:700; color:var(--muted); margin-bottom:6px;">
          <span>PROGRESS TO APEX OPERATOR</span>
          <span>${xp} / 1000 XP (${pct}%)</span>
        </div>
        <div class="xp-bar-bg">
          <div class="xp-bar-fill" style="width: ${pct}%;"></div>
        </div>
      </div>
    </div>
  `;
}

function renderFocusHeatmapTile() {
  return `
    <div class="glass-panel span-6" style="margin-bottom:24px; padding:20px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <h3 style="margin:0; font-size:1rem; font-weight:800;">🟩 Focus Matrix Heatmap</h3>
        <span class="chip" style="font-size:0.7rem;">7-Day Activity</span>
      </div>
      <p style="font-size:0.78rem; color:var(--muted); margin:0 0 10px;">Daily attendance & study sprint intensity grid:</p>
      <div class="heatmap-matrix">
        <div class="heatmap-day lvl-2">Mon<br>85%</div>
        <div class="heatmap-day lvl-3">Tue<br>98%</div>
        <div class="heatmap-day lvl-1">Wed<br>72%</div>
        <div class="heatmap-day lvl-2">Thu<br>88%</div>
        <div class="heatmap-day lvl-3">Fri<br>100%</div>
        <div class="heatmap-day lvl-2">Sat<br>90%</div>
        <div class="heatmap-day lvl-3">Sun<br>95%</div>
      </div>
    </div>
  `;
}

function renderStudyPodsTile() {
  return `
    <div class="glass-panel span-6" style="margin-bottom:24px; padding:20px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
        <h3 style="margin:0; font-size:1rem; font-weight:800;">👥 Vibe-Matched Study Pods</h3>
        <button class="small-button" onclick="openCreatePodModal()">+ New Pod</button>
      </div>
      <div style="display:flex; flex-direction:column; gap:10px;" id="studyPodsContainer">
        <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(255,255,255,0.04); padding:10px 14px; border-radius:12px; border:1px solid rgba(255,255,255,0.08);">
          <div>
            <strong style="font-size:0.86rem; color:#fff;">Quantum Physics Faction</strong>
            <div style="display:flex; gap:6px; margin-top:4px;">
              <span class="vibe-chip deep-work">Deep Work</span>
              <span style="font-size:0.72rem; color:var(--muted);">4 Members</span>
            </div>
          </div>
          <button class="small-button" style="background:var(--accent-strong); color:#fff;" onclick="joinStudyPod(1)">Join Pod</button>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; background:rgba(255,255,255,0.04); padding:10px 14px; border-radius:12px; border:1px solid rgba(255,255,255,0.08);">
          <div>
            <strong style="font-size:0.86rem; color:#fff;">CBSE Math Mastery Pod</strong>
            <div style="display:flex; gap:6px; margin-top:4px;">
              <span class="vibe-chip sprint-study">Sprint Study</span>
              <span style="font-size:0.72rem; color:var(--muted);">6 Members</span>
            </div>
          </div>
          <button class="small-button" style="background:var(--accent-strong); color:#fff;" onclick="joinStudyPod(2)">Join Pod</button>
        </div>
      </div>
    </div>
  `;
}

window.logFocusSprintModal = function() {
  openModal("⚡ Log 25m Focus Sprint", `
    <div style="display:flex; flex-direction:column; gap:14px;">
      <label style="font-weight:600; color:var(--text); font-size:0.88rem;">Sprint Topic / Subject</label>
      <input type="text" id="sprintTopic" class="form-input" placeholder="e.g. Mathematics Calculus Unit III" value="Mathematics Calculus Unit III" />
      <label style="font-weight:600; color:var(--text); font-size:0.88rem;">Duration (Minutes)</label>
      <select id="sprintDuration" class="form-select">
        <option value="25" selected>25 Minutes (Standard Pomodoro - +50 XP)</option>
        <option value="45">45 Minutes (Deep Work - +90 XP)</option>
        <option value="60">60 Minutes (Titan Marathon - +120 XP)</option>
      </select>
      <button class="primary-button" onclick="submitFocusSprint()">🚀 Complete Sprint & Claim XP</button>
    </div>
  `);
};

window.submitFocusSprint = async function() {
  const topic = document.getElementById("sprintTopic")?.value;
  const duration_mins = parseInt(document.getElementById("sprintDuration")?.value || 25);
  try {
    const res = await apiFetch("/api/gamification/log-sprint", {
      method: "POST",
      body: JSON.stringify({ topic, duration_mins })
    });
    closeModal();
    showToast(`🎉 Sprint Logged! +${res.xp_earned} XP earned. Rank: ${res.new_rank} (Streak: 🔥 ${res.streak_days} Days)`, "success");
    setTimeout(() => location.reload(), 1200);
  } catch (err) {
    showToast("Sprint Log Error: " + err.message, "error");
  }
};

window.joinStudyPod = async function(pod_id) {
  try {
    const res = await apiFetch("/api/pods/join", {
      method: "POST",
      body: JSON.stringify({ pod_id })
    });
    showToast(`👥 ${res.message}`, "success");
  } catch (err) {
    showToast("Pod Error: " + err.message, "error");
  }
};

window.openCreatePodModal = function() {
  openModal("👥 Create New Study Pod", `
    <div style="display:flex; flex-direction:column; gap:14px;">
      <label style="font-weight:600; color:var(--text); font-size:0.88rem;">Pod Name</label>
      <input type="text" id="podName" class="form-input" placeholder="e.g. Organic Chem Masters" value="Organic Chem Masters" />
      <label style="font-weight:600; color:var(--text); font-size:0.88rem;">Vibe / Focus Type</label>
      <select id="podVibe" class="form-select">
        <option value="Deep Work">Deep Work (Silent & Focused)</option>
        <option value="Sprint Study">Sprint Study (Interactive)</option>
        <option value="Exam Prep">Exam Prep (Socratic Review)</option>
      </select>
      <label style="font-weight:600; color:var(--text); font-size:0.88rem;">Description / Goal</label>
      <textarea id="podDesc" class="form-input" rows="2" placeholder="Pod objectives...">Mastering NCERT organic chemistry mechanisms.</textarea>
      <button class="primary-button" onclick="submitCreatePod()">✨ Launch Study Pod</button>
    </div>
  `);
};

window.submitCreatePod = async function() {
  const name = document.getElementById("podName")?.value;
  const vibe = document.getElementById("podVibe")?.value;
  const description = document.getElementById("podDesc")?.value;
  try {
    await apiFetch("/api/pods/create", {
      method: "POST",
      body: JSON.stringify({ name, vibe, description })
    });
    closeModal();
    showToast(`✨ Study Pod "${name}" launched!`, "success");
  } catch (err) {
    showToast("Create Pod Error: " + err.message, "error");
  }
};

function renderModuleLaunchpad() {
  return `
    <div class="module-launchpad glass-panel span-12" style="margin-bottom:24px; padding:20px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;">
        <h3 style="margin:0; font-size:1.1rem; font-weight:800; display:flex; align-items:center; gap:8px;">
          ⚡ Enterprise Module Launchpad
        </h3>
        <span class="chip" style="font-size:0.75rem;">22 Core Services</span>
      </div>
      <div class="module-grid">
        <div class="module-card" onclick="openModuleModal('user')">
          <div class="module-icon">👥</div>
          <div class="module-title">User & Employee</div>
        </div>
        <div class="module-card" onclick="openModuleModal('admission')">
          <div class="module-icon">🏫</div>
          <div class="module-title">Admission & Environment</div>
        </div>
        <div class="module-card" onclick="openModuleModal('assessment')">
          <div class="module-icon">📝</div>
          <div class="module-title">Assessment</div>
        </div>
        <div class="module-card" onclick="openModuleModal('activities')">
          <div class="module-icon">🎨</div>
          <div class="module-title">Activities</div>
        </div>
        <div class="module-card" onclick="location.href='transit'">
          <div class="module-icon">🚌</div>
          <div class="module-title">Transportation</div>
        </div>
        <div class="module-card" onclick="openModuleModal('mentor')">
          <div class="module-icon">🤝</div>
          <div class="module-title">Mentor</div>
        </div>
        <div class="module-card" onclick="openModuleModal('pta')">
          <div class="module-icon">👨‍👩‍👧</div>
          <div class="module-title">PTA</div>
        </div>
        <div class="module-card" onclick="openModuleModal('lms')">
          <div class="module-icon">📚</div>
          <div class="module-title">Learning Management</div>
        </div>
        <div class="module-card" onclick="openModuleModal('feed')">
          <div class="module-icon">📰</div>
          <div class="module-title">Feed</div>
        </div>
        <div class="module-card" onclick="openModuleModal('discipline')">
          <div class="module-icon">⚖️</div>
          <div class="module-title">Discipline & Regulation</div>
        </div>
        <div class="module-card" onclick="openModuleModal('visitors')">
          <div class="module-icon">🎟️</div>
          <div class="module-title">Visitors</div>
        </div>
        <div class="module-card" onclick="openModuleModal('marketing')">
          <div class="module-icon">📢</div>
          <div class="module-title">Marketing</div>
        </div>
        <div class="module-card" onclick="openModuleModal('reports')">
          <div class="module-icon">📊</div>
          <div class="module-title">Reports</div>
        </div>
        <div class="module-card" onclick="openModuleModal('certificates')">
          <div class="module-icon">🏆</div>
          <div class="module-title">E-Certificate</div>
        </div>
        <div class="module-card" onclick="location.href='admin'">
          <div class="module-icon">💼</div>
          <div class="module-title">HR Management</div>
        </div>
        <div class="module-card" onclick="openModuleModal('graphs')">
          <div class="module-icon">📈</div>
          <div class="module-title">Graphs & Analytics</div>
        </div>
        <div class="module-card" onclick="openModuleModal('medical')">
          <div class="module-icon">🩺</div>
          <div class="module-title">Medical & Health</div>
        </div>
        <div class="module-card" onclick="openModuleModal('reminders')">
          <div class="module-icon">⏰</div>
          <div class="module-title">Reminders</div>
        </div>
        <div class="module-card" onclick="openModuleModal('payment-requests')">
          <div class="module-icon">💳</div>
          <div class="module-title">Payment Requests</div>
        </div>
        <div class="module-card" onclick="openModuleModal('student-council')">
          <div class="module-icon">🏛️</div>
          <div class="module-title">Student Council</div>
        </div>
        <div class="module-card" onclick="openModuleModal('gallery')">
          <div class="module-icon">🖼️</div>
          <div class="module-title">School Gallery</div>
        </div>
        <div class="module-card" onclick="openModuleModal('privacy')">
          <div class="module-icon">🔒</div>
          <div class="module-title">Privacy Controls</div>
        </div>
      </div>
    </div>
  `;
}

window.openModuleModal = async function(type) {
  try {
    let title = "";
    let content = "";
    if (type === "user") {
      title = "👥 User & Employee Directory";
      content = "Viewing directory records. Navigate to Admin desk to add/manage accounts.";
    } else if (type === "admission") {
      title = "🏫 Admission and Environment";
      content = "Academic Year 2026-27 Admissions Drive: Active. 142 leads received.";
    } else if (type === "assessment") {
      const data = await apiFetch("/api/platform/assessments");
      title = "📝 Assessment Scores";
      content = data.map(a => `• ${a.subject}: ${a.score}/${a.max_score} (${a.exam_date})`).join("\n") || "No assessment records found.";
    } else if (type === "activities") {
      const data = await apiFetch("/api/platform/activities");
      title = "🎨 Activities & Clubs";
      content = data.map(a => `• ${a.title} (${a.category}) - ${a.schedule_time}`).join("\n") || "No activity records found.";
    } else if (type === "mentor") {
      const data = await apiFetch("/api/platform/mentors");
      title = "🤝 Mentorship Program";
      content = data.map(m => `• Mentor: ${m.mentor_name} | Topic: ${m.topic} (${m.status})`).join("\n") || "No mentorship data found.";
    } else if (type === "pta") {
      const data = await apiFetch("/api/platform/pta");
      title = "👨‍👩‍👧 Parent-Teacher Association (PTA)";
      content = data.map(p => `• ${p.title} (${p.meeting_date}) - Notes: ${p.notes}`).join("\n") || "No PTA meeting schedules.";
    } else if (type === "lms") {
      title = "📚 Learning Management System (LMS)";
      content = "Access video lectures, DPP assignments, and digital lockers.";
    } else if (type === "feed") {
      const data = await apiFetch("/api/platform/feed");
      title = "📰 School Community Feed";
      content = data.map(f => `• ${f.author_name} (${f.category}): ${f.content}`).join("\n") || "No community announcements.";
    } else if (type === "discipline") {
      const data = await apiFetch("/api/platform/discipline");
      title = "⚖️ Discipline & Regulation Logs";
      content = data.map(d => `• Student: ${d.student_name} | ${d.incident} (${d.action_taken})`).join("\n") || "No conduct logs.";
    } else if (type === "visitors") {
      title = "🎟️ Visitor Pass Portal";
      content = "Generate digital QR gatepasses for visitors and parents.";
    } else if (type === "marketing") {
      const data = await apiFetch("/api/platform/marketing");
      title = "📢 Marketing & Enrollment Drives";
      content = data.map(m => `• Campaign: ${m.campaign_name} | Leads: ${m.lead_count} (Conversion: ${m.conversion_rate})`).join("\n") || "No marketing campaigns.";
    } else if (type === "reports") {
      title = "📊 Academic Reports & Transcripts";
      content = "Generate printable report cards and AI performance summaries.";
    } else if (type === "certificates") {
      const data = await apiFetch("/api/platform/certificates");
      title = "🏆 E-Certificate Center";
      content = data.map(c => `• Recipient: ${c.recipient_name} | Title: ${c.certificate_title} (Code: ${c.cert_code})`).join("\n") || "No certificates issued.";
    } else if (type === "graphs") {
      title = "📈 Graphs & Analytics";
      content = "Real-time attendance rates: 94.2% | Exam passing benchmark: 98.1% | Fee collection: 89%.";
    } else if (type === "medical") {
      const data = await apiFetch("/api/platform/medical");
      title = "🩺 Student Medical & Health Records";
      content = data.map(m => `• Blood Group: ${m.blood_group} | Allergies: ${m.allergies} | Contact: ${m.emergency_contact}\n  Notes: ${m.medical_notes}`).join("\n") || "No medical records recorded.";
    } else if (type === "reminders") {
      const data = await apiFetch("/api/platform/reminders");
      title = "⏰ School Reminders & Half-Days";
      content = data.map(r => `• [${r.category}] ${r.title} (Due: ${r.due_date}) - Status: ${r.status}`).join("\n") || "No pending school reminders.";
    } else if (type === "payment-requests") {
      const data = await apiFetch("/api/platform/payment-requests");
      title = "💳 Ward Excursion & Exam Payment Requests";
      content = data.map(p => `• ${p.title}: ₹${p.amount} (Status: ${p.status})`).join("\n") || "No pending payment willingness requests.";
    } else if (type === "student-council") {
      const data = await apiFetch("/api/platform/student-council");
      title = "🏛️ Student Council System";
      content = data.map(s => `• ${s.member_name} (${s.role}): "${s.proposal_title}" [Votes: ${s.votes_count}]`).join("\n") || "No student council proposals.";
    } else if (type === "gallery") {
      const data = await apiFetch("/api/platform/gallery");
      title = "🖼️ School Photo Gallery";
      content = data.map(g => `• ${g.title} (${g.category}) - Date: ${g.event_date}`).join("\n") || "No photo albums.";
    } else if (type === "privacy") {
      const data = await apiFetch("/api/platform/privacy");
      title = "🔒 WhatsApp-Style Privacy Controls";
      content = `• Show Last Seen: ${data.show_last_seen ? 'Enabled' : 'Disabled'}\n• Show Profile Picture: ${data.show_profile_pic ? 'Enabled' : 'Disabled'}\n• Allow Teacher Direct DMs: ${data.allow_direct_messages ? 'Enabled' : 'Disabled'}`;
    }

    if (typeof openModal === 'function') {
      openModal(title, `<div style="white-space:pre-wrap; line-height:1.8;">${content}</div>`);
    } else {
      alert(`${title}\n\n${content}`);
    }
  } catch (err) {
    if (typeof showToast === 'function') {
      showToast("Error: " + err.message, 'error');
    } else {
      alert("Error: " + err.message);
    }
  }
};

// ==========================================
// 1. STUDENT DASHBOARD RENDERING (20 Items)
// ==========================================
async function renderStudentDashboard(container, user) {
  // Fetch required data
  let attendance = [], grades = [], notices = [];
  let lockerFiles = [], timetable = [], transit = null;
  try {
    attendance = await apiFetch("/api/attendance");
    grades = await apiFetch("/api/grades");
    notices = await apiFetch("/api/notices");
    lockerFiles = await apiFetch("/api/platform/locker");
    timetable = await apiFetch("/api/platform/timetable");
    transit = await apiFetch("/api/platform/transit");
  } catch (e) { console.error(e); }

  let gamificationProfile = null;
  try {
    gamificationProfile = await apiFetch("/api/gamification/profile");
  } catch (e) {}

  // Process data
  const mathGrades = grades.find(g => g.subject === "Mathematics") || { marks: 85 };
  const attRate = attendance.length > 0 ? Math.round((attendance.filter(a => a.status === "Present").length / attendance.length) * 100) : 92;

  // Fetch dynamic python feedback
  let pythonReport = { feedback: "Processing class feedback...", risk_score: 15 };
  try {
    pythonReport = await apiFetch(`/api/analytics/savings?attendance_percent=${attRate}&grade_drop_percent=5&unread_notices=2&marks=${mathGrades.marks}`);
  } catch (e) { console.error(e); }

  container.innerHTML = `
    ${renderOperatorGamificationHeader(gamificationProfile)}
    ${renderFocusHeatmapTile()}
    ${renderStudyPodsTile()}
    ${renderLiveStatCards()}
    ${renderModuleLaunchpad()}
    ${renderActivityFeed()}
    <!-- Card 1: Academic Pulse & Syllabus (12, 13) -->
    <!-- Card 1: Academic Pulse & Syllabus (12, 13) -->
    <div class="bento-card span-7 row-span-2">
      <h3>📈 Academic Performance & Syllabus</h3>
      <div class="bento-card-body">
        <div style="display:flex; gap:20px; align-items:center; margin-bottom:20px; flex-wrap:wrap;">
          <div class="progress-ring-container">
            <svg width="90" height="90">
              <circle cx="45" cy="45" r="38" stroke="var(--line)" stroke-width="6" fill="transparent"/>
              <circle cx="45" cy="45" r="38" stroke="var(--accent-strong)" stroke-width="6" fill="transparent"
                stroke-dasharray="238" stroke-dashoffset="47" style="transform: rotate(-90deg); transform-origin: 50% 50%; transition: stroke-dashoffset 0.5s;"/>
            </svg>
            <span class="progress-ring-text">80%</span>
          </div>
          <div>
            <strong>Mathematics Term Syllabus Completion</strong>
            <p style="margin:5px 0 0; font-size:0.82rem; color:var(--muted);">8 / 10 Units verified by Prof. Sharma</p>
          </div>
        </div>

        <h4 style="margin:15px 0 8px; font-size:0.9rem;">Term Exam Feedback</h4>
        <div class="table-responsive">
          <table class="custom-table" style="font-size:0.8rem;">
            <thead>
              <tr><th>Subject</th><th>Grade</th><th>Marks</th><th>Remarks</th></tr>
            </thead>
            <tbody>
              ${grades.slice(0, 3).map(g => `
                <tr>
                  <td><strong>${g.subject}</strong></td>
                  <td><span class="chip" style="background:var(--accent-soft); color:var(--accent-strong);">${g.grade}</span></td>
                  <td>${g.marks}</td>
                  <td style="font-size:0.75rem; color:var(--muted);">${g.comments}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Card 2: Task Tracker & Homework DPP (1, 12, 18) -->
    <div class="bento-card span-5 row-span-2">
      <h3>📅 DPP & Task Tracker</h3>
      <div class="bento-card-body">
        <div style="margin-bottom:15px;">
          <span class="chip" style="background:#cc0000; color:white; font-size:0.68rem;">Reminders</span>
          <p style="font-size:0.82rem; margin:6px 0 0; font-weight:700;">📚 Library book return deadline: Monday</p>
        </div>
        
        <ul style="list-style:none; padding:0; margin:0;" id="studentTasksList">
          <li style="display:flex; align-items:center; gap:10px; margin-bottom:12px; font-size:0.85rem;">
            <input type="checkbox" checked disabled>
            <span style="text-decoration:line-through; color:var(--muted);">DPP Sheet 12 (Trigonometry)</span>
          </li>
          <li style="display:flex; align-items:center; gap:10px; margin-bottom:12px; font-size:0.85rem;">
            <input type="checkbox" id="chk2" onclick="toggleTask('chk2')">
            <span>Solve Physics Kinematics Worksheet</span>
          </li>
          <li style="display:flex; align-items:center; gap:10px; margin-bottom:12px; font-size:0.85rem;">
            <input type="checkbox" id="chk3" onclick="toggleTask('chk3')">
            <span>Prepare English Council debate speech</span>
          </li>
        </ul>

        <button class="small-button" onclick="aiPrioritizeTasks()" style="margin-top:12px; width:100%; font-size:0.75rem;">📅 AI Prioritize Tasks</button>

        <div style="margin-top:15px; padding-top:15px; border-top:1px solid var(--line);">
          <strong>Python Advisor Feedback:</strong>
          <p style="font-size:0.82rem; color:var(--accent-strong); margin:6px 0 0; line-height:1.4;">
            "${pythonReport.feedback}"
          </p>
        </div>
      </div>
    </div>

    <!-- Card 3: Study Vault & Personal Locker (6, 15) -->
    <div class="bento-card span-4">
      <h3>📁 Virtual Student Locker</h3>
      <div class="bento-card-body">
        <div class="locker-uploader" onclick="uploadLockerFile()">
          <span style="font-size:1.5rem;">📤</span>
          <p style="margin:6px 0 0; font-size:0.8rem; font-weight:700;">Click to upload study files</p>
          <span style="font-size:0.7rem; color:var(--muted);">Saves to cloud database</span>
        </div>
        <div class="locker-files-list" id="studentLockerFiles">
          ${lockerFiles.map(f => `
            <div class="locker-file-item">
              <span>📖 ${f.filename}</span>
              <span style="color:var(--muted); font-size:0.7rem;">${f.filesize}</span>
            </div>
          `).join("") || '<div style="color:var(--muted); font-size:0.85rem; padding:10px;">Locker is empty</div>'}
        </div>
      </div>
    </div>

    <!-- Card 4: Daily Timetable (11, 14) -->
    <div class="bento-card span-4">
      <h3>⏰ Daily Timetable</h3>
      <div class="bento-card-body">
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${timetable.map(c => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:10px; background:var(--bg); border-radius:10px; border-left:4px solid var(--accent);">
              <div>
                <strong>${c.start_time} - ${c.end_time}</strong>
                <div style="font-size:0.75rem; color:var(--muted);">${c.subject}</div>
              </div>
              <span class="chip" style="background:var(--accent-soft); color:var(--accent-strong);">${c.room}</span>
            </div>
          `).join("") || '<div style="color:var(--muted); font-size:0.85rem;">No classes today</div>'}
        </div>
      </div>
    </div>

    <!-- Card 5: Peer Council & DMs (4, 16, 17, 20) -->
    <div class="bento-card span-4">
      <h3>💬 Peer & Teacher DM Hub</h3>
      <div class="bento-card-body">
        <p style="font-size:0.82rem; color:var(--muted); margin-bottom:15px;">Communicate securely under campus messaging rules.</p>
        <button class="primary-button" onclick="location.href='chat'" style="margin-bottom:10px; width:100%;">
          💬 Open Council Chatrooms
        </button>
        <button class="ghost-button" onclick="openTeacherDM()" style="width:100%;">
          ✉️ Direct Message Prof. Sharma
        </button>
      </div>
    </div>

    <!-- Card 6: Transit & Medical log (5, 7, 8, 9, 10) -->
    <div class="bento-card span-12">
      <h3>🚌 Transit & Campus Diagnostics</h3>
      <div class="bento-card-body">
        <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap:20px;">
          <div>
            <strong>🚌 Bus Transit Status</strong>
            <p style="margin:5px 0 0; font-size:0.8rem; color:var(--muted);">${transit ? transit.route : "Route B Telemetry"}</p>
            <p style="margin:3px 0 0; font-size:0.8rem; color:var(--accent-strong);" id="transitCoordinatesText">GPS Coordinates: ${transit ? `${transit.lat.toFixed(4)}, ${transit.lng.toFixed(4)}` : "Unavailable"}</p>
            <a href="transit" class="text-button" style="margin-top:10px; display:inline-block;">Open GPS Live Tracker</a>
          </div>
          <div>
            <strong>🩹 Medical Health History</strong>
            <p style="margin:5px 0 0; font-size:0.8rem; color:var(--muted);">Blood Group: O+ Pos</p>
            <p style="margin:3px 0 0; font-size:0.8rem; color:var(--muted);">Vaccinations: Up-to-date (2026 check)</p>
            <span class="chip" style="background:var(--accent-soft); color:var(--accent-strong); margin-top:8px;">Fitness clearance: Active</span>
          </div>
          <div>
            <strong>🛡️ Profile Privacy Policy</strong>
            <p style="margin:5px 0 0; font-size:0.8rem; color:var(--muted);">Public visibility: Restricted to Teachers</p>
            <p style="margin:3px 0 0; font-size:0.8rem; color:var(--muted);">Duo Security Integration: Verified</p>
            <button class="small-button" style="margin-top:8px;" onclick="alert('Privacy configuration loaded.')">Configure Settings</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Card 5b: AI Tutor (SaaS Extra) -->
    <div class="bento-card span-12">
      <h3>🤖 Orbitus AI Study Buddy & Tutor</h3>
      <div class="bento-card-body" style="display:flex; flex-direction:column; gap:10px;">
        <div style="font-size:0.85rem; line-height:1.5; background:var(--bg); border:1px solid var(--line); border-radius:12px; padding:15px; max-height:200px; overflow-y:auto;" id="aiTutorResponse">
          Enter a topic below to ask your AI Study Buddy for custom reviews, summaries, and practice quizzes.
        </div>
        <div style="display:flex; gap:10px;">
          <input type="text" id="aiTutorQuery" class="form-input" placeholder="e.g. Calculus derivatives" style="flex:1; padding:10px 14px; border-radius:12px;">
          <button class="primary-button" onclick="askAITutor()" style="max-width:150px; margin:0;">Ask AI Tutor</button>
        </div>
      </div>
    </div>
  `;

  // Start live transit telemetry listener
  listenTransitCoordinates();
}

// ==========================================
// 2. PARENT DASHBOARD RENDERING (16 Items)
// ==========================================
async function renderParentDashboard(container, user) {
  let bills = [], notices = [];
  try {
    bills = await apiFetch("/api/billing");
    notices = await apiFetch("/api/notices");
  } catch (e) { console.error(e); }

  const unpaid = bills.filter(b => b.status === "Unpaid");
  const totalUnpaid = unpaid.reduce((s, b) => s + b.amount, 0);

  container.innerHTML = `
    ${renderLiveStatCards()}
    ${renderActivityFeed()}
    <!-- Card 1: Child Performance Timeline (1, 3, 12, 15) -->
    <div class="bento-card span-7 row-span-2">
      <h3>🎓 Ward Overview: Aarav Mehta</h3>
      <div class="bento-card-body">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px; background:var(--bg); padding:12px; border-radius:12px;">
          <div>
            <strong>Attendance rate</strong>
            <p style="margin:3px 0 0; font-size:0.82rem; color:var(--muted);">Aarav's current term attendance</p>
          </div>
          <strong style="font-size:1.4rem; color:var(--accent-strong);">91.8%</strong>
        </div>

        <h4 style="margin:15px 0 8px; font-size:0.9rem;">Schedules & Homework status</h4>
        <div style="font-size:0.82rem; line-height:1.6; color:var(--muted); margin-bottom:15px;">
          <p>📝 Math Worksheet: <strong>Completed</strong> • Physics Practical: <strong>Lab 2 tomorrow</strong></p>
          <p>📅 Timetable: 09:00 Calculus • 10:30 Wave Optics</p>
        </div>

        <button class="primary-button" id="summaryBtn" onclick="triggerAISummaryModal()" style="max-width:250px;">
          ✨ Generate AI Parent Report
        </button>
      </div>
    </div>

    <!-- Card 2: Tuition & Payment Gateway (4, 6) -->
    <div class="bento-card span-5">
      <h3>💳 Fee Payment & Consent Gateway</h3>
      <div class="bento-card-body">
        <div style="display:flex; justify-content:space-between; margin-bottom:15px; align-items:center;">
          <div>
            <strong>Total Tuition Dues</strong>
            <p style="margin:3px 0 0; font-size:0.8rem; color:var(--muted);">${unpaid.length} pending billing statements</p>
          </div>
          <strong style="font-size:1.35rem; color:#cc0000;">₹${totalUnpaid.toLocaleString()}</strong>
        </div>
        <div style="display:flex; gap:10px; margin-bottom:10px;">
          <button class="primary-button" onclick="location.href='billing'" style="flex:1; margin:0;">
            💳 Pay Tuition & Fees
          </button>
          <button class="ghost-button" onclick="triggerConsentModal()" style="flex:1;">
            📝 Consent
          </button>
        </div>
        <button class="ghost-button" onclick="triggerConsentReview()" style="width:100%; border-color:var(--accent); color:var(--accent); font-size:0.82rem;">
          🔍 AI Consent Safety Check
        </button>
      </div>
    </div>

    <!-- Card 3: Conveyance location tracking (7) -->
    <div class="bento-card span-5">
      <h3>🚌 Conveyance & Safety Telemetry</h3>
      <div class="bento-card-body">
        <p style="font-size:0.82rem; margin:0 0 10px 0;"><strong>Active Bus:</strong> Route B (No. MH-12-PQ-9087)</p>
        <p style="font-size:0.82rem; margin:0 0 15px 0; color:var(--muted);">Conductor: Rajesh Kumar • Driver: Mohan Lal</p>
        <button class="ghost-button" onclick="location.href='transit'" style="width:100%;">
          📍 Stream Live Bus GPS Location
        </button>
      </div>
    </div>

    <!-- Card 4: Leave Application & Medical Log (8) -->
    <div class="bento-card span-4">
      <h3>🩹 Leave Request & Medical</h3>
      <div class="bento-card-body">
        <form onsubmit="submitLeaveRequest(event)">
          <div class="form-group" style="margin-bottom:10px;">
            <label style="font-size:0.75rem;">Leave Reason</label>
            <input type="text" id="parentLeaveReason" class="form-input" placeholder="e.g. Fever clinic checkup" required style="padding:6px 10px; font-size:0.8rem;">
          </div>
          <div class="form-group" style="margin-bottom:12px;">
            <label style="font-size:0.75rem;">Date</label>
            <input type="date" id="parentLeaveDate" class="form-input" required style="padding:6px 10px; font-size:0.8rem;">
          </div>
          <button type="submit" class="primary-button" style="width:100%; font-size:0.8rem; padding:8px;">Submit Leave Request</button>
        </form>
      </div>
    </div>

    <!-- Card 5: Smart Gatepass & Visitor registration (9, 10) -->
    <div class="bento-card span-4">
      <h3>🎟️ Smart Gatepass & visitor Card</h3>
      <div class="bento-card-body">
        <p style="font-size:0.8rem; color:var(--muted); margin-bottom:15px;">Generate digital QR gatepasses for parent campus visits.</p>
        <button class="ghost-button" onclick="generateGatepass()" style="width:100%; margin-bottom:10px; font-size:0.82rem;">
          🎟️ Generate Visitor QR Pass
        </button>
        <button class="ghost-button" onclick="downloadSmartID()" style="width:100%; font-size:0.82rem;">
          📇 Download Ward Smart ID
        </button>
      </div>
    </div>

    <!-- Card 6: Uniform Shop & Campus Gallery (11, 14) -->
    <div class="bento-card span-4">
      <h3>🛍️ Campus Store & Gallery</h3>
      <div class="bento-card-body">
        <div style="display:flex; justify-content:space-between; margin-bottom:12px; font-size:0.8rem;">
          <span>Uniforms, textbooks & badges</span>
          <span style="color:var(--accent-strong); font-weight:700;">Active Store</span>
        </div>
        <button class="primary-button" onclick="openSchoolShop()" style="width:100%; margin-bottom:10px; font-size:0.82rem;">
          🛍️ Purchase Uniforms & Books
        </button>
        <button class="ghost-button" onclick="openGallery()" style="width:100%; font-size:0.82rem;">
          📸 View School Event Gallery
        </button>
      </div>
    </div>

    <!-- Card 7: Helpdesk & Communications (2, 13, 16) -->
    <div class="bento-card span-12">
      <h3>🛎️ Support Desk & Parent Communities</h3>
      <div class="bento-card-body" style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:20px;">
        <div style="flex:1; min-width:250px;">
          <strong>🛎️ Submit Helpdesk Ticket</strong>
          <p style="font-size:0.8rem; color:var(--muted); margin:4px 0 8px;">Need support with billing or documents? Submit a ticket to the school administrative office.</p>
          <button class="small-button" onclick="submitTicket()">Open Support Ticket</button>
        </div>
        <div style="flex:1; min-width:250px;">
          <strong>👪 Parent-Teacher Messaging</strong>
          <p style="font-size:0.8rem; color:var(--muted); margin:4px 0 8px;">Initiate encrypted direct messages with Prof. Sharma or participate in parent-parent assemblies.</p>
          <button class="small-button" onclick="location.href='chat'">Open Chat Panel</button>
        </div>
      </div>
    </div>
  `;
}

// ==========================================
// 3. TEACHER DASHBOARD RENDERING (16 Items)
// ==========================================
async function renderTeacherDashboard(container, user) {
  let leaves = [];
  try {
    leaves = await apiFetch("/api/platform/leave");
  } catch (err) { console.error("Leaves failed:", err); }

  container.innerHTML = `
    ${renderLiveStatCards()}
    ${renderActivityFeed()}
    <!-- Card 1: One-tap Attendance & Leave Approvals (1, 11) -->
    <div class="bento-card span-7 row-span-2">
      <h3>📅 One-Tap Attendance & Pupils Leaves</h3>
      <div class="bento-card-body">
        <p style="font-size:0.82rem; color:var(--muted); margin-bottom:15px;">Fast registration for Grade 10-A. Select student status:</p>
        
        <div style="display:flex; flex-direction:column; gap:10px; margin-bottom:20px;">
          <div style="display:flex; justify-content:space-between; align-items:center; padding:10px; background:var(--bg); border-radius:10px;">
            <span>🎓 Aarav Mehta</span>
            <div style="display:flex; gap:6px;">
              <button class="small-button" style="background:#0b5d55; color:white;" onclick="logAttendance(1, 'Present')">Present</button>
              <button class="small-button" style="background:#cc0000; color:white;" onclick="logAttendance(1, 'Absent')">Absent</button>
              <button class="small-button" style="background:var(--accent-soft); color:var(--accent-strong);" onclick="triggerRiskCheck('Aarav Mehta')">🚨 AI Check</button>
            </div>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; padding:10px; background:var(--bg); border-radius:10px;">
            <span>🎓 Rohan Shah</span>
            <div style="display:flex; gap:6px;">
              <button class="small-button" style="background:#0b5d55; color:white;" onclick="logAttendance(2, 'Present')">Present</button>
              <button class="small-button" style="background:#cc0000; color:white;" onclick="logAttendance(2, 'Absent')">Absent</button>
            </div>
          </div>
        </div>

        <h4 style="margin:15px 0 8px; font-size:0.9rem;">Review Leave Applications</h4>
        <div style="display:flex; flex-direction:column; gap:10px;">
          ${leaves.filter(l => l.status === "Pending").map(l => `
            <div style="padding:10px; background:rgba(11,93,85,0.06); border-radius:10px; border-left:4px solid var(--accent-strong); font-size:0.8rem;">
              <p style="margin:0 0 5px 0;"><strong>${l.student_name}:</strong> ${l.reason} (${l.date})</p>
              <div style="display:flex; gap:10px; margin-top:8px;">
                <button class="small-button" style="background:var(--accent-strong); color:white; font-size:0.75rem;" onclick="approveLeave(${l.id})">Approve</button>
                <button class="small-button" style="background:transparent; border:1px solid var(--line); font-size:0.75rem;" onclick="denyLeave(${l.id})">Reject</button>
              </div>
            </div>
          `).join("") || '<div style="color:var(--muted); font-size:0.8rem;">No pending leave applications</div>'}
        </div>
      </div>
    </div>

    <!-- Card 2: Syllabus Progress Editor (2, 9) -->
    <div class="bento-card span-5">
      <h3>📈 Dynamic Syllabus Progress</h3>
      <div class="bento-card-body">
        <label style="font-size:0.8rem; font-weight:700; margin-bottom:5px; display:block;">Grade 10 Calculus Progress</label>
        <div style="display:flex; align-items:center; gap:15px; margin-bottom:15px;">
          <input type="range" min="0" max="100" value="80" class="form-input" style="flex:1; padding:0;" id="syllabusRange" oninput="updateSyllabusLabel(this.value)">
          <strong id="syllabusVal" style="font-size:1.1rem; color:var(--accent-strong);">80%</strong>
        </div>
        <button class="primary-button" onclick="saveSyllabusProgress()" style="width:100%; font-size:0.85rem;">
          💾 Update Class Syllabus Progress
        </button>
        <button class="ghost-button" onclick="location.href='grades'" style="width:100%; margin-top:10px; font-size:0.85rem;">
          📝 Open Test Details Editor
        </button>
      </div>
    </div>

    <!-- Card 3: DPP Broadcaster (3, 4, 10, 14) -->
    <div class="bento-card span-5">
      <h3>📢 DPP & Homework Broadcaster</h3>
      <div class="bento-card-body">
        <form onsubmit="broadcastNotice(event)">
          <div class="form-group" style="margin-bottom:8px;">
            <input type="text" id="broadTitle" class="form-input" placeholder="Broadcaster Title (e.g. DPP 13 Calculus)" required style="padding:6px 10px; font-size:0.8rem;">
          </div>
          <div class="form-group" style="margin-bottom:10px;">
            <textarea id="broadBody" class="form-input" placeholder="Enter assignment details or notice text..." required style="padding:6px 10px; font-size:0.8rem; height:60px;"></textarea>
          </div>
          <button type="submit" class="primary-button" style="width:100%; font-size:0.82rem; padding:8px;">Broadcast to Pupils</button>
        </form>
      </div>
    </div>

    <!-- Card 4: Teacher HRMS (16) -->
    <div class="bento-card span-6">
      <h3>🏢 Staff HRMS Portal</h3>
      <div class="bento-card-body" style="display:flex; flex-direction:column; justify-content:space-between; height:100%;">
        <div style="font-size:0.85rem; line-height:1.6; color:var(--muted); margin-bottom:15px;">
          <p>💰 Current Monthly Payroll Status: <strong>Credited</strong> (June 2026)</p>
          <p>📅 Earned Leave Balance: <strong>14 days remaining</strong></p>
        </div>
        <div style="display:flex; gap:10px;">
          <button class="ghost-button" onclick="downloadPayslip()" style="flex:1; font-size:0.8rem;">📥 Download Payslip</button>
          <button class="ghost-button" onclick="requestStaffLeave()" style="flex:1; font-size:0.8rem;">📝 Request Leave</button>
        </div>
      </div>
    </div>

    <!-- Card 5: Safety and DMs (5, 6, 7, 12, 13) -->
    <div class="bento-card span-6">
      <h3>🚨 Safety Broadcast & Community</h3>
      <div class="bento-card-body">
        <button class="primary-button" style="background:#cc0000; color:white; margin-bottom:12px;" onclick="triggerGlobalPanicSiren()">
          🚨 BROADCAST EMERGENCY PANIC ALARM
        </button>
        <div style="display:flex; gap:10px;">
          <button class="ghost-button" onclick="location.href='chat'" style="flex:1; font-size:0.82rem;">💬 Direct DMs</button>
          <button class="ghost-button" onclick="alert('Opening teacher-teacher channel')" style="flex:1; font-size:0.82rem;">🧑‍🏫 Staff Rooms</button>
        </div>
      </div>
    </div>

    <!-- Card 6: AI Lesson Generator (SaaS Extra) -->
    <div class="bento-card span-12">
      <h3>🤖 AI Lesson & DPP Worksheet Generator</h3>
      <div class="bento-card-body" style="display:flex; flex-direction:column; gap:10px;">
        <div style="font-size:0.85rem; line-height:1.5; background:var(--bg); border:1px solid var(--line); border-radius:12px; padding:15px; max-height:150px; overflow-y:auto;" id="aiLessonResponse">
          Enter a curriculum topic to generate interactive classroom worksheets, lesson plans, and quiz questions.
        </div>
        <div style="display:flex; gap:10px;">
          <input type="text" id="aiLessonQuery" class="form-input" placeholder="e.g. Algebra roots or Chemical bonding" style="flex:1; padding:10px 14px; border-radius:12px;">
          <button class="primary-button" onclick="generateAILesson()" style="max-width:180px; margin:0;">Generate Lesson</button>
        </div>
      </div>
    </div>
  `;
}

// ==========================================
// 4. ADMIN DASHBOARD RENDERING (6 Items)
// ==========================================
async function renderAdminDashboard(container, user) {
  let stats = { weekly_hours_saved: "8.4", monthly_cost_saved: 16369, risk_score: 30 };
  try {
    stats = await apiFetch("/api/analytics/savings?attendance_percent=92&grade_drop_percent=5&unread_notices=2");
  } catch (e) { console.error(e); }

  container.innerHTML = `
    ${renderLiveStatCards()}
    ${renderActivityFeed()}
    <!-- Card 1: School Performance Analytics (5) -->
    <div class="bento-card span-7 row-span-2">
      <h3>📊 Greenfield School Analytics (Python Engine)</h3>
      <div class="bento-card-body">
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:15px; margin-bottom:20px;">
          <div style="background:var(--bg); padding:12px; border-radius:12px;">
            <span>ADMIN HOURS SAVED</span>
            <h4 style="margin:5px 0 0; font-size:1.5rem; color:var(--accent-strong);">${stats.weekly_hours_saved} Hrs/wk</h4>
          </div>
          <div style="background:var(--bg); padding:12px; border-radius:12px;">
            <span>TOTAL VALUE CREATED</span>
            <h4 style="margin:5px 0 0; font-size:1.5rem; color:var(--accent-strong);">Rs. ${stats.monthly_cost_saved.toLocaleString()}</h4>
          </div>
        </div>

        <h4 style="margin:0 0 10px 0; font-size:0.9rem;">Automated Risk Diagnostic Alerts</h4>
        <div style="padding:12px; background:rgba(204,0,0,0.06); border-radius:12px; border-left:4px solid #cc0000; font-size:0.82rem;">
          <p style="margin:0 0 5px 0;"><strong>Student Risk Score:</strong> ${stats.risk_score}/100 percentile</p>
          <span style="color:var(--muted);">Calculated dynamically via Python cost-savings regression algorithms.</span>
        </div>
      </div>
    </div>

    <!-- Card 2: Fee & Conveyance Master Settings (2) -->
    <div class="bento-card span-5">
      <h3>⚙️ Fee & Conveyance Manager</h3>
      <div class="bento-card-body">
        <p style="font-size:0.82rem; color:var(--muted); margin-bottom:15px;">Configure global billing models, invoice generation cycles, and bus route paths.</p>
        <button class="primary-button" onclick="location.href='admin'" style="width:100%; margin-bottom:10px;">
          ⚙️ Manage School Directory
        </button>
        <button class="ghost-button" onclick="configureRoutes()" style="width:100%;">
          🚌 Configure School Bus Paths
        </button>
      </div>
    </div>

    <!-- Card 3: Institutional HRMS Manager (3) -->
    <div class="bento-card span-5">
      <h3>🏢 HRMS Director & Payroll</h3>
      <div class="bento-card-body">
        <p style="font-size:0.82rem; color:var(--muted); margin-bottom:15px;">Review teacher leave requests, verify credentials, and approve monthly staff payroll stubs.</p>
        <button class="ghost-button" onclick="approveTeacherLeaves()" style="width:100%; font-size:0.85rem;">
          📝 Approve Staff Leave Requests (1 Pending)
        </button>
      </div>
    </div>

    <!-- Card 4: Chatroom Moderation Console (6) -->
    <div class="bento-card span-12">
      <h3>🛡️ Council Chatroom Moderation Console</h3>
      <div class="bento-card-body" style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:20px;">
        <div style="flex:1.2; min-width:300px;">
          <strong>🚨 Real-Time Censorship Alerts</strong>
          <div style="margin-top:10px; font-size:0.8rem; border:1px solid var(--line); border-radius:12px; max-height:120px; overflow-y:auto; background:var(--bg);">
            <div style="padding:10px; border-bottom:1px solid var(--line);">
              <span class="chip" style="background:#fce8e6; color:#cc0000; font-size:0.65rem;">Censored</span>
              <strong>student@school.test</strong>: "Let's cheat on physics test"
            </div>
          </div>
        </div>
        <div style="flex:0.8; min-width:200px; display:flex; flex-direction:column; justify-content:center;">
          <strong>Censorship Controls</strong>
          <p style="font-size:0.8rem; color:var(--muted); margin:4px 0 10px;">Ban words globally in council chatrooms.</p>
          <button class="small-button" onclick="configureCensorWords()">Configure Bad Words Registry</button>
        </div>
      </div>
    </div>

    <!-- Card 5: AI Safety Agent (SaaS Extra) -->
    <div class="bento-card span-12">
      <h3>🛡️ AI Safety Agent & Moderation Council</h3>
      <div class="bento-card-body" style="display:flex; flex-direction:column; gap:10px;">
        <div style="font-size:0.85rem; line-height:1.5; background:var(--bg); border:1px solid var(--line); border-radius:12px; padding:15px; max-height:150px; overflow-y:auto;" id="aiSafetyResponse">
          No active chat violations. Enter flagged text below to generate mediation recommendations.
        </div>
        <div style="display:flex; gap:10px;">
          <input type="text" id="aiSafetyQuery" class="form-input" placeholder="e.g. Let's cheat on physics test" style="flex:1; padding:10px 14px; border-radius:12px;">
          <button class="primary-button" onclick="triggerSafetyAgent()" style="max-width:180px; margin:0;">Mediate Alert</button>
        </div>
      </div>
    </div>
  `;
}

// ==========================================
// 5. HELPER ACTIONS AND DRAG-DROP SIMULATION
// ==========================================

// Simulate file upload in student personal locker (15)
window.uploadLockerFile = async function() {
  const filename = prompt("Enter file name to upload to cloud locker:");
  if (!filename) return;
  const size = (Math.random() * 4 + 1).toFixed(1) + " MB";
  try {
    await apiFetch("/api/platform/locker", {
      method: "POST",
      body: JSON.stringify({ filename, filesize: size })
    });
    alert(`File "${filename}" uploaded and saved to your cloud locker!`);
    location.reload();
  } catch (err) {
    alert("Upload failed: " + err.message);
  }
};

// Simulate student tasks checkboxes
window.toggleTask = function(id) {
  const el = document.getElementById(id);
  if (el && el.checked) {
    alert("Task completed and marked off in your planner tracker!");
  }
};

// Open teacher Direct Message mock
window.openTeacherDM = function() {
  const msg = prompt("Enter secure DM to Prof. Sharma:");
  if (msg) {
    alert(`Message sent to Prof. Sharma: "${msg}"\nGoverned by Greenfield messaging privacy policy.`);
  }
};

// Listen to Live GPS Bus Coordinates Telemetry via WebSockets
let dashboardTransitWS = null;
function listenTransitCoordinates() {
  if (dashboardTransitWS) {
    try { dashboardTransitWS.close(); } catch(e){}
  }
  
  const host = window.location.host;
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const wsUrl = `${protocol}//${host}/v1/streaming/transit/live`;
  
  dashboardTransitWS = new WebSocket(wsUrl);
  
  dashboardTransitWS.onopen = () => {
    const user = JSON.parse(localStorage.getItem("orbitus_user") || "{}");
    dashboardTransitWS.send(JSON.stringify({
      type: "join",
      orgId: user.org_id || 1,
      userId: user.id || 1
    }));
  };
  
  dashboardTransitWS.onmessage = (event) => {
    try {
      const update = JSON.parse(event.data);
      const txt = document.getElementById("transitCoordinatesText");
      if (txt) {
        if (update.private) {
          txt.textContent = update.message;
        } else {
          txt.textContent = `GPS Coordinates: ${update.latitude.toFixed(5)}, ${update.longitude.toFixed(5)} (${Math.round(update.speedKmph)} km/h)`;
        }
      }
    } catch(e){}
  };
}

// Generate Visitor Gatepass QR (Parent Item 9)
window.generateGatepass = function() {
  const modal = document.getElementById("actionModal");
  const title = document.getElementById("modalTitle");
  const body = document.getElementById("modalBody");
  const extra = document.getElementById("modalExtraContainer");
  const preview = document.getElementById("modalPreview");
  const btn = document.getElementById("modalActionButton");

  title.textContent = "🎟️ Digital Visitor Gatepass";
  body.textContent = "Use this QR code at the Greenfield campus gate for authorization. Generated on security standards.";
  extra.style.display = "block";
  document.getElementById("modalExtraTitle").textContent = "Gatepass Details:";
  preview.innerHTML = `
    <strong>Visitor:</strong> Parent of Aarav Mehta<br>
    <strong>Campus Access:</strong> Grade 10 Academic Area<br>
    <strong>Validity:</strong> Today (Until 6:00 PM)<br>
    <div style="margin-top:15px; text-align:center;">
      <svg width="100" height="100" viewBox="0 0 100 100">
        <rect width="100" height="100" fill="white"/>
        <rect x="5" y="5" width="20" height="20" fill="black"/>
        <rect x="75" y="5" width="20" height="20" fill="black"/>
        <rect x="5" y="75" width="20" height="20" fill="black"/>
        <rect x="35" y="35" width="30" height="30" fill="black"/>
      </svg>
    </div>
  `;
  btn.style.display = "none";
  modal.showModal();
};

// Download Ward Smart ID Card (Parent Item 10)
window.downloadSmartID = function() {
  alert("Smart RFID ID Card PDF package downloaded to local storage!");
};

// Open school uniforms shop (Parent Item 14)
window.openSchoolShop = function() {
  const modal = document.getElementById("actionModal");
  const title = document.getElementById("modalTitle");
  const body = document.getElementById("modalBody");
  const extra = document.getElementById("modalExtraContainer");
  const preview = document.getElementById("modalPreview");
  const btn = document.getElementById("modalActionButton");

  title.textContent = "🛍️ Greenfield School Uniforms & Books Store";
  body.textContent = "Select uniform size and buy items securely through the school portal fee ledger.";
  extra.style.display = "block";
  document.getElementById("modalExtraTitle").textContent = "Item Catalog:";
  preview.innerHTML = `
    👕 <strong>Regular Polo Shirt (Grade 10 size M)</strong>: ₹450 <button class="small-button" style="float:right;" onclick="buyItem('Polo Shirt', 450)">Order</button><br><br>
    📖 <strong>Grade 10 Mathematics Textbook (Calculus)</strong>: ₹320 <button class="small-button" style="float:right;" onclick="buyItem('Maths Textbook', 320)">Order</button>
  `;
  btn.style.display = "none";
  modal.showModal();
};

window.buyItem = function(name, cost) {
  alert(`Added ${name} (₹${cost}) invoice directly to billing tuition ledger!`);
};

// Open school photo gallery (Parent Item 11)
window.openGallery = function() {
  const modal = document.getElementById("actionModal");
  const title = document.getElementById("modalTitle");
  const body = document.getElementById("modalBody");
  const extra = document.getElementById("modalExtraContainer");
  const preview = document.getElementById("modalPreview");
  const btn = document.getElementById("modalActionButton");

  title.textContent = "📸 School Events Gallery";
  body.textContent = "View recent campus highlight photos.";
  extra.style.display = "block";
  document.getElementById("modalExtraTitle").textContent = "Highlights Feed:";
  preview.innerHTML = `
    🎨 Annual Art Exhibition (June 24) [View Image]<br>
    🏆 Inter-School Physics Olympiad Trophy (June 18) [View Image]<br>
    🌱 Eco-Green Club Tree Plantation (June 10) [View Image]
  `;
  btn.style.display = "none";
  modal.showModal();
};

// Submit Support ticket (Parent Item 16)
window.submitTicket = function() {
  const ticket = prompt("Describe your support ticket problem:");
  if (ticket) {
    alert(`Support ticket logged successfully! Ticket Ref: #${Math.floor(Math.random() * 89999 + 10000)}. Admin will respond via email.`);
  }
};

// Approve leave requests (Teacher Item 11)
window.approveLeave = async function(id) {
  try {
    await apiFetch("/api/platform/leave/approve", {
      method: "POST",
      body: JSON.stringify({ id, status: "Approved" })
    });
    alert("Leave request approved!");
    location.reload();
  } catch (err) {
    alert("Error: " + err.message);
  }
};
window.denyLeave = async function(id) {
  try {
    await apiFetch("/api/platform/leave/approve", {
      method: "POST",
      body: JSON.stringify({ id, status: "Rejected" })
    });
    alert("Leave request rejected!");
    location.reload();
  } catch (err) {
    alert("Error: " + err.message);
  }
};

// Submit leave request (Parent Item 8)
window.submitLeaveRequest = async function(event) {
  event.preventDefault();
  const reason = document.getElementById("parentLeaveReason").value;
  const date = document.getElementById("parentLeaveDate").value;
  try {
    await apiFetch("/api/platform/leave", {
      method: "POST",
      body: JSON.stringify({ reason, date })
    });
    alert(`Leave request for ${date} ("${reason}") submitted successfully to class teacher!`);
    document.getElementById("parentLeaveReason").value = "";
    document.getElementById("parentLeaveDate").value = "";
  } catch (err) {
    alert("Leave request failed: " + err.message);
  }
};

// Log Student Attendance (Teacher Item 1)
window.logAttendance = function(studentId, status) {
  alert(`Logged attendance for Student #${studentId} as ${status.toUpperCase()}!`);
};

// Save syllabus progress (Teacher Item 2)
window.updateSyllabusLabel = function(val) {
  document.getElementById("syllabusVal").textContent = `${val}%`;
};
window.saveSyllabusProgress = function() {
  const val = document.getElementById("syllabusRange").value;
  alert(`Grade 10 Calculus Syllabus progress updated to ${val}% in core portal ledger!`);
};

// Broadcast notice (Teacher Item 3)
window.broadcastNotice = async function(event) {
  event.preventDefault();
  const title = document.getElementById("broadTitle").value;
  const body = document.getElementById("broadBody").value;
  
  try {
    await apiFetch("/api/notices", {
      method: "POST",
      body: JSON.stringify({
        title,
        body,
        priority: "Today",
        target_role: "student"
      })
    });
    alert(`Notice "${title}" broadcasted successfully to all Grade 10 students!`);
    document.getElementById("broadTitle").value = "";
    document.getElementById("broadBody").value = "";
  } catch (err) {
    alert(err.message);
  }
};

// Teacher HRMS downloads payslip (Teacher Item 16)
window.downloadPayslip = function() {
  alert("Payslip PDF stub for June 2026 downloaded!");
};
window.requestStaffLeave = function() {
  const days = prompt("Enter number of leave days requested from Principal:");
  if (days) {
    alert(`Request for ${days} days staff leave submitted to Principal Desk!`);
  }
};

// Configure Bus Route Paths (Admin Item 2)
window.configureRoutes = function() {
  alert("School Bus Route Path editor opened. Active Route B settings: 10 stops.");
};

// Approve staff leaves (Admin Item 3)
window.approveTeacherLeaves = function() {
  alert("Approved staff leave application for Prof. Sharma (3 days medical).");
};

// Censor words in council chats (Admin Item 6)
window.configureCensorWords = function() {
  const word = prompt("Enter word to add to global chat censorship registry:");
  if (word) {
    alert(`Word "${word}" added successfully to bad words list.`);
  }
};

// Trigger AI Summary modal (Parent Item 1)
window.triggerAISummaryModal = function() {
  const modal = document.getElementById("actionModal");
  const title = document.getElementById("modalTitle");
  const body = document.getElementById("modalBody");
  const extra = document.getElementById("modalExtraContainer");
  const preview = document.getElementById("modalPreview");
  const btn = document.getElementById("modalActionButton");

  title.textContent = "AI Ward Performance Summary";
  body.textContent = "Orbitus Autopilot parses grades, attendance, and fee ledgers to compile an institutional parent summary, saving administrative time.";
  extra.style.display = "block";
  document.getElementById("modalExtraTitle").textContent = "AI Draft Email Preview:";
  preview.textContent = `Dear parents of Aarav Mehta,\n\nHere is a quick summary from Greenfield Public School. Aarav has been attending classes consistently with an overall attendance rate of 91.8%. In academics, they are maintaining stable grades. Currently, there is 1 pending payment invoice due on July 15. Please review the notices board for consent releases.\n\nWarm regards,\nGreenfield School Admin.`;
  btn.style.display = "none";
  modal.showModal();
};

// Trigger emergency panic siren (Teacher Item 12)
window.triggerGlobalPanicSiren = async function() {
  try {
    await apiFetch("/api/notices", {
      method: "POST",
      body: JSON.stringify({
        title: "CRITICAL SAFETY SIREN ALERT",
        body: "Principal triggered school security panic alert. Evacuate to assembly area.",
        priority: "Action",
        target_role: "all"
      })
    });
    alert("CRITICAL: Global emergency alarm broadcasted to all users!");
  } catch (err) {
    alert(err.message);
  }
};

// Approve Consent Form (Parent Item 6)
window.triggerConsentModal = function() {
  const modal = document.getElementById("actionModal");
  const title = document.getElementById("modalTitle");
  const body = document.getElementById("modalBody");
  const extra = document.getElementById("modalExtraContainer");
  const preview = document.getElementById("modalPreview");
  const btn = document.getElementById("modalActionButton");

  title.textContent = "Term 1 Physics Lab Consent Form";
  body.textContent = "Please authorize consent to allow Aarav to participate in Wave Optics practical lab sessions.";
  extra.style.display = "none";
  btn.style.display = "block";
  btn.textContent = "Sign & Authorize Consent";
  btn.onclick = () => {
    alert("Consent authorized and sent to Prof. Sharma.");
    modal.close();
  };
  modal.showModal();
};

// Passkey enrollment API call
window.triggerPasskeyRegister = async function() {
  try {
    // 1. Get registration options from server
    const options = await apiFetch("/api/auth/passkey/register-options", { method: "POST" });
    
    // SimpleWebAuthn browser-side ArrayBuffer translations
    // challenge
    options.challenge = base64UrlToBuffer(options.challenge);
    // user.id
    options.user.id = base64UrlToBuffer(options.user.id);
    // excludeCredentials
    if (options.excludeCredentials) {
      options.excludeCredentials.forEach(c => c.id = base64UrlToBuffer(c.id));
    }

    // 2. Call browser navigator.credentials API
    const credential = await navigator.credentials.create({ publicKey: options });
    
    // 3. Translate binary response credential to base64url for transmission
    const serializedResponse = {
      id: credential.id,
      rawId: bufferToBase64Url(credential.rawId),
      type: credential.type,
      response: {
        clientDataJSON: bufferToBase64Url(credential.response.clientDataJSON),
        attestationObject: bufferToBase64Url(credential.response.attestationObject),
        transports: credential.response.getTransports ? credential.response.getTransports() : []
      }
    };

    // 4. Verify on server
    const result = await apiFetch("/api/auth/passkey/register-verify", {
      method: "POST",
      body: JSON.stringify(serializedResponse)
    });

    if (result.verified) {
      alert("🚀 Passkey successfully registered! You can now log in instantly using biometrics (TouchID / Windows Hello).");
    } else {
      alert("Passkey registration failed validation.");
    }
  } catch (err) {
    console.error(err);
    alert(`Passkey registration canceled or failed: ${err.message}`);
  }
};

// 2FA Security setups
window.trigger2FASetupModal = async function() {
  try {
    const data = await apiFetch("/api/auth/totp/setup");
    
    const modal = document.getElementById("actionModal");
    const title = document.getElementById("modalTitle");
    const body = document.getElementById("modalBody");
    const extra = document.getElementById("modalExtraContainer");
    const preview = document.getElementById("modalPreview");
    const btn = document.getElementById("modalActionButton");

    title.textContent = "🛡️ Authenticator 2FA Setup";
    body.textContent = "Scan the QR code below using Google Authenticator or Authy. Enter the generated 6-digit code to activate 2FA.";
    extra.style.display = "block";
    document.getElementById("modalExtraTitle").textContent = "Authenticator Config:";
    
    preview.innerHTML = `
      <div style="text-align:center; margin-bottom:15px;">
        <img src="${data.qrUrl}" alt="Authenticator QR Code" style="border:1px solid var(--line); border-radius:10px; padding:10px; background:white;">
        <p style="margin:5px 0; font-size:0.8rem; color:var(--muted);">Secret Key: <code>${data.secret}</code></p>
      </div>
      <div class="form-group">
        <input type="text" id="setupTotpVerifyCode" class="form-input" placeholder="000000" maxlength="6" style="text-align:center; letter-spacing:4px; font-weight:800; font-size:1.15rem;">
      </div>
    `;

    btn.style.display = "block";
    btn.textContent = "Verify & Enable 2FA";
    btn.onclick = async () => {
      const code = document.getElementById("setupTotpVerifyCode").value;
      try {
        const verifyResult = await apiFetch("/api/auth/totp/verify", {
          method: "POST",
          body: JSON.stringify({ code })
        });
        if (verifyResult.verified) {
          alert("🛡️ Two-Factor Authentication activated successfully!");
          modal.close();
        }
      } catch (err) {
        alert(err.message);
      }
    };
    
    modal.showModal();
  } catch (err) {
    alert(err.message);
  }
};

// Base64Url <-> ArrayBuffer helper utils
function base64UrlToBuffer(base64url) {
  const padding = "=".repeat((4 - (base64url.length % 4)) % 4);
  const base64 = (base64url + padding).replace(/\-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray.buffer;
}

function bufferToBase64Url(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 = window.btoa(binary);
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
}

// AI Copilot Integration client actions
window.askAITutor = async function() {
  const query = document.getElementById("aiTutorQuery").value.trim();
  if (!query) return;
  const resDiv = document.getElementById("aiTutorResponse");
  resDiv.textContent = "Asking AI tutor Study Buddy...";
  
  try {
    const data = await apiFetch("/api/analytics/ai-copilot", {
      method: "POST",
      body: JSON.stringify({ type: "tutor", prompt: query })
    });
    resDiv.innerHTML = data.response
      .replace(/### (.*)/g, "<h3 style='margin:0 0 10px 0; font-size:1.1rem; font-weight:700;'>$1</h3>")
      .replace(/\* (.*)/g, "<p style='margin:4px 0;'>• $1</p>")
      .replace(/\n\n/g, "<br>");
  } catch (err) {
    resDiv.textContent = `Error: ${err.message}`;
  }
};

window.aiPrioritizeTasks = async function() {
  try {
    const res = await apiFetch("/api/analytics/ai-copilot", {
      method: "POST",
      body: JSON.stringify({ type: "prioritize" })
    });
    alert(res.response.replace(/### (.*)/g, "$1").replace(/\* (.*)/g, "• $1"));
  } catch (err) {
    alert(err.message);
  }
};

window.triggerAISummaryModal = async function() {
  const modal = document.getElementById("actionModal");
  const title = document.getElementById("modalTitle");
  const body = document.getElementById("modalBody");
  const extra = document.getElementById("modalExtraContainer");
  const preview = document.getElementById("modalPreview");
  const btn = document.getElementById("modalActionButton");

  title.textContent = "📊 AI Ward Academic Performance Report";
  body.textContent = "Generated instantly by Orbitus Copilot:";
  extra.style.display = "none";
  btn.style.display = "block";
  btn.textContent = "Dismiss";
  btn.onclick = () => modal.close();

  preview.innerHTML = "Generating AI Performance analysis...";

  try {
    const res = await apiFetch("/api/analytics/ai-copilot", {
      method: "POST",
      body: JSON.stringify({ type: "ward-report" })
    });
    preview.innerHTML = res.response
      .replace(/### (.*)/g, "<h4 style='margin:10px 0 5px 0; font-weight:700;'>$1</h4>")
      .replace(/\* (.*)/g, "<p style='margin:4px 0;'>• $1</p>")
      .replace(/> (.*)/g, "<blockquote style='border-left:3px solid var(--accent); padding-left:10px; margin:10px 0; color:var(--muted);'>$1</blockquote>")
      .replace(/\n/g, "<br>");
  } catch (err) {
    preview.textContent = err.message;
  }

  modal.showModal();
};

window.triggerConsentReview = async function() {
  try {
    const res = await apiFetch("/api/analytics/ai-copilot", {
      method: "POST",
      body: JSON.stringify({ type: "consent-review" })
    });
    alert(res.response.replace(/### (.*)/g, "$1").replace(/\* (.*)/g, "• $1"));
  } catch (err) {
    alert(err.message);
  }
};

window.generateAILesson = async function() {
  const query = document.getElementById("aiLessonQuery").value.trim();
  if (!query) return;
  const resDiv = document.getElementById("aiLessonResponse");
  resDiv.textContent = "Generating lesson worksheets and DPP items...";
  
  try {
    const data = await apiFetch("/api/analytics/ai-copilot", {
      method: "POST",
      body: JSON.stringify({ type: "lesson-plan", prompt: query })
    });
    resDiv.innerHTML = data.response
      .replace(/### (.*)/g, "<h3 style='margin:0 0 10px 0; font-size:1.1rem; font-weight:700;'>$1</h3>")
      .replace(/#### (.*)/g, "<h4 style='margin:8px 0 4px 0; font-weight:700;'>$1</h4>")
      .replace(/\* (.*)/g, "<p style='margin:4px 0;'>• $1</p>")
      .replace(/\n\n/g, "<br>");
  } catch (err) {
    resDiv.textContent = `Error: ${err.message}`;
  }
};

window.triggerRiskCheck = async function(name) {
  try {
    const res = await apiFetch("/api/analytics/ai-copilot", {
      method: "POST",
      body: JSON.stringify({ type: "risk-intervention", prompt: name })
    });
    alert(res.response.replace(/### (.*)/g, "$1").replace(/\* (.*)/g, "• $1"));
  } catch (err) {
    alert(err.message);
  }
};

window.triggerSafetyAgent = async function() {
  const query = document.getElementById("aiSafetyQuery").value.trim();
  if (!query) return;
  const resDiv = document.getElementById("aiSafetyResponse");
  resDiv.textContent = "Analyzing safety violation context...";
  
  try {
    const data = await apiFetch("/api/analytics/ai-copilot", {
      method: "POST",
      body: JSON.stringify({ type: "safety-mediation", prompt: query })
    });
    resDiv.innerHTML = data.response
      .replace(/### (.*)/g, "<h3 style='margin:0 0 10px 0; font-size:1.15rem; font-weight:700;'>$1</h3>")
      .replace(/\* (.*)/g, "<p style='margin:4px 0;'>• $1</p>")
      .replace(/\n\n/g, "<br>");
  } catch (err) {
    resDiv.textContent = `Error: ${err.message}`;
  }
};

window.configureRoutes = async function() {
  const newPath = prompt("Enter new school bus route configuration:");
  if (!newPath) return;
  try {
    await apiFetch("/api/platform/config", {
      method: "POST",
      body: JSON.stringify({ key: "bus_routes", value: newPath })
    });
    alert("Bus route configurations updated in database!");
  } catch (err) {
    alert("Failed to save: " + err.message);
  }
};

window.configureCensorWords = async function() {
  const newWords = prompt("Enter banned words (separated by commas):");
  if (!newWords) return;
  try {
    await apiFetch("/api/platform/config", {
      method: "POST",
      body: JSON.stringify({ key: "banned_words", value: newWords })
    });
    alert("Banned words list updated in database!");
  } catch (err) {
    alert("Failed to save: " + err.message);
  }
};

window.downloadPayslip = async function() {
  try {
    const slips = await apiFetch("/api/platform/payroll");
    if (slips.length > 0) {
      alert(`Payslip for ${slips[0].month} (Amount: ₹${slips[0].amount}) downloaded!`);
    } else {
      alert("No payroll records found for your teacher account.");
    }
  } catch (err) {
    alert("Failed: " + err.message);
  }
};

window.logAttendance = async function(studentId, status) {
  const subject = "Mathematics";
  const date = new Date().toISOString().split("T")[0];
  try {
    await apiFetch("/api/attendance", {
      method: "POST",
      body: JSON.stringify({ student_id: studentId, subject, date, status })
    });
    alert(`Logged attendance for Student #${studentId} as ${status} in database!`);
  } catch (err) {
    alert("Failed: " + err.message);
  }
};
