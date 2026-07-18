document.addEventListener("DOMContentLoaded", () => {
  // Pre-select plan from URL query params
  const params = new URLSearchParams(window.location.search);
  const plan = params.get("plan");
  if (plan && (plan === "Free" || plan === "Growth" || plan === "Enterprise")) {
    selectPlan(plan);
  }
});

function selectPlan(plan) {
  document.getElementById("selectedPlan").value = plan;
  
  // Update selected classes
  const cards = ["Free", "Growth", "Enterprise"];
  cards.forEach(c => {
    const cardEl = document.getElementById(`plan-${c}`);
    if (c === plan) {
      cardEl.classList.add("selected");
    } else {
      cardEl.classList.remove("selected");
    }
  });
}

function updateSlugPreview(input) {
  const clean = input.value.toLowerCase().replace(/[^a-z0-9-]/g, "");
  input.value = clean;
  document.getElementById("slugValue").textContent = clean || "workspace";
}

async function handleRegisterOrg(event) {
  event.preventDefault();
  
  const errorDiv = document.getElementById("formError");
  errorDiv.style.display = "none";

  const orgName = document.getElementById("orgName").value;
  const orgSlug = document.getElementById("orgSlug").value;
  const orgPlan = document.getElementById("selectedPlan").value;
  const adminName = document.getElementById("adminName").value;
  const adminEmail = document.getElementById("adminEmail").value;
  const adminPassword = document.getElementById("adminPassword").value;

  try {
    const res = await fetch("/api/auth/register-org", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orgName, orgSlug, orgPlan, adminName, adminEmail, adminPassword })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to onboard workspace.");

    // Store auth credentials
    localStorage.setItem("orbitus_token", data.token);
    localStorage.setItem("orbitus_user", JSON.stringify(data.user));

    // Redirect to school dashboard
    window.location.href = "dashboard";
  } catch (err) {
    errorDiv.textContent = err.message;
    errorDiv.style.display = "block";
  }
}
