// ============================================================
// E'LON BERISH SAHIFASI (add.html)
// ============================================================

const MAX_IMAGES = 5;
let selectedImages = []; // base64 ko'rinishidagi rasmlar
let imagesReady = Promise.resolve(); // rasmlar tayyor bo'lguncha e'lon yuborilmaydi

// Rasmni kichraytirish (localStorage to'lib qolmasligi uchun)
function resizeImage(file, maxSize = 800) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff"; // shaffof PNG qora fonda chiqib qolmasin
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.7));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function onImagesSelected(e) {
  const files = Array.from(e.target.files).slice(0, MAX_IMAGES);
  const errorEl = document.querySelector('.error-text[data-for="images"]');
  errorEl.textContent = e.target.files.length > MAX_IMAGES ? `Faqat birinchi ${MAX_IMAGES} ta rasm olindi` : "";

  // Bitta rasm o'qilmasa (masalan, HEIC), qolganlari baribir olinadi
  const results = await Promise.allSettled(files.map(f => resizeImage(f)));
  selectedImages = results.filter(r => r.status === "fulfilled").map(r => r.value);
  const failed = results.length - selectedImages.length;
  if (failed > 0) errorEl.textContent = `${failed} ta fayl o'qilmadi. JPG yoki PNG rasm tanlang.`;
  document.getElementById("imagePreview").innerHTML =
    selectedImages.map(src => `<img src="${src}" alt="rasm">`).join("");
}

const isWhole = (n, max) => Number.isInteger(n) && n > 0 && n <= max;

function validate(data) {
  const errors = {};
  if (data.title.length < 5) errors.title = "Sarlavha kamida 5 belgi";
  if (!data.district_id) errors.district = "Tumanni tanlang";
  if (data.address.length < 3) errors.address = "Manzilni kiriting";
  if (!isWhole(data.price, 1000000)) errors.price = "Narxni butun sonda kiriting";
  if (!isWhole(data.rooms, 20)) errors.rooms = "1 dan 20 gacha kiriting";
  if (!isWhole(data.area, 10000)) errors.area = "Maydonni butun sonda kiriting";
  if (!isWhole(data.floor, 200)) errors.floor = "Qavatni kiriting";
  if (data.total_floors && !isWhole(data.total_floors, 200)) errors.total_floors = "1 dan 200 gacha kiriting";
  if (data.total_floors && data.floor > data.total_floors) errors.floor = "Qavat binodagi qavatlardan ko'p";
  if (data.description.length < 10) errors.description = "Tavsif kamida 10 belgi";
  return errors;
}

async function onSubmit(e) {
  e.preventDefault();
  document.querySelectorAll(".error-text").forEach(el => (el.textContent = ""));
  document.getElementById("formError").style.display = "none";
  await imagesReady;

  const v = id => document.getElementById(id).value.trim();
  const data = {
    title: v("title"),
    district_id: Number(v("district")),
    address: v("address"),
    price: Number(v("price")),
    rooms: Number(v("rooms")),
    area: Number(v("area")),
    floor: Number(v("floor")),
    total_floors: Number(v("total_floors")) || null,
    description: v("description"),
    images: selectedImages
  };

  const errors = validate(data);
  Object.entries(errors).forEach(([field, msg]) => {
    document.querySelector(`.error-text[data-for="${field}"]`).textContent = msg;
  });
  const firstError = Object.keys(errors)[0];
  if (firstError) {
    document.getElementById(firstError).focus(); // telefonda xato maydon ko'rinib tursin
    return;
  }

  const btn = e.target.querySelector("button[type=submit]");
  btn.disabled = true;
  try {
    const apt = await API.addApartment(data);
    showToast("E'lon joylandi!");
    setTimeout(() => (location.href = "apartment.html?id=" + apt.id), 800);
  } catch (err) {
    const box = document.getElementById("formError");
    box.textContent = err.message;
    box.style.display = "block";
    box.scrollIntoView({ block: "center" });
    btn.disabled = false;
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  if (!requireLogin()) return;

  let districts = [];
  try {
    districts = await API.getDistricts();
  } catch (err) {
    const box = document.getElementById("formError");
    box.textContent = err.message;
    box.style.display = "block";
  }
  const select = document.getElementById("district");
  districts.forEach(d => select.insertAdjacentHTML("beforeend", `<option value="${d.id}">${escapeHtml(d.name)}</option>`));

  document.getElementById("images").addEventListener("change", (e) => { imagesReady = onImagesSelected(e); });
  document.getElementById("addForm").addEventListener("submit", onSubmit);
});
