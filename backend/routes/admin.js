// ============================================================
// ADMIN BO'LIMI — login va parol .env faylida (ADMIN_LOGIN, ADMIN_PASSWORD)
//   POST /api/admin/login                 { login, password } -> { token }
//   GET  /api/admin/requests              — barcha arizalar
//   PUT  /api/admin/requests/:id/status   { status }
// ============================================================

const router = require("express").Router();
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const { parseId } = require("../utils/validate");

const STATUSES = ["yangi", "korildi", "qabul", "rad"];

// Parolni taxmin qilib topishning oldini olish: 10 ta xatodan keyin 15 daqiqa kutish
const MAX_FAILS = 10;
const BLOCK_MS = 15 * 60 * 1000;
const fails = new Map(); // ip -> { count, since }

router.post("/login", (req, res) => {
  const now = Date.now();
  let record = fails.get(req.ip);
  if (record && now - record.since > BLOCK_MS) {
    fails.delete(req.ip);
    record = undefined;
  }
  if (record && record.count >= MAX_FAILS) {
    return res.status(429).json({ message: "Juda ko'p xato urinish. 15 daqiqadan keyin qayta urining." });
  }

  const { ADMIN_LOGIN, ADMIN_PASSWORD } = process.env;
  const ok = ADMIN_LOGIN && ADMIN_PASSWORD &&
    req.body?.login === ADMIN_LOGIN && req.body?.password === ADMIN_PASSWORD;
  if (!ok) {
    fails.set(req.ip, { count: (record?.count || 0) + 1, since: record?.since || now });
    return res.status(401).json({ message: "Login yoki parol noto'g'ri" });
  }
  fails.delete(req.ip);
  res.json({ token: jwt.sign({ role: "admin" }, process.env.JWT_SECRET, { expiresIn: "12h" }) });
});

// Quyidagi manzillar faqat admin tokeni bilan ochiladi
router.use((req, res, next) => {
  try {
    const token = (req.headers.authorization || "").replace(/^Bearer /, "");
    if (jwt.verify(token, process.env.JWT_SECRET).role === "admin") return next();
  } catch (err) {
    // token yo'q yoki eskirgan
  }
  res.status(401).json({ message: "Admin sifatida qaytadan kiring" });
});

router.get("/requests", async (req, res) => {
  const [rows] = await db.query(
    `SELECT r.id, r.message, r.status,
            DATE_FORMAT(r.created_at, '%Y-%m-%d %H:%i') AS created_at,
            a.id AS apartment_id, a.title AS apartment_title,
            s.name AS sender_name, s.phone AS sender_phone,
            o.name AS owner_name, o.phone AS owner_phone
     FROM requests r
     JOIN apartments a ON a.id = r.apartment_id
     JOIN users s      ON s.id = r.user_id
     JOIN users o      ON o.id = a.owner_id
     ORDER BY r.created_at DESC, r.id DESC`);
  res.json(rows);
});

router.put("/requests/:id/status", async (req, res) => {
  const status = req.body?.status;
  if (!STATUSES.includes(status)) return res.status(400).json({ message: "Holat noto'g'ri" });
  const [result] = await db.query(
    "UPDATE requests SET status = ? WHERE id = ?", [status, parseId(req.params.id)]);
  if (result.affectedRows === 0) return res.status(404).json({ message: "Ariza topilmadi" });
  res.json({ message: "Holat yangilandi", status });
});

module.exports = router;
