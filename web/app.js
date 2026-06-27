const views = [...document.querySelectorAll("[data-view]")];
const navLinks = [...document.querySelectorAll("[data-view-link]")];
const roleSelect = document.querySelector("#roleSelect");
const themeToggle = document.querySelector("#themeToggle");
const modal = document.querySelector("#actionModal");
const modalTitle = document.querySelector("#modalTitle");
const modalBody = document.querySelector("#modalBody");
const modalPreview = document.querySelector("#modalPreview");

const notices = [
  {
    title: "Physics lab consent",
    body: "Parent approval needed before 4:00 PM for tomorrow's practical.",
    priority: "Action"
  },
  {
    title: "Annual day rehearsal",
    body: "Grade 10 rehearsal starts at 2:30 PM in the auditorium.",
    priority: "Today"
  },
  {
    title: "Transport route update",
    body: "Route B will leave seven minutes earlier from Monday.",
    priority: "Info"
  },
  {
    title: "Math recovery worksheet",
    body: "A targeted practice sheet is ready based on the last quiz.",
    priority: "Study"
  }
];

const attendance = [
  ["Mathematics", 96],
  ["Physics", 92],
  ["English", 98],
  ["Computer Science", 95],
  ["Physical Education", 88]
];

const grades = [
  ["Mathematics", "A", "Strong algebra score. Geometry needs one practice session."],
  ["Physics", "B+", "Concepts are improving after lab work and revision notes."],
  ["English", "A-", "Essay structure is clear. Vocabulary range can improve."],
  ["Computer Science", "A", "Excellent performance in arrays and data handling."],
  ["History", "B", "Timeline recall is good. Answer framing needs practice."],
  ["Economics", "B+", "Demand and supply diagrams are now more accurate."]
];

function setView(name) {
  views.forEach((view) => view.classList.toggle("active", view.dataset.view === name));
  navLinks.forEach((link) => link.classList.toggle("active", link.dataset.viewLink === name));
  window.location.hash = name;
}

function renderNotices() {
  const compact = document.querySelector("#overviewNotices");
  const full = document.querySelector("#noticeBoard");
  const noticeMarkup = notices
    .map((notice) => `
      <article class="notice-item">
        <div>
          <strong>${notice.title}</strong>
          <p>${notice.body}</p>
        </div>
        <span class="priority">${notice.priority}</span>
      </article>
    `)
    .join("");

  compact.innerHTML = noticeMarkup.slice(0);
  full.innerHTML = noticeMarkup;
}

function renderAttendance() {
  document.querySelector("#attendanceBars").innerHTML = attendance
    .map(([subject, value]) => `
      <div class="bar-row">
        <header>
          <span>${subject}</span>
          <span>${value}%</span>
        </header>
        <div class="bar-track" aria-hidden="true">
          <div class="bar-fill" style="width: ${value}%"></div>
        </div>
      </div>
    `)
    .join("");
}

function renderGrades() {
  document.querySelector("#gradeBoard").innerHTML = grades
    .map(([subject, letter, note]) => `
      <article class="grade-card glass-panel">
        <span class="grade-letter">${letter}</span>
        <strong>${subject}</strong>
        <p>${note}</p>
      </article>
    `)
    .join("");
}

function openAssistant(type) {
  const summaries = {
    quickSummary: {
      title: "Ready-to-send parent summary",
      body: "Campus Aura turns daily activity into a calm summary.",
      preview: "Aarav attended all morning classes, improved in Mathematics, and has one pending Physics lab consent form. Suggested parent action: approve the form before 4:00 PM."
    },
    noticeComposer: {
      title: "Notice draft",
      body: "The institution view can draft notices in parent-friendly language.",
      preview: "Dear parents, the Physics lab activity is scheduled for tomorrow. Please approve the consent form today so students can participate without delay."
    }
  };

  const item = summaries[type];
  modalTitle.textContent = item.title;
  modalBody.textContent = item.body;
  modalPreview.textContent = item.preview;
  modal.showModal();
}

function updateRoleCopy(role) {
  const heading = document.querySelector(".topbar h1");
  const roleText = {
    student: "Good morning, Aarav.",
    parent: "Good morning, Mrs. Mehta.",
    admin: "Good morning, Greenfield School."
  };

  heading.textContent = roleText[role];
}

navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    setView(link.dataset.viewLink);
  });
});

document.querySelectorAll("[data-view-button]").forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.viewButton));
});

document.querySelectorAll("[data-open-panel]").forEach((button) => {
  button.addEventListener("click", () => openAssistant(button.dataset.openPanel));
});

const completeTaskBtn = document.querySelector("[data-complete-task]");
if (completeTaskBtn) {
  completeTaskBtn.addEventListener("click", (event) => {
    event.currentTarget.textContent = "Handled";
    event.currentTarget.disabled = true;
  });
}


roleSelect.addEventListener("change", (event) => updateRoleCopy(event.target.value));

themeToggle.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("campus-aura-theme", next);
});

const savedTheme = localStorage.getItem("campus-aura-theme");
if (savedTheme) {
  document.documentElement.dataset.theme = savedTheme;
}

renderNotices();
renderAttendance();
renderGrades();

const initialView = window.location.hash.replace("#", "") || "overview";
if (views.some((view) => view.dataset.view === initialView)) {
  setView(initialView);
}

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("sw.js");
}
