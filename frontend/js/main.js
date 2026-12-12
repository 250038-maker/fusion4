// ============================================================
// BOSH SAHIFA — kvartiralar ro'yxati, qidiruv va filtrlar
// ============================================================

const grid = document.getElementById("apartmentsGrid");
const resultsCount = document.getElementById("resultsCount");

// Joriy filtr holati
const DEFAULT_FILTERS = { q: "", district: "", rooms: "", minPrice: "", maxPrice: "", sort: "new" };
const filters = { ...DEFAULT_FILTERS };

// Filtrlar manzilda saqlanadi (index.html?rooms=2&sort=cheap):
// sahifa yangilansa yoki e'londan orqaga qaytilsa ham tanlov yo'qolmaydi
function readFiltersFromUrl() {
  const params = new URLSearchParams(location.search);
  Object.keys(filters).forEach(key => { if (params.has(key)) filters[key] = params.get(key); });
}

function saveFiltersToUrl() {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => { if (value !== DEFAULT_FILTERS[key]) params.set(key, value); });
  const query = params.toString();
  history.replaceState(null, "", location.pathname + (query ? "?" + query : ""));
}

// Filtr holatini formadagi maydonlarga chiqaradi
function showFilters() {
  document.getElementById("searchInput").value = filters.q;
  document.getElementById("districtSelect").value = filters.district;
  document.getElementById("minPrice").value = filters.minPrice;
  document.getElementById("maxPrice").value = filters.maxPrice;
  document.getElementById("sortSelect").value = filters.sort;
  document.querySelectorAll("#roomsButtons button").forEach(b => {
    b.classList.toggle("active", b.dataset.rooms === filters.rooms);
    b.setAttribute("aria-pressed", b.dataset.rooms === filters.rooms);
  });
}

async function loadDistricts() {
  const districts = await API.getDistricts();
  const select = document.getElementById("districtSelect");
  select.length = 1; // qayta urinishda tumanlar ikki marta qo'shilmasin
  districts.forEach(d => {
    const option = document.createElement("option");
    option.value = d.id;
    option.textContent = d.name;
    select.appendChild(option);
  });
}

let lastRequest = 0;

async function loadApartments() {
  const requestId = ++lastRequest;
  saveFiltersToUrl();
  grid.innerHTML = `<div class="loading">Yuklanmoqda...</div>`;
  try {
    const list = await API.getApartments(filters);
    if (requestId !== lastRequest) return; // filtr yana o'zgargan: eski javob kerak emas
    resultsCount.textContent = `Topilgan e'lonlar: ${list.length} ta`;

    if (list.length === 0) {
      grid.innerHTML = `<div class="empty"><span>🔎</span>Hech narsa topilmadi. Filtrlarni o'zgartirib ko'ring.</div>`;
      return;
    }
    grid.innerHTML = list.map(apartmentCard).join("");
  } catch (err) {
    if (requestId !== lastRequest) return;
    resultsCount.textContent = "E'lonlar";
    showLoadError(grid, err.message, start);
  }
}

// Narx yozilganda har harfda emas, biroz kutib keyin qidiradi
function debounce(fn, ms = 400) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

function setupEvents() {
  document.getElementById("searchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    filters.q = document.getElementById("searchInput").value.trim();
    filters.district = document.getElementById("districtSelect").value;
    loadApartments();
  });

  document.getElementById("districtSelect").addEventListener("change", (e) => {
    filters.district = e.target.value;
    loadApartments();
  });

  const onPriceChange = debounce(() => {
    filters.minPrice = document.getElementById("minPrice").value;
    filters.maxPrice = document.getElementById("maxPrice").value;
    loadApartments();
  });
  document.getElementById("minPrice").addEventListener("input", onPriceChange);
  document.getElementById("maxPrice").addEventListener("input", onPriceChange);

  // Xonalar tugmasi: bosilsa tanlanadi, qayta bosilsa bekor bo'ladi
  document.getElementById("roomsButtons").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    filters.rooms = filters.rooms === btn.dataset.rooms ? "" : btn.dataset.rooms;
    showFilters();
    loadApartments();
  });

  document.getElementById("sortSelect").addEventListener("change", (e) => {
    filters.sort = e.target.value;
    loadApartments();
  });

  document.getElementById("resetBtn").addEventListener("click", () => {
    Object.assign(filters, DEFAULT_FILTERS);
    showFilters();
    loadApartments();
  });

  // Telefonda filtrlar paneli yopiq turadi, shu tugma bilan ochiladi
  const filtersToggle = document.getElementById("filtersToggle");
  filtersToggle.addEventListener("click", () => {
    const open = document.getElementById("filters").classList.toggle("open");
    filtersToggle.setAttribute("aria-expanded", open);
  });

  bindFavoriteButtons(grid);
}

async function start() {
  try {
    await loadDistricts();
  } catch (err) {
    console.error("Tumanlar yuklanmadi:", err.message);
  }
  showFilters();
  loadApartments();
}

document.addEventListener("DOMContentLoaded", () => {
  readFiltersFromUrl();
  setupEvents();
  start();
});
