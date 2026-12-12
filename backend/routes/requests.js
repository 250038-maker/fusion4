// ============================================================
// IJARAGA OLISH ARIZALARI (token kerak)
//   POST /api/requests              { apartment_id, message }
//   PUT  /api/requests/:id/status   { status }  — uy egasi arizaga javob beradi
// ============================================================

const router = require("express").Router();
const db = require("../config/db");
const auth = require("../middleware/auth");
const Apartment = require("../models/apartment");
const { parseId } = require("../utils/validate");

const STATUSES = ["yangi", "korildi", "qabul", "rad"];

router.use(auth);

router.post("/", async (req, res) => {
  const apartmentId = parseId(req.body?.apartment_id);
  const message = String(req.body?.message || "").trim();

  if (message.length < 3) return res.status(400).json({ message: "Xabar yozing (kamida 3 belgi)" });
  if (message.length > 1000) return res.status(400).json({ message: "Xabar 1000 belgidan oshmasin" });

  const ownerId = apartmentId && await Apartment.getOwnerId(apartmentId);
  if (!ownerId) return res.status(404).json({ message: "Kvartira topilmadi" });
  if (ownerId === req.user.id) {
    return res.status(400).json({ message: "O'z e'loningizga ariza yubora olmaysiz" });
  }

  await db.query(
    "INSERT INTO requests (user_id, apartment_id, message) VALUES (?, ?, ?)",
    [req.user.id, apartmentId, message]);
  res.status(201).json({ message: "Ariza yuborildi" });
});

router.put("/:id/status", async (req, res) => {
  const status = req.body?.status;
  if (!STATUSES.includes(status)) return res.status(400).json({ message: "Holat noto'g'ri" });

  // Faqat kvartira egasi o'z kvartirasiga kelgan arizani o'zgartira oladi
  const [result] = await db.query(
    `UPDATE requests
     SET status = ?
     WHERE id = ?
       AND apartment_id IN (SELECT id FROM apartments WHERE owner_id = ?)`,
    [status, parseId(req.params.id), req.user.id]);

  if (result.affectedRows === 0) return res.status(404).json({ message: "Ariza topilmadi" });
  res.json({ message: "Holat yangilandi", status });
});

module.exports = router;
