// Login page script for Orbitus with 2FA TOTP & Passkeys Simulation

let tempToken = null;
let tempUser = null;

document.addEventListener("DOMContentLoaded", () => {
  const roleOptions = document.querySelectorAll(".role-option");
  const selectedRoleInput = document.getElementById("selectedRole");

  roleOptions.forEach(option => {
    option.addEventListener("click", () => {
      roleOptions.forEach(o => o.classList.remove("selected"));
      option.classList.add("selected");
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

    // Cache credentials in temporary variables (Hold sign-in until 2FA completes)
    tempToken = data.token;
    tempUser = data.user;

    // Transition to 2FA view
    document.getElementById("credentialsContainer").style.display = "none";
    document.getElementById("twoFaContainer").style.display = "flex";
  } catch (err) {
    errorDiv.textContent = err.message;
    errorDiv.style.display = "block";
  }
}

// 2FA Tab Switcher
window.switch2FaTab = function(mode) {
  const tabOtp = document.getElementById("tabOtp");
  const tabPasskey = document.getElementById("tabPasskey");
  const otpSec = document.getElementById("otpSection");
  const passSec = document.getElementById("passkeySection");

  if (mode === "otp") {
    tabOtp.classList.add("active");
    tabPasskey.classList.remove("active");
    otpSec.style.display = "block";
    passSec.style.display = "none";
  } else {
    tabOtp.classList.remove("active");
    tabPasskey.classList.add("active");
    otpSec.style.display = "none";
    passSec.style.display = "block";
  }
};

// TOTP Verification Code
window.handleOtpSubmit = function(event) {
  event.preventDefault();
  const codeInput = document.getElementById("otpCode");
  const errorDiv = document.getElementById("twoFaError");
  errorDiv.style.display = "none";

  if (codeInput.value.trim() === "123456") {
    // 2FA Success: Commit login
    localStorage.setItem("orbitus_token", tempToken);
    localStorage.setItem("orbitus_user", JSON.stringify(tempUser));
    window.location.href = "dashboard.html";
  } else {
    errorDiv.textContent = "Invalid 2FA verification code. Please try again.";
    errorDiv.style.display = "block";
    codeInput.value = "";
  }
};

// WebAuthn Passkey Scanner Simulation
window.triggerPasskeyScan = function() {
  const scanner = document.getElementById("fingerprintScanner");
  const status = document.getElementById("passkeyStatusText");
  const errorDiv = document.getElementById("twoFaError");

  if (scanner.classList.contains("scanning") || scanner.classList.contains("success")) return;

  errorDiv.style.display = "none";
  scanner.className = "biometric-scanner scanning";
  status.textContent = "Contacting local passkey authenticator... Press your security key or sensor.";

  // Simulate WebAuthn key verification prompt delay
  setTimeout(() => {
    status.textContent = "Verifying biometric signature key...";
    
    setTimeout(() => {
      // Set Success states
      scanner.className = "biometric-scanner success";
      status.textContent = "Passkey verified successfully! Access granted.";

      setTimeout(() => {
        // Complete Sign-in
        localStorage.setItem("orbitus_token", tempToken);
        localStorage.setItem("orbitus_user", JSON.stringify(tempUser));
        window.location.href = "dashboard.html";
      }, 1000);
    }, 1500);
  }, 1500);
};

// Reset to credential card
window.resetToLogin = function() {
  tempToken = null;
  tempUser = null;
  
  document.getElementById("twoFaContainer").style.display = "none";
  document.getElementById("credentialsContainer").style.display = "flex";
  document.getElementById("otpCode").value = "";
  document.getElementById("twoFaError").style.display = "none";
  
  // Reset biometric scanner states
  const scanner = document.getElementById("fingerprintScanner");
  scanner.className = "biometric-scanner";
  document.getElementById("passkeyStatusText").textContent = "Verify credentials with your hardware safety security key / Passkey credential.";
};

// Autofill helper
function autofill(email, role) {
  document.getElementById("username").value = email;
  document.getElementById("password").value = "password123";
  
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

// Google OAuth Pop-up Window Trigger
window.triggerGoogleOAuth = function() {
  const width = 500;
  const height = 600;
  const left = (window.screen.width - width) / 2;
  const top = (window.screen.height - height) / 2;
  
  window.open(
    "oauth-mock.html",
    "Google Sign-In",
    `width=${width},height=${height},left=${left},top=${top},status=no,resizable=yes,scrollbars=yes`
  );
};

// Listen for message from the OAuth pop-up window
window.addEventListener("message", async (event) => {
  if (event.data && event.data.type === "oauth-success") {
    const email = event.data.email;
    const errorDiv = document.getElementById("formError");
    errorDiv.style.display = "none";

    try {
      // Perform backend login under-the-hood using email and demo password
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          username: email, 
          password: "password123",
          role: email.includes("admin") ? "admin" : "teacher"
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "OAuth Exchange failed");
      }

      // Store credentials in temp variables
      tempToken = data.token;
      tempUser = data.user;

      // Transition to 2FA screen
      document.getElementById("credentialsContainer").style.display = "none";
      document.getElementById("twoFaContainer").style.display = "flex";
      
      // Auto switch to passkey tab to suggest easy biometric auth for Google users!
      switch2FaTab("passkey");
    } catch (err) {
      errorDiv.textContent = `Google sign-in error: ${err.message}`;
      errorDiv.style.display = "block";
    }
  }
});

