document.addEventListener("DOMContentLoaded", () => {
  const STORAGE_KEY = "ijara_kvartiralar_final_v2";

  const GALLERY_IMAGES = [
    "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80",
    "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=600&q=80"
  ];

  const METRO_STATIONS = [
    { name: "Chilonzor", district: "Chilonzor" },
    { name: "Novza", district: "Chilonzor" },
    { name: "Yunusobod", district: "Yunusobod" },
    { name: "Shahriston", district: "Yunusobod" },
    { name: "Buyuk Ipak Yo'li", district: "Mirzo Ulug'bek" },
    { name: "Pushkin", district: "Mirzo Ulug'bek" },
    { name: "Beruniy", district: "Olmazor" },
    { name: "Chorsu", district: "Shayxontohur" },
    { name: "Oybek", district: "Mirobod" },
    { name: "Do'stlik", district: "Yashnobod" }
  ];

  function create30Apartments() {
    const items = [];
    let id = 1;

    METRO_STATIONS.forEach((station, sIdx) => {
      for (let variant = 1; variant <= 3; variant++) {
        const rooms = variant;
        const area = rooms * 24 + variant * 8 + sIdx * 2;
        const price = 280 + rooms * 90 + variant * 30 + sIdx * 10;
        const floorNum = ((sIdx + variant) % 8) + 1;
        const img = GALLERY_IMAGES[(sIdx * 3 + variant - 1) % GALLERY_IMAGES.length];
        const phoneTail = String(1000000 + id * 211).slice(-7);

        items.push({
          id: id++,
          title: `${rooms} xonali ${variant === 1 ? "shinam" : variant === 2 ? "ta'mirli" : "zamonaviy"} kvartira`,
          metro: station.name,
          district: station.district,
          price,
          rooms,
          area,
          floor: `${floorNum}/9`,
          address: `${station.name} metro bekati yaqinida, ${variant}-ko'cha`,
          phone: `+99890${phoneTail}`,
          image_url: img
        });
      }
    });

    return items;
  }

  function getApartments() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length >= 30) {
          return parsed;
        }
      }
    } catch (_) {}

    const initial = create30Apartments();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
    } catch (_) {}
    return initial;
  }

  let apartments = getApartments();

  const listEl = document.getElementById("apartments-list");
  const statusEl = document.getElementById("status-text");
  const searchInput = document.getElementById("search-input");
  const metroSelect = document.getElementById("metro-select");
  const roomsSelect = document.getElementById("rooms-select");
  const resetBtn = document.getElementById("reset-btn");
  const formEl = document.getElementById("apartment-form");
  const formMetroSelect = document.getElementById("form-metro-select");
  const messageEl = document.getElementById("form-message");

  function fillMetroSelects() {
    metroSelect.innerHTML = '<option value="all">Barcha metro bekatlari</option>';
    formMetroSelect.innerHTML = "";

    METRO_STATIONS.forEach((station) => {
      const optFilter = document.createElement("option");
      optFilter.value = station.name;
      optFilter.textContent = `${station.name} (${station.district})`;
      metroSelect.appendChild(optFilter);

      const optForm = document.createElement("option");
      optForm.value = station.name;
      optForm.textContent = `${station.name} (${station.district})`;
      formMetroSelect.appendChild(optForm);
    });
  }

  function renderCards(items) {
    listEl.innerHTML = "";
    statusEl.textContent = `Ko'rsatilmoqda: ${items.length} ta xonadon (jami: ${apartments.length} ta)`;

    if (items.length === 0) {
      listEl.innerHTML = "<p>Tanlangan filtr bo'yicha xonadon topilmadi.</p>";
      return;
    }

    items.forEach((apt) => {
      const card = document.createElement("article");
      card.className = "card";

      const cleanPhone = String(apt.phone).replace(/[^\d+]/g, "");
      const imgSrc = apt.image_url || GALLERY_IMAGES[0];

      card.innerHTML = `
        <img src="${imgSrc}" alt="${apt.title}" onerror="this.src='${GALLERY_IMAGES[0]}'">
        <div class="card-body">
          <div class="meta-row">
            <span class="metro-badge">${apt.metro}</span>
            <span class="district-badge">${apt.district}</span>
          </div>
          <h2 class="price">$${apt.price} / oyiga</h2>
          <h3>${apt.title}</h3>
          <ul class="specs">
            <li>${apt.rooms} xona</li>
            <li>${apt.area} m²</li>
            <li>${apt.floor} qavat</li>
          </ul>
          <p class="address-text">${apt.address}</p>
          <a class="call-btn" href="tel:${cleanPhone}">Qo'ng'iroq qilish (${apt.phone})</a>
        </div>
      `;

      listEl.appendChild(card);
    });
  }

  function filterApartments() {
    const query = searchInput.value.trim().toLowerCase();
    const metro = metroSelect.value;
    const rooms = roomsSelect.value;

    const result = apartments.filter((apt) => {
      const okMetro = metro === "all" || apt.metro === metro;
      const okRooms = rooms === "all" || String(apt.rooms) === rooms;
      const okText =
        !query ||
        apt.title.toLowerCase().includes(query) ||
        apt.metro.toLowerCase().includes(query) ||
        apt.district.toLowerCase().includes(query) ||
        apt.address.toLowerCase().includes(query);

      return okMetro && okRooms && okText;
    });

    renderCards(result);
  }

  formEl.addEventListener("submit", (e) => {
    e.preventDefault();
    messageEl.textContent = "";

    const fd = new FormData(formEl);
    let imageSrc = String(fd.get("image_url") || "").trim();

    if (!imageSrc) {
      imageSrc = GALLERY_IMAGES[apartments.length % GALLERY_IMAGES.length];
    }

    const newItem = {
      id: Date.now(),
      title: String(fd.get("title")).trim(),
      metro: String(fd.get("metro")).trim(),
      district: String(fd.get("district")).trim(),
      price: Number(fd.get("price")),
      rooms: Number(fd.get("rooms")),
      area: Number(fd.get("area")),
      floor: String(fd.get("floor")).trim(),
      address: String(fd.get("address")).trim(),
      phone: String(fd.get("phone")).trim(),
      image_url: imageSrc
    };

    apartments.unshift(newItem);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(apartments));
    } catch (_) {}

    formEl.reset();
    messageEl.style.color = "#047857";
    messageEl.textContent = `"${newItem.metro}" bekati uchun yangi e'lon qo'shildi!`;
    filterApartments();
  });

  searchInput.addEventListener("input", filterApartments);
  metroSelect.addEventListener("change", filterApartments);
  roomsSelect.addEventListener("change", filterApartments);

  resetBtn.addEventListener("click", () => {
    searchInput.value = "";
    metroSelect.value = "all";
    roomsSelect.value = "all";
    filterApartments();
  });

  fillMetroSelects();
  filterApartments();
});