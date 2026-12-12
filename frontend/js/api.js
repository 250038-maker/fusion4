// ============================================================
// API QATLAMI — frontend va backend orasidagi ko'prik
// Barcha sahifalar ma'lumotni faqat shu fayl orqali oladi.
//
// Ikki rejim avtomatik tanlanadi:
//  * Sayt http orqali ochilsa -> haqiqiy backend + MySQL
//      - http://localhost:3000       (backend saytni o'zi beradi)
//      - Live Server (5500/5501) va boshqa portlar ham ishlaydi: so'rovlar 3000-portga boradi
//  * index.html fayl sifatida ochilsa (file://) -> test ma'lumotlar + localStorage
// ============================================================

const API = (() => {
  const BACKEND_PORT = "3000";
  const USE_MOCK = location.protocol === "file:";
  // Sahifa backendning o'zidan ochilgan bo'lsa manzil qisqa, aks holda to'liq manzil
  const SERVER = location.port === BACKEND_PORT ? "" : `http://${location.hostname || "localhost"}:${BACKEND_PORT}`;
  const BASE_URL = SERVER + "/api";

  // Backenddagi rasm manzilini (/uploads/...) to'liq manzilga aylantiradi
  function fileUrl(url) {
    return typeof url === "string" && url.startsWith("/uploads/") ? SERVER + url : url;
  }

  // localStorage kalitlari
  const KEYS = {
    session: "ik_session",          // { token, user }
    admin: "ik_admin",              // { token } — admin bo'limi uchun alohida
    favCache: "ik_fav_cache",       // sevimli kvartiralar id lari (tez tekshirish uchun)
    // faqat test rejimida:
    apartments: "ik_apartments",
    users: "ik_users",
    favorites: "ik_favorites",
    requests: "ik_requests"
  };

  // ---------- yordamchi funksiyalar ----------
  function load(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function save(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  // Test rejimida serverdan javob kelgandek kichik kechikish
  function delay(data) {
    return new Promise(resolve => setTimeout(() => resolve(data), 150));
  }

  // Haqiqiy backendga so'rov yuborish
  async function request(path, options = {}) {
    const isAdmin = path.startsWith("/admin/");
    const session = load(isAdmin ? KEYS.admin : KEYS.session, null);
    const headers = { "Content-Type": "application/json" };
    if (session && session.token) headers.Authorization = "Bearer " + session.token;

    let res;
    try {
      res = await fetch(BASE_URL + path, { ...options, headers });
    } catch (e) {
      throw new Error("Serverga ulanib bo'lmadi. backend papkasidagi start.bat faylini ishga tushiring.");
    }
    const data = await res.json().catch(() => ({}));

    // Token eskirgan bo'lsa — chiqib ketamiz
    if (res.status === 401 && isAdmin) adminLogout();
    else if (res.status === 401 && session && path !== "/login") {
      logout();
      if (typeof renderHeader === "function") renderHeader(); // menyuda "Kirish" tugmasi chiqsin
    }
    if (!res.ok) throw new Error(data.message || "Serverda xatolik");
    return data;
  }

  // ---------- test rejimi uchun yordamchilar ----------
  function allApartments() {
    return [...load(KEYS.apartments, []), ...MOCK_APARTMENTS];
  }

  function districtName(id) {
    const d = MOCK_DISTRICTS.find(x => x.id === Number(id));
    return d ? d.name : "";
  }

  function withDistrict(apt) {
    return { ...apt, district_name: districtName(apt.district_id) };
  }

  // ======================= TUMANLAR =======================
  async function getDistricts() {
    if (!USE_MOCK) return request("/districts");
    return delay(MOCK_DISTRICTS);
  }

  // ======================= KVARTIRALAR =======================
  // filters: { q, district, rooms, minPrice, maxPrice, sort }
  async function getApartments(filters = {}) {
    if (!USE_MOCK) {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([k, v]) => { if (v !== "" && v != null) params.append(k, v); });
      return request("/apartments?" + params.toString());
    }

    let list = allApartments().map(withDistrict);

    if (filters.q) {
      const q = filters.q.toLowerCase();
      list = list.filter(a =>
        a.title.toLowerCase().includes(q) ||
        a.address.toLowerCase().includes(q) ||
        a.district_name.toLowerCase().includes(q));
    }
    if (filters.district) list = list.filter(a => a.district_id === Number(filters.district));
    if (filters.rooms) {
      const r = Number(filters.rooms);
      list = list.filter(a => (r >= 4 ? a.rooms >= 4 : a.rooms === r));
    }
    if (filters.minPrice) list = list.filter(a => a.price >= Number(filters.minPrice));
    if (filters.maxPrice) list = list.filter(a => a.price <= Number(filters.maxPrice));

    if (filters.sort === "cheap") list.sort((a, b) => a.price - b.price);
    else if (filters.sort === "expensive") list.sort((a, b) => b.price - a.price);
    else list.sort((a, b) => b.created_at.localeCompare(a.created_at));

    return delay(list);
  }

  async function getApartment(id) {
    if (!USE_MOCK) return request("/apartments/" + encodeURIComponent(id));
    const apt = allApartments().find(a => String(a.id) === String(id));
    if (!apt) throw new Error("Kvartira topilmadi");
    return delay(withDistrict(apt));
  }

  async function addApartment(data) {
    if (!USE_MOCK) return request("/apartments", { method: "POST", body: JSON.stringify(data) });

    const user = currentUser();
    if (!user) throw new Error("Avval tizimga kiring");
    const apt = {
      ...data,
      id: Date.now(),
      owner_id: user.id,
      owner_name: user.name,
      owner_phone: user.phone,
      status: "bosh",
      created_at: new Date().toISOString().slice(0, 10)
    };
    const list = load(KEYS.apartments, []);
    list.unshift(apt);
    try {
      save(KEYS.apartments, list);
    } catch (e) {
      throw new Error("Rasmlar juda katta. Kamroq rasm tanlang.");
    }
    return delay(apt);
  }

  async function deleteApartment(id) {
    if (!USE_MOCK) return request("/apartments/" + id, { method: "DELETE" });
    const user = currentUser();
    save(KEYS.apartments, load(KEYS.apartments, []).filter(a => !(a.id === id && a.owner_id === user.id)));
    return delay(true);
  }

  // E'lon holatini o'zgartirish: "bosh" (bo'sh) yoki "band"
  async function setApartmentStatus(id, status) {
    if (!USE_MOCK) {
      return request(`/apartments/${id}/status`, { method: "PUT", body: JSON.stringify({ status }) });
    }
    const user = currentUser();
    const list = load(KEYS.apartments, []);
    const apt = list.find(a => String(a.id) === String(id) && a.owner_id === user.id);
    if (!apt) throw new Error("Bu e'lon sizga tegishli emas");
    apt.status = status;
    save(KEYS.apartments, list);
    return delay({ status });
  }

  async function getMyApartments() {
    if (!USE_MOCK) return request("/my/apartments");
    const user = currentUser();
    if (!user) return [];
    return delay(load(KEYS.apartments, []).filter(a => a.owner_id === user.id).map(withDistrict));
  }

  // ======================= FOYDALANUVCHI =======================
  // Kirish/ro'yxatdan o'tishdan keyin sessiya va sevimlilar saqlanadi
  function saveSession(data) {
    save(KEYS.session, { token: data.token, user: data.user });
    save(KEYS.favCache, data.favorites || []);
    return data.user;
  }

  async function register({ name, phone, email, password }) {
    if (!USE_MOCK) {
      const data = await request("/register", { method: "POST", body: JSON.stringify({ name, phone, email, password }) });
      return saveSession(data);
    }
    const users = load(KEYS.users, []);
    if (users.some(u => u.email === email)) throw new Error("Bu email bilan allaqachon ro'yxatdan o'tilgan");

    // Test rejimida parol oddiy saqlanadi. Backendda esa bcrypt hash qilinadi.
    const user = { id: Date.now(), name, phone, email, password };
    users.push(user);
    save(KEYS.users, users);
    const { password: _, ...safeUser } = user;
    return delay(saveSession({ token: "mock", user: safeUser, favorites: [] }));
  }

  async function login({ email, password }) {
    if (!USE_MOCK) {
      const data = await request("/login", { method: "POST", body: JSON.stringify({ email, password }) });
      return saveSession(data);
    }
    const user = load(KEYS.users, []).find(u => u.email === email && u.password === password);
    if (!user) throw new Error("Email yoki parol noto'g'ri");
    const { password: _, ...safeUser } = user;
    const favorites = load(KEYS.favorites, {})[user.id] || [];
    return delay(saveSession({ token: "mock", user: safeUser, favorites }));
  }

  function logout() {
    localStorage.removeItem(KEYS.session);
    localStorage.removeItem(KEYS.favCache);
  }

  function currentUser() {
    const session = load(KEYS.session, null);
    return session ? session.user : null;
  }

  // ======================= SEVIMLILAR =======================
  // Kartochkalarda ❤️ ni darhol ko'rsatish uchun id lar keshdan olinadi
  function getFavoriteIds() {
    return currentUser() ? load(KEYS.favCache, []) : [];
  }

  async function toggleFavorite(apartmentId) {
    const user = currentUser();
    if (!user) throw new Error("Sevimlilarga qo'shish uchun tizimga kiring");

    if (!USE_MOCK) {
      const data = await request("/favorites", {
        method: "POST", body: JSON.stringify({ apartment_id: Number(apartmentId) })
      });
      save(KEYS.favCache, data.favorites);
      return data.added;
    }

    const all = load(KEYS.favorites, {});
    const ids = all[user.id] || [];
    const key = String(apartmentId);
    const index = ids.indexOf(key);
    if (index === -1) ids.push(key); else ids.splice(index, 1);
    all[user.id] = ids;
    save(KEYS.favorites, all);
    save(KEYS.favCache, ids);
    return delay(index === -1); // true = qo'shildi
  }

  async function getFavorites() {
    if (!USE_MOCK) return request("/favorites");
    const ids = getFavoriteIds();
    return delay(allApartments().filter(a => ids.includes(String(a.id))).map(withDistrict));
  }

  // ======================= ARIZALAR =======================
  async function sendRequest(apartmentId, message) {
    const user = currentUser();
    if (!user) throw new Error("Ariza yuborish uchun tizimga kiring");
    if (!USE_MOCK) {
      return request("/requests", {
        method: "POST", body: JSON.stringify({ apartment_id: Number(apartmentId), message })
      });
    }

    const apt = allApartments().find(a => String(a.id) === String(apartmentId));
    if (apt && apt.owner_id === user.id) throw new Error("O'z e'loningizga ariza yubora olmaysiz");
    const list = load(KEYS.requests, []);
    list.push({
      id: Date.now(), user_id: user.id, sender_name: user.name, sender_phone: user.phone,
      apartment_id: apartmentId, message, status: "yangi",
      created_at: new Date().toISOString().slice(0, 16).replace("T", " ")
    });
    save(KEYS.requests, list);
    return delay(true);
  }

  // Mening e'lonlarimga kelgan arizalar
  async function getMyRequests() {
    if (!USE_MOCK) return request("/my/requests");
    const user = currentUser();
    const mine = load(KEYS.apartments, []).filter(a => a.owner_id === user.id);
    const list = load(KEYS.requests, [])
      .filter(r => mine.some(a => String(a.id) === String(r.apartment_id)))
      .map(r => ({ ...r, apartment_title: mine.find(a => String(a.id) === String(r.apartment_id)).title }))
      .reverse();
    return delay(list);
  }

  // Men yuborgan arizalar va ularning javobi
  async function getSentRequests() {
    if (!USE_MOCK) return request("/my/sent");
    const user = currentUser();
    const titles = new Map(allApartments().map(a => [String(a.id), a.title]));
    return delay(load(KEYS.requests, [])
      .filter(r => r.user_id === user.id)
      .map(r => ({ ...r, apartment_title: titles.get(String(r.apartment_id)) || "O'chirilgan e'lon" }))
      .reverse());
  }

  async function updateRequestStatus(requestId, status) {
    if (!USE_MOCK) {
      return request(`/requests/${requestId}/status`, { method: "PUT", body: JSON.stringify({ status }) });
    }
    const list = load(KEYS.requests, []);
    const item = list.find(r => r.id === Number(requestId));
    if (item) item.status = status;
    save(KEYS.requests, list);
    return delay(true);
  }

  // ======================= ADMIN =======================
  async function adminLogin(login, password) {
    if (USE_MOCK) throw new Error("Admin bo'limi faqat server bilan ishlaydi. start.bat ni ishga tushiring.");
    save(KEYS.admin, await request("/admin/login", { method: "POST", body: JSON.stringify({ login, password }) }));
  }

  const isAdminLoggedIn = () => Boolean(load(KEYS.admin, null));
  const adminLogout = () => localStorage.removeItem(KEYS.admin);
  const adminGetRequests = () => request("/admin/requests");
  const adminSetRequestStatus = (id, status) =>
    request(`/admin/requests/${id}/status`, { method: "PUT", body: JSON.stringify({ status }) });

  return {
    isMock: USE_MOCK,
    fileUrl,
    getDistricts, getApartments, getApartment, addApartment, deleteApartment, setApartmentStatus, getMyApartments,
    register, login, logout, currentUser,
    getFavoriteIds, toggleFavorite, getFavorites,
    sendRequest, getMyRequests, getSentRequests, updateRequestStatus,
    adminLogin, adminLogout, isAdminLoggedIn, adminGetRequests, adminSetRequestStatus
  };
})();
