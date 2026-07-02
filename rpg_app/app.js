"use strict";

/* ============================================================
   ДАННЫЕ: расписание квестов, характеристики, достижения
   ============================================================ */

const STAT_LABELS = {
  exp_str: "Сила", exp_int: "Интеллект", exp_crt: "Креатив",
  exp_soc: "Социум", exp_mnd: "Менталка",
};
const STAT_COLORS = {
  exp_str: "#FF6B4A", exp_int: "#4FD1C5", exp_crt: "#C084FC",
  exp_soc: "#FFC857", exp_mnd: "#7FE8A0",
};
const STAT_EMOJI = {
  exp_str: "💪", exp_int: "🧠", exp_crt: "🎬", exp_soc: "🗣", exp_mnd: "🧘",
};
const STAT_ORDER = ["exp_str", "exp_int", "exp_crt", "exp_soc", "exp_mnd"];

// 0 = понедельник ... 6 = воскресенье (как Python datetime.weekday())
const WEEK_SCHEDULE = {
  0: { focus: "Креативный штурм и Психология", quests: [
    { title: "Математика и Русский", xp: 50, skill: "exp_int" },
    { title: "Сценарное мастерство (в стиле Науки)", xp: 30, skill: "exp_crt" },
    { title: "Психология + импровизация", xp: 15, skill: "exp_soc" },
    { title: "Стадион", xp: 25, skill: "exp_str" },
    { title: "Поток сознания", xp: 5, skill: "exp_mnd" },
  ]},
  1: { focus: "Съемка Экшена и Кодинг", quests: [
    { title: "Информатика и Русский", xp: 50, skill: "exp_int" },
    { title: "Съемка и Действие", xp: 30, skill: "exp_crt" },
    { title: "Игра на гитаре", xp: 25, skill: "exp_soc" },
    { title: "Силовая калистеника", xp: 25, skill: "exp_str" },
    { title: "Поток сознания", xp: 5, skill: "exp_mnd" },
  ]},
  2: { focus: "Монтаж Креатива и Эстетика", quests: [
    { title: "ПОЛНЫЙ ВЫХОДНОЙ ОТ ЕГЭ", xp: 50, skill: "exp_int" },
    { title: "Эстетика и Цветокоррекция", xp: 30, skill: "exp_crt" },
    { title: "Развитие кругозора", xp: 15, skill: "exp_soc" },
    { title: "Стадион", xp: 25, skill: "exp_str" },
    { title: "Поток сознания", xp: 5, skill: "exp_mnd" },
  ]},
  3: { focus: "Жесткий Монтаж и Дисциплина", quests: [
    { title: "Информатика и Русский", xp: 50, skill: "exp_int" },
    { title: "Технический монтаж", xp: 30, skill: "exp_crt" },
    { title: "Тайм-менеджмент", xp: 15, skill: "exp_soc" },
    { title: "Силовая калистеника", xp: 25, skill: "exp_str" },
    { title: "Поток сознания", xp: 5, skill: "exp_mnd" },
  ]},
  4: { focus: "Плотный Звук и Реальное Общение", quests: [
    { title: "Математика и Русский", xp: 50, skill: "exp_int" },
    { title: "Работа со звуком", xp: 30, skill: "exp_crt" },
    { title: "Игра на гитаре", xp: 25, skill: "exp_soc" },
    { title: "Стадион", xp: 25, skill: "exp_str" },
    { title: "Поток сознания", xp: 5, skill: "exp_mnd" },
  ]},
  5: { focus: "Динамическая Графика и Английский", quests: [
    { title: "Информатика и Русский", xp: 50, skill: "exp_int" },
    { title: "Моушен-дизайн в After Effects", xp: 30, skill: "exp_crt" },
    { title: "Английский язык + импровизация", xp: 20, skill: "exp_soc" },
    { title: "Силовая калистеника", xp: 25, skill: "exp_str" },
    { title: "Поток сознания", xp: 5, skill: "exp_mnd" },
  ]},
  6: { focus: "День полного ТО", quests: [] },
};

const ACHIEVEMENTS = [
  { code: "streak_7", name: "🔥 Неделя дисциплины", desc: "7 дней подряд с квестами",
    check: (p) => p.currentStreak >= 7 },
  { code: "streak_30", name: "💎 Железная воля", desc: "30 дней подряд с квестами",
    check: (p) => p.currentStreak >= 30 },
  { code: "level_5", name: "⭐ Пятый уровень", desc: "Достигнут 5 уровень",
    check: (p) => p.level >= 5 },
  { code: "level_10", name: "🌟 Десятый уровень", desc: "Достигнут 10 уровень",
    check: (p) => p.level >= 10 },
  { code: "str_100", name: "💪 Силач", desc: "100 XP в характеристике Сила",
    check: (p) => p.exp_str >= 100 },
  { code: "int_100", name: "🧠 Мыслитель", desc: "100 XP в характеристике Интеллект",
    check: (p) => p.exp_int >= 100 },
  { code: "crt_100", name: "🎬 Творец", desc: "100 XP в характеристике Креатив",
    check: (p) => p.exp_crt >= 100 },
  { code: "soc_100", name: "🗣 Душа компании", desc: "100 XP в характеристике Социум",
    check: (p) => p.exp_soc >= 100 },
  { code: "mnd_100", name: "🧘 Дзен-мастер", desc: "100 XP в характеристике Менталка",
    check: (p) => p.exp_mnd >= 100 },
];

const XP_PENALTY_ON_MISS = 5;
const STORAGE_KEY = "questAppState_v1";

/* ============================================================
   ДАТЫ
   ============================================================ */

function localDateStr(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function todayKey() { return localDateStr(new Date()); }
function yesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return localDateStr(d);
}
function currentWeekday() {
  // JS getDay(): 0=Вс..6=Сб -> переводим в 0=Пн..6=Вс
  return (new Date().getDay() + 6) % 7;
}

/* ============================================================
   СОСТОЯНИЕ / ХРАНИЛИЩЕ
   ============================================================ */

function defaultState() {
  return {
    profile: {
      level: 1, exp_str: 0, exp_int: 0, exp_crt: 0, exp_soc: 0, exp_mnd: 0,
      currentStreak: 0, bestStreak: 0, lastActiveDate: null,
    },
    completedQuests: [],   // { title, date, xp, skill }
    customQuests: [],      // { id, title, xp, skill, date }
    achievements: [],      // codes
  };
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return { ...defaultState(), ...parsed, profile: { ...defaultState().profile, ...parsed.profile } };
  } catch (e) {
    console.error("Не удалось прочитать сохранённые данные, начинаем заново.", e);
    return defaultState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

/* ============================================================
   ИГРОВАЯ ЛОГИКА
   ============================================================ */

function totalXp(profile) {
  return STAT_ORDER.reduce((sum, key) => sum + (profile[key] || 0), 0);
}

function levelFromXp(xp) { return Math.floor(xp / 100) + 1; }

function isQuestDoneToday(title) {
  const today = todayKey();
  return state.completedQuests.some((q) => q.title === title && q.date === today);
}

function completeQuest(title, xp, skill) {
  state.profile[skill] = (state.profile[skill] || 0) + xp;
  state.profile.level = levelFromXp(totalXp(state.profile));
  state.completedQuests.push({ title, date: todayKey(), xp, skill });
  const streak = updateStreak();
  saveState();
  const newAchievements = checkAchievements();
  return { streak, newAchievements };
}

function updateStreak() {
  const today = todayKey();
  const yesterday = yesterdayKey();
  const p = state.profile;
  if (p.lastActiveDate === today) return p.currentStreak;
  if (p.lastActiveDate === yesterday) p.currentStreak += 1;
  else p.currentStreak = 1;
  p.bestStreak = Math.max(p.bestStreak, p.currentStreak);
  p.lastActiveDate = today;
  return p.currentStreak;
}

function applyMissedDayPenaltyIfNeeded() {
  const p = state.profile;
  const today = todayKey();
  const yesterday = yesterdayKey();
  if (p.lastActiveDate === today || p.lastActiveDate === yesterday) return false;
  if (p.currentStreak === 0) return false;
  p.currentStreak = 0;
  p.exp_mnd = Math.max(0, p.exp_mnd - XP_PENALTY_ON_MISS);
  p.level = levelFromXp(totalXp(p));
  saveState();
  return true;
}

function checkAchievements() {
  const unlocked = new Set(state.achievements);
  const fresh = [];
  for (const ach of ACHIEVEMENTS) {
    if (!unlocked.has(ach.code) && ach.check(state.profile)) {
      unlocked.add(ach.code);
      fresh.push(ach);
    }
  }
  if (fresh.length) {
    state.achievements = Array.from(unlocked);
    saveState();
  }
  return fresh;
}

function getCustomQuestsToday() {
  const today = todayKey();
  return state.customQuests.filter((q) => q.date === today);
}

function addCustomQuest(title, xp, skill) {
  const id = Date.now();
  state.customQuests.push({ id, title, xp, skill, date: todayKey() });
  saveState();
}

function getWeeklySummary() {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 7);
  const cutoffKey = localDateStr(cutoff);
  const totals = { exp_str: 0, exp_int: 0, exp_crt: 0, exp_soc: 0, exp_mnd: 0 };
  let count = 0;
  for (const q of state.completedQuests) {
    if (q.date >= cutoffKey) {
      totals[q.skill] = (totals[q.skill] || 0) + q.xp;
      count += 1;
    }
  }
  return { totals, count };
}

/* ============================================================
   ТОСТЫ
   ============================================================ */

function showToast({ emoji, html, kind = "xp" }) {
  const layer = document.getElementById("toast-layer");
  const el = document.createElement("div");
  el.className = `toast ${kind}`;
  el.innerHTML = `<span class="toast-emoji">${emoji}</span><span>${html}</span>`;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

/* ============================================================
   РЕНДЕР: СЕГОДНЯ
   ============================================================ */

function renderHeader() {
  const p = state.profile;
  const streakEl = document.getElementById("streakPill");
  document.getElementById("streakValue").textContent = p.currentStreak;
  streakEl.classList.toggle("dim", p.currentStreak === 0);

  const xp = totalXp(p);
  const level = p.level;
  const xpIntoLevel = xp % 100;
  document.getElementById("levelNumber").textContent = level;
  document.getElementById("xpBarFill").style.width = `${xpIntoLevel}%`;
  document.getElementById("xpBarCaption").textContent = `${xpIntoLevel} / 100 XP до ${level + 1} уровня`;
}

function renderToday() {
  const weekday = currentWeekday();
  const day = WEEK_SCHEDULE[weekday];
  document.getElementById("dayFocusText").textContent = day.focus;

  const list = document.getElementById("questList");
  list.innerHTML = "";

  const customQuests = getCustomQuestsToday();
  const allEmpty = day.quests.length === 0 && customQuests.length === 0;

  if (allEmpty) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "Сегодня квестов нет — заслуженный отдых 🌴";
    list.appendChild(empty);
  }

  day.quests.forEach((quest, index) => {
    list.appendChild(buildQuestCard(quest.title, quest.xp, quest.skill, () => completeScheduledQuest(index)));
  });

  customQuests.forEach((quest) => {
    list.appendChild(buildQuestCard(`✨ ${quest.title}`, quest.xp, quest.skill, () => completeCustomQuest(quest.id)));
  });
}

function buildQuestCard(title, xp, skill, onComplete) {
  const done = isQuestDoneToday(title);
  const card = document.createElement("button");
  card.className = `quest-card${done ? " done" : ""}`;
  card.style.setProperty("--stat-color", STAT_COLORS[skill]);
  card.innerHTML = `
    <div class="quest-icon">${STAT_EMOJI[skill]}</div>
    <div class="quest-body">
      <div class="quest-title">${title}</div>
      <div class="quest-meta">${STAT_LABELS[skill]}</div>
    </div>
    <div class="quest-xp">+${xp}</div>
  `;
  if (!done) card.addEventListener("click", onComplete);
  else card.disabled = true;
  return card;
}

function completeScheduledQuest(index) {
  const weekday = currentWeekday();
  const quest = WEEK_SCHEDULE[weekday].quests[index];
  if (!quest || isQuestDoneToday(quest.title)) return;
  const { streak, newAchievements } = completeQuest(quest.title, quest.xp, quest.skill);
  onQuestCompleted(quest.title, quest.xp, streak, newAchievements);
}

function completeCustomQuest(id) {
  const quest = state.customQuests.find((q) => q.id === id);
  if (!quest || isQuestDoneToday(quest.title)) return;
  const { streak, newAchievements } = completeQuest(quest.title, quest.xp, quest.skill);
  onQuestCompleted(quest.title, quest.xp, streak, newAchievements);
}

function onQuestCompleted(title, xp, streak, newAchievements) {
  showToast({ emoji: "✅", html: `<b>+${xp} XP</b> — ${title} · стрик ${streak} 🔥`, kind: "xp" });
  newAchievements.forEach((ach) => {
    setTimeout(() => showToast({ emoji: "🎉", html: `<b>${ach.name}</b><br>${ach.desc}`, kind: "ach" }), 350);
  });
  renderAll();
}

/* ============================================================
   РЕНДЕР: ПРОФИЛЬ (радар-диаграмма)
   ============================================================ */

function renderProfile() {
  const p = state.profile;
  const size = 260, center = size / 2, maxR = 92;
  const maxVal = Math.max(100, Math.ceil(Math.max(...STAT_ORDER.map((k) => p[k])) / 50) * 50);
  const n = STAT_ORDER.length;

  const pt = (i, r) => {
    const angle = -Math.PI / 2 + i * (2 * Math.PI / n);
    return [center + r * Math.cos(angle), center + r * Math.sin(angle)];
  };

  let svg = "";
  // grid rings
  [0.33, 0.66, 1].forEach((frac) => {
    const ring = STAT_ORDER.map((_, i) => pt(i, maxR * frac).join(",")).join(" ");
    svg += `<polygon points="${ring}" fill="none" stroke="rgba(245,243,255,0.10)" stroke-width="1"/>`;
  });
  // axes
  STAT_ORDER.forEach((key, i) => {
    const [x, y] = pt(i, maxR);
    svg += `<line x1="${center}" y1="${center}" x2="${x}" y2="${y}" stroke="${STAT_COLORS[key]}" stroke-opacity="0.25" stroke-width="1.5"/>`;
  });
  // data polygon
  const dataPts = STAT_ORDER.map((key, i) => pt(i, (Math.min(p[key], maxVal) / maxVal) * maxR));
  svg += `<polygon points="${dataPts.map((pp) => pp.join(",")).join(" ")}" fill="url(#radarFill)" stroke="#F2B705" stroke-width="2.5" stroke-linejoin="round"/>`;
  // data dots
  STAT_ORDER.forEach((key, i) => {
    const [x, y] = dataPts[i];
    svg += `<circle cx="${x}" cy="${y}" r="5" fill="${STAT_COLORS[key]}" stroke="#15132A" stroke-width="2"/>`;
  });
  // labels
  STAT_ORDER.forEach((key, i) => {
    const [x, y] = pt(i, maxR + 22);
    svg += `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" fill="#9C97C4" font-size="11" font-family="Inter, sans-serif">${STAT_LABELS[key]}</text>`;
  });

  const svgEl = document.getElementById("radarSvg");
  svgEl.innerHTML = `
    <defs>
      <linearGradient id="radarFill" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FF6B4A" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="#F2B705" stop-opacity="0.35"/>
      </linearGradient>
    </defs>
    ${svg}
  `;

  const legend = document.getElementById("statLegend");
  legend.innerHTML = STAT_ORDER.map((key) => `
    <div class="stat-legend-item">
      <span class="stat-dot" style="background:${STAT_COLORS[key]}"></span>
      <span class="stat-name">${STAT_LABELS[key]}</span>
      <span class="stat-val" style="color:${STAT_COLORS[key]}">${p[key]}</span>
    </div>
  `).join("");
}

/* ============================================================
   РЕНДЕР: ДОСТИЖЕНИЯ
   ============================================================ */

function renderAchievements() {
  const unlocked = new Set(state.achievements);
  const grid = document.getElementById("achGrid");
  grid.innerHTML = ACHIEVEMENTS.map((ach) => {
    const isUnlocked = unlocked.has(ach.code);
    return `
      <div class="ach-card${isUnlocked ? "" : " locked"}">
        <div class="ach-emoji">${isUnlocked ? ach.name.split(" ")[0] : "🔒"}</div>
        <div>
          <div class="ach-name">${isUnlocked ? ach.name.split(" ").slice(1).join(" ") : "Заблокировано"}</div>
          <div class="ach-desc">${ach.desc}</div>
        </div>
      </div>
    `;
  }).join("");
}

/* ============================================================
   РЕНДЕР: НЕДЕЛЯ
   ============================================================ */

function renderWeek() {
  const { totals, count } = getWeeklySummary();
  const maxVal = Math.max(1, ...STAT_ORDER.map((k) => totals[k]));
  const wrap = document.getElementById("weekBars");
  wrap.innerHTML = STAT_ORDER.map((key) => `
    <div class="week-bar-row">
      <div class="week-bar-label">${STAT_LABELS[key]}</div>
      <div class="week-bar-track">
        <div class="week-bar-fill" style="width:${(totals[key] / maxVal) * 100}%; background:${STAT_COLORS[key]}"></div>
      </div>
      <div class="week-bar-val">+${totals[key]}</div>
    </div>
  `).join("");
  document.getElementById("weekTotal").textContent = `Квестов выполнено: ${count}`;
}

/* ============================================================
   НАВИГАЦИЯ
   ============================================================ */

function renderAll() {
  renderHeader();
  renderToday();
  renderProfile();
  renderAchievements();
  renderWeek();
}

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`screen-${btn.dataset.screen}`).classList.add("active");
  });
});

/* ============================================================
   МОДАЛКА: ДОБАВИТЬ КВЕСТ
   ============================================================ */

let selectedStat = "exp_int";

function buildStatChoices() {
  const row = document.getElementById("statChoiceRow");
  row.innerHTML = STAT_ORDER.map((key) => `
    <button type="button" class="stat-choice${key === selectedStat ? " selected" : ""}"
            data-stat="${key}" style="--chip-color:${STAT_COLORS[key]}">
      ${STAT_EMOJI[key]} ${STAT_LABELS[key]}
    </button>
  `).join("");
  row.querySelectorAll(".stat-choice").forEach((chip) => {
    chip.addEventListener("click", () => {
      selectedStat = chip.dataset.stat;
      row.querySelectorAll(".stat-choice").forEach((c) => c.classList.remove("selected"));
      chip.classList.add("selected");
    });
  });
}

const modal = document.getElementById("addQuestModal");
document.getElementById("openAddQuest").addEventListener("click", () => {
  document.getElementById("questTitleInput").value = "";
  document.getElementById("questXpInput").value = "";
  selectedStat = "exp_int";
  buildStatChoices();
  modal.classList.add("open");
});
document.getElementById("cancelAddQuest").addEventListener("click", () => modal.classList.remove("open"));
modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("open"); });

document.getElementById("confirmAddQuest").addEventListener("click", () => {
  const title = document.getElementById("questTitleInput").value.trim();
  const xpRaw = document.getElementById("questXpInput").value.trim();
  const xp = parseInt(xpRaw, 10);

  if (!title) { showToast({ emoji: "⚠️", html: "Введи название квеста", kind: "xp" }); return; }
  if (!xpRaw || isNaN(xp) || xp < 1 || xp > 200) {
    showToast({ emoji: "⚠️", html: "XP должно быть числом от 1 до 200", kind: "xp" }); return;
  }

  addCustomQuest(title, xp, selectedStat);
  modal.classList.remove("open");
  showToast({ emoji: "✨", html: `Квест «${title}» добавлен на сегодня`, kind: "xp" });
  renderToday();
});

/* ============================================================
   ЭКСПОРТ / ИМПОРТ ДАННЫХ
   ============================================================ */

document.getElementById("exportBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `quest-backup-${todayKey()}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("importBtn").addEventListener("click", () => {
  document.getElementById("importFile").click();
});
document.getElementById("importFile").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      state = { ...defaultState(), ...parsed, profile: { ...defaultState().profile, ...parsed.profile } };
      saveState();
      renderAll();
      showToast({ emoji: "✅", html: "Данные успешно загружены", kind: "xp" });
    } catch (err) {
      showToast({ emoji: "❌", html: "Не удалось прочитать файл", kind: "xp" });
    }
  };
  reader.readAsText(file);
  e.target.value = "";
});

/* ============================================================
   ЗАПУСК
   ============================================================ */

function init() {
  const penalized = applyMissedDayPenaltyIfNeeded();
  renderAll();
  if (penalized) {
    setTimeout(() => showToast({
      emoji: "💔",
      html: "Вчера не было квестов — стрик сброшен. Начни заново сегодня!",
      kind: "xp",
    }), 400);
  }
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("service-worker.js").catch(() => {});
  }
}

init();
