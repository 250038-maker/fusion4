// ============================================================
// SEVIMLILAR (token kerak)
//   GET  /api/favorites                    — sevimli kvartiralar ro'yxati
//   POST /api/favorites { apartment_id }   — qo'shish / olib tashlash (toggle)
// ============================================================

const router = require("express").Router();
const db = require("../config/db");
const auth = require("../middleware/auth");
const Apartment = require("../models/apartment");
const { parseId } = require("../utils/validate");

router.use(auth);

router.get("/", async (req, res) => {
  res.json(await Apartment.findFavorites(req.user.id));
});

router.post("/", async (req, res) => {
  const apartmentId = parseId(req.body?.apartment_id);
  if (!apartmentId || !(await Apartment.getOwnerId(apartmentId))) {
    return res.status(404).json({ message: "Kvartira topilmadi" });
  }

  // Bor bo'lsa o'chiramiz, yo'q bo'lsa qo'shamiz
  const [result] = await db.query(
    "DELETE FROM favorites WHERE user_id = ? AND apartment_id = ?", [req.user.id, apartmentId]);

  let added = false;
  if (result.affectedRows === 0) {
    await db.query("INSERT IGNORE INTO favorites (user_id, apartment_id) VALUES (?, ?)", [req.user.id, apartmentId]);
    added = true;
  }

  const [rows] = await db.query("SELECT apartment_id FROM favorites WHERE user_id = ?", [req.user.id]);
  res.json({ added, favorites: rows.map(r => String(r.apartment_id)) });
});

module.exports = router;
