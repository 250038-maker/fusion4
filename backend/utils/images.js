// ============================================================
// RASMLARNI SAQLASH
// Frontend rasmni base64 matn ko'rinishida yuboradi:
//   "data:image/jpeg;base64,/9j/4AAQ..."
// Biz uni faylga aylantirib backend/uploads/ papkasiga yozamiz.
// ============================================================

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const UPLOAD_DIR = path.join(__dirname, "..", "uploads");
const MAX_SIZE = 3 * 1024 * 1024; // bitta rasm 3 MB gacha

if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Base64 rasmlarni saqlaydi va ularning URL manzillarini qaytaradi
function saveBase64Images(images = []) {
  // Avval hammasini tekshiramiz, keyin yozamiz: bittasi xato bo'lsa diskda ortiqcha fayl qolmaydi
  const files = [];
  for (const dataUrl of images) {
    const match = /^data:image\/(jpeg|jpg|png|webp|gif);base64,(.+)$/.exec(String(dataUrl || ""));
    if (!match) throw new Error("Rasm formati noto'g'ri (jpg, png, webp, gif bo'lishi kerak)");

    const buffer = Buffer.from(match[2], "base64");
    if (buffer.length > MAX_SIZE) throw new Error("Rasm hajmi 3 MB dan oshmasin");

    const ext = match[1] === "jpeg" ? "jpg" : match[1];
    const fileName = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${ext}`;
    files.push({ fileName, buffer });
  }
  for (const f of files) fs.writeFileSync(path.join(UPLOAD_DIR, f.fileName), f.buffer);
  return files.map(f => "/uploads/" + f.fileName);
}

// E'lon o'chirilganda uning rasm fayllarini ham o'chiramiz
function deleteImageFiles(urls = []) {
  for (const url of urls) {
    if (url.startsWith("/uploads/demo/")) continue; // namuna rasmlar o'chirilmaydi
    const file = path.join(UPLOAD_DIR, path.basename(url));
    fs.unlink(file, () => {}); // fayl topilmasa ham xato bermaydi
  }
}

module.exports = { saveBase64Images, deleteImageFiles };
