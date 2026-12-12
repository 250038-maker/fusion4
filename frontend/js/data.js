// ============================================================
// TEST MA'LUMOTLAR (mock data)
// Faqat index.html fayl sifatida (file://) ochilganda ishlatiladi.
// Sayt server orqali ochilsa, ma'lumot MySQL bazasidan keladi.
// ============================================================

const MOCK_DISTRICTS = [
  { id: 1, name: "Yunusobod" },
  { id: 2, name: "Chilonzor" },
  { id: 3, name: "Mirzo Ulug'bek" },
  { id: 4, name: "Yakkasaroy" },
  { id: 5, name: "Shayxontohur" },
  { id: 6, name: "Sergeli" },
  { id: 7, name: "Olmazor" },
  { id: 8, name: "Mirobod" },
  { id: 9, name: "Yashnobod" },
  { id: 10, name: "Uchtepa" },
  { id: 11, name: "Bektemir" },
  { id: 12, name: "Yangihayot" }
];

const MOCK_APARTMENTS = [
  {
    id: 1, owner_id: 0, owner_name: "Akmal", owner_phone: "+998 90 123 45 67",
    title: "2 xonali yevroremont kvartira", district_id: 1,
    address: "4-kvartal, 12-uy", price: 450, rooms: 2, area: 58, floor: 3, total_floors: 9,
    description: "Yangi ta'mirlangan, barcha jihozlar bor: konditsioner, kir yuvish mashinasi, muzlatgich. Metroga 5 daqiqa piyoda.",
    images: ["../backend/uploads/demo/apt1-1.jpg", "../backend/uploads/demo/apt1-2.jpg"], status: "bosh", created_at: "2026-12-08"
  },
  {
    id: 2, owner_id: 0, owner_name: "Dilnoza", owner_phone: "+998 93 222 11 00",
    title: "1 xonali kvartira talabalar uchun", district_id: 2,
    address: "9-kvartal, 5-uy", price: 280, rooms: 1, area: 34, floor: 2, total_floors: 4,
    description: "Universitetlarga yaqin, tinch hovli. Internet va kommunal to'lovlar narxga kiritilgan.",
    images: ["../backend/uploads/demo/apt2-1.jpg", "../backend/uploads/demo/apt2-2.jpg"], status: "bosh", created_at: "2026-12-09"
  },
  {
    id: 3, owner_id: 0, owner_name: "Sardor", owner_phone: "+998 97 555 44 33",
    title: "3 xonali keng kvartira oila uchun", district_id: 3,
    address: "Buyuk Ipak Yo'li ko'chasi, 40-uy", price: 650, rooms: 3, area: 85, floor: 5, total_floors: 9,
    description: "Katta oshxona, 2 ta balkon, yaqinida maktab va bog'cha bor. Uzoq muddatga beriladi.",
    images: ["../backend/uploads/demo/apt3-1.jpg", "../backend/uploads/demo/apt3-2.jpg"], status: "bosh", created_at: "2026-12-05"
  },
  {
    id: 4, owner_id: 0, owner_name: "Nodira", owner_phone: "+998 99 777 88 99",
    title: "Markazda zamonaviy studiya", district_id: 4,
    address: "Shota Rustaveli ko'chasi, 18-uy", price: 520, rooms: 1, area: 42, floor: 7, total_floors: 12,
    description: "Yangi binoda, panoramali derazalar, lift, qo'riqlanadigan hudud.",
    images: ["../backend/uploads/demo/apt4-1.jpg", "../backend/uploads/demo/apt4-2.jpg"], status: "bosh", created_at: "2026-12-10"
  },
  {
    id: 5, owner_id: 0, owner_name: "Jasur", owner_phone: "+998 91 333 22 11",
    title: "4 xonali kvartira, avtoturargoh bilan", district_id: 8,
    address: "Afrosiyob ko'chasi, 7-uy", price: 900, rooms: 4, area: 120, floor: 4, total_floors: 10,
    description: "Hashamatli ta'mir, yer osti avtoturargohi, 2 ta hammom.",
    images: ["../backend/uploads/demo/apt5-1.jpg", "../backend/uploads/demo/apt5-2.jpg"], status: "band", created_at: "2026-12-01"
  },
  {
    id: 6, owner_id: 0, owner_name: "Malika", owner_phone: "+998 94 666 55 44",
    title: "2 xonali arzon kvartira", district_id: 6,
    address: "7-mavze, 21-uy", price: 300, rooms: 2, area: 52, floor: 1, total_floors: 5,
    description: "Oddiy ta'mir, gaz va issiq suv bor. Bozor va avtobus bekati yaqin.",
    images: ["../backend/uploads/demo/apt6-1.jpg", "../backend/uploads/demo/apt6-2.jpg"], status: "bosh", created_at: "2026-12-07"
  },
  {
    id: 7, owner_id: 0, owner_name: "Bekzod", owner_phone: "+998 90 444 33 22",
    title: "3 xonali kvartira Olmazorda", district_id: 7,
    address: "Qorasaroy ko'chasi, 15-uy", price: 500, rooms: 3, area: 75, floor: 6, total_floors: 9,
    description: "Jihozlangan, yangi mebel. Faqat oilaga beriladi.",
    images: ["../backend/uploads/demo/apt7-1.jpg", "../backend/uploads/demo/apt7-2.jpg"], status: "bosh", created_at: "2026-12-06"
  },
  {
    id: 8, owner_id: 0, owner_name: "Gulnora", owner_phone: "+998 95 111 22 33",
    title: "Eski shahar yonida 2 xonali", district_id: 5,
    address: "Chorsu yaqinida, 3-uy", price: 380, rooms: 2, area: 55, floor: 2, total_floors: 4,
    description: "Chorsu bozoriga 10 daqiqa. Tinch qo'shnilar, hovlida bolalar maydonchasi.",
    images: ["../backend/uploads/demo/apt8-1.jpg", "../backend/uploads/demo/apt8-2.jpg"], status: "bosh", created_at: "2026-12-04"
  }
];
