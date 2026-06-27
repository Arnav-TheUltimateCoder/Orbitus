// Notices page controller

document.addEventListener("DOMContentLoaded", async () => {
  const user = JSON.parse(localStorage.getItem("orbitus_user"));

  if (user.role === "admin" || user.role === "teacher") {
    document.getElementById("teacherNoticeSection").style.display = "block";
  }

  await loadNotices();
});

async function loadNotices() {
  try {
    const notices = await apiFetch("/api/notices");
    const container = document.getElementById("noticesFullBoard");

    if (!notices.length) {
      container.innerHTML = `<p style="color: var(--muted); padding: 15px;">No active announcements on the board.</p>`;
      return;
    }

    container.innerHTML = notices
      .map(notice => {
        const time = new Date(notice.created_at).toLocaleDateString() + " " + new Date(notice.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        return `
          <article class="notice-item" style="padding: 20px; border-bottom: 1px solid var(--line); display:flex; justify-content:space-between; align-items:center; gap: 20px;">
            <div style="flex: 1;">
              <header style="display:flex; align-items:center; gap:10px; margin-bottom: 8px;">
                <span class="chip" style="background: var(--accent-soft); color: var(--accent-strong); font-size:0.7rem;">${notice.priority}</span>
                <span style="font-size:0.75rem; color:var(--muted);">${time}</span>
                <span style="font-size:0.7rem; text-transform:uppercase; font-weight:800; border:1px solid var(--line); border-radius:4px; padding:2px 6px;">Audience: ${notice.target_role}</span>
              </header>
              <h4 style="margin:0 0 8px; font-size: 1.15rem; font-weight:800;">${notice.title}</h4>
              <p style="margin:0; font-size:0.92rem; color:var(--text); line-height: 1.5;">${notice.body}</p>
            </div>
          </article>
        `;
      })
      .join("");
  } catch (err) {
    console.error("Failed loading notice list", err);
  }
}

async function submitNotice(event) {
  event.preventDefault();

  const title = document.getElementById("notTitle").value.trim();
  const priority = document.getElementById("notPriority").value;
  const target_role = document.getElementById("notTarget").value;
  const body = document.getElementById("notBody").value.trim();

  const errorDiv = document.getElementById("noticeFormError");
  const successDiv = document.getElementById("noticeFormSuccess");

  errorDiv.style.display = "none";
  successDiv.style.display = "none";

  try {
    await apiFetch("/api/notices", {
      method: "POST",
      body: JSON.stringify({ title, priority, target_role, body })
    });

    successDiv.style.display = "block";
    document.getElementById("notTitle").value = "";
    document.getElementById("notBody").value = "";

    await loadNotices();
    setTimeout(() => { successDiv.style.display = "none"; }, 3000);
  } catch (err) {
    errorDiv.textContent = err.message;
    errorDiv.style.display = "block";
  }
}
