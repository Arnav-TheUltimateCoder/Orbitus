// Login page script for Orbitus

document.addEventListener("DOMContentLoaded", () => {
  const roleOptions = document.querySelectorAll(".role-option");
  const selectedRoleInput = document.getElementById("selectedRole");

  roleOptions.forEach(option => {
    option.addEventListener("click", () => {
      // Remove selected class from all
      roleOptions.forEach(o => o.classList.remove("selected"));
      // Add selected class to clicked
      option.classList.add("selected");
      // Set hidden input value
      selectedRoleInput.value = option.dataset.role;
    });
  });
});

async function handleLogin(event) {
  event.preventDefault();
  
  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");
  const errorDiv = document.getElementById("formError");

  const username = usernameInput.value.trim();
  const password = passwordInput.value;
  const role = document.getElementById("selectedRole").value;

  errorDiv.style.display = "none";

  try {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, role })
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Authentication failed");
    }

    // Save tokens and user data
    localStorage.setItem("orbitus_token", data.token);
    localStorage.setItem("orbitus_user", JSON.stringify(data.user));

    // Redirect to dashboard
    window.location.href = "dashboard.html";
  } catch (err) {
    errorDiv.textContent = err.message;
    errorDiv.style.display = "block";
  }
}

// Autofill helper for demo ease
function autofill(email, role) {
  document.getElementById("username").value = email;
  document.getElementById("password").value = "password123";
  
  // Set role visually
  const roleOptions = document.querySelectorAll(".role-option");
  roleOptions.forEach(o => {
    if (o.dataset.role === role) {
      o.classList.add("selected");
    } else {
      o.classList.remove("selected");
    }
  });
  document.getElementById("selectedRole").value = role;
}
