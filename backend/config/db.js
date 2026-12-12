// ============================================================
// MySQL bilan ulanish (connection pool)
// Pool — tayyor ulanishlar to'plami, har so'rovda yangi ulanish ochilmaydi
// ============================================================

const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",   // "localhost" ba'zi kompyuterlarda IPv6 ga ketib qoladi
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "ijara_kvartiralari",
  waitForConnections: true,
  connectionLimit: 10,
  charset: "utf8mb4"
});

// Server ishga tushganda bazaga ulanishni tekshiramiz
pool.query("SELECT 1")
  .then(() => console.log("✅ MySQL bazasiga ulandi"))
  .catch(err => {
    console.error("❌ MySQL ga ulanib bo'lmadi:", err.code || err.message);
    const hints = {
      ECONNREFUSED: "MySQL ishlamayapti. XAMPP Control Panel'da MySQL -> Start bosing.",
      ER_ACCESS_DENIED_ERROR: ".env dagi DB_USER yoki DB_PASSWORD noto'g'ri.",
      ER_BAD_DB_ERROR: "Baza yaratilmagan. database/schema.sql va seed.sql ni import qiling."
    };
    console.error("   " + (hints[err.code] || ".env faylidagi DB_ sozlamalarini tekshiring."));
  });

module.exports = pool;
