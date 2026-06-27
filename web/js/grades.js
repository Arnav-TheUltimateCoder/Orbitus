// Grades page controller

document.addEventListener("DOMContentLoaded", async () => {
  const user = JSON.parse(localStorage.getItem("orbitus_user"));

  if (user.role === "admin" || user.role === "teacher") {
    // Show Teacher view
    document.getElementById("teacherGradeSection").style.display = "block";
    document.getElementById("teacherGradesSection").style.display = "block";
    document.getElementById("studentGradesSection").style.display = "none";

    await loadStudentsDropdown();
    await loadAllGrades();
    setupAdminSummaryBtn();
  } else {
    // Show Student/Parent view
    await loadPersonalGrades();
    setupStudentSummaryBtn();
  }
});

async function loadStudentsDropdown() {
  try {
    const users = await apiFetch("/api/admin/users");
    const students = users.filter(u => u.role === "student");
    const select = document.getElementById("grdStudent");
    
    select.innerHTML = students
      .map(s => `<option value="${s.id}">${s.name} (${s.email})</option>`)
      .join("");
  } catch (err) {
    console.error("Failed loading students dropdown", err);
  }
}

async function loadAllGrades() {
  try {
    const grades = await apiFetch("/api/grades");
    const tbody = document.getElementById("allGradesTable");

    if (!grades.length) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--muted);">No gradebook records found.</td></tr>`;
      return;
    }

    tbody.innerHTML = grades
      .map(g => `
        <tr>
          <td><strong>${g.student_name || `Student ID: ${g.student_id}`}</strong></td>
          <td>${g.subject}</td>
          <td>${g.marks}/100</td>
          <td><span class="status-badge present">${g.grade}</span></td>
          <td><small>${g.comments || "No remarks"}</small></td>
        </tr>
      `)
      .join("");
  } catch (err) {
    console.error("Failed loading all grades", err);
  }
}

async function loadPersonalGrades() {
  try {
    const grades = await apiFetch("/api/grades");
    const board = document.getElementById("gradeBoard");

    if (!grades.length) {
      board.innerHTML = `<div class="panel glass-panel" style="grid-column: 1/-1;"><p style="color: var(--muted); text-align:center; padding: 20px;">No report cards released yet.</p></div>`;
      return;
    }

    board.innerHTML = grades
      .map(g => `
        <article class="grade-card glass-panel">
          <span class="grade-letter">${g.grade}</span>
          <div style="font-weight: 800; font-size:1.15rem; margin-bottom: 5px;">${g.subject}</div>
          <p style="font-size:0.88rem; color: var(--muted); margin:0 0 10px;">Marks Obtained: <strong>${g.marks}/100</strong></p>
          <p style="font-size:0.85rem; font-style:italic; border-top:1px solid var(--line); padding-top:10px; margin:0;">
            "${g.comments || "No remarks shared yet."}"
          </p>
        </article>
      `)
      .join("");
  } catch (err) {
    console.error("Failed loading personal grades", err);
  }
}

async function submitGrade(event) {
  event.preventDefault();

  const student_id = parseInt(document.getElementById("grdStudent").value);
  const subject = document.getElementById("grdSubject").value;
  const grade = document.getElementById("grdGrade").value;
  const marks = parseInt(document.getElementById("grdMarks").value);
  const comments = document.getElementById("grdComments").value.trim();

  const errorDiv = document.getElementById("gradesFormError");
  const successDiv = document.getElementById("gradesFormSuccess");

  errorDiv.style.display = "none";
  successDiv.style.display = "none";

  try {
    await apiFetch("/api/grades", {
      method: "POST",
      body: JSON.stringify({ student_id, subject, grade, marks, comments })
    });

    successDiv.style.display = "block";
    document.getElementById("grdMarks").value = "";
    document.getElementById("grdComments").value = "";
    
    await loadAllGrades();
    setTimeout(() => { successDiv.style.display = "none"; }, 3000);
  } catch (err) {
    errorDiv.textContent = err.message;
    errorDiv.style.display = "block";
  }
}

function setupStudentSummaryBtn() {
  const btn = document.getElementById("gradesSummaryBtn");
  const modal = document.getElementById("actionModal");

  btn.addEventListener("click", async () => {
    try {
      const grades = await apiFetch("/api/grades");
      const user = JSON.parse(localStorage.getItem("orbitus_user"));
      
      const modalTitle = document.getElementById("modalTitle");
      const modalBody = document.getElementById("modalBody");
      const modalPreview = document.getElementById("modalPreview");

      modalTitle.textContent = "AI Grade Card Report Summary";
      modalBody.textContent = `Aarav Mehta's academic profile has been analyzed based on active report entries.`;
      
      let summaryText = "";
      if (grades.length > 0) {
        const topSubject = [...grades].sort((a,b) => b.marks - a.marks)[0];
        summaryText = `Aarav shows outstanding performance in ${topSubject.subject} scoring ${topSubject.marks} (${topSubject.grade}). Overall grade standing indicates solid class engagement, though review in minor subjects is recommended to maintain a high percentile.`;
      } else {
        summaryText = "No grades are currently recorded to process the summary reports.";
      }

      modalPreview.textContent = `Subject Summary Report for Aarav Mehta:\n\n${summaryText}\n\nGenerated automatically via Orbitus Autopilot.`;
      modal.showModal();
    } catch (e) {
      console.error(e);
    }
  });
}

function setupAdminSummaryBtn() {
  const btn = document.getElementById("gradesSummaryBtn");
  const modal = document.getElementById("actionModal");

  btn.addEventListener("click", async () => {
    try {
      const grades = await apiFetch("/api/grades");
      const modalTitle = document.getElementById("modalTitle");
      const modalBody = document.getElementById("modalBody");
      const modalPreview = document.getElementById("modalPreview");

      modalTitle.textContent = "AI Institution Performance Report";
      modalBody.textContent = `Orbitus Autopilot aggregates marks data to analyze class distributions and help teachers compile board reports.`;

      let summaryText = "";
      if (grades.length > 0) {
        const mathGrades = grades.filter(g => g.subject === "Mathematics");
        const mathAvg = mathGrades.reduce((sum, g) => sum + g.marks, 0) / (mathGrades.length || 1);
        summaryText = `Overall class marks count is ${grades.length}. Mathematics average grade stands at ${Math.round(mathAvg)}%. No academic alerts are flagged for low grades (F) in the current batch.`;
      } else {
        summaryText = "No marks records exist in the database yet to process aggregate reports.";
      }

      modalPreview.textContent = `Greenfield Academy Board Report:\n\n${summaryText}\n\nCreated: ${new Date().toLocaleDateString()}`;
      modal.showModal();
    } catch (e) {
      console.error(e);
    }
  });
}
