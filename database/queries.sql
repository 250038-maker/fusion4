-- ============================================================
-- FOYDALI SO'ROVLAR — himoyada ko'rsatish uchun
-- Backend ham shunga o'xshash so'rovlardan foydalanadi.
-- ============================================================

USE ijara_kvartiralari;

-- 1. Barcha e'lonlar: tuman nomi va uy egasi bilan (JOIN)
SELECT a.id, a.title, a.price, a.rooms, d.name AS tuman, u.name AS uy_egasi, u.phone
FROM apartments a
JOIN districts d ON d.id = a.district_id
JOIN users u     ON u.id = a.owner_id
ORDER BY a.created_at DESC;

-- 2. Filtr: Chilonzordagi, 2 xonali, narxi 250-400$ oralig'idagi bo'sh kvartiralar
SELECT a.*
FROM apartments a
JOIN districts d ON d.id = a.district_id
WHERE d.name = 'Chilonzor'
  AND a.rooms = 2
  AND a.price BETWEEN 250 AND 400
  AND a.status = 'bosh';

-- 3. Kalit so'z bo'yicha qidiruv (sarlavha yoki manzil ichida)
SELECT id, title, address
FROM apartments
WHERE title LIKE '%kvartira%' OR address LIKE '%kvartira%';

-- 4. Har bir tumandagi e'lonlar soni va o'rtacha narx (GROUP BY)
SELECT d.name AS tuman,
       COUNT(a.id)         AS elonlar_soni,
       ROUND(AVG(a.price)) AS ortacha_narx,
       MIN(a.price)        AS eng_arzon,
       MAX(a.price)        AS eng_qimmat
FROM districts d
LEFT JOIN apartments a ON a.district_id = d.id
GROUP BY d.id, d.name
ORDER BY elonlar_soni DESC;

-- 5. Xonalar soni bo'yicha o'rtacha narx
SELECT rooms AS xonalar, COUNT(*) AS soni, ROUND(AVG(price)) AS ortacha_narx
FROM apartments
GROUP BY rooms
ORDER BY rooms;

-- 6. Eng ko'p sevimlilarga qo'shilgan 5 ta kvartira
SELECT a.id, a.title, COUNT(f.user_id) AS sevimli_soni
FROM apartments a
LEFT JOIN favorites f ON f.apartment_id = a.id
GROUP BY a.id, a.title
ORDER BY sevimli_soni DESC
LIMIT 5;

-- 7. Uy egasiga kelgan arizalar (1-foydalanuvchi uchun)
SELECT r.id, a.title AS kvartira, u.name AS kimdan, u.phone, r.message, r.status, r.created_at
FROM requests r
JOIN apartments a ON a.id = r.apartment_id
JOIN users u      ON u.id = r.user_id
WHERE a.owner_id = 1
ORDER BY r.created_at DESC;

-- 8. Hali birorta ham e'lon bermagan foydalanuvchilar (subquery)
SELECT id, name, email
FROM users
WHERE id NOT IN (SELECT DISTINCT owner_id FROM apartments);

-- 9. Kvartirani "band" qilish (UPDATE)
UPDATE apartments SET status = 'band' WHERE id = 2;
UPDATE apartments SET status = 'bosh' WHERE id = 2;

-- 10. Qulay ko'rinish (VIEW): to'liq ma'lumotli e'lonlar
CREATE OR REPLACE VIEW v_apartments_full AS
SELECT a.id, a.title, a.price, a.rooms, a.area, a.floor, a.status, a.created_at,
       d.name AS district_name, u.name AS owner_name, u.phone AS owner_phone,
       (SELECT COUNT(*) FROM apartment_images i WHERE i.apartment_id = a.id) AS images_count
FROM apartments a
JOIN districts d ON d.id = a.district_id
JOIN users u     ON u.id = a.owner_id;

SELECT * FROM v_apartments_full WHERE price < 500;
