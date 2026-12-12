// ============================================================
// KVARTIRA SAHIFASI — bitta e'lonning to'liq ma'lumoti
// Manzil: apartment.html?id=3
// ============================================================

const container = document.getElementById("apartmentDetail");
const apartmentId = new URLSearchParams(location.search).get("id");

function renderGallery(apt) {
  if (!apt.images || apt.images.length === 0) {
    return apartmentImage(apt, "gallery-main");
  }
  const thumbs = apt.images.length > 1
    ? `<div class="thumbs">${apt.images.map((src, i) =>
        `<button type="button" class="${i === 0 ? "active" : ""}" aria-label="${i + 1}-rasm"><img src="${escapeHtml(API.fileUrl(src))}" alt=""></button>`).join("")}</div>`
    : "";
  return `<img class="gallery-main" id="mainImage" src="${escapeHtml(API.fileUrl(apt.images[0]))}" alt="${escapeHtml(apt.title)}">${thumbs}`;
}

function render(apt) {
  document.title = apt.title + " — Ijara Kvartiralari";
  const isFav = API.getFavoriteIds().includes(String(apt.id));
  const user = API.currentUser();
  const isOwner = user && String(user.id) === String(apt.owner_id);
  const statusText = apt.status === "band"
    ? `<span class="badge badge-busy" style="position:static">Hozircha band</span>`
    : "";

  container.innerHTML = `
    <div class="detail">
      <div>
        ${renderGallery(apt)}
        <h1 class="detail-title">${escapeHtml(apt.title)}</h1>
        <p>📍 ${escapeHtml(apt.district_name)}, ${escapeHtml(apt.address)}</p>

        <div class="box" style="margin-top:20px">
          <h2>Asosiy ma'lumotlar</h2>
          <div class="specs">
            <div class="spec"><b>${apt.rooms}</b><small>xona</small></div>
            <div class="spec"><b>${apt.area} m²</b><small>maydon</small></div>
            <div class="spec"><b>${apt.floor} / ${apt.total_floors || "-"}</b><small>qavat</small></div>
          </div>
        </div>

        <div class="box">
          <h2>Tavsif</h2>
          <p class="description">${escapeHtml(apt.description)}</p>
        </div>
      </div>

      <aside>
        <div class="box">
          <div class="detail-price">${formatPrice(apt.price)}</div>
          ${statusText}
          <p style="color:var(--muted);margin:8px 0 16px">E'lon sanasi: ${apt.created_at}</p>

          <div class="owner">
            <div class="avatar">${escapeHtml((apt.owner_name || "?")[0])}</div>
            <div>
              <b>${escapeHtml(apt.owner_name)}</b><br>
              <small style="color:var(--muted)">Uy egasi</small>
            </div>
          </div>

          <button class="btn btn-primary btn-block" id="phoneBtn">📞 Telefon raqamini ko'rsatish</button>
          <button class="btn btn-outline btn-block" id="favBtn">${isFav ? "❤️ Sevimlilarda" : "🤍 Sevimlilarga qo'shish"}</button>
        </div>

        ${isOwner ? `<div class="box"><h2>Bu sizning e'loningiz</h2>
          <p style="margin-bottom:14px">Kelgan arizalarni <a href="profile.html" style="color:var(--primary);font-weight:600">profilingizda</a> ko'rasiz.</p>
          <button class="btn btn-outline btn-block" id="statusBtn">
            ${apt.status === "band" ? "✅ Bo'sh deb belgilash" : "🔒 Band deb belgilash"}
          </button></div>` : `
        <div class="box">
          <h2>Ijaraga olish uchun ariza</h2>
          <form id="requestForm">
            <div class="form-group">
              <textarea id="requestMessage" aria-label="Ariza matni" minlength="3" maxlength="1000" placeholder="Masalan: Assalomu alaykum, kvartirani ertaga ko'rsak bo'ladimi?" required></textarea>
            </div>
            <button type="submit" class="btn btn-primary btn-block">Ariza yuborish</button>
          </form>
        </div>`}
      </aside>
    </div>`;

  // Uy egasi: kvartira holatini (bo'sh / band) o'zgartirish
  const statusBtn = document.getElementById("statusBtn");
  if (statusBtn) {
    statusBtn.onclick = async () => {
      const newStatus = apt.status === "band" ? "bosh" : "band";
      statusBtn.disabled = true;
      try {
        await API.setApartmentStatus(apt.id, newStatus);
        showToast(newStatus === "band" ? "E'lon band deb belgilandi" : "E'lon yana bo'sh");
        render({ ...apt, status: newStatus });
      } catch (err) {
        showToast(err.message, "error");
        statusBtn.disabled = false;
      }
    };
  }

  // Telefon raqamini ko'rsatish
  // Birinchi bosishda raqam chiqadi, keyin u qo'ng'iroq havolasiga aylanadi
  document.getElementById("phoneBtn").onclick = (e) => {
    const link = document.createElement("a");
    link.className = e.target.className;
    link.href = "tel:" + apt.owner_phone.replace(/[^\d+]/g, "");
    link.textContent = "📞 " + apt.owner_phone;
    e.target.replaceWith(link);
  };

  // Sevimlilar
  document.getElementById("favBtn").onclick = async (e) => {
    e.target.disabled = true;
    try {
      const added = await API.toggleFavorite(apt.id);
      e.target.textContent = added ? "❤️ Sevimlilarda" : "🤍 Sevimlilarga qo'shish";
      showToast(added ? "Sevimlilarga qo'shildi" : "Sevimlilardan olib tashlandi");
    } catch (err) {
      showToast(err.message, "error");
    }
    e.target.disabled = false;
  };

  // Ariza yuborish
  const requestForm = document.getElementById("requestForm");
  if (requestForm) requestForm.onsubmit = async (e) => {
    e.preventDefault();
    if (!requireLogin()) return;
    const message = document.getElementById("requestMessage").value.trim();
    const btn = requestForm.querySelector("button");
    btn.disabled = true; // ariza ikki marta ketib qolmasin
    try {
      await API.sendRequest(apt.id, message);
      requestForm.reset();
      showToast("Ariza uy egasiga yuborildi");
    } catch (err) {
      showToast(err.message, "error");
    }
    btn.disabled = false;
  };

  // Rasmlar galereyasi
  document.querySelectorAll(".thumbs button").forEach(btn => {
    btn.onclick = () => {
      const main = document.getElementById("mainImage");
      main.classList.remove("img-broken");
      main.src = btn.querySelector("img").src;
      document.querySelectorAll(".thumbs button").forEach(t => t.classList.remove("active"));
      btn.classList.add("active");
    };
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  if (!apartmentId) {
    container.innerHTML = `<div class="empty"><span>⚠️</span>E'lon tanlanmagan</div>`;
    return;
  }
  try {
    const apt = await API.getApartment(apartmentId);
    render(apt);
  } catch (err) {
    container.innerHTML = `<div class="empty"><span>😕</span>${escapeHtml(err.message)}</div>`;
  }
});
