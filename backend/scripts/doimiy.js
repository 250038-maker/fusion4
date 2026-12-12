// ============================================================
// SAYTNI DOIMIY ISHLATIB TURUVCHI SKRIPT
//   node doimiy.js         — MySQL + serverni ishga tushiradi va kuzatib turadi
//   node doimiy.js och     — yuqoridagini yashirin yoqadi va brauzerda saytni ochadi
//   node doimiy.js toxta   — saytni to'xtatadi
//
// Nimalar qiladi:
//   1. .env bo'lmasa yaratadi (tasodifiy maxfiy kalit bilan)
//   2. MySQL o'chiq bo'lsa, XAMPP'dagi MySQL'ni yoqadi
//   3. Baza BO'SH bo'lsagina jadvallarni yaratadi. Bor ma'lumotlarga tegmaydi!
//   4. Kuniga bir marta bazadan zaxira nusxa oladi (backend/backups/)
//   5. Server to'xtab qolsa, uni qayta ishga tushiradi
// ============================================================

const fs = require("fs");
const net = require("net");
const path = require("path");
const crypto = require("crypto");
const { spawn, spawnSync } = require("child_process");

const BACKEND = path.join(__dirname, "..");
const ROOT = path.join(BACKEND, "..");
const LOG_DIR = path.join(BACKEND, "logs");
const BACKUP_DIR = path.join(BACKEND, "backups");
const LOG_FILE = path.join(LOG_DIR, "server.log");
const STOP_FILE = path.join(LOG_DIR, "toxta");
const ENV_FILE = path.join(BACKEND, ".env");
const MYSQL_DIR = process.env.XAMPP_MYSQL || "C:\\xampp\\mysql\\bin";
const KEEP_BACKUPS = 7;

const sleep = ms => new Promise(r => setTimeout(r, ms));

function log(text) {
  const line = `[${new Date().toLocaleString("sv-SE")}] ${text}`;
  console.log(line);
  fs.appendFileSync(LOG_FILE, line + "\n");
}

function ensureEnv() {
  if (!fs.existsSync(ENV_FILE)) {
    const secret = crypto.randomBytes(32).toString("hex");
    const text = fs.readFileSync(ENV_FILE + ".example", "utf8").replace(/^JWT_SECRET=.*$/m, "JWT_SECRET=" + secret);
    fs.writeFileSync(ENV_FILE, text);
  }
  require("dotenv").config({ path: ENV_FILE, quiet: true });
}

const port = () => process.env.PORT || 3000;
const siteUrl = () => `http://localhost:${port()}`;

// Sayt va baza ishlayaptimi?
async function isHealthy() {
  try {
    const res = await fetch(`http://127.0.0.1:${port()}/api/health`, { signal: AbortSignal.timeout(3000) });
    return res.ok && (await res.json()).app === "ijara-kvartiralari";
  } catch (e) {
    return false;
  }
}

function isPortOpen(host, portNumber) {
  return new Promise(resolve => {
    const socket = net.connect({ host, port: portNumber, timeout: 1500 });
    const done = ok => { socket.destroy(); resolve(ok); };
    socket.once("connect", () => done(true));
    socket.once("timeout", () => done(false));
    socket.once("error", () => done(false));
  });
}

const dbHost = () => process.env.DB_HOST || "127.0.0.1";
const dbPort = () => Number(process.env.DB_PORT) || 3306;

// MySQL yoqilmagan bo'lsa yoqadi. Uni biz yoqqan bo'lsak true qaytaradi.
async function ensureMysql() {
  if (await isPortOpen(dbHost(), dbPort())) return false;
  const mysqld = path.join(MYSQL_DIR, "mysqld.exe");
  if (!["127.0.0.1", "localhost"].includes(dbHost()) || !fs.existsSync(mysqld)) {
    throw new Error(`MySQL ishlamayapti va ${mysqld} topilmadi`);
  }
  log("MySQL yoqilmoqda...");
  spawn(mysqld, ["--defaults-file=" + path.join(MYSQL_DIR, "my.ini"), "--standalone"],
    { detached: true, windowsHide: true, stdio: "ignore" }).unref();
  for (let i = 0; i < 60; i++) {
    if (await isPortOpen(dbHost(), dbPort())) return true;
    await sleep(1000);
  }
  throw new Error("MySQL 60 soniyada yoqilmadi. C:\\xampp\\mysql\\data\\mysql_error.log ni ko'ring");
}

// Faqat baza umuman bo'sh bo'lsa schema.sql va seed.sql ni bajaradi
async function ensureDatabase() {
  const conn = await require("mysql2/promise").createConnection({
    host: dbHost(), port: dbPort(), user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "", charset: "utf8mb4", multipleStatements: true
  });
  try {
    const [[{ soni }]] = await conn.query(
      "SELECT COUNT(*) AS soni FROM information_schema.tables WHERE table_schema = ?",
      [process.env.DB_NAME || "ijara_kvartiralari"]);
    if (soni > 0) return;
    log("Baza topilmadi, yaratilmoqda...");
    for (const file of ["schema.sql", "seed.sql"]) {
      await conn.query(fs.readFileSync(path.join(ROOT, "database", file), "utf8"));
    }
    log("Baza yaratildi");
  } finally {
    await conn.end();
  }
}

// Kuniga bitta zaxira nusxa, oxirgi 7 tasi saqlanadi
function backup() {
  const mysqldump = path.join(MYSQL_DIR, "mysqldump.exe");
  if (!fs.existsSync(mysqldump)) return;
  const day = new Date().toLocaleDateString("sv-SE");
  const file = path.join(BACKUP_DIR, `baza-${day}.sql`);
  if (fs.existsSync(file)) return;

  const temp = file + ".tmp";
  const result = spawnSync(mysqldump, [
    "-h", dbHost(), "-P", String(dbPort()), "-u", process.env.DB_USER || "root",
    "--single-transaction", "--default-character-set=utf8mb4", "--result-file=" + temp,
    "--databases", process.env.DB_NAME || "ijara_kvartiralari"
  ], { windowsHide: true, env: { ...process.env, MYSQL_PWD: process.env.DB_PASSWORD || "" } });
  if (result.status !== 0) {
    fs.rmSync(temp, { force: true });
    return log("Zaxira olinmadi: " + result.stderr);
  }
  fs.renameSync(temp, file);
  log("Zaxira olindi: " + path.basename(file));
  fs.readdirSync(BACKUP_DIR).filter(f => /^baza-.*\.sql$/.test(f)).sort().slice(0, -KEEP_BACKUPS)
    .forEach(f => fs.rmSync(path.join(BACKUP_DIR, f)));
}

async function run() {
  if (await isHealthy()) return log("Sayt allaqachon ishlayapti: " + siteUrl());
  if (fs.existsSync(LOG_FILE) && fs.statSync(LOG_FILE).size > 1024 * 1024) fs.rmSync(LOG_FILE);
  fs.rmSync(STOP_FILE, { force: true });

  let startedMysql = false;
  let child = null;
  let stopping = false;

  setInterval(() => {
    if (stopping || !fs.existsSync(STOP_FILE)) return;
    stopping = true;
    if (child) child.kill();
    if (startedMysql) {
      spawnSync(path.join(MYSQL_DIR, "mysqladmin.exe"),
        ["-h", dbHost(), "-P", String(dbPort()), "-u", process.env.DB_USER || "root", "shutdown"],
        { windowsHide: true, env: { ...process.env, MYSQL_PWD: process.env.DB_PASSWORD || "" } });
    }
    log("Sayt to'xtatildi");
    fs.rmSync(STOP_FILE, { force: true });
    process.exit(0);
  }, 500);

  // MySQL o'chib qolsa qayta yoqamiz, kun almashsa zaxira olamiz
  async function prepare() {
    startedMysql = (await ensureMysql()) || startedMysql;
    await ensureDatabase();
    backup();
  }
  let checking = false;
  setInterval(async () => {
    if (stopping || checking) return;
    checking = true;
    try { await prepare(); } catch (err) { log("Xatolik: " + err.message); }
    checking = false;
  }, 60 * 1000);

  let wait = 1000;
  while (!stopping) {
    try {
      await prepare();
      const startedAt = Date.now();
      const out = fs.openSync(LOG_FILE, "a");
      child = spawn(process.execPath, ["server.js"], { cwd: BACKEND, windowsHide: true, stdio: ["ignore", out, out] });
      fs.closeSync(out);
      const code = await new Promise(resolve => {
        child.once("exit", resolve);
        child.once("error", resolve);
      });
      child = null;
      if (stopping) return;
      if (await isHealthy()) {
        log("Sayt boshqa jarayonda ishlayapti, bu nusxa yopildi");
        process.exit(0);
      }
      if (Date.now() - startedAt > 60 * 1000) wait = 1000;
      log(`Server to'xtadi (kod ${code}), ${wait / 1000} soniyadan keyin qayta yoqiladi`);
    } catch (err) {
      log("Xatolik: " + err.message);
    }
    await sleep(wait);
    wait = Math.min(wait * 2, 30 * 1000);
  }
}

async function open() {
  if (!(await isHealthy())) {
    console.log("Sayt ishga tushirilmoqda, kuting...");
    spawn(process.execPath, [__filename], { detached: true, windowsHide: true, stdio: "ignore" }).unref();
    for (let i = 0; i < 70 && !(await isHealthy()); i++) await sleep(1000);
  }
  if (!(await isHealthy())) {
    console.log("\n❌ Sayt ishga tushmadi. Oxirgi yozuvlar (backend/logs/server.log):\n");
    if (fs.existsSync(LOG_FILE)) console.log(fs.readFileSync(LOG_FILE, "utf8").split("\n").slice(-12).join("\n"));
    process.exit(1);
  }
  console.log("✅ Sayt ishlayapti: " + siteUrl());
  if (!process.argv.includes("--brauzersiz")) {
    spawn("cmd", ["/c", "start", "", siteUrl()], { detached: true, windowsHide: true, stdio: "ignore" }).unref();
  }
}

async function stop() {
  if (!(await isHealthy())) console.log("Sayt hozir javob bermayapti.");
  fs.writeFileSync(STOP_FILE, "");
  for (let i = 0; i < 20 && fs.existsSync(STOP_FILE); i++) await sleep(500);
  if (fs.existsSync(STOP_FILE)) {
    fs.rmSync(STOP_FILE, { force: true });
    console.log("Fonda ishlayotgan nusxa topilmadi. Server terminalda ochilgan bo'lsa, o'sha yerda Ctrl+C bosing.");
  } else {
    console.log("✅ Sayt to'xtatildi");
  }
}

fs.mkdirSync(LOG_DIR, { recursive: true });
fs.mkdirSync(BACKUP_DIR, { recursive: true });
ensureEnv();
({ och: open, toxta: stop }[process.argv[2]] || run)().catch(err => {
  log("Xatolik: " + err.message);
  process.exit(1);
});
