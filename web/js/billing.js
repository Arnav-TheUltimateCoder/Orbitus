// Tuition Fees & Billing controller

document.addEventListener("DOMContentLoaded", async () => {
  const user = JSON.parse(localStorage.getItem("orbitus_user"));

  // Default due date to 1 month from today
  const oneMonthLater = new Date();
  oneMonthLater.setMonth(oneMonthLater.getMonth() + 1);
  document.getElementById("bilDueDate").value = oneMonthLater.toISOString().split("T")[0];

  if (user.role === "admin") {
    document.getElementById("adminBillingSection").style.display = "block";
    document.getElementById("billingTitle").textContent = "All Campus Fee Invoices";
    await loadStudentsDropdown();
    await loadAllInvoices();
  } else {
    await loadPersonalInvoices();
  }
});

async function loadStudentsDropdown() {
  try {
    const users = await apiFetch("/api/admin/users");
    const students = users.filter(u => u.role === "student");
    const select = document.getElementById("bilStudent");
    
    select.innerHTML = students
      .map(s => `<option value="${s.id}">${s.name} (${s.email})</option>`)
      .join("");
  } catch (err) {
    console.error("Failed loading students dropdown", err);
  }
}

async function loadAllInvoices() {
  try {
    const bills = await apiFetch("/api/billing");
    const grid = document.getElementById("invoiceGrid");
    const summaryBadge = document.getElementById("billingSummaryBadge");

    if (!bills.length) {
      grid.innerHTML = `<p style="color: var(--muted); padding: 15px; grid-column: 1/-1;">No invoices found in database.</p>`;
      summaryBadge.style.display = "none";
      return;
    }

    // Hide summary badge since admins see multiple students
    summaryBadge.style.display = "none";

    grid.innerHTML = bills
      .map(b => {
        const badgeClass = b.status === "Paid" ? "paid" : "unpaid";
        return `
          <div class="invoice-card glass-panel">
            <div class="invoice-header">
              <div>
                <span class="chip" style="background:var(--accent-soft); color:var(--accent-strong); font-size:0.7rem; border-radius:4px; padding:2px 6px;">
                  STUDENT: ${b.student_name || `ID: ${b.student_id}`}
                </span>
                <h4 style="margin: 8px 0 4px; font-weight:800; font-size:1.1rem;">${b.description}</h4>
                <small style="color: var(--muted);">Due Date: ${b.due_date}</small>
              </div>
              <span class="status-badge ${badgeClass}">${b.status}</span>
            </div>
            <div class="invoice-amount">₹${b.amount.toLocaleString()}</div>
          </div>
        `;
      })
      .join("");
  } catch (err) {
    console.error("Failed loading all invoices", err);
  }
}

async function loadPersonalInvoices() {
  try {
    const bills = await apiFetch("/api/billing");
    const grid = document.getElementById("invoiceGrid");
    const summaryBadge = document.getElementById("billingSummaryBadge");

    if (!bills.length) {
      grid.innerHTML = `<p style="color: var(--muted); padding: 15px; grid-column: 1/-1;">No fee records loaded for this account.</p>`;
      summaryBadge.textContent = "Total Dues: ₹0";
      return;
    }

    // Calculate total unpaid dues
    const unpaid = bills.filter(b => b.status === "Unpaid");
    const totalDues = unpaid.reduce((sum, b) => sum + b.amount, 0);
    
    summaryBadge.textContent = `Total Dues: ₹${totalDues.toLocaleString()}`;
    if (totalDues > 0) {
      summaryBadge.className = "status-badge unpaid";
    } else {
      summaryBadge.className = "status-badge present";
    }

    grid.innerHTML = bills
      .map(b => {
        const badgeClass = b.status === "Paid" ? "paid" : "unpaid";
        const actionBtn = b.status === "Unpaid" 
          ? `<button class="primary-button" style="margin-top: 10px; width:100%; border-radius:10px;" onclick="payInvoice(${b.id})">Pay Bill</button>`
          : `<button class="ghost-button" style="margin-top: 10px; width:100%; border-radius:10px; cursor:default;" disabled>Receipt Issued</button>`;

        return `
          <div class="invoice-card glass-panel">
            <div class="invoice-header">
              <div>
                <h4 style="margin: 0 0 4px; font-weight:800; font-size:1.1rem;">${b.description}</h4>
                <small style="color: var(--muted);">Due Date: ${b.due_date}</small>
              </div>
              <span class="status-badge ${badgeClass}">${b.status}</span>
            </div>
            <div class="invoice-amount">₹${b.amount.toLocaleString()}</div>
            ${actionBtn}
          </div>
        `;
      })
      .join("");
  } catch (err) {
    console.error("Failed loading personal invoices", err);
  }
}

async function createInvoice(event) {
  event.preventDefault();

  const student_id = parseInt(document.getElementById("bilStudent").value);
  const amount = parseFloat(document.getElementById("bilAmount").value);
  const description = document.getElementById("bilDescription").value.trim();
  const due_date = document.getElementById("bilDueDate").value;

  const errorDiv = document.getElementById("billingFormError");
  const successDiv = document.getElementById("billingFormSuccess");

  errorDiv.style.display = "none";
  successDiv.style.display = "none";

  try {
    await apiFetch("/api/billing", {
      method: "POST",
      body: JSON.stringify({ student_id, amount, description, due_date })
    });

    successDiv.style.display = "block";
    document.getElementById("bilAmount").value = "";
    document.getElementById("bilDescription").value = "";

    await loadAllInvoices();
    setTimeout(() => { successDiv.style.display = "none"; }, 3000);
  } catch (err) {
    errorDiv.textContent = err.message;
    errorDiv.style.display = "block";
  }
}

window.payInvoice = async function(id) {
  if (!confirm("Proceed to pay fee invoice via integrated mock gateway?")) return;

  try {
    await apiFetch("/api/billing/pay", {
      method: "POST",
      body: JSON.stringify({ id })
    });

    alert("Fee paid successfully! Receipt generated in system.");
    await loadPersonalInvoices();
  } catch (err) {
    alert(`Payment failed: ${err.message}`);
  }
};
