// ============================================================
// ADMIN BO'LIMI (admin.html) — saytdagi barcha arizalar
// Login va parol: backend/.env faylida
// ============================================================

const adminGrid = document.getElementById("adminGrid");
const statusTabs = document.getElementById("statusTabs");
let requests = [];
let currentStatus = "";

function showPage() {
  const loggedIn = API.isAdminLoggedIn();
  document.getElementById("adminLogin").hidden = loggedIn;
  document.getElementById("adminPanel").hidden = !loggedIn;
  if (loggedIn) loadRequests();
}

async function loadRequests() {
  adminGrid.innerHTML = `<div class="loading">Yuklanmoqda...</div>`;
  try {
    requests = await API.adminGetRequests();
    render();
  } catch (err) {
    if (!API.isAdminLoggedIn()) return showPage(); // sessiya tugagan
    showLoadError(adminGrid, err.message, loadRequests);
  }
}

function render() {
  const tabs = { "": "Hammasi", ...STATUS_LABELS };
  statusTabs.innerHTML = Object.entries(tabs).map(([status, label]) => {
    const count = status ? requests.filter(r => r.status === status).length : requests.length;
    return `<button type="button" class="tab ${status === currentStatus ? "active" : ""}" data-status="${status}">${label} (${count})</button>`;
  }).join("");

  const list = requests.filter(r => !currentStatus || r.status === currentStatus);
  adminGrid.innerHTML = list.length === 0
    ? `<div class="empty"><span>📨</span>Ariza yo'q</div>`
    : list.map(r => `
    <div class="box request-item">
      <div class="request-head">
        <a href="apartment.html?id=${r.apartment_id}"><b>${escapeHtml(r.apartment_title)}</b></a>
        <small>${escapeHtml(r.created_at)}</small>
      </div>
      <p>👤 Kimdan: <b>${escapeHtml(r.sender_name)}</b> · ${escapeHtml(r.sender_phone)}</p>
      <p>🏠 Uy egasi: <b>${escapeHtml(r.owner_name)}</b> · ${escapeHtml(r.owner_phone)}</p>
      <p class="request-message">“${escapeHtml(r.message)}”</p>
      ${statusSelect(r)}
    </div>`).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("adminForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("button");
    const error = document.getElementById("formError");
    error.style.display = "none";
    btn.disabled = true;
    try {
      await API.adminLogin(document.getElementById("login").value.trim(), document.getElementById("password").value);
      e.target.reset();
      showPage();
    } catch (err) {
      error.textContent = err.message;
      error.style.display = "block";
    }
    btn.disabled = false;
  });

  document.getElementById("adminLogout").addEventListener("click", () => {
    API.adminLogout();
    showPage();
  });

  statusTabs.addEventListener("click", (e) => {
    const tab = e.target.closest(".tab");
    if (!tab) return;
    currentStatus = tab.dataset.status;
    render();
  });

  adminGrid.addEventListener("change", async (e) => {
    if (!e.target.classList.contains("status-select")) return;
    try {
      await API.adminSetRequestStatus(e.target.dataset.id, e.target.value);
      showToast("Ariza holati yangilandi");
    } catch (err) {
      showToast(err.message, "error");
    }
    loadRequests();
  });

  showPage();
});
