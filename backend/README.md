# 🏠 Ijara Kvartiralari

Toshkent bo'ylab ijaraga kvartira topish va e'lon berish veb-sayti. Jamoaviy loyiha.

**Texnologiyalar:** HTML, CSS, JavaScript · Node.js + Express · MySQL

## Imkoniyatlar
- Kvartiralarni qidirish va filtrlash (tuman, narx, xonalar soni), saralash
- Kvartira sahifasi: rasmlar, ma'lumotlar, uy egasining telefoni
- Ro'yxatdan o'tish va kirish (parol bcrypt bilan hash qilinadi, JWT token)
- E'lon berish (5 tagacha rasm bilan), o'z e'lonini o'chirish
- Sevimlilar
- Ijaraga ariza yuborish; uy egasi arizani qabul qiladi yoki rad etadi
- Uy egasi e'lonini "band" yoki "bo'sh" deb belgilaydi
- Namuna e'lonlarning har birida 2 tadan rasm bor

## Jamoa va rollar

| A'zo | Rol | GitHub |
|---|---|---|
| (ism) | Frontend 1 | @... |
| (ism) | Frontend 2 | @... |
| (ism) | Backend | @... |
| (ism) | Database | @... |

### Kim qaysi fayllarga javob beradi

**Frontend 1** — bosh sahifa va kvartira sahifasi
- `frontend/index.html`, `frontend/js/main.js`
- `frontend/apartment.html`, `frontend/js/apartment.js`
- `frontend/css/style.css`, `frontend/js/common.js`

**Frontend 2** — foydalanuvchi qismi
- `frontend/login.html`, `frontend/register.html`, `frontend/js/auth.js`
- `frontend/add.html`, `frontend/js/add.js`
- `frontend/profile.html`, `frontend/js/profile.js`
- `frontend/js/api.js` (backend bilan bog'lanish), `frontend/js/data.js` (test ma'lumotlar)

**Backend**
- `backend/server.js`, `backend/config/db.js`, `backend/middleware/auth.js`
- `backend/routes/*.js` (API marshrutlari), `backend/models/apartment.js`
- `backend/utils/validate.js`, `backend/utils/images.js`
- `backend/package.json`, `backend/.env.example`, `backend/scripts/`, `backend/*.bat`

**Database**
- `database/schema.sql`, `database/seed.sql`, `database/queries.sql`, `database/README.md`
- `database/import-db.bat` (bazani bir bosishda yaratish)

## Papkalar tuzilmasi
```
ijara-kvartiralari/
├── frontend/        sahifalar, stillar, JavaScript
├── backend/         Express server va API
│   ├── config/      MySQL ulanishi
│   ├── middleware/  token tekshiruvi
│   ├── models/      SQL so'rovlar
│   ├── routes/      API marshrutlari
│   ├── utils/       validatsiya, rasm saqlash
│   ├── scripts/     saytni doimiy ishlatib turuvchi skript
│   └── uploads/     yuklangan rasmlar
└── database/        schema.sql, seed.sql, queries.sql
```

## Ishga tushirish

Kerakli dasturlar: **Node.js** (LTS versiya) va **XAMPP**.

### Tez yo'l (Windows)
**`backend/start.bat`** faylini ikki marta bosing. U MySQL'ni yoqadi, baza bo'lmasa yaratadi, serverni ishga tushiradi va saytni ochadi. Oynani yopsangiz ham sayt ishlayveradi.

| Fayl | Vazifasi |
|---|---|
| `start.bat` | Saytni ishga tushirish va ochish |
| `stop.bat` | Saytni to'xtatish (backend kodini o'zgartirgandan keyin: `stop.bat`, so'ng `start.bat`) |
| `autostart.bat` | Kompyuter yonganda sayt o'zi yonishini yoqadi, yana bosilsa o'chiradi |
| `database/import-db.bat` | ⚠️ Bazani tozalab, qaytadan yaratadi. Barcha hisob va e'lonlar o'chadi! |

**Ma'lumotlar saqlanishi.** Hisoblar, e'lonlar va arizalar MySQL bazasida, rasmlar `backend/uploads/` papkasida turadi, kompyuter o'chib yonsa ham o'zgarmaydi. Sayt ishlab turganda har kuni `backend/backups/` ga bazaning zaxira nusxasi olinadi (oxirgi 7 tasi). Nusxadan tiklash:
```bash
cmd /c "C:\xampp\mysql\bin\mysql.exe -u root < backend\backups\baza-2026-12-12.sql"
```
Server yozuvlari: `backend/logs/server.log`.

### Admin bo'limi
**http://localhost:3000/admin** (yoki sayt pastidagi **Admin** havolasi) saytdagi barcha arizalarni ko'rsatadi. Login va parol `backend/.env` faylida: `ADMIN_LOGIN`, `ADMIN_PASSWORD`. O'zgartirgandan keyin `stop.bat`, so'ng `start.bat`.

### Qo'lda yo'l
```bash
# 1. Baza (phpMyAdmin -> Import orqali ham bo'ladi)
C:\xampp\mysql\bin\mysql.exe -u root < database/schema.sql
C:\xampp\mysql\bin\mysql.exe -u root < database/seed.sql

# 2. Backend
cd backend
npm install
copy .env.example .env      # JWT_SECRET ga uzun tasodifiy matn yozing
npm start
```
Brauzerda oching: **http://localhost:3000**

Sayt Live Server orqali ochilsa ham (`127.0.0.1:5500`) ishlaydi, lekin backend (`start.bat`) baribir yoqilgan bo'lishi shart.

> Namuna e'lonlardagi uy egalari bilan tizimga kirib bo'lmaydi. Sinash uchun saytda **yangi hisob oching**.

### Namuna rasmlarni almashtirish
Rasmlar `backend/uploads/demo/` papkasida turadi: `apt1-1.jpg`, `apt1-2.jpg` ... `apt8-2.jpg`. Ularni xuddi shu nomdagi haqiqiy suratlar bilan almashtirsangiz, saytda o'sha suratlar chiqadi.

### Backendsiz ko'rish
`frontend/index.html` faylini to'g'ridan-to'g'ri ochsangiz, sayt test ma'lumotlar bilan ishlaydi (localStorage).

### Ko'p uchraydigan xatolar
| Terminaldagi xabar | Yechimi |
|---|---|
| `ECONNREFUSED` | MySQL yoqilmagan: `start.bat` ni ishga tushiring |
| `ER_BAD_DB_ERROR` | Baza yaratilmagan: `import-db.bat` ni ishga tushiring |
| `ER_ACCESS_DENIED_ERROR` | `.env` dagi `DB_PASSWORD` noto'g'ri |
| `EADDRINUSE` | Server boshqa oynada allaqachon ishlayapti |
| Saytda "Serverga ulanib bo'lmadi" | `start.bat` ishga tushirilmagan |

## API

| Metod | Manzil | Token | Vazifasi |
|---|---|---|---|
| POST | `/api/register` | — | Ro'yxatdan o'tish → `{ token, user, favorites }` |
| POST | `/api/login` | — | Kirish → `{ token, user, favorites }` |
| GET | `/api/health` | — | Server va baza ishlayotganini tekshirish |
| GET | `/api/me` | ✔ | Joriy foydalanuvchi |
| GET | `/api/districts` | — | Tumanlar |
| GET | `/api/apartments?q=&district=&rooms=&minPrice=&maxPrice=&sort=` | — | E'lonlar (filtr bilan) |
| GET | `/api/apartments/:id` | — | Bitta e'lon |
| POST | `/api/apartments` | ✔ | Yangi e'lon (rasmlar base64 ko'rinishida) |
| PUT | `/api/apartments/:id/status` | ✔ | E'lon holati: `bosh` yoki `band` |
| DELETE | `/api/apartments/:id` | ✔ | O'z e'lonini o'chirish |
| GET | `/api/favorites` | ✔ | Sevimlilar |
| POST | `/api/favorites` | ✔ | Sevimlilarga qo'shish yoki olib tashlash |
| POST | `/api/requests` | ✔ | Ijaraga ariza yuborish |
| PUT | `/api/requests/:id/status` | ✔ | Ariza holati (`yangi`, `korildi`, `qabul`, `rad`) |
| GET | `/api/my/apartments` | ✔ | Mening e'lonlarim |
| GET | `/api/my/requests` | ✔ | Menga kelgan arizalar |
| GET | `/api/my/sent` | ✔ | Men yuborgan arizalar |
| POST | `/api/admin/login` | — | Admin kirishi → `{ token }` |
| GET | `/api/admin/requests` | admin | Barcha arizalar |
| PUT | `/api/admin/requests/:id/status` | admin | Ariza holati |

Token so'rov sarlavhasida yuboriladi: `Authorization: Bearer <token>`

## Git bo'yicha ish tartibi

Har bir a'zo o'z kompyuteridan, o'z akkauntidan ishlaydi:
```bash
git clone https://github.com/<jamoa>/ijara-kvartiralari.git
cd ijara-kvartiralari
git config user.name "Ismingiz"
git config user.email "github-dagi-emailingiz@gmail.com"   # muhim: commitlar profilingizda ko'rinadi

git checkout -b backend            # o'z rolingiz nomidagi branch
# ... kod yozish ...
git add backend/
git commit -m "Kvartiralar API qo'shildi"
git push origin backend
```
Keyin GitHub'da **Pull Request** ochib `main`ga qo'shiladi.

Faqat o'z fayllaringizni commit qiling va bir necha kun davomida oz-ozdan yuklang.
