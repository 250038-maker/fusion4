// ============================================================
// UMUMIY FUNKSIYALAR — barcha sahifalarda ishlatiladi
// (header, footer, kvartira kartochkasi, narx formati)
// ============================================================

// Foydalanuvchi kiritgan matnni xavfsiz chiqarish (XSS dan himoya).
// Qo'shtirnoq ham almashtiriladi, chunki matn alt="..." kabi atributlarda ham ishlatiladi.
const HTML_ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
function escapeHtml(text) {
  return (text == null ? "" : String(text)).replace(/[&<>"']/g, ch => HTML_ESCAPES[ch]);
}

// Rasm yuklanmasa (fayl o'chgan bo'lsa) buzilgan belgi o'rniga bo'sh joy ko'rsatiladi
document.addEventListener("error", (e) => {
  if (e.target.tagName === "IMG") e.target.classList.add("img-broken");
}, true);

function formatPrice(price) {
  return "$" + Number(price).toLocaleString("en-US") + " / oy";
}

// Rasm bo'lmasa chiroyli rangli joy (placeholder) ko'rsatiladi
function apartmentImage(apt, className = "card-img") {
  if (apt.images && apt.images.length > 0) {
    return `<img class="${className}" src="${escapeHtml(API.fileUrl(apt.images[0]))}" alt="${escapeHtml(apt.title)}" loading="lazy">`;
  }
  const colors = ["#0f766e", "#2563eb", "#7c3aed", "#db2777", "#ea580c", "#0891b2"];
  const color = colors[Number(String(apt.id).slice(-2)) % colors.length];
  return `<div class="${className} placeholder" style="background:linear-gradient(135deg, ${color}, #1e293b)">
            <span>🏢</span><small>${escapeHtml(apt.rooms)} xonali</small>
          </div>`;
}

// Bitta kvartira kartochkasi (ro'yxat sahifalari uchun)
function apartmentCard(apt) {
  const isFav = API.getFavoriteIds().includes(String(apt.id));
  const busy = apt.status === "band" ? `<span class="badge badge-busy">Band</span>` : "";
  return `
    <article class="card">
      <a href="apartment.html?id=${apt.id}" class="card-link">
        ${apartmentImage(apt)}
        ${busy}
      </a>
      <button class="fav-btn ${isFav ? "active" : ""}" data-id="${apt.id}" title="Sevimlilar" aria-label="Sevimlilar" aria-pressed="${isFav}">
        ${isFav ? "❤️" : "🤍"}
      </button>
      <div class="card-body">
        <div class="card-price">${formatPrice(apt.price)}</div>
        <a href="apartment.html?id=${apt.id}" class="card-title">${escapeHtml(apt.title)}</a>
        <div class="card-meta">
          <span>🛏 ${apt.rooms} xona</span>
          <span>📐 ${apt.area} m²</span>
          <span>🏢 ${apt.floor}-qavat</span>
        </div>
        <div class="card-address">📍 ${escapeHtml(apt.district_name)}, ${escapeHtml(apt.address)}</div>
      </div>
    </article>`;
}

// Kartochkalardagi ❤️ tugmalarini ishlatish
function bindFavoriteButtons(container) {
  container.addEventListener("click", async (e) => {
    const btn = e.target.closest(".fav-btn");
    if (!btn) return;
    e.preventDefault();
    btn.disabled = true; // ikki marta tez bosilsa ham bitta so'rov ketadi
    try {
      const added = await API.toggleFavorite(btn.dataset.id);
      btn.classList.toggle("active", added);
      btn.setAttribute("aria-pressed", added);
      btn.textContent = added ? "❤️" : "🤍";
      showToast(added ? "Sevimlilarga qo'shildi" : "Sevimlilardan olib tashlandi");
      container.dispatchEvent(new CustomEvent("favorite-changed"));
    } catch (err) {
      showToast(err.message, "error");
    }
    btn.disabled = false;
  });
}

// Ariza holatlari (profil va admin bo'limida ishlatiladi)
const STATUS_LABELS = { yangi: "🆕 Yangi", korildi: "👀 Ko'rildi", qabul: "✅ Qabul qilindi", rad: "❌ Rad etildi" };

function statusSelect(request) {
  return `<select class="status-select" aria-label="Ariza holati" data-id="${request.id}">
    ${Object.entries(STATUS_LABELS).map(([value, label]) =>
      `<option value="${value}" ${request.status === value ? "selected" : ""}>${label}</option>`).join("")}
  </select>`;
}

// Xatolik bloki: sababi va "Qayta urinish" tugmasi
function showLoadError(container, message, retry) {
  container.innerHTML = `<div class="empty"><span>⚠️</span>${escapeHtml(message)}<br><br>
    <button type="button" class="btn btn-primary">Qayta urinish</button></div>`;
  container.querySelector("button").onclick = retry;
}

// Pastda chiqadigan qisqa xabar
function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = "toast toast-" + type;
  toast.setAttribute("role", "status");
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add("show"), 10);
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 300);
  }, 2500);
}

// Tizimga kirmagan foydalanuvchini login sahifasiga yuborish
function requireLogin() {
  if (!API.currentUser()) {
    const page = location.pathname.split("/").pop() || "index.html";
    location.href = "login.html?next=" + encodeURIComponent(page + location.search);
    return false;
  }
  return true;
}

function renderHeader() {
  const header = document.getElementById("header");
  if (!header) return;
  const user = API.currentUser();
  const page = location.pathname.split("/").pop() || "index.html";
  const active = name => (page === name ? " active" : "");

  const userPart = user
    ? `<a href="profile.html" class="nav-link nav-user${active("profile.html")}">👤 ${escapeHtml(user.name)}</a>
       <button id="logoutBtn" class="btn btn-outline btn-sm">Chiqish</button>`
    : `<a href="login.html" class="nav-link${active("login.html")}">Kirish</a>
       <a href="register.html" class="btn btn-outline btn-sm">Ro'yxatdan o'tish</a>`;

  header.innerHTML = `
    <div class="container header-inner">
      <a href="index.html" class="logo">🏠 Ijara<span>Kvartiralari</span></a>
      <button type="button" class="menu-toggle" id="menuToggle" aria-label="Menyu" aria-expanded="false">☰</button>
      <nav class="nav" id="nav">
        <a href="index.html" class="nav-link${active("index.html")}">Bosh sahifa</a>
        <a href="add.html" class="btn btn-primary btn-sm">+ E'lon berish</a>
        ${userPart}
      </nav>
    </div>`;

  const toggle = document.getElementById("menuToggle");
  toggle.onclick = () => {
    const open = document.getElementById("nav").classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
    toggle.textContent = open ? "✕" : "☰";
  };

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.onclick = () => {
      API.logout();
      location.href = "index.html";
    };
  }
}

function renderFooter() {
  const footer = document.getElementById("footer");
  if (!footer) return;
  footer.innerHTML = `
    <div class="container footer-inner">
      <div>
        <div class="logo">🏠 Ijara<span>Kvartiralari</span></div>
        <p>Toshkent bo'ylab ijaraga kvartira topish va e'lon berish platformasi.</p>
      </div>
      <div>
        <strong>Bog'lanish</strong>
        <p>📞 +998 71 000 00 00<br>✉️ info@ijara.uz</p>
      </div>
    </div>
    <div class="copyright">© ${new Date().getFullYear()} Ijara Kvartiralari — jamoaviy loyiha · <a href="admin.html">Admin</a></div>`;
}

document.addEventListener("DOMContentLoaded", () => {
  renderHeader();
  renderFooter();
});
