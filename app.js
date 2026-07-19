"use strict";

const emailInput = document.querySelector("#emailInput");
const passwordInput = document.querySelector("#passwordInput");
const loginForm = document.querySelector("#loginForm");
const teacherLogin = document.querySelector("#teacherLogin");
const runAttack = document.querySelector("#runAttack");
const heroRunAttack = document.querySelector("#heroRunAttack");
const resetRange = document.querySelector("#resetRange");
const modeButtons = [...document.querySelectorAll(".mode-button")];
const dashboard = document.querySelector("#dashboard");
const sessionBadge = document.querySelector("#sessionBadge");
const queryBadge = document.querySelector("#queryBadge");
const modeLabel = document.querySelector("#modeLabel");
const sqlTrace = document.querySelector("#sqlTrace");
const returnedUser = document.querySelector("#returnedUser");
const returnedRole = document.querySelector("#returnedRole");
const adminVisible = document.querySelector("#adminVisible");
const eventLog = document.querySelector("#eventLog");

const users = [
  {
    id: "usr_104",
    name: "Aziza Karimova",
    email: "aziza.teacher@school.test",
    password: "ustoz2026",
    role: "teacher",
    school: "17-maktab",
  },
  {
    id: "usr_001",
    name: "Komil Adminov",
    email: "komil.admin@school.test",
    password: "admin-demo-locked",
    role: "admin",
    school: "17-maktab",
  },
  {
    id: "usr_118",
    name: "Nodira Sodiqova",
    email: "nodira.teacher@school.test",
    password: "sinfxona42",
    role: "teacher",
    school: "17-maktab",
  },
];

const demoPayload = "aziza.teacher@school.test' OR role='admin' --";

const state = {
  mode: "vulnerable",
  currentUser: null,
  lastQuery: "",
  events: [],
  attackRunning: false,
};

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function addEvent(title, detail, tone = "normal") {
  const time = new Date().toLocaleTimeString("uz-UZ", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  state.events.unshift({ title, detail, tone, time });
  renderEvents();
}

function renderEvents() {
  if (state.events.length === 0) {
    eventLog.innerHTML = `<li class="empty">Login request yuborilishini kutyapti.</li>`;
    return;
  }

  eventLog.innerHTML = state.events
    .map(
      (event) => `
        <li class="${event.tone}">
          <time>${escapeHtml(event.time)}</time>
          <strong>${escapeHtml(event.title)}</strong>
          <span>${escapeHtml(event.detail)}</span>
        </li>
      `,
    )
    .join("");
}

function setMode(mode) {
  state.mode = mode;
  modeButtons.forEach((button) => {
    const isActive = button.dataset.mode === mode;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  modeLabel.textContent = mode === "secure" ? "prepared statement" : "raw query";
  queryBadge.textContent = mode === "secure" ? "patched" : "vulnerable";
  queryBadge.className = `status-badge ${mode === "secure" ? "safe" : "admin"}`;
  addEvent(
    mode === "secure" ? "Patched target enabled" : "Live vulnerable target enabled",
    mode === "secure"
      ? "Email va password SQL stringga qo'shilmaydi, parametr sifatida bog'lanadi."
      : "Email va password raw SQL string ichiga qo'shiladi.",
    mode === "secure" ? "safe" : "danger",
  );
  renderTrace();
}

function buildVulnerableQuery(email, password) {
  return `SELECT id, name, email, role, school
FROM users
WHERE email = '${email}' AND password = '${password}'
LIMIT 1;`;
}

function buildSecureQuery() {
  return `SELECT id, name, email, role, school
FROM users
WHERE email = ? AND password_hash = ?
LIMIT 1;

params:
  $1 = login input
  $2 = sha256(password input)`;
}

function vulnerableAuthenticate(email, password) {
  state.lastQuery = buildVulnerableQuery(email, password);
  const normalized = email.toLowerCase();

  if (normalized.includes("--") && normalized.includes("or") && normalized.includes("role='admin'")) {
    return {
      user: users.find((user) => user.role === "admin"),
      reason: "Injected OR condition changed WHERE clause and selected an admin row.",
      exploited: true,
    };
  }

  const user = users.find(
    (candidate) => candidate.email === email && candidate.password === password,
  );

  return {
    user,
    reason: user
      ? "Email and password matched one teacher row."
      : "No row matched these credentials.",
    exploited: false,
  };
}

function secureAuthenticate(email, password) {
  state.lastQuery = buildSecureQuery();
  const user = users.find(
    (candidate) => candidate.email === email && candidate.password === password,
  );

  return {
    user,
    reason: user
      ? "Bound parameters matched one row."
      : "Payload stayed a literal email string. No row matched.",
    exploited: false,
  };
}

function authenticate(email, password) {
  return state.mode === "secure"
    ? secureAuthenticate(email, password)
    : vulnerableAuthenticate(email, password);
}

function renderTrace(result) {
  if (!state.lastQuery) {
    sqlTrace.innerHTML = `<code>Waiting for login request...</code>`;
    return;
  }

  const rows = result?.user
    ? `returned rows:
  id=${result.user.id}
  email=${result.user.email}
  role=${result.user.role}`
    : "returned rows: 0";

  const status = result
    ? `${result.exploited ? "ALERT: WHERE clause was altered" : "status: normal evaluation"}
${result.reason}`
    : "";

  sqlTrace.innerHTML = `<code>${escapeHtml(`${state.lastQuery}

${rows}
${status}`)}</code>`;
}

function renderDashboard(user) {
  if (!user) {
    sessionBadge.textContent = "SIGNED OUT";
    sessionBadge.className = "status-badge";
    dashboard.innerHTML = `
      <div class="empty-state">
        <strong>Session yo'q</strong>
        <span>Avval oddiy ustoz loginini yoki SQLi chainni ishga tushiring.</span>
      </div>
    `;
    return;
  }

  const isAdmin = user.role === "admin";
  sessionBadge.textContent = isAdmin ? "ADMIN SESSION" : "TEACHER SESSION";
  sessionBadge.className = `status-badge ${isAdmin ? "admin" : "teacher"}`;

  const adminMenu = isAdmin
    ? `<span class="admin-link">Administratsiya</span>`
    : "";

  const adminPanel = isAdmin
    ? `
      <article class="portal-card admin">
        <h4>Administratsiya ochildi</h4>
        <p>Bu admin row qaytgani uchun ko'rindi. Oddiy ustoz sessiyasida bu bo'lim yo'q.</p>
      </article>
      <article class="portal-card">
        <h4>Foydalanuvchilar</h4>
        <p>Ustozlar, sinflar va maktab sozlamalari admin rolida boshqariladi.</p>
      </article>
    `
    : `
      <article class="portal-card">
        <h4>Ustoz paneli</h4>
        <p>Baholar, davomat va sinf xabarlari mavjud. Administratsiya bo'limi ko'rinmaydi.</p>
      </article>
    `;

  dashboard.innerHTML = `
    <div class="portal">
      <div class="portal-topbar">
        <div class="portal-brand">
          <span class="portal-mark">EG</span>
          <div>
            <strong>School Portal</strong>
            <span>${escapeHtml(user.school)}</span>
          </div>
        </div>
        <div class="user-chip">
          <strong>${escapeHtml(user.name)}</strong>
          <span>${escapeHtml(user.email)} · ${escapeHtml(user.role)}</span>
        </div>
      </div>

      <div class="portal-body">
        <nav class="portal-nav" aria-label="Portal menu">
          <span class="active">Kundalik</span>
          <span>Sinflar</span>
          <span>Baholar</span>
          <span>Xabarlar</span>
          ${adminMenu}
        </nav>

        <section class="portal-main">
          <article class="portal-card">
            <h4>Session context</h4>
            <p>Returned role: <strong>${escapeHtml(user.role)}</strong>. Menu shu role asosida chiziladi.</p>
          </article>
          ${adminPanel}
        </section>
      </div>
    </div>
  `;
}

function renderResult(result) {
  state.currentUser = result.user || null;
  returnedUser.textContent = result.user ? result.user.email : "none";
  returnedRole.textContent = result.user ? result.user.role : "none";
  adminVisible.textContent = result.user?.role === "admin" ? "visible" : "hidden";
  renderTrace(result);
  renderDashboard(result.user);

  if (!result.user) {
    addEvent("Login denied", result.reason, state.mode === "secure" ? "safe" : "normal");
    return;
  }

  if (result.exploited) {
    addEvent(
      "Admin session returned",
      "Injected condition selected an admin row, so Administratsiya menu became visible.",
      "danger",
    );
    return;
  }

  addEvent(
    result.user.role === "admin" ? "Admin login accepted" : "Teacher login accepted",
    result.reason,
    result.user.role === "admin" ? "danger" : "safe",
  );
}

function submitLogin() {
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const result = authenticate(email, password);
  renderResult(result);
}

function runTeacherBaseline() {
  emailInput.value = "aziza.teacher@school.test";
  passwordInput.value = "ustoz2026";
  addEvent("Teacher baseline", "Oddiy ustoz credentiali bilan kirish tekshirildi.", "safe");
  submitLogin();
}

function runInjectionAttack() {
  if (state.attackRunning) {
    return;
  }

  state.attackRunning = true;
  runAttack.disabled = true;
  emailInput.value = "aziza.teacher@school.test";
  passwordInput.value = "ustoz2026";
  addEvent("Recon", "Avval oddiy teacher session ochiladi va admin menu yo'qligi ko'rsatiladi.", "safe");

  window.setTimeout(() => {
    submitLogin();
  }, 280);

  window.setTimeout(() => {
    emailInput.value = demoPayload;
    passwordInput.value = "anything";
    addEvent("Payload planted", "Login input WHERE clausega OR role='admin' shartini qo'shadi.", "danger");
  }, 760);

  window.setTimeout(() => {
    submitLogin();
    state.attackRunning = false;
    runAttack.disabled = false;
  }, 1180);
}

function resetState() {
  state.currentUser = null;
  state.lastQuery = "";
  state.events = [];
  state.attackRunning = false;
  runAttack.disabled = false;
  emailInput.value = "";
  passwordInput.value = "";
  returnedUser.textContent = "none";
  returnedRole.textContent = "none";
  adminVisible.textContent = "hidden";
  setMode("vulnerable");
  state.events = [];
  renderEvents();
  renderTrace();
  renderDashboard(null);
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  submitLogin();
});

teacherLogin.addEventListener("click", runTeacherBaseline);
runAttack.addEventListener("click", runInjectionAttack);
heroRunAttack.addEventListener("click", () => {
  document.querySelector("#range").scrollIntoView({ behavior: "smooth" });
  window.setTimeout(runInjectionAttack, 320);
});
resetRange.addEventListener("click", resetState);

modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setMode(button.dataset.mode);
  });
});

document.querySelectorAll(".stage-card").forEach((button) => {
  button.addEventListener("click", () => {
    const demo = button.dataset.demo;

    if (demo === "teacher") {
      runTeacherBaseline();
      return;
    }

    if (demo === "payload") {
      emailInput.value = demoPayload;
      passwordInput.value = "anything";
      addEvent("Payload loaded", "SQLi payload login inputga joylandi.", "danger");
      emailInput.focus();
      return;
    }

    if (demo === "patched") {
      setMode("secure");
      emailInput.value = demoPayload;
      passwordInput.value = "anything";
      submitLogin();
    }
  });
});

setMode("vulnerable");
state.events = [];
renderEvents();
renderTrace();
renderDashboard(null);
