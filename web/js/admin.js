// Admin Panel page controller

document.addEventListener("DOMContentLoaded", async () => {
  const user = JSON.parse(localStorage.getItem("orbitus_user"));

  if (!user || user.role !== "admin") {
    // Route guard safety
    window.location.href = "dashboard.html";
    return;
  }

  await loadUsersList();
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
    const currentUser = JSON.parse(localStorage.getItem("orbitus_user"));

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
    setTimeout(() => { successDiv.style.display = "none"; }, 3000);
  } catch (err) {
    errorDiv.textContent = err.message;
    errorDiv.style.display = "block";
  }
}

window.deleteUser = async function(id, name) {
  if (!confirm(`Are you sure you want to permanently delete user "${name}" (ID: ${id}) from the system?`)) return;

  try {
    await apiFetch(`/api/admin/users/${id}`, {
      method: "DELETE"
    });

    alert("Account deleted successfully.");
    await loadUsersList();
  } catch (err) {
    alert(`Deletion failed: ${err.message}`);
  }
};
