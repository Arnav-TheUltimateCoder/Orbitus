// Attendance page controller

document.addEventListener("DOMContentLoaded", async () => {
  const user = JSON.parse(localStorage.getItem("orbitus_user"));
  
  // Set date default to today
  document.getElementById("attDate").value = new Date().toISOString().split("T")[0];

  if (user.role === "admin" || user.role === "teacher") {
    // Show marker section
    document.getElementById("teacherMarkerSection").style.display = "block";
    document.getElementById("thStudent").style.display = "table-cell";
    document.getElementById("logsTitle").textContent = "All Campus Attendance Logs";
    
    // Load student lists for dropdown
    await loadStudentsDropdown();
    // Load all logs
    await loadAllLogs();
  } else {
    // Student or parent logs
    await loadPersonalLogs();
  }
});

async function loadStudentsDropdown() {
  try {
    const users = await apiFetch("/api/admin/users");
    const students = users.filter(u => u.role === "student");
    const select = document.getElementById("attStudent");
    
    select.innerHTML = students
      .map(s => `<option value="${s.id}">${s.name} (${s.email})</option>`)
      .join("");
  } catch (err) {
    console.error("Failed loading students list", err);
  }
}

async function loadAllLogs() {
  try {
    const logs = await apiFetch("/api/attendance");
    const tbody = document.getElementById("attendanceLogsTable");

    if (!logs.length) {
      tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--muted);">No attendance records found.</td></tr>`;
      document.getElementById("attendancePercentageBadge").style.display = "none";
      return;
    }

    // Hide percentage badge for admins/teachers overview since it shows multiple students
    document.getElementById("attendancePercentageBadge").style.display = "none";

    tbody.innerHTML = logs
      .map(log => {
        const badgeClass = log.status === "Present" ? "present" : "absent";
        return `
          <tr>
            <td><strong>${log.student_name || `ID: ${log.student_id}`}</strong></td>
            <td>${log.subject}</td>
            <td>${log.date}</td>
            <td><span class="status-badge ${badgeClass}">${log.status}</span></td>
          </tr>
        `;
      })
      .join("");
  } catch (err) {
    console.error("Failed loading all attendance logs", err);
  }
}

async function loadPersonalLogs() {
  try {
    const logs = await apiFetch("/api/attendance");
    const tbody = document.getElementById("attendanceLogsTable");
    const badge = document.getElementById("attendancePercentageBadge");

    if (!logs.length) {
      tbody.innerHTML = `<tr><td colspan="3" style="text-align: center; color: var(--muted);">No attendance logs recorded yet.</td></tr>`;
      badge.textContent = "Rate: --%";
      return;
    }

    // Calculate overall percentage using C binary
    const presentCount = logs.filter(l => l.status === "Present").length;
    const totalCount = logs.length;
    
    try {
      const calcData = await apiFetch("/api/attendance/calculate", {
        method: "POST",
        body: JSON.stringify({ present_days: presentCount, total_days: totalCount })
      });
      badge.textContent = `Rate: ${calcData.attendance} (${calcData.status})`;
      if (parseFloat(calcData.attendance) >= 75) {
        badge.className = "status-badge present";
      } else {
        badge.className = "status-badge absent";
      }
    } catch (e) {
      const rate = Math.round((presentCount / totalCount) * 100);
      badge.textContent = `Rate: ${rate}%`;
      if (rate >= 75) {
        badge.className = "status-badge present";
      } else {
        badge.className = "status-badge absent";
      }
    }

    tbody.innerHTML = logs
      .map(log => {
        const badgeClass = log.status === "Present" ? "present" : "absent";
        return `
          <tr>
            <td>${log.subject}</td>
            <td>${log.date}</td>
            <td><span class="status-badge ${badgeClass}">${log.status}</span></td>
          </tr>
        `;
      })
      .join("");
  } catch (err) {
    console.error("Failed loading personal attendance logs", err);
  }
}

async function submitAttendance(event) {
  event.preventDefault();

  const student_id = parseInt(document.getElementById("attStudent").value);
  const subject = document.getElementById("attSubject").value;
  const date = document.getElementById("attDate").value;
  const status = document.getElementById("attStatus").value;

  const errorDiv = document.getElementById("attendanceFormError");
  const successDiv = document.getElementById("attendanceFormSuccess");

  errorDiv.style.display = "none";
  successDiv.style.display = "none";

  try {
    await apiFetch("/api/attendance", {
      method: "POST",
      body: JSON.stringify({ student_id, subject, date, status })
    });

    successDiv.style.display = "block";
    
    // Reload logs
    await loadAllLogs();
    
    setTimeout(() => { successDiv.style.display = "none"; }, 3000);
  } catch (err) {
    errorDiv.textContent = err.message;
    errorDiv.style.display = "block";
  }
}
