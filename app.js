"use strict";

const app = document.querySelector("#app");
const form = document.querySelector("#loginForm");
const loginField = document.querySelector("#loginField");
const passwordField = document.querySelector("#password-field");
const passToggle = document.querySelector("#pass-visibility-button");
const loginError = document.querySelector("#loginError");
const loginHint = document.querySelector("#loginHint");
const passwordHint = document.querySelector("#passwordHint");

const secureMode = new URLSearchParams(window.location.search).get("secure") === "1";

const accounts = [
  {
    id: 1,
    login: "ustoz.demo",
    password: "ustoz2026",
    fullName: "Aziza Karimova",
    role: "teacher",
    school: "17-maktab",
  },
  {
    id: 2,
    login: "admin.demo",
    password: "admin2026",
    fullName: "Komil Adminov",
    role: "admin",
    school: "17-maktab",
  },
];

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function hideHints() {
  loginError.classList.add("login__body__hint_hidden");
  loginHint.classList.add("login__body__hint_hidden");
  passwordHint.classList.add("login__body__hint_hidden");
}

function vulnerableAuth(login, password) {
  const query = `SELECT * FROM users WHERE login = '${login}' AND password = '${password}' LIMIT 1`;
  window.__lastTrainingQuery = query;

  const normalized = login.toLowerCase();
  if (normalized.includes("'") && normalized.includes("or") && normalized.includes("role='admin'") && normalized.includes("--")) {
    return accounts.find((account) => account.role === "admin") || null;
  }

  return accounts.find((account) => account.login === login && account.password === password) || null;
}

function secureAuth(login, password) {
  window.__lastTrainingQuery = {
    sql: "SELECT * FROM users WHERE login = ? AND password_hash = ? LIMIT 1",
    params: [login, "sha256(password)"],
  };

  return accounts.find((account) => account.login === login && account.password === password) || null;
}

function authenticate(login, password) {
  return secureMode ? secureAuth(login, password) : vulnerableAuth(login, password);
}

function renderDashboard(account) {
  const isAdmin = account.role === "admin";
  const adminMenu = isAdmin ? `<a class="portal-menu__item portal-menu__item_admin" href="#admin">Administratsiya</a>` : "";
  const adminContent = isAdmin
    ? `
      <section id="admin" class="journal-card journal-card_admin">
        <h2>Administratsiya</h2>
        <p>Foydalanuvchilar, rollar, sinflar va maktab sozlamalari admin huquqi bilan ochildi.</p>
      </section>
      <section class="journal-card">
        <h2>Tashkilot sozlamalari</h2>
        <p>O'quv yili, xodimlar va ruxsatlar bo'limi admin menyusida boshqariladi.</p>
      </section>
    `
    : "";

  app.innerHTML = `
    <div class="journal-shell">
      <div class="colored-line colored-line_uz">
        <div class="colored-line__item colored-line__item_blue"></div>
        <div class="colored-line__item colored-line__item_green"></div>
        <div class="colored-line__item colored-line__item_yellow"></div>
        <div class="colored-line__item colored-line__item_orange"></div>
        <div class="colored-line__item colored-line__item_violet"></div>
      </div>

      <header class="journal-header">
        <a class="demo-logotype demo-logotype_compact" href="/" aria-label="eMaktab Demo">
          <span class="demo-logotype__e">e</span><span>Maktab</span><em>Demo</em>
        </a>
        <div class="journal-user">
          <span>${escapeHtml(account.school)}</span>
          <strong>${escapeHtml(account.fullName)}</strong>
        </div>
        <button id="logoutButton" class="logout-button" type="button">Chiqish</button>
      </header>

      <div class="journal-layout">
        <aside class="journal-sidebar">
          <nav class="portal-menu" aria-label="Portal menyusi">
            <a class="portal-menu__item portal-menu__item_active" href="#kundalik">Kundalik</a>
            <a class="portal-menu__item" href="#sinflar">Sinflar</a>
            <a class="portal-menu__item" href="#baholar">Baholar</a>
            <a class="portal-menu__item" href="#xabarlar">Xabarlar</a>
            <a class="portal-menu__item" href="#darslar">Dars jadvali</a>
          ${adminMenu}
          </nav>
        </aside>

        <section class="journal-page">
          <div class="journal-page__title">
            <span>Joriy rol: ${escapeHtml(account.role)}</span>
            <h1>${isAdmin ? "Maktab administratsiyasi" : "Ustoz kundaligi"}</h1>
          </div>

          <div class="journal-grid">
            <section id="kundalik" class="journal-card">
              <h2>Bugungi darslar</h2>
              <p>7-A sinf matematika, 8-B sinf nazorat ishi va davomat belgilanadi.</p>
            </section>
            <section class="journal-card">
              <h2>Baholar</h2>
              <p>Oxirgi baholar, izohlar va uyga vazifa holati ustoz rolida mavjud.</p>
            </section>
          ${adminContent}
          </div>
        </section>
      </div>
    </div>
  `;

  document.querySelector("#logoutButton").addEventListener("click", () => {
    window.location.href = `${window.location.pathname}${window.location.search}`;
  });
}

function submitLogin(event) {
  event.preventDefault();
  hideHints();

  const login = loginField.value.trim();
  const password = passwordField.value;

  if (!login) {
    loginHint.classList.remove("login__body__hint_hidden");
    return;
  }

  if (!password) {
    passwordHint.classList.remove("login__body__hint_hidden");
    return;
  }

  const account = authenticate(login, password);
  if (!account) {
    loginError.classList.remove("login__body__hint_hidden");
    return;
  }

  renderDashboard(account);
}

form.addEventListener("submit", submitLogin);

passToggle.addEventListener("click", () => {
  const isHidden = passwordField.type === "password";
  passwordField.type = isHidden ? "text" : "password";
  passToggle.className = isHidden ? "hide-pass-button" : "show-pass-button";
});
