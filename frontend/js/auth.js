// ============================================================
// KIRISH VA RO'YXATDAN O'TISH (login.html, register.html)
// ============================================================

// Kirgandan keyin qaysi sahifaga qaytish (masalan, login.html?next=add.html)
// Faqat saytning o'z sahifalariga ruxsat: begona saytga yoki "javascript:" manzilga o'tkazib bo'lmaydi
const requestedPage = new URLSearchParams(location.search).get("next") || "";
const nextPage = /^(index|add|apartment|profile)\.html(\?[^#]*)?$/.test(requestedPage) ? requestedPage : "index.html";

function showFieldError(field, message) {
  const el = document.querySelector(`.error-text[data-for="${field}"]`);
  if (el) el.textContent = message;
}

function clearErrors() {
  document.querySelectorAll(".error-text").forEach(el => (el.textContent = ""));
  document.getElementById("formError").style.display = "none";
}

function showFormError(message) {
  const box = document.getElementById("formError");
  box.textContent = message;
  box.style.display = "block";
}

const value = id => document.getElementById(id).value.trim();
const isEmail = text => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);
const isPhone = text => /^\+?998[\s-]?\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}$/.test(text);

// ---------- KIRISH ----------
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  // "Ro'yxatdan o'ting" havolasi ham next ni saqlab qolsin
  document.getElementById("registerLink").href = "register.html?next=" + encodeURIComponent(nextPage);

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearErrors();

    const email = value("email");
    const password = value("password");
    let ok = true;
    if (!isEmail(email)) { showFieldError("email", "To'g'ri email kiriting"); ok = false; }
    if (!password) { showFieldError("password", "Parolni kiriting"); ok = false; }
    if (!ok) return;

    const btn = loginForm.querySelector("button");
    btn.disabled = true;
    try {
      await API.login({ email, password });
      location.href = nextPage;
    } catch (err) {
      showFormError(err.message);
      btn.disabled = false;
    }
  });
}

// ---------- RO'YXATDAN O'TISH ----------
const registerForm = document.getElementById("registerForm");
if (registerForm) {
  document.getElementById("loginLink").href = "login.html?next=" + encodeURIComponent(nextPage);

  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearErrors();

    const data = {
      name: value("name"),
      phone: value("phone"),
      email: value("email"),
      password: value("password")
    };
    let ok = true;
    if (data.name.length < 2) { showFieldError("name", "Ismni kiriting"); ok = false; }
    if (!isPhone(data.phone)) { showFieldError("phone", "Format: +998 90 123 45 67"); ok = false; }
    if (!isEmail(data.email)) { showFieldError("email", "To'g'ri email kiriting"); ok = false; }
    if (data.password.length < 6) { showFieldError("password", "Kamida 6 ta belgi"); ok = false; }
    if (data.password !== value("password2")) { showFieldError("password2", "Parollar mos emas"); ok = false; }
    if (!ok) return;

    const btn = registerForm.querySelector("button");
    btn.disabled = true;
    try {
      await API.register(data);
      location.href = nextPage;
    } catch (err) {
      showFormError(err.message);
      btn.disabled = false;
    }
  });
}
