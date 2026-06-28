// Login page script for Orbitus with Real 2FA TOTP & Passkeys

let tempToken = null;
let tempUser = null;
let tempUserId = null;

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

  // Parse OIDC callback redirects from URL query params
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get("token");
  const userStr = urlParams.get("user");
  const require2fa = urlParams.get("require2fa");
  const userId = urlParams.get("userId");
  const error = urlParams.get("error");

  if (error) {
    const errorDiv = document.getElementById("formError");
    errorDiv.textContent = decodeURIComponent(error);
    errorDiv.style.display = "block";
  }

  if (token && userStr) {
    // Google OAuth Direct Log In Success
    localStorage.setItem("orbitus_token", token);
    localStorage.setItem("orbitus_user", decodeURIComponent(userStr));
    window.location.href = "dashboard.html";
  } else if (require2fa && userId) {
    // Google OAuth requires 2FA step
    tempUserId = userId;
    document.getElementById("credentialsContainer").style.display = "none";
    document.getElementById("twoFaContainer").style.display = "flex";
    switch2FaTab("otp");
  }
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

    if (data.require2FA) {
      // Transition to 2FA view for code verification
      tempUserId = data.userId;
      document.getElementById("credentialsContainer").style.display = "none";
      document.getElementById("twoFaContainer").style.display = "flex";
      switch2FaTab("otp");
    } else {
      // Direct login complete (no 2FA setup yet)
      localStorage.setItem("orbitus_token", data.token);
      localStorage.setItem("orbitus_user", JSON.stringify(data.user));
      window.location.href = "dashboard.html";
    }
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
window.handleOtpSubmit = async function(event) {
  event.preventDefault();
  const codeInput = document.getElementById("otpCode");
  const errorDiv = document.getElementById("twoFaError");
  errorDiv.style.display = "none";

  try {
    if (tempUserId) {
      // Verify TOTP token dynamically on the server
      const res = await fetch("/api/auth/totp/login-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: tempUserId, code: codeInput.value })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      localStorage.setItem("orbitus_token", data.token);
      localStorage.setItem("orbitus_user", JSON.stringify(data.user));
      window.location.href = "dashboard.html";
    } else {
      throw new Error("No active authentication session.");
    }
  } catch (err) {
    errorDiv.textContent = err.message;
    errorDiv.style.display = "block";
    codeInput.value = "";
  }
};

// WebAuthn Passkeys Login Assertion
window.triggerPasskeyScan = async function() {
  const username = document.getElementById("username").value.trim();
  const scanner = document.getElementById("fingerprintScanner");
  const status = document.getElementById("passkeyStatusText");
  const errorDiv = document.getElementById("twoFaError");

  if (!username) {
    alert("Please enter your Username or Email in the login field first.");
    resetToLogin();
    return;
  }

  if (scanner.classList.contains("scanning") || scanner.classList.contains("success")) return;

  errorDiv.style.display = "none";
  scanner.className = "biometric-scanner scanning";
  status.textContent = "Initiating hardware passkey handshake...";

  try {
    // 1. Fetch challenge assertion options
    const res = await fetch("/api/auth/passkey/login-options", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    status.textContent = "Touch your biometric sensor or insert security key...";

    // 2. Decode challenge & credential IDs
    data.options.challenge = base64UrlToBuffer(data.options.challenge);
    if (data.options.allowCredentials) {
      data.options.allowCredentials.forEach(c => c.id = base64UrlToBuffer(c.id));
    }

    // 3. Call browser WebAuthn API
    const assertion = await navigator.credentials.get({ publicKey: data.options });
    status.textContent = "Verifying cryptographic signature on cloud server...";

    // 4. Serialize binary response to base64url
    const serializedAssertion = {
      id: assertion.id,
      rawId: bufferToBase64Url(assertion.rawId),
      type: assertion.type,
      response: {
        clientDataJSON: bufferToBase64Url(assertion.response.clientDataJSON),
        authenticatorData: bufferToBase64Url(assertion.response.authenticatorData),
        signature: bufferToBase64Url(assertion.response.signature),
        userHandle: assertion.response.userHandle ? bufferToBase64Url(assertion.response.userHandle) : null
      }
    };

    // 5. POST to verify assertion
    const verifyRes = await fetch("/api/auth/passkey/login-verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: data.userId,
        response: serializedAssertion
      })
    });
    const verifyData = await verifyRes.json();
    if (!verifyRes.ok) throw new Error(verifyData.error);

    // Success!
    scanner.className = "biometric-scanner success";
    status.textContent = "Passkey verified! Access granted.";

    setTimeout(() => {
      localStorage.setItem("orbitus_token", verifyData.token);
      localStorage.setItem("orbitus_user", JSON.stringify(verifyData.user));
      window.location.href = "dashboard.html";
    }, 1000);

  } catch (err) {
    console.error(err);
    scanner.className = "biometric-scanner";
    status.textContent = "Passkey verification canceled or failed.";
    errorDiv.textContent = err.message;
    errorDiv.style.display = "block";
  }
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


