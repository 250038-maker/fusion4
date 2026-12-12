// ============================================================
// FOYDALANUVCHINING O'Z MA'LUMOTLARI (token kerak)
//   GET /api/my/apartments — men bergan e'lonlar
//   GET /api/my/requests   — mening e'lonlarimga kelgan arizalar
//   GET /api/my/sent       — men yuborgan arizalar va ularning javobi
// ============================================================

const router = require("express").Router();
const db = require("../config/db");
const auth = require("../middleware/auth");
const Apartment = require("../models/apartment");

router.use(auth);

router.get("/apartments", async (req, res) => {
  res.json(await Apartment.findByOwner(req.user.id));
});

router.get("/requests", async (req, res) => {
  const [rows] = await db.query(
    `SELECT r.id, r.message, r.status,
            DATE_FORMAT(r.created_at, '%Y-%m-%d %H:%i') AS created_at,
            a.id AS apartment_id, a.title AS apartment_title,
            u.name AS sender_name, u.phone AS sender_phone
     FROM requests r
     JOIN apartments a ON a.id = r.apartment_id
     JOIN users u      ON u.id = r.user_id
     WHERE a.owner_id = ?
     ORDER BY r.created_at DESC, r.id DESC`, [req.user.id]);
  res.json(rows);
});

router.get("/sent", async (req, res) => {
  const [rows] = await db.query(
    `SELECT r.id, r.message, r.status,
            DATE_FORMAT(r.created_at, '%Y-%m-%d %H:%i') AS created_at,
            a.id AS apartment_id, a.title AS apartment_title
     FROM requests r
     JOIN apartments a ON a.id = r.apartment_id
     WHERE r.user_id = ?
     ORDER BY r.created_at DESC, r.id DESC`, [req.user.id]);
  res.json(rows);
});

module.exports = router;
