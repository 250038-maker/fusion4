-- ============================================================
-- TEST MA'LUMOTLAR (seed)
-- schema.sql dan KEYIN ishga tushiriladi:
--   mysql -u root -p < database/seed.sql
-- ============================================================

USE ijara_kvartiralari;

-- Toshkent tumanlari
INSERT INTO districts (id, name) VALUES
  (1, 'Yunusobod'),
  (2, 'Chilonzor'),
  (3, 'Mirzo Ulug''bek'),
  (4, 'Yakkasaroy'),
  (5, 'Shayxontohur'),
  (6, 'Sergeli'),
  (7, 'Olmazor'),
  (8, 'Mirobod'),
  (9, 'Yashnobod'),
  (10, 'Uchtepa'),
  (11, 'Bektemir'),
  (12, 'Yangihayot');

-- Namuna uy egalari.
-- Ularning paroli yo'q ("seed" hash), ya'ni ular bilan tizimga kirib bo'lmaydi.
-- Sinash uchun saytda yangi hisob oching (Ro'yxatdan o'tish).
INSERT INTO users (id, name, phone, email, password_hash) VALUES
  (1, 'Akmal',   '+998 90 123 45 67', 'akmal@example.uz',   'seed-no-login'),
  (2, 'Dilnoza', '+998 93 222 11 00', 'dilnoza@example.uz', 'seed-no-login'),
  (3, 'Sardor',  '+998 97 555 44 33', 'sardor@example.uz',  'seed-no-login'),
  (4, 'Nodira',  '+998 99 777 88 99', 'nodira@example.uz',  'seed-no-login');

-- Namuna e'lonlar
INSERT INTO apartments
  (owner_id, district_id, title, description, address, price, rooms, area, floor, total_floors, status, created_at)
VALUES
  (1, 1, '2 xonali yevroremont kvartira',
   'Yangi ta''mirlangan, barcha jihozlar bor: konditsioner, kir yuvish mashinasi, muzlatgich. Metroga 5 daqiqa piyoda.',
   '4-kvartal, 12-uy', 450, 2, 58, 3, 9, 'bosh', '2026-12-08 10:00:00'),

  (2, 2, '1 xonali kvartira talabalar uchun',
   'Universitetlarga yaqin, tinch hovli. Internet va kommunal to''lovlar narxga kiritilgan.',
   '9-kvartal, 5-uy', 280, 1, 34, 2, 4, 'bosh', '2026-12-09 10:00:00'),

  (3, 3, '3 xonali keng kvartira oila uchun',
   'Katta oshxona, 2 ta balkon, yaqinida maktab va bog''cha bor. Uzoq muddatga beriladi.',
   'Buyuk Ipak Yo''li ko''chasi, 40-uy', 650, 3, 85, 5, 9, 'bosh', '2026-12-05 10:00:00'),

  (4, 4, 'Markazda zamonaviy studiya',
   'Yangi binoda, panoramali derazalar, lift, qo''riqlanadigan hudud.',
   'Shota Rustaveli ko''chasi, 18-uy', 520, 1, 42, 7, 12, 'bosh', '2026-12-10 10:00:00'),

  (1, 8, '4 xonali kvartira, avtoturargoh bilan',
   'Hashamatli ta''mir, yer osti avtoturargohi, 2 ta hammom.',
   'Afrosiyob ko''chasi, 7-uy', 900, 4, 120, 4, 10, 'band', '2026-12-01 10:00:00'),

  (2, 6, '2 xonali arzon kvartira',
   'Oddiy ta''mir, gaz va issiq suv bor. Bozor va avtobus bekati yaqin.',
   '7-mavze, 21-uy', 300, 2, 52, 1, 5, 'bosh', '2026-12-07 10:00:00'),

  (3, 7, '3 xonali kvartira Olmazorda',
   'Jihozlangan, yangi mebel. Faqat oilaga beriladi.',
   'Qorasaroy ko''chasi, 15-uy', 500, 3, 75, 6, 9, 'bosh', '2026-12-06 10:00:00'),

  (4, 5, 'Eski shahar yonida 2 xonali',
   'Chorsu bozoriga 10 daqiqa. Tinch qo''shnilar, hovlida bolalar maydonchasi.',
   'Chorsu yaqinida, 3-uy', 380, 2, 55, 2, 4, 'bosh', '2026-12-04 10:00:00');

-- Namuna e'lonlarning rasmlari (fayllar: backend/uploads/demo/)
-- Har bir kvartirada 2 tadan rasm. O'z suratlaringizni shu nomlar bilan almashtirishingiz mumkin.
INSERT INTO apartment_images (apartment_id, url, sort_order) VALUES
  (1, '/uploads/demo/apt1-1.jpg', 0), (1, '/uploads/demo/apt1-2.jpg', 1),
  (2, '/uploads/demo/apt2-1.jpg', 0), (2, '/uploads/demo/apt2-2.jpg', 1),
  (3, '/uploads/demo/apt3-1.jpg', 0), (3, '/uploads/demo/apt3-2.jpg', 1),
  (4, '/uploads/demo/apt4-1.jpg', 0), (4, '/uploads/demo/apt4-2.jpg', 1),
  (5, '/uploads/demo/apt5-1.jpg', 0), (5, '/uploads/demo/apt5-2.jpg', 1),
  (6, '/uploads/demo/apt6-1.jpg', 0), (6, '/uploads/demo/apt6-2.jpg', 1),
  (7, '/uploads/demo/apt7-1.jpg', 0), (7, '/uploads/demo/apt7-2.jpg', 1),
  (8, '/uploads/demo/apt8-1.jpg', 0), (8, '/uploads/demo/apt8-2.jpg', 1);
