// ============================================================
// AUTENTIFIKATSIYA MIDDLEWARE
// So'rov sarlavhasida "Authorization: Bearer <token>" bo'lishi kerak.
// Token to'g'ri bo'lsa, req.user = { id, name } bo'ladi.
// ============================================================

const jwt = require("jsonwebtoken");
const db = require("../config/db");

async function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "Avval tizimga kiring" });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return res.status(401).json({ message: "Sessiya muddati tugagan, qaytadan kiring" });
  }

  // Baza qaytadan yaratilgan bo'lsa, eski tokendagi foydalanuvchi endi mavjud bo'lmasligi mumkin
  const [rows] = await db.query("SELECT id, name FROM users WHERE id = ?", [payload.id]);
  if (rows.length === 0) {
    return res.status(401).json({ message: "Hisob topilmadi, qaytadan kiring" });
  }
  req.user = rows[0];
  next();
}

module.exports = auth;
