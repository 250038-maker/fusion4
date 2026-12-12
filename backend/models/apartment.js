// ============================================================
// KVARTIRA MODELI — apartments jadvali bilan ishlovchi SQL so'rovlar
// ============================================================

const db = require("../config/db");

// Barcha so'rovlarda ishlatiladigan asosiy SELECT (tuman va uy egasi bilan JOIN)
const BASE_SELECT = `
  SELECT a.id, a.owner_id, a.district_id, a.title, a.description, a.address,
         a.price, a.rooms, a.area, a.floor, a.total_floors, a.status,
         DATE_FORMAT(a.created_at, '%Y-%m-%d') AS created_at,
         d.name  AS district_name,
         u.name  AS owner_name,
         u.phone AS owner_phone
  FROM apartments a
  JOIN districts d ON d.id = a.district_id
  JOIN users u     ON u.id = a.owner_id`;

// Saralash turlari (foydalanuvchi matni SQL ga to'g'ridan-to'g'ri qo'yilmaydi!)
const SORTS = {
  new: "a.created_at DESC, a.id DESC",
  cheap: "a.price ASC, a.id DESC",
  expensive: "a.price DESC, a.id DESC"
};

// Har bir kvartiraga rasmlar ro'yxatini (images: [...]) qo'shadi
async function attachImages(list) {
  if (list.length === 0) return list;
  const ids = list.map(a => a.id);
  const placeholders = ids.map(() => "?").join(", ");
  const [images] = await db.query(
    `SELECT apartment_id, url FROM apartment_images
     WHERE apartment_id IN (${placeholders})
     ORDER BY sort_order, id`, ids);

  for (const apt of list) {
    apt.images = images.filter(img => img.apartment_id === apt.id).map(img => img.url);
  }
  return list;
}

// Filtrlar bilan ro'yxat: { q, district, rooms, minPrice, maxPrice, sort }
async function findAll(rawFilters = {}) {
  // Son bo'lishi kerak bo'lgan filtrlarda noto'g'ri qiymat ("abc") e'tiborga olinmaydi
  const filters = { ...rawFilters };
  for (const key of ["district", "rooms", "minPrice", "maxPrice"]) {
    const n = Number(filters[key]);
    if (!Number.isFinite(n) || n < 0) filters[key] = "";
  }

  const where = [];
  const params = [];

  if (filters.q) {
    where.push("(a.title LIKE ? OR a.address LIKE ? OR d.name LIKE ?)");
    // % va _ belgilari LIKE uchun maxsus, shuning uchun ularni oddiy belgiga aylantiramiz
    const like = `%${String(filters.q).slice(0, 100).replace(/[\\%_]/g, "\\$&")}%`;
    params.push(like, like, like);
  }
  if (filters.district) {
    where.push("a.district_id = ?");
    params.push(Number(filters.district));
  }
  if (filters.rooms) {
    const rooms = Number(filters.rooms);
    where.push(rooms >= 4 ? "a.rooms >= 4" : "a.rooms = ?");
    if (rooms < 4) params.push(rooms);
  }
  if (filters.minPrice) {
    where.push("a.price >= ?");
    params.push(Number(filters.minPrice));
  }
  if (filters.maxPrice) {
    where.push("a.price <= ?");
    params.push(Number(filters.maxPrice));
  }

  const whereSql = where.length ? "WHERE " + where.join(" AND ") : "";
  const orderSql = SORTS[filters.sort] || SORTS.new;

  const [rows] = await db.query(`${BASE_SELECT} ${whereSql} ORDER BY ${orderSql}`, params);
  return attachImages(rows);
}

async function findById(id) {
  const [rows] = await db.query(`${BASE_SELECT} WHERE a.id = ?`, [id]);
  if (rows.length === 0) return null;
  const [apt] = await attachImages(rows);
  return apt;
}

async function findByOwner(ownerId) {
  const [rows] = await db.query(`${BASE_SELECT} WHERE a.owner_id = ? ORDER BY ${SORTS.new}`, [ownerId]);
  return attachImages(rows);
}

async function findFavorites(userId) {
  const [rows] = await db.query(
    `${BASE_SELECT}
     JOIN favorites f ON f.apartment_id = a.id
     WHERE f.user_id = ?
     ORDER BY f.created_at DESC`, [userId]);
  return attachImages(rows);
}

// Yangi e'lon + rasmlar. Tranzaksiya: yoki hammasi saqlanadi, yoki hech narsa.
async function create(ownerId, data, imageUrls) {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const [result] = await conn.query(
      `INSERT INTO apartments
         (owner_id, district_id, title, description, address, price, rooms, area, floor, total_floors)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [ownerId, data.district_id, data.title.trim(), data.description.trim(), data.address.trim(),
       data.price, data.rooms, data.area, data.floor, data.total_floors || null]);

    const apartmentId = result.insertId;
    for (let i = 0; i < imageUrls.length; i++) {
      await conn.query(
        "INSERT INTO apartment_images (apartment_id, url, sort_order) VALUES (?, ?, ?)",
        [apartmentId, imageUrls[i], i]);
    }

    await conn.commit();
    return apartmentId;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

// Faqat egasi o'chira oladi. O'chirilgan rasmlar manzilini qaytaradi.
async function remove(id, ownerId) {
  const [images] = await db.query("SELECT url FROM apartment_images WHERE apartment_id = ?", [id]);
  const [result] = await db.query("DELETE FROM apartments WHERE id = ? AND owner_id = ?", [id, ownerId]);
  if (result.affectedRows === 0) return null;
  return images.map(img => img.url);
}

// Holatni o'zgartirish (faqat egasi). O'zgargan bo'lsa true qaytaradi.
async function setStatus(id, ownerId, status) {
  const [result] = await db.query(
    "UPDATE apartments SET status = ? WHERE id = ? AND owner_id = ?", [status, id, ownerId]);
  return result.affectedRows > 0;
}

async function getOwnerId(id) {
  const [rows] = await db.query("SELECT owner_id FROM apartments WHERE id = ?", [id]);
  return rows.length ? rows[0].owner_id : null;
}

module.exports = { findAll, findById, findByOwner, findFavorites, create, remove, setStatus, getOwnerId };
