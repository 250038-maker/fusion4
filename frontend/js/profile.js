// ============================================================
// PROFIL SAHIFASI — mening e'lonlarim va sevimlilar
// ============================================================

const profileGrid = document.getElementById("profileGrid");
let currentTab = "my";

const confirmDelete = () => confirm("Rostdan ham bu e'lonni o'chirmoqchimisiz?");

function renderHead(user) {
  document.getElementById("profileHead").innerHTML = `
    <div class="avatar">${escapeHtml(user.name[0])}</div>
    <div>
      <h1 style="color:var(--dark)">${escapeHtml(user.name)}</h1>
      <p style="color:var(--muted)">📞 ${escapeHtml(user.phone)} · ✉️ ${escapeHtml(user.email)}</p>
    </div>`;
}

// Bo'limlar tez almashtirilsa, kech kelgan eski javob yangi bo'lim ustiga yozilmasin
const isStale = tab => currentTab !== tab;

async function loadMyApartments() {
  const list = await API.getMyApartments();
  if (isStale("my")) return;
  if (list.length === 0) {
    profileGrid.innerHTML = `<div class="empty"><span>📭</span>Sizda hali e'lon yo'q.<br><br>
      <a href="add.html" class="btn btn-primary">+ E'lon berish</a></div>`;
    return;
  }
  // Har bir kartochka ostiga "O'chirish" tugmasi qo'shiladi
  profileGrid.innerHTML = list.map(apt =>
    apartmentCard(apt).replace("</article>",
      `<div class="card-actions">
         <button class="btn btn-outline btn-sm btn-block status-btn" data-id="${apt.id}" data-status="${apt.status}">
           ${apt.status === "band" ? "✅ Bo'sh deb belgilash" : "🔒 Band deb belgilash"}
         </button>
         <button class="btn btn-danger btn-sm btn-block delete-btn" data-id="${apt.id}" style="margin-top:8px">🗑 O'chirish</button>
       </div></article>`)
  ).join("");
}

async function loadFavorites() {
  const list = await API.getFavorites();
  if (isStale("fav")) return;
  profileGrid.innerHTML = list.length === 0
    ? `<div class="empty"><span>🤍</span>Sevimlilar ro'yxati bo'sh</div>`
    : list.map(apartmentCard).join("");
}

// Mening e'lonlarimga kelgan ijara arizalari
async function loadRequests() {
  const list = await API.getMyRequests();
  if (isStale("requests")) return;
  if (list.length === 0) {
    profileGrid.innerHTML = `<div class="empty"><span>📨</span>Hozircha ariza kelmagan</div>`;
    return;
  }
  profileGrid.innerHTML = list.map(r => `
    <div class="box request-item">
      <div class="request-head">
        <a href="apartment.html?id=${r.apartment_id}"><b>${escapeHtml(r.apartment_title)}</b></a>
        <small>${escapeHtml(r.created_at)}</small>
      </div>
      <p>👤 <b>${escapeHtml(r.sender_name)}</b> · 📞 ${escapeHtml(r.sender_phone)}</p>
      <p class="request-message">“${escapeHtml(r.message)}”</p>
      ${statusSelect(r)}
    </div>`).join("");
}

// Men yuborgan arizalar: uy egasi yoki admin bergan javob shu yerda ko'rinadi
async function loadSentRequests() {
  const list = await API.getSentRequests();
  if (isStale("sent")) return;
  profileGrid.innerHTML = list.length === 0
    ? `<div class="empty"><span>📨</span>Siz hali ariza yubormagansiz</div>`
    : list.map(r => `
    <div class="box request-item">
      <div class="request-head">
        <a href="apartment.html?id=${r.apartment_id}"><b>${escapeHtml(r.apartment_title)}</b></a>
        <small>${escapeHtml(r.created_at)}</small>
      </div>
      <p class="request-message">“${escapeHtml(r.message)}”</p>
      <span class="status status-${r.status}">${STATUS_LABELS[r.status]}</span>
    </div>`).join("");
}

function loadTab() {
  profileGrid.innerHTML = `<div class="loading">Yuklanmoqda...</div>`;
  const loaders = { my: loadMyApartments, fav: loadFavorites, requests: loadRequests, sent: loadSentRequests };
  loaders[currentTab]().catch(err => {
    if (!requireLogin()) return; // sessiya tugagan bo'lsa kirish sahifasiga
    showLoadError(profileGrid, err.message, loadTab);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  if (!requireLogin()) return;
  renderHead(API.currentUser());

  document.querySelectorAll(".tab").forEach(tab => {
    tab.onclick = () => {
      document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      currentTab = tab.dataset.tab;
      loadTab();
    };
  });

  // E'lonni o'chirish
  profileGrid.addEventListener("click", async (e) => {
    const btn = e.target.closest(".delete-btn");
    if (!btn) return;
    if (!confirmDelete()) return;
    btn.disabled = true;
    try {
      await API.deleteApartment(Number(btn.dataset.id));
      showToast("E'lon o'chirildi");
      loadTab();
    } catch (err) {
      showToast(err.message, "error");
      btn.disabled = false;
    }
  });

  // E'lonni band / bo'sh qilish
  profileGrid.addEventListener("click", async (e) => {
    const btn = e.target.closest(".status-btn");
    if (!btn) return;
    const newStatus = btn.dataset.status === "band" ? "bosh" : "band";
    btn.disabled = true;
    try {
      await API.setApartmentStatus(Number(btn.dataset.id), newStatus);
      showToast(newStatus === "band" ? "E'lon band deb belgilandi" : "E'lon yana bo'sh");
      loadTab();
    } catch (err) {
      showToast(err.message, "error");
      btn.disabled = false;
    }
  });

  // Ariza holatini o'zgartirish
  profileGrid.addEventListener("change", async (e) => {
    if (!e.target.classList.contains("status-select")) return;
    try {
      await API.updateRequestStatus(e.target.dataset.id, e.target.value);
      showToast("Ariza holati yangilandi");
    } catch (err) {
      showToast(err.message, "error");
      loadTab(); // ro'yxatda haqiqiy holat qaytsin
    }
  });

  bindFavoriteButtons(profileGrid);
  // Sevimlilar bo'limida ❤️ bosilsa ro'yxat yangilansin
  profileGrid.addEventListener("favorite-changed", () => {
    if (currentTab === "fav") loadTab();
  });

  loadTab();
});
