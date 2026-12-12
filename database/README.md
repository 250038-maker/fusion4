# Database qismi

**MySQL 8** yoki **MariaDB** (XAMPP / OpenServer ichidagisi ham bo'ladi).

## Fayllar
| Fayl | Vazifasi |
|---|---|
| `schema.sql` | Baza va 6 ta jadvalni yaratadi |
| `seed.sql` | Tumanlar va namuna e'lonlarni qo'shadi |
| `queries.sql` | Himoyada ko'rsatish uchun so'rovlar: JOIN, GROUP BY, subquery, VIEW |

## O'rnatish
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```
phpMyAdmin'da: **Import → schema.sql**, keyin **Import → seed.sql**.

## Jadvallar va bog'lanishlar (ER diagramma)

```mermaid
erDiagram
    users ||--o{ apartments : "e'lon beradi"
    districts ||--o{ apartments : "joylashgan"
    apartments ||--o{ apartment_images : "rasmlari"
    users ||--o{ favorites : "saqlaydi"
    apartments ||--o{ favorites : "saqlanadi"
    users ||--o{ requests : "ariza yuboradi"
    apartments ||--o{ requests : "ariza oladi"

    users {
        int id PK
        varchar name
        varchar phone
        varchar email UK
        varchar password_hash
    }
    districts {
        int id PK
        varchar name UK
    }
    apartments {
        int id PK
        int owner_id FK
        int district_id FK
        varchar title
        int price
        tinyint rooms
        smallint area
        tinyint floor
        enum status
    }
    apartment_images {
        int id PK
        int apartment_id FK
        varchar url
    }
    favorites {
        int user_id PK
        int apartment_id PK
    }
    requests {
        int id PK
        int user_id FK
        int apartment_id FK
        text message
        enum status
    }
```

## Himoyada so'ralishi mumkin bo'lgan savollar
- **Nega `favorites` jadvalida alohida `id` yo'q?** Chunki `(user_id, apartment_id)` juftligining o'zi PRIMARY KEY. Shu sababli bitta kvartira sevimlilarga ikki marta qo'shilmaydi.
- **`ON DELETE CASCADE` nima qiladi?** Kvartira o'chirilsa, uning rasmlari, sevimlilardagi yozuvlari va arizalari ham avtomatik o'chadi.
- **Nega rasmlar alohida jadvalda?** Bitta kvartirada bir nechta rasm bo'ladi (1 → N bog'lanish). Bu normalizatsiya qoidasiga mos keladi.
- **Nega tumanlar alohida jadvalda?** Tuman nomi har bir e'londa qayta yozilmaydi, xato yozilish ham bo'lmaydi. Bu 3NF (uchinchi normal forma) talabi.
- **Parol qanday saqlanadi?** Ochiq holda emas, `bcrypt` hash ko'rinishida.
- **Indekslar nima uchun kerak?** Narx va xonalar soni bo'yicha filtrlash tezroq ishlashi uchun.
