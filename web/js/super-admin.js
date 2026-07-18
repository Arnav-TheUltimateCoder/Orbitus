document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("orbitus_token");
  const user = JSON.parse(localStorage.getItem("orbitus_user") || "null");

  if (!token || !user || user.email !== "management@school.test") {
    // Access denied redirect
    window.location.href = "login";
    return;
  }

  loadPlatformData();
});

async function loadPlatformData() {
  const token = localStorage.getItem("orbitus_token");
  const orgListDiv = document.getElementById("orgList");

  try {
    const res = await fetch("/api/admin/super/organizations", {
      headers: { "Authorization": `Bearer ${token}` }
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    const orgs = data.organizations;
    
    // Calculate global stats
    document.getElementById("totalOrgs").textContent = orgs.length;
    
    let totalMrr = 0;
    let totalPupils = 0;
    
    orgListDiv.innerHTML = "";

    orgs.forEach(org => {
      totalPupils += org.userCount;
      
      // Calculate monthly subscription revenue
      if (org.status === "Active") {
        if (org.plan === "Growth") totalMrr += 3500;
        else if (org.plan === "Enterprise") totalMrr += 14000; // estimated custom MRR
      }

      const card = document.createElement("div");
      card.className = "org-card glass-panel";
      
      const badgeClass = org.status === "Active" ? "status-active" : "status-suspended";
      const statusActionBtn = org.status === "Active" 
        ? `<button class="btn-action btn-suspend" onclick="updateStatus(${org.id}, 'Suspended')">🚫 Suspend</button>`
        : `<button class="btn-action btn-activate" onclick="updateStatus(${org.id}, 'Active')">✓ Activate</button>`;

      const nextPlan = org.plan === "Free" ? "Growth" : (org.plan === "Growth" ? "Enterprise" : "Free");

      card.innerHTML = `
        <div class="org-info">
          <h4>${org.name} <span class="status-badge ${badgeClass}">${org.status}</span></h4>
          <p>Slug: <span>${org.slug}.orbitus.saas</span> • Plan: <strong>${org.plan}</strong> • Users: <strong>${org.userCount} seats</strong></p>
        </div>
        <div>
          <button class="btn-action" onclick="upgradePlan(${org.id}, '${nextPlan}')">🚀 Scale to ${nextPlan}</button>
          ${statusActionBtn}
        </div>
      `;
      orgListDiv.appendChild(card);
    });

    document.getElementById("totalMrr").textContent = `₹${totalMrr.toLocaleString()}`;
    document.getElementById("totalPupils").textContent = totalPupils;

  } catch (err) {
    orgListDiv.textContent = `Error loading SaaS directory: ${err.message}`;
  }
}

async function updateStatus(orgId, status) {
  const token = localStorage.getItem("orbitus_token");
  try {
    const res = await fetch("/api/admin/super/organizations/status", {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}` 
      },
      body: JSON.stringify({ orgId, status })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    loadPlatformData();
    
    // Update safety agent reports
    document.getElementById("aiAuditorReport").innerHTML = `
      <div style="color:var(--accent); font-weight:700; margin-bottom:5px;">🛡️ AI Auditor Event Log:</div>
      Organization ID ${orgId} status updated to <strong>${status}</strong>. Row-level filters applied.
    `;
  } catch (err) {
    alert(err.message);
  }
}

async function upgradePlan(orgId, plan) {
  const token = localStorage.getItem("orbitus_token");
  try {
    const res = await fetch("/api/admin/super/organizations/plan", {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}` 
      },
      body: JSON.stringify({ orgId, plan })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    loadPlatformData();
    
    document.getElementById("aiAuditorReport").innerHTML = `
      <div style="color:var(--accent); font-weight:700; margin-bottom:5px;">🛡️ AI Auditor Event Log:</div>
      Organization ID ${orgId} successfully migrated to <strong>${plan}</strong> plan tier. Invoicing updated.
    `;
  } catch (err) {
    alert(err.message);
  }
}

async function triggerAIForecast() {
  const token = localStorage.getItem("orbitus_token");
  const reportDiv = document.getElementById("aiAuditorReport");
  reportDiv.textContent = "Querying Orbitus AI Copilot Auditor...";

  try {
    const res = await fetch("/api/analytics/ai-copilot", {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}` 
      },
      body: JSON.stringify({ type: "payout-forecast" })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    // Format markdown response into simple HTML paragraphs
    reportDiv.innerHTML = data.response
      .replace(/### (.*)/g, "<h3 style='margin:0 0 10px 0; font-size:1.15rem; font-weight:700;'>$1</h3>")
      .replace(/\* (.*)/g, "<p style='margin:5px 0;'>• $1</p>")
      .replace(/\n\n/g, "<br>");
  } catch (err) {
    reportDiv.textContent = `Forecast failed: ${err.message}`;
  }
}

// Global Logout helper
window.logout = function() {
  localStorage.removeItem("orbitus_token");
  localStorage.removeItem("orbitus_user");
  window.location.href = "login";
};
