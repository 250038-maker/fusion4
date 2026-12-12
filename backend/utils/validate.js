// ============================================================
// MA'LUMOTLARNI TEKSHIRISH (validatsiya)
// Frontend ham tekshiradi, lekin backend albatta qayta tekshirishi kerak:
// so'rovni brauzerni chetlab ham yuborish mumkin.
// ============================================================

const isEmail = text => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);
const isPhone = text => /^\+?998[\s-]?\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}$/.test(text);
const isPositiveInt = n => Number.isInteger(n) && n > 0;

// Manzildagi id ni tekshiradi: "5" -> 5, "abc" yoki "-1" -> null
function parseId(value) {
  const id = Number(value);
  return isPositiveInt(id) && id <= 2147483647 ? id : null;
}

function validateRegister({ name, phone, email, password }) {
  if ([name, phone, email, password].some(v => v != null && typeof v !== "string")) {
    return "Ma'lumotlar noto'g'ri yuborildi";
  }
  if (!name || name.trim().length < 2) return "Ismni kiriting";
  if (name.trim().length > 100) return "Ism 100 belgidan oshmasin";
  if (!phone || !isPhone(phone.trim())) return "Telefon formati: +998 90 123 45 67";
  if (!email || !isEmail(email.trim())) return "To'g'ri email kiriting";
  if (email.trim().length > 150) return "Email 150 belgidan oshmasin";
  if (!password || password.length < 6) return "Parol kamida 6 ta belgidan iborat bo'lsin";
  return null;
}

function validateApartment(d) {
  if (!d.title || d.title.trim().length < 5) return "Sarlavha kamida 5 belgi";
  if (d.title.trim().length > 150) return "Sarlavha 150 belgidan oshmasin";
  if (!isPositiveInt(d.district_id)) return "Tumanni tanlang";
  if (!d.address || d.address.trim().length < 3) return "Manzilni kiriting";
  if (d.address.trim().length > 255) return "Manzil 255 belgidan oshmasin";
  if (!isPositiveInt(d.price) || d.price > 1000000) return "Narx 1 dan 1 000 000 gacha butun son bo'lsin";
  if (!isPositiveInt(d.rooms) || d.rooms > 20) return "Xonalar soni noto'g'ri";
  if (!isPositiveInt(d.area) || d.area > 10000) return "Maydon 1 dan 10 000 m² gacha butun son bo'lsin";
  if (!isPositiveInt(d.floor) || d.floor > 200) return "Qavat 1 dan 200 gacha butun son bo'lsin";
  if (d.total_floors != null && (!isPositiveInt(d.total_floors) || d.total_floors > 200 || d.floor > d.total_floors)) {
    return "Qavat binodagi qavatlar sonidan ko'p bo'lmasin";
  }
  if (!d.description || d.description.trim().length < 10) return "Tavsif kamida 10 belgi";
  if (d.description.trim().length > 5000) return "Tavsif 5000 belgidan oshmasin";
  if (d.images && (!Array.isArray(d.images) || d.images.length > 5)) return "Ko'pi bilan 5 ta rasm";
  return null;
}

module.exports = { validateRegister, validateApartment, parseId };
