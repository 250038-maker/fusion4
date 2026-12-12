-- ============================================================
-- IJARA KVARTIRALARI — ma'lumotlar bazasi sxemasi (MySQL 8 / MariaDB)
-- Ishga tushirish:  mysql -u root -p < database/schema.sql
-- yoki phpMyAdmin -> Import -> schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS ijara_kvartiralari
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ijara_kvartiralari;

-- Qayta ishga tushirganda eski jadvallarni o'chiramiz
-- (bog'langan jadvallar avval o'chiriladi)
DROP TABLE IF EXISTS requests;
DROP TABLE IF EXISTS favorites;
DROP TABLE IF EXISTS apartment_images;
DROP TABLE IF EXISTS apartments;
DROP TABLE IF EXISTS districts;
DROP TABLE IF EXISTS users;

-- ------------------------------------------------------------
-- 1. Foydalanuvchilar
-- ------------------------------------------------------------
CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  phone         VARCHAR(20)  NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,      -- bir email bilan faqat bitta hisob
  password_hash VARCHAR(255) NOT NULL,             -- parol ochiq saqlanmaydi, bcrypt hash
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE = InnoDB;

-- ------------------------------------------------------------
-- 2. Tumanlar (spravochnik)
-- ------------------------------------------------------------
CREATE TABLE districts (
  id   INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
) ENGINE = InnoDB;

-- ------------------------------------------------------------
-- 3. Kvartiralar (e'lonlar)
-- ------------------------------------------------------------
CREATE TABLE apartments (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  owner_id     INT NOT NULL,                       -- e'lonni bergan foydalanuvchi
  district_id  INT NOT NULL,
  title        VARCHAR(150) NOT NULL,
  description  TEXT         NOT NULL,
  address      VARCHAR(255) NOT NULL,
  price        INT UNSIGNED NOT NULL,              -- oylik narx, $ da
  rooms        TINYINT UNSIGNED  NOT NULL,
  area         SMALLINT UNSIGNED NOT NULL,         -- m²
  floor        TINYINT UNSIGNED  NOT NULL,
  total_floors TINYINT UNSIGNED  NULL,
  status       ENUM('bosh', 'band') NOT NULL DEFAULT 'bosh',
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_apartments_owner
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_apartments_district
    FOREIGN KEY (district_id) REFERENCES districts(id),

  -- Filtrlar tez ishlashi uchun indekslar
  INDEX idx_apartments_price (price),
  INDEX idx_apartments_rooms (rooms),
  INDEX idx_apartments_created (created_at)
) ENGINE = InnoDB;

-- ------------------------------------------------------------
-- 4. Kvartira rasmlari (bitta kvartirada bir nechta rasm: 1 -> N)
-- ------------------------------------------------------------
CREATE TABLE apartment_images (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  apartment_id INT NOT NULL,
  url          VARCHAR(255) NOT NULL,              -- masalan: /uploads/1702300000-ab12.jpg
  sort_order   TINYINT UNSIGNED NOT NULL DEFAULT 0,

  CONSTRAINT fk_images_apartment
    FOREIGN KEY (apartment_id) REFERENCES apartments(id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- ------------------------------------------------------------
-- 5. Sevimlilar (foydalanuvchi <-> kvartira: N -> N)
-- ------------------------------------------------------------
CREATE TABLE favorites (
  user_id      INT NOT NULL,
  apartment_id INT NOT NULL,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (user_id, apartment_id),            -- bitta kvartira ikki marta qo'shilmaydi
  CONSTRAINT fk_favorites_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_favorites_apartment
    FOREIGN KEY (apartment_id) REFERENCES apartments(id) ON DELETE CASCADE
) ENGINE = InnoDB;

-- ------------------------------------------------------------
-- 6. Ijaraga olish arizalari
-- ------------------------------------------------------------
CREATE TABLE requests (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  user_id      INT NOT NULL,                       -- ariza yuborgan foydalanuvchi
  apartment_id INT NOT NULL,
  message      TEXT NOT NULL,
  status       ENUM('yangi', 'korildi', 'qabul', 'rad') NOT NULL DEFAULT 'yangi',
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_requests_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_requests_apartment
    FOREIGN KEY (apartment_id) REFERENCES apartments(id) ON DELETE CASCADE
) ENGINE = InnoDB;
