// ============================================================
// RO'YXATDAN O'TISH VA KIRISH
//   POST /api/register  { name, phone, email, password }
//   POST /api/login     { email, password }
//   GET  /api/me        (token kerak)
// Javob: { token, user, favorites }
// ============================================================

const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const auth = require("../middleware/auth");
const { validateRegister } = require("../utils/validate");

function makeToken(user) {
  return jwt.sign({ id: user.id, name: user.name }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

async function favoriteIds(userId) {
  const [rows] = await db.query("SELECT apartment_id FROM favorites WHERE user_id = ?", [userId]);
  return rows.map(r => String(r.apartment_id));
}

router.post("/register", async (req, res) => {
  const body = req.body || {};
  const error = validateRegister(body);
  if (error) return res.status(400).json({ message: error });

  const name = body.name.trim();
  const phone = body.phone.trim();
  const email = body.email.trim().toLowerCase();

  const [exists] = await db.query("SELECT id FROM users WHERE email = ?", [email]);
  if (exists.length > 0) {
    return res.status(409).json({ message: "Bu email bilan allaqachon ro'yxatdan o'tilgan" });
  }

  // Parolni hash qilamiz: bazada ochiq parol saqlanmaydi
  const passwordHash = await bcrypt.hash(body.password, 10);
  let result;
  try {
    [result] = await db.query(
      "INSERT INTO users (name, phone, email, password_hash) VALUES (?, ?, ?, ?)",
      [name, phone, email, passwordHash]);
  } catch (err) {
    // Tugma ikki marta bosilsa, ikkala so'rov ham yuqoridagi tekshiruvdan o'tib ketishi mumkin
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Bu email bilan allaqachon ro'yxatdan o'tilgan" });
    }
    throw err;
  }

  const user = { id: result.insertId, name, phone, email };
  res.status(201).json({ token: makeToken(user), user, favorites: [] });
});

router.post("/login", async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");

  const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
  const found = rows[0];

  let ok = false;
  if (found) {
    try {
      ok = await bcrypt.compare(password, found.password_hash);
    } catch (e) {
      ok = false; // namunaviy (seed) foydalanuvchilarda haqiqiy hash yo'q
    }
  }
  if (!ok) return res.status(401).json({ message: "Email yoki parol noto'g'ri" });

  const user = { id: found.id, name: found.name, phone: found.phone, email: found.email };
  res.json({ token: makeToken(user), user, favorites: await favoriteIds(user.id) });
});

router.get("/me", auth, async (req, res) => {
  const [rows] = await db.query("SELECT id, name, phone, email FROM users WHERE id = ?", [req.user.id]);
  if (rows.length === 0) return res.status(404).json({ message: "Foydalanuvchi topilmadi" });
  res.json({ user: rows[0], favorites: await favoriteIds(req.user.id) });
});

module.exports = router;
