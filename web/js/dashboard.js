// Dashboard overview controller

document.addEventListener("DOMContentLoaded", async () => {
  try {
    // 1. Fetch Notice Board Data
    const notices = await apiFetch("/api/notices");
    document.getElementById("metricNotices").textContent = notices.length;
    renderNotices(notices.slice(0, 3)); // show top 3 on dashboard

    // 2. Fetch Attendance Data
    const attendance = await apiFetch("/api/attendance");
    processAttendance(attendance);

    // 3. Fetch Grades Data
    const grades = await apiFetch("/api/grades");
    processGrades(grades);

    // 4. Fetch Billing Data
    const bills = await apiFetch("/api/billing");
    processBilling(bills);

    // 5. Setup Summary AI modal
    setupSummaryModal();

  } catch (err) {
    console.error("Failed loading dashboard data", err);
  }
});

function renderNotices(notices) {
  const container = document.getElementById("overviewNotices");
  if (!notices.length) {
    container.innerHTML = `<p style="color: var(--muted); padding: 15px;">No active announcements.</p>`;
    return;
  }

  container.innerHTML = notices
    .map(notice => `
      <article class="notice-item">
        <div>
          <strong>${notice.title}</strong>
          <p style="font-size:0.85rem; margin:5px 0;">${notice.body}</p>
        </div>
        <span class="priority" style="background: var(--accent-soft); color: var(--accent-strong); font-size:0.75rem; padding: 4px 8px; border-radius:6px; font-weight:800;">
          ${notice.priority}
        </span>
      </article>
    `)
    .join("");
}

function processAttendance(logs) {
  const container = document.getElementById("attendanceBars");
  if (!logs.length) {
    document.getElementById("metricAttendance").textContent = "N/A";
    document.getElementById("metricAttendanceSub").textContent = "No logs recorded";
    container.innerHTML = `<p style="color: var(--muted); padding: 15px;">No records available.</p>`;
    return;
  }

  // Calculate totals by subject
  const subjectsMap = {};
  logs.forEach(log => {
    if (!subjectsMap[log.subject]) {
      subjectsMap[log.subject] = { present: 0, total: 0 };
    }
    subjectsMap[log.subject].total += 1;
    if (log.status === "Present") {
      subjectsMap[log.subject].present += 1;
    }
  });

  let totalPresent = 0;
  let totalClasses = 0;
  const barsHtml = [];

  for (const [subj, data] of Object.entries(subjectsMap)) {
    const rate = Math.round((data.present / data.total) * 100);
    totalPresent += data.present;
    totalClasses += data.total;

    barsHtml.push(`
      <div class="bar-row" style="padding: 10px 0;">
        <header style="display:flex; justify-content:space-between; font-size:0.85rem; font-weight:700; margin-bottom:5px;">
          <span>${subj}</span>
          <span>${rate}% (${data.present}/${data.total})</span>
        </header>
        <div class="bar-track" aria-hidden="true" style="height:6px; background:rgba(0,0,0,0.06); border-radius:4px;">
          <div class="bar-fill" style="width: ${rate}%; height:100%; background:var(--accent-strong); border-radius:4px;"></div>
        </div>
      </div>
    `);
  }

  const overallRate = Math.round((totalPresent / totalClasses) * 100);
  document.getElementById("metricAttendance").textContent = `${overallRate}%`;
  
  const metricSub = document.getElementById("metricAttendanceSub");
  if (overallRate >= 90) {
    metricSub.textContent = "Excellent standing";
    metricSub.style.color = "var(--accent)";
  } else if (overallRate >= 75) {
    metricSub.textContent = "Satisfactory standing";
    metricSub.style.color = "var(--accent)";
  } else {
    metricSub.textContent = "Needs attention (below 75%)";
    metricSub.style.color = "#cc0000";
  }

  container.innerHTML = barsHtml.slice(0, 3).join(""); // show top 3 subjects
}

function processGrades(grades) {
  if (!grades.length) {
    document.getElementById("metricGrade").textContent = "N/A";
    document.getElementById("metricGradeSub").textContent = "No marks entries";
    return;
  }

  // Map letters to GP points
  const gpValues = { "A": 4.0, "A-": 3.7, "B+": 3.3, "B": 3.0, "B-": 2.7, "C+": 2.3, "C": 2.0, "F": 0.0 };
  let totalPoints = 0;
  let count = 0;

  grades.forEach(g => {
    const letter = g.grade;
    if (gpValues[letter] !== undefined) {
      totalPoints += gpValues[letter];
      count += 1;
    }
  });

  const gpa = count > 0 ? (totalPoints / count).toFixed(2) : "0.00";
  
  // Find highest grade
  const sorted = [...grades].sort((a,b) => b.marks - a.marks);
  const topGrade = sorted[0].grade;

  document.getElementById("metricGrade").textContent = topGrade;
  document.getElementById("metricGradeSub").textContent = `GPA Score: ${gpa}`;
}

function processBilling(bills) {
  const unpaid = bills.filter(b => b.status === "Unpaid");
  const totalUnpaid = unpaid.reduce((sum, b) => sum + b.amount, 0);

  const duesEl = document.getElementById("metricTuition");
  const duesSubEl = document.getElementById("metricTuitionSub");

  duesEl.textContent = `₹${totalUnpaid.toLocaleString()}`;
  
  if (totalUnpaid > 0) {
    duesSubEl.textContent = `${unpaid.length} pending invoices`;
    duesSubEl.style.color = "#cc0000";
  } else {
    duesSubEl.textContent = "Fully paid";
    duesSubEl.style.color = "var(--accent)";
  }
}

function setupSummaryModal() {
  const summaryBtn = document.getElementById("summaryBtn");
  const modal = document.getElementById("actionModal");

  summaryBtn.addEventListener("click", () => {
    const user = JSON.parse(localStorage.getItem("orbitus_user"));
    const modalTitle = document.getElementById("modalTitle");
    const modalBody = document.getElementById("modalBody");
    const modalPreview = document.getElementById("modalPreview");

    modalTitle.textContent = "AI Student Autopilot Summary";
    modalBody.textContent = `Orbitus AI aggregates student data to draft standard parent updates, saving administrative email hours.`;
    
    modalPreview.textContent = `Dear parents of ${user.name},\n\nWe would like to share a quick update from Greenfield Public School. Aarav has been attending classes consistently with satisfactory standing. In academics, they are maintaining solid performance. Currently, there is 1 pending payment invoice due on July 15. Please check the portal to pay dues and review the notice board for any new school consents.\n\nWarm regards,\nGreenfield School Administration.`;
    
    modal.showModal();
  });
}
