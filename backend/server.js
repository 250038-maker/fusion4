// ============================================================
// IJARA KVARTIRALARI — backend server (Node.js + Express)
// Ishga tushirish: npm install, keyin npm start
// Sayt manzili:    http://localhost:3000
// ============================================================

const path = require("path");
// .env har doim backend papkasidan o'qiladi (server qaysi papkadan ishga tushirilishidan qat'i nazar)
require("dotenv").config({ path: path.join(__dirname, ".env"), quiet: true });
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.JWT_SECRET) {
  console.error("❌ .env faylida JWT_SECRET yo'q. start.bat ni ishga tushiring (u .env ni o'zi yaratadi).");
  process.exit(1);
}

// ---------- Umumiy middleware ----------
app.use(cors());                              // boshqa manzildan so'rovlarga ruxsat
app.use(express.json({ limit: "25mb" }));     // JSON body (rasmlar base64 bo'lgani uchun limit katta)

// Yuklangan rasmlar: http://localhost:3000/uploads/rasm.jpg
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ---------- API marshrutlari ----------
app.use("/api", require("./routes/auth"));               // /api/register, /api/login, /api/me
app.use("/api/districts", require("./routes/districts"));
app.use("/api/apartments", require("./routes/apartments"));
app.use("/api/favorites", require("./routes/favorites"));
app.use("/api/requests", require("./routes/requests"));
app.use("/api/admin", require("./routes/admin"));        // admin bo'limi
app.use("/api/my", require("./routes/my"));              // /api/my/apartments, /api/my/requests

// Server va baza ishlayotganini tekshirish: http://localhost:3000/api/health
app.get("/api/health", async (req, res) => {
  await require("./config/db").query("SELECT 1");
  res.json({ ok: true, app: "ijara-kvartiralari" });
});

// Mavjud bo'lmagan API manzil
app.use("/api", (req, res) => {
  res.status(404).json({ message: "Bunday API mavjud emas" });
});

// ---------- Frontend fayllarini ham shu server beradi ----------
const FRONTEND = path.join(__dirname, "..", "frontend");

// Qisqa manzil: http://localhost:3000/admin
app.get("/admin", (req, res) => {
  if (req.path.endsWith("/")) return res.redirect("/admin"); // "/admin/" da CSS va JS manzillari buziladi
  res.sendFile(path.join(FRONTEND, "admin.html"));
});

app.use(express.static(FRONTEND));

// ---------- Xatoliklarni ushlash ----------
app.use((err, req, res, next) => {
  console.error("Xatolik:", err.message);
  if (err.type === "entity.too.large") {
    return res.status(413).json({ message: "Yuborilgan ma'lumot juda katta (rasmlarni kamaytiring)" });
  }
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ message: "So'rov noto'g'ri yuborildi" });
  }
  if (["ECONNREFUSED", "PROTOCOL_CONNECTION_LOST", "ECONNRESET", "ER_BAD_DB_ERROR"].includes(err.code)) {
    return res.status(503).json({ message: "Ma'lumotlar bazasi vaqtincha ishlamayapti. Birozdan keyin qayta urinib ko'ring." });
  }
  res.status(500).json({ message: "Serverda xatolik yuz berdi" });
});

app.listen(PORT, (err) => {
  if (err) {
    console.error(err.code === "EADDRINUSE"
      ? `❌ ${PORT}-port band: server boshqa oynada allaqachon ishlayapti.`
      : "❌ Server ishga tushmadi: " + err.message);
    process.exit(1);
  }
  console.log(`✅ Server ishga tushdi. Saytni brauzerda oching: http://localhost:${PORT}`);
});
