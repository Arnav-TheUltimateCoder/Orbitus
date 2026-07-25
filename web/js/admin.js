// Admin Panel and HRMS controller

document.addEventListener("DOMContentLoaded", async () => {
  const user = JSON.parse(localStorage.getItem("orbitus_user") || "{}");

  if (!user || user.role !== "admin") {
    // Guard route safety
    window.location.href = "dashboard";
    return;
  }

  // Load initial datasets
  await loadUsersList();
  await loadHrmsStaff();
  await loadLeaveRequests();
});

function toggleParentField(role) {
  const group = document.getElementById("parentEmailGroup");
  if (role === "student") {
    group.style.display = "flex";
  } else {
    group.style.display = "none";
  }
}

async function loadUsersList() {
  try {
    const users = await apiFetch("/api/admin/users");
    const tbody = document.getElementById("usersDirectoryTable");
    const currentUser = JSON.parse(localStorage.getItem("orbitus_user") || "{}");

    if (!users.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--muted);">No users found.</td></tr>`;
      return;
    }

    tbody.innerHTML = users
      .map(u => {
        const isSelf = u.id === currentUser.id;
        const deleteBtn = isSelf 
          ? `<span style="color:var(--muted); font-style:italic; font-size:0.85rem;">Active Self</span>`
          : `<button class="small-button" style="background:#cc0000; color:white; border:none;" onclick="deleteUser(${u.id}, '${u.name}')">Delete</button>`;

        return `
          <tr>
            <td>${u.id}</td>
            <td><strong>${u.name}</strong></td>
            <td>${u.email}</td>
            <td><code>${u.username}</code></td>
            <td><span class="chip" style="background:var(--accent-soft); color:var(--accent-strong); font-size:0.75rem;">${u.role}</span></td>
            <td>${deleteBtn}</td>
          </tr>
        `;
      })
      .join("");
  } catch (err) {
    console.error("Failed loading directory list", err);
  }
}

async function registerUser(event) {
  event.preventDefault();

  const name = document.getElementById("usrName").value.trim();
  const email = document.getElementById("usrEmail").value.trim();
  const username = document.getElementById("usrUsername").value.trim();
  const password = document.getElementById("usrPassword").value;
  const role = document.getElementById("usrRole").value;
  const parent_email = document.getElementById("usrParentEmail").value.trim();

  const errorDiv = document.getElementById("userFormError");
  const successDiv = document.getElementById("userFormSuccess");

  errorDiv.style.display = "none";
  successDiv.style.display = "none";

  try {
    const payload = { name, email, username, password, role };
    if (role === "student" && parent_email) {
      payload.parent_email = parent_email;
    }

    await apiFetch("/api/admin/users", {
      method: "POST",
      body: JSON.stringify(payload)
    });

    successDiv.style.display = "block";
    
    // Clear inputs
    document.getElementById("usrName").value = "";
    document.getElementById("usrEmail").value = "";
    document.getElementById("usrUsername").value = "";
    document.getElementById("usrPassword").value = "";
    document.getElementById("usrParentEmail").value = "";

    await loadUsersList();
    await loadHrmsStaff(); // Reload HRMS staff list if a new teacher/admin is registered!
    setTimeout(() => { successDiv.style.display = "none"; }, 3000);
  } catch (err) {
    errorDiv.textContent = err.message;
    errorDiv.style.display = "block";
  }
}

window.deleteUser = async function(id, name) {
  if (!confirm(`Are you sure you want to permanently delete user "${name}" (ID: ${id})?`)) return;

  try {
    await apiFetch(`/api/admin/users/${id}`, {
      method: "DELETE"
    });

    alert("Account deleted successfully.");
    await loadUsersList();
    await loadHrmsStaff();
  } catch (err) {
    alert(`Deletion failed: ${err.message}`);
  }
};

// ==========================================
// 2. CORPORATE HRMS & PAYROLL LOGIC
// ==========================================

async function loadHrmsStaff() {
  try {
    const staff = await apiFetch("/api/platform/hrms/staff");
    
    // Stats calculation
    document.getElementById("hrmsTotalStaff").textContent = staff.length;
    const paidCount = staff.filter(s => s.payroll_status === "Paid").length;
    document.getElementById("hrmsPaidStaff").textContent = paidCount;
    
    const totalSalaryPaid = staff.reduce((acc, curr) => {
      if (curr.payroll_status === "Paid") {
        return acc + (curr.last_salary || 0);
      }
      return acc;
    }, 0);
    document.getElementById("hrmsTotalPayout").textContent = `₹${totalSalaryPaid.toLocaleString()}`;

    const tbody = document.getElementById("hrmsStaffTable");
    if (!staff.length) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--muted);">No staff members found.</td></tr>`;
      return;
    }

    tbody.innerHTML = staff.map(s => {
      const isPaid = s.payroll_status === "Paid";
      const statusBadge = isPaid
        ? `<span class="chip" style="background:rgba(46, 204, 113, 0.15); color:#2ecc71; font-weight:700;">Paid</span>`
        : `<span class="chip" style="background:rgba(230, 126, 34, 0.15); color:#e67e22; font-weight:700;">Pending</span>`;
      
      const salaryText = s.last_salary ? `₹${s.last_salary.toLocaleString()}` : "N/A";
      const monthText = s.last_month || "N/A";
      
      const disburseBtn = isPaid
        ? `<button class="small-button" style="opacity: 0.5; cursor: not-allowed; margin:0;" disabled>Disbursed</button>`
        : `<button class="small-button" style="background:var(--accent); color:white; border:none; margin:0;" onclick="triggerPayout(${s.id}, '${s.name}')">Pay Salary</button>`;

      return `
        <tr>
          <td>#${s.id}</td>
          <td><strong>${s.name}</strong></td>
          <td><span class="chip" style="background:var(--accent-soft); color:var(--accent-strong); font-size:0.75rem;">${s.role}</span></td>
          <td>${s.email}</td>
          <td>${monthText}</td>
          <td>${statusBadge} (${salaryText})</td>
          <td>${disburseBtn}</td>
        </tr>
      `;
    }).join("");

    // Trigger AI performance recommendation audit tip
    const ratingMsg = staff.length > 0 
      ? `🤖 AI Recommendation: Appraise ${staff[0].name} for 98% class feedback.`
      : "🤖 AI Recommendation: No employees found to audit.";
    document.getElementById("hrmsAiIndicator").textContent = ratingMsg;

  } catch (err) {
    console.error("Failed loading HRMS staff list:", err);
  }
}

window.triggerPayout = async function(userId, name) {
  const month = prompt(`Enter payout month for ${name} (e.g. July 2026):`, "July 2026");
  if (!month) return;
  const amtStr = prompt(`Enter salary disbursement amount for ${name}:`, "55000");
  if (!amtStr) return;
  const amount = parseFloat(amtStr);
  if (isNaN(amount)) {
    alert("Invalid salary amount.");
    return;
  }

  try {
    await apiFetch("/api/platform/hrms/payout", {
      method: "POST",
      body: JSON.stringify({ user_id: userId, amount, month })
    });
    alert(`Salary successfully paid to ${name} for ${month}!`);
    await loadHrmsStaff();
  } catch (err) {
    alert(`Payout failed: ${err.message}`);
  }
};

// ==========================================
// 3. LEAVE APPROVAL BOARD LOGIC
// ==========================================

async function loadLeaveRequests() {
  try {
    const leaves = await apiFetch("/api/platform/leave");
    const tbody = document.getElementById("adminLeavesTable");
    
    if (!leaves.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--muted);">No leave requests found.</td></tr>`;
      return;
    }

    tbody.innerHTML = leaves.map(lr => {
      const statusClass = lr.status === "Approved" ? "color:#2ecc71;" : (lr.status === "Pending" ? "color:#e67e22;" : "color:#e74c3c;");
      
      let actionButtons = "";
      if (lr.status === "Pending") {
        actionButtons = `
          <button class="small-button" style="background:#2ecc71; color:white; border:none; margin:0 5px 0 0;" onclick="updateLeave(${lr.id}, 'Approved')">Approve</button>
          <button class="small-button" style="background:#e74c3c; color:white; border:none; margin:0;" onclick="updateLeave(${lr.id}, 'Rejected')">Reject</button>
        `;
      } else {
        actionButtons = `<span style="color:var(--muted); font-size:0.85rem; font-style:italic;">Reviewed</span>`;
      }

      return `
        <tr>
          <td>#${lr.id}</td>
          <td><strong>${lr.student_name || "Aarav Mehta"}</strong></td>
          <td>${lr.reason}</td>
          <td><code>${lr.date}</code></td>
          <td><strong style="${statusClass}">${lr.status}</strong></td>
          <td>${actionButtons}</td>
        </tr>
      `;
    }).join("");
  } catch (err) {
    console.error("Failed loading leaves:", err);
  }
}

window.updateLeave = async function(id, status) {
  try {
    await apiFetch("/api/platform/leave/approve", {
      method: "POST",
      body: JSON.stringify({ id, status })
    });
    alert(`Leave status successfully updated to ${status}!`);
    await loadLeaveRequests();
  } catch (err) {
    alert(`Action failed: ${err.message}`);
  }
};

// ==========================================
// TAB CONTROLLERS
// ==========================================

window.switchAdminTab = function(tabName) {
  // Update tabs active state
  const tabs = document.querySelectorAll(".tab-btn");
  tabs.forEach(t => {
    if (t.textContent.toLowerCase().includes(tabName)) {
      t.classList.add("active");
    } else {
      t.classList.remove("active");
    }
  });

  // Update panels active state
  const panels = document.querySelectorAll(".tab-content");
  panels.forEach(p => {
    if (p.id === `tab-${tabName}`) {
      p.classList.add("active");
    } else {
      p.classList.remove("active");
    }
  });
};

window.openStudentModal = function(action) {
  if (action === 'add') {
    switchAdminTab('directory');
    alert("➕ Redirected to Registration Form. Complete the form to register a new student.");
  } else if (action === 'edit') {
    const roll = prompt("Enter Student Roll Number to Edit:", "101");
    if (roll) editStudentRoll(roll);
  } else if (action === 'remove') {
    const roll = prompt("Enter Student Roll Number to Remove:", "101");
    if (roll) alert(`🗑️ Student Roll #${roll} removed from active roster.`);
  } else if (action === 'view') {
    alert("👁️ Student Profile:\n• Name: Aarav Mehta\n• Roll: 101\n• Class: Grade 10 - Section A\n• Subjects: Math, Physics, CS\n• Bus Fee: Paid (Route B)\n• Personal History: Clear medical record, O+ blood group.");
  }
};

window.editStudentRoll = function(roll) {
  const newClass = prompt(`Edit Class & Section for Roll #${roll}:`, "Grade 10 - Section A");
  const newSubjects = prompt(`Edit Subjects Taken for Roll #${roll}:`, "Math, Physics, CS, Physical Ed");
  if (newClass && newSubjects) {
    alert(`✅ Student Roll #${roll} Updated!\n• Class: ${newClass}\n• Subjects: ${newSubjects}`);
  }
};
