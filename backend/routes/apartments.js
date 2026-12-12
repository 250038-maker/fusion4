// ============================================================
// KVARTIRALAR (e'lonlar)
//   GET    /api/apartments?q=&district=&rooms=&minPrice=&maxPrice=&sort=
//   GET    /api/apartments/:id
//   POST   /api/apartments        (token kerak)
//   PUT    /api/apartments/:id/status  (token kerak, faqat egasi)
//   DELETE /api/apartments/:id    (token kerak, faqat egasi)
// ============================================================

const router = require("express").Router();
const auth = require("../middleware/auth");
const Apartment = require("../models/apartment");
const { validateApartment, parseId } = require("../utils/validate");
const { saveBase64Images, deleteImageFiles } = require("../utils/images");

router.get("/", async (req, res) => {
  const { q, district, rooms, minPrice, maxPrice, sort } = req.query;
  const list = await Apartment.findAll({ q, district, rooms, minPrice, maxPrice, sort });
  res.json(list);
});

router.get("/:id", async (req, res) => {
  const id = parseId(req.params.id);
  const apt = id && await Apartment.findById(id);
  if (!apt) return res.status(404).json({ message: "Kvartira topilmadi" });
  res.json(apt);
});

router.post("/", auth, async (req, res) => {
  const b = req.body || {};
  const data = {
    title: String(b.title || ""),
    description: String(b.description || ""),
    address: String(b.address || ""),
    district_id: Number(b.district_id),
    price: Number(b.price),
    rooms: Number(b.rooms),
    area: Number(b.area),
    floor: Number(b.floor),
    total_floors: b.total_floors ? Number(b.total_floors) : null,
    images: b.images || []
  };

  const error = validateApartment(data);
  if (error) return res.status(400).json({ message: error });

  let imageUrls;
  try {
    imageUrls = saveBase64Images(data.images);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }

  try {
    const id = await Apartment.create(req.user.id, data, imageUrls);
    res.status(201).json(await Apartment.findById(id));
  } catch (err) {
    deleteImageFiles(imageUrls); // bazaga yozilmasa, fayllar ham qolmasin
    if (err.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({ message: "Bunday tuman mavjud emas" });
    }
    throw err;
  }
});

// PUT /api/apartments/:id/status { status: "bosh" | "band" } — faqat egasi
router.put("/:id/status", auth, async (req, res) => {
  const status = req.body?.status;
  if (!["bosh", "band"].includes(status)) {
    return res.status(400).json({ message: "Holat 'bosh' yoki 'band' bo'lishi kerak" });
  }
  const updated = await Apartment.setStatus(parseId(req.params.id), req.user.id, status);
  if (!updated) return res.status(404).json({ message: "E'lon topilmadi yoki u sizga tegishli emas" });
  res.json({ message: "Holat yangilandi", status });
});

router.delete("/:id", auth, async (req, res) => {
  const removedImages = await Apartment.remove(parseId(req.params.id), req.user.id);
  if (removedImages === null) {
    return res.status(404).json({ message: "E'lon topilmadi yoki u sizga tegishli emas" });
  }
  deleteImageFiles(removedImages);
  res.json({ message: "E'lon o'chirildi" });
});

module.exports = router;
