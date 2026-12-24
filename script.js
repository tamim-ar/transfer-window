/* =========================================================================
   TRANSFERWINDOW — DYNAMIC TOP 5 EUROPEAN LEAGUES TRACKER
   Vanilla JS — no frameworks, no build step.
   Auto-shifts seamlessly between Running, Opening Soon, Upcoming, and Next
   transfer windows using confirmed overrides + annual recurrence rules.
   ========================================================================= */

/* -------------------------------------------------------------------------
   1. LEAGUE DEFINITIONS & WINDOW SCHEDULE
   Explicit confirmed windows take priority. Any year without an explicit
   entry is dynamically generated from each league's annual rule so the
   board never goes stale.
   ------------------------------------------------------------------------- */
const LEAGUES = [
  {
    id: "premier-league",
    name: "Premier League",
    shortName: "EPL",
    country: "England",
    flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
    monogram: "PL",
    color: "#22E57A",
    accentSoft: "rgba(34, 229, 122, 0.14)",
    timezoneIana: "Europe/London",
    winterTzLabel: "GMT (UTC+0)",
    summerTzLabel: "BST (UTC+1)",
    notes: "Premier League deadlines normally close at 23:00 local time. Deal sheets submitted before the cut-off grant clubs extra time to complete paperwork.",
    confirmedWindows: [
      {
        type: "summer",
        year: 2026,
        openIso: "2026-06-15T00:00:00+01:00",
        closeIso: "2026-09-01T23:00:00+01:00",
        confirmed: true,
      },
      {
        type: "winter",
        year: 2027,
        openIso: "2027-01-01T00:00:00+00:00",
        closeIso: "2027-02-01T23:00:00+00:00",
        confirmed: true,
        note: "Extended to Monday, Feb 1 because Jan 31 falls on a Sunday.",
      },
    ],
    annualRules: {
      winter: { openMonth: 1, openDay: 1, openTime: "00:00", openOffset: "+00:00", closeMonth: 1, closeDay: 31, closeTime: "23:00", closeOffset: "+00:00", rolloverWeekend: true },
      summer: { openMonth: 6, openDay: 15, openTime: "00:00", openOffset: "+01:00", closeMonth: 9, closeDay: 1, closeTime: "23:00", closeOffset: "+01:00", rolloverWeekend: true },
    },
  },
  {
    id: "la-liga",
    name: "La Liga",
    shortName: "LaLiga",
    country: "Spain",
    flag: "🇪🇸",
    monogram: "LL",
    color: "#F5B027",
    accentSoft: "rgba(245, 176, 39, 0.14)",
    timezoneIana: "Europe/Madrid",
    winterTzLabel: "CET (UTC+1)",
    summerTzLabel: "CEST (UTC+2)",
    notes: "La Liga traditionally shuts its window just before midnight local time, giving Spanish clubs the latest deadline day finish among Europe's top five leagues.",
    confirmedWindows: [
      {
        type: "summer",
        year: 2026,
        openIso: "2026-07-01T00:00:00+02:00",
        closeIso: "2026-09-01T23:59:00+02:00",
        confirmed: true,
      },
      {
        type: "winter",
        year: 2027,
        openIso: "2027-01-02T00:00:00+01:00",
        closeIso: "2027-02-02T23:59:00+01:00",
        confirmed: true,
        note: "La Liga opens on Jan 2 and closes late on Feb 2 CET.",
      },
    ],
    annualRules: {
      winter: { openMonth: 1, openDay: 2, openTime: "00:00", openOffset: "+01:00", closeMonth: 2, closeDay: 1, closeTime: "23:59", closeOffset: "+01:00", rolloverWeekend: true },
      summer: { openMonth: 7, openDay: 1, openTime: "00:00", openOffset: "+02:00", closeMonth: 9, closeDay: 1, closeTime: "23:59", closeOffset: "+02:00", rolloverWeekend: true },
    },
  },
  {
    id: "serie-a",
    name: "Serie A",
    shortName: "Serie A",
    country: "Italy",
    flag: "🇮🇹",
    monogram: "SA",
    color: "#38BDF8",
    accentSoft: "rgba(56, 189, 248, 0.14)",
    timezoneIana: "Europe/Rome",
    winterTzLabel: "CET (UTC+1)",
    summerTzLabel: "CEST (UTC+2)",
    notes: "Serie A typically wraps up its transfer market earlier in the evening (20:00 local time), shifting focus to registrations before midnight.",
    confirmedWindows: [
      {
        type: "summer",
        year: 2026,
        openIso: "2026-06-29T00:00:00+02:00",
        closeIso: "2026-09-01T20:00:00+02:00",
        confirmed: true,
      },
      {
        type: "winter",
        year: 2027,
        openIso: "2027-01-02T00:00:00+01:00",
        closeIso: "2027-02-01T20:00:00+01:00",
        confirmed: true,
        note: "Winter window closes Monday evening at 20:00 CET.",
      },
    ],
    annualRules: {
      winter: { openMonth: 1, openDay: 2, openTime: "00:00", openOffset: "+01:00", closeMonth: 1, closeDay: 31, closeTime: "20:00", closeOffset: "+01:00", rolloverWeekend: true },
      summer: { openMonth: 7, openDay: 1, openTime: "00:00", openOffset: "+02:00", closeMonth: 9, closeDay: 1, closeTime: "20:00", closeOffset: "+02:00", rolloverWeekend: true },
    },
  },
  {
    id: "bundesliga",
    name: "Bundesliga",
    shortName: "BL",
    country: "Germany",
    flag: "🇩🇪",
    monogram: "BL",
    color: "#FF4D5E",
    accentSoft: "rgba(255, 77, 94, 0.14)",
    timezoneIana: "Europe/Berlin",
    winterTzLabel: "CET (UTC+1)",
    summerTzLabel: "CEST (UTC+2)",
    notes: "The Bundesliga enforces an early evening deadline (20:00 CET/CEST) and often closes a full day ahead of England and Spain during the summer window.",
    confirmedWindows: [
      {
        type: "summer",
        year: 2026,
        openIso: "2026-07-01T00:00:00+02:00",
        closeIso: "2026-08-31T20:00:00+02:00",
        confirmed: true,
      },
      {
        type: "winter",
        year: 2027,
        openIso: "2027-01-01T00:00:00+01:00",
        closeIso: "2027-02-01T20:00:00+01:00",
        confirmed: true,
        note: "Extended to Monday, Feb 1 at 20:00 CET.",
      },
    ],
    annualRules: {
      winter: { openMonth: 1, openDay: 1, openTime: "00:00", openOffset: "+01:00", closeMonth: 1, closeDay: 31, closeTime: "20:00", closeOffset: "+01:00", rolloverWeekend: true },
      summer: { openMonth: 7, openDay: 1, openTime: "00:00", openOffset: "+02:00", closeMonth: 8, closeDay: 31, closeTime: "20:00", closeOffset: "+02:00", rolloverWeekend: true },
    },
  },
  {
    id: "ligue-1",
    name: "Ligue 1",
    shortName: "Ligue 1",
    country: "France",
    flag: "🇫🇷",
    monogram: "L1",
    color: "#A78BFA",
    accentSoft: "rgba(167, 139, 250, 0.14)",
    timezoneIana: "Europe/Paris",
    winterTzLabel: "CET (UTC+1)",
    summerTzLabel: "CEST (UTC+2)",
    notes: "Ligue 1 generally aligns closely with the Bundesliga, shutting its doors in the evening at 19:59–20:00 local time.",
    confirmedWindows: [
      {
        type: "summer",
        year: 2026,
        openIso: "2026-07-01T00:00:00+02:00",
        closeIso: "2026-08-31T20:00:00+02:00",
        confirmed: true,
      },
      {
        type: "winter",
        year: 2027,
        openIso: "2027-01-01T00:00:00+01:00",
        closeIso: "2027-02-01T19:59:00+01:00",
        confirmed: true,
        note: "Winter deadline closes Monday, Feb 1 at 19:59 CET.",
      },
    ],
    annualRules: {
      winter: { openMonth: 1, openDay: 1, openTime: "00:00", openOffset: "+01:00", closeMonth: 1, closeDay: 31, closeTime: "19:59", closeOffset: "+01:00", rolloverWeekend: true },
      summer: { openMonth: 7, openDay: 1, openTime: "00:00", openOffset: "+02:00", closeMonth: 8, closeDay: 31, closeTime: "20:00", closeOffset: "+02:00", rolloverWeekend: true },
    },
  },
  {
    id: "saudi-pro-league",
    name: "Saudi Pro League",
    shortName: "SPL",
    country: "Saudi Arabia",
    flag: "🇸🇦",
    monogram: "SP",
    color: "#14B8A6",
    accentSoft: "rgba(20, 184, 166, 0.14)",
    timezoneIana: "Asia/Riyadh",
    winterTzLabel: "AST (UTC+3)",
    summerTzLabel: "AST (UTC+3)",
    notes: "Saudi Pro League windows are set by SAFF in line with FIFA's calendar. Its summer window typically closes later than Europe's top 5 leagues.",
    confirmedWindows: [
      {
        type: "summer",
        year: 2026,
        openIso: "2026-07-22T00:00:00+03:00",
        closeIso: "2026-10-12T23:59:00+03:00",
        confirmed: true,
      },
      {
        type: "winter",
        year: 2027,
        openIso: "2027-01-03T00:00:00+03:00",
        closeIso: "2027-01-31T23:59:00+03:00",
        confirmed: true,
        note: "Winter registration window runs Jan 3 through Jan 31 (AST).",
      },
    ],
    annualRules: {
      winter: { openMonth: 1, openDay: 3, openTime: "00:00", openOffset: "+03:00", closeMonth: 1, closeDay: 31, closeTime: "23:59", closeOffset: "+03:00", rolloverWeekend: false },
      summer: { openMonth: 7, openDay: 18, openTime: "00:00", openOffset: "+03:00", closeMonth: 9, closeDay: 2, closeTime: "23:59", closeOffset: "+03:00", rolloverWeekend: false },
    },
  },
  {
    id: "mls",
    name: "MLS",
    shortName: "MLS",
    country: "USA",
    flag: "🇺🇸",
    monogram: "ML",
    color: "#60A5FA",
    accentSoft: "rgba(96, 165, 250, 0.14)",
    timezoneIana: "America/New_York",
    winterTzLabel: "EST (UTC-5)",
    summerTzLabel: "EDT (UTC-4)",
    notes: "Major League Soccer operates a Primary Window (late Jan–late Mar) and Secondary Window (mid-Jul–early Sep). Exact dates are updated once officially published by MLS.",
    confirmedWindows: [],
    annualRules: {
      winter: { openMonth: 1, openDay: 26, openTime: "00:00", openOffset: "-05:00", closeMonth: 3, closeDay: 26, closeTime: "23:59", closeOffset: "-04:00", rolloverWeekend: false },
      summer: { openMonth: 7, openDay: 13, openTime: "00:00", openOffset: "-04:00", closeMonth: 9, closeDay: 2, closeTime: "23:59", closeOffset: "-04:00", rolloverWeekend: false },
    },
  },
  {
    id: "brasileirao",
    name: "Brasileirão Série A",
    shortName: "Brazil",
    country: "Brazil",
    flag: "🇧🇷",
    monogram: "BR",
    color: "#FACC15",
    accentSoft: "rgba(250, 204, 21, 0.14)",
    timezoneIana: "America/Sao_Paulo",
    winterTzLabel: "BRT (UTC-3)",
    summerTzLabel: "BRT (UTC-3)",
    notes: "Brazil's CBF registration windows run longer than Europe's. For 2027, the 12-match intra-league restriction was abolished and the matchday foreigner limit is 8.",
    confirmedWindows: [
      {
        type: "winter",
        year: 2027,
        openIso: "2027-01-04T00:00:00-03:00",
        closeIso: "2027-03-02T23:59:00-03:00",
        confirmed: true,
        note: "First CBF 2027 registration window (pre-season).",
      },
      {
        type: "summer",
        year: 2027,
        openIso: "2027-07-19T00:00:00-03:00",
        closeIso: "2027-09-10T23:59:00-03:00",
        confirmed: true,
        note: "Second CBF 2027 registration window (mid-season).",
      },
    ],
    annualRules: {
      winter: { openMonth: 1, openDay: 4, openTime: "00:00", openOffset: "-03:00", closeMonth: 3, closeDay: 2, closeTime: "23:59", closeOffset: "-03:00", rolloverWeekend: false },
      summer: { openMonth: 7, openDay: 19, openTime: "00:00", openOffset: "-03:00", closeMonth: 9, closeDay: 10, closeTime: "23:59", closeOffset: "-03:00", rolloverWeekend: false },
    },
  },
];

/* -------------------------------------------------------------------------
   2. APP STATE & PREFERENCES
   ------------------------------------------------------------------------- */
const BDT_TZ = "Asia/Dhaka";

let activeFilter = "all"; // "all" | "open" | "opening" | "closing"
let activeHeroLeagueId = null; // chosen automatically on init
let activeModalLeagueId = null;
let lastRenderedValues = {};
let lastFocusedElement = null;
let intervalHandle = null;

/* -------------------------------------------------------------------------
   3. DYNAMIC WINDOW GENERATOR & STATE ENGINE
   ------------------------------------------------------------------------- */
const DAY_MS = 24 * 60 * 60 * 1000;
const SEVEN_DAYS_MS = 7 * DAY_MS;
const FOURTEEN_DAYS_MS = 14 * DAY_MS;

function pad2(n) {
  return String(n).padStart(2, "0");
}

function makeIsoWithRollover(year, month, day, timeStr, offsetStr, rolloverWeekend) {
  let dt = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  if (rolloverWeekend) {
    const dow = dt.getUTCDay(); // 0 = Sun, 6 = Sat
    if (dow === 6) dt.setUTCDate(dt.getUTCDate() + 2);
    else if (dow === 0) dt.setUTCDate(dt.getUTCDate() + 1);
  }
  const y = dt.getUTCFullYear();
  const m = pad2(dt.getUTCMonth() + 1);
  const d = pad2(dt.getUTCDate());
  return `${y}-${m}-${d}T${timeStr}:00${offsetStr}`;
}

function buildWindowObject(league, type, year, raw) {
  const openMs = new Date(raw.openIso).getTime();
  const closeMs = new Date(raw.closeIso).getTime();
  const seasonLabel = type === "winter" ? `Winter ${year}` : `Summer ${year}`;
  const shortLabel = type === "winter" ? `WIN ${year}` : `SUM ${year}`;
  const tzLabel = type === "winter" ? league.winterTzLabel : league.summerTzLabel;
  return {
    key: `${league.id}-${type}-${year}`,
    type,
    year,
    label: seasonLabel,
    shortLabel,
    openIso: raw.openIso,
    closeIso: raw.closeIso,
    openMs,
    closeMs,
    confirmed: Boolean(raw.confirmed),
    note: raw.note || (raw.confirmed ? "" : "Projected from historical league schedule; verify once official dates are announced."),
    tzLabel,
  };
}

function getLeagueWindows(league, nowMs = Date.now()) {
  const currentYear = new Date(nowMs).getUTCFullYear();
  const map = new Map();

  // Generate projected windows for surrounding years
  for (let y = currentYear - 1; y <= currentYear + 2; y++) {
    ["winter", "summer"].forEach(type => {
      const rule = league.annualRules[type];
      const openIso = makeIsoWithRollover(y, rule.openMonth, rule.openDay, rule.openTime, rule.openOffset, false);
      const closeIso = makeIsoWithRollover(y, rule.closeMonth, rule.closeDay, rule.closeTime, rule.closeOffset, rule.rolloverWeekend);
      const win = buildWindowObject(league, type, y, { openIso, closeIso, confirmed: false });
      map.set(`${type}-${y}`, win);
    });
  }

  // Override with explicit confirmed dates
  league.confirmedWindows.forEach(entry => {
    const win = buildWindowObject(league, entry.type, entry.year, entry);
    map.set(`${entry.type}-${entry.year}`, win);
  });

  return Array.from(map.values()).sort((a, b) => a.openMs - b.openMs);
}

/**
 * Computes the complete dynamic state for a league at `nowMs`.
 * Automatically shifts between Running, Closing Soon, Deadline Day,
 * Opening Soon, and Upcoming windows.
 */
function getLeagueState(league, nowMs = Date.now()) {
  const windows = getLeagueWindows(league, nowMs);
  let activeWindow = null;
  let previousWindow = null;
  let upcomingWindow = null;
  let nextAfterUpcoming = null;

  for (let i = 0; i < windows.length; i++) {
    const w = windows[i];
    if (w.openMs <= nowMs && nowMs < w.closeMs) {
      activeWindow = w;
      previousWindow = i > 0 ? windows[i - 1] : null;
      upcomingWindow = windows[i + 1] || null;
      nextAfterUpcoming = windows[i + 2] || null;
      break;
    }
    if (w.closeMs <= nowMs) {
      previousWindow = w;
    } else if (!upcomingWindow && w.openMs > nowMs) {
      upcomingWindow = w;
      nextAfterUpcoming = windows[i + 1] || null;
      break;
    }
  }

  if (activeWindow) {
    const remainingMs = Math.max(0, activeWindow.closeMs - nowMs);
    const totalMs = Math.max(1, activeWindow.closeMs - activeWindow.openMs);
    const progressPct = Math.min(100, Math.max(0, ((nowMs - activeWindow.openMs) / totalMs) * 100));
    const isDeadlineDay = remainingMs <= DAY_MS;
    const isClosingSoon = remainingMs <= SEVEN_DAYS_MS;

    return {
      league,
      isOpen: true,
      phase: isDeadlineDay ? "DEADLINE DAY" : isClosingSoon ? "CLOSING SOON" : "OPEN NOW",
      phaseKey: isClosingSoon ? "closing" : "open",
      badgeClass: isDeadlineDay ? "badge-urgent" : isClosingSoon ? "badge-soon" : "badge-open",
      statusColor: isDeadlineDay ? "#FF4D5E" : isClosingSoon ? "#F5B027" : "#22E57A",
      focusWindow: activeWindow,
      previousWindow,
      nextWindow: upcomingWindow,
      targetLabel: "Closes in",
      targetIso: activeWindow.closeIso,
      targetMs: activeWindow.closeMs,
      remainingMs,
      progressPct,
      progressLabel: "Window progress",
      isUrgent: isDeadlineDay,
    };
  }

  // Between windows — shift dynamically to the upcoming opening!
  const focus = upcomingWindow;
  const remainingMs = focus ? Math.max(0, focus.openMs - nowMs) : 0;
  const prevClose = previousWindow ? previousWindow.closeMs : nowMs - 30 * DAY_MS;
  const totalGap = focus ? Math.max(1, focus.openMs - prevClose) : 1;
  const progressPct = focus ? Math.min(100, Math.max(0, ((nowMs - prevClose) / totalGap) * 100)) : 0;
  const isOpeningSoon = remainingMs <= FOURTEEN_DAYS_MS;

  return {
    league,
    isOpen: false,
    phase: isOpeningSoon ? "OPENING SOON" : "UPCOMING",
    phaseKey: "opening",
    badgeClass: isOpeningSoon ? "badge-soon" : "badge-upcoming",
    statusColor: isOpeningSoon ? "#F5B027" : "#38BDF8",
    focusWindow: focus,
    previousWindow,
    nextWindow: nextAfterUpcoming,
    targetLabel: "Opens in",
    targetIso: focus ? focus.openIso : "",
    targetMs: focus ? focus.openMs : nowMs,
    remainingMs,
    progressPct,
    progressLabel: "Off-window countdown",
    isUrgent: remainingMs > 0 && remainingMs <= DAY_MS,
  };
}

function getAllStates(nowMs = Date.now()) {
  return LEAGUES.map(l => getLeagueState(l, nowMs));
}

function pickDefaultHeroLeagueId(states) {
  // Prefer the soonest closing open league; otherwise the soonest opening league
  const open = states.filter(s => s.isOpen).sort((a, b) => a.remainingMs - b.remainingMs);
  if (open.length) return open[0].league.id;
  const upcoming = [...states].sort((a, b) => a.remainingMs - b.remainingMs);
  return upcoming[0].league.id;
}

/* -------------------------------------------------------------------------
   4. TIME & FORMAT HELPERS
   ------------------------------------------------------------------------- */
function formatTime(ms) {
  const clamped = Math.max(0, ms);
  const totalSeconds = Math.floor(clamped / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}

function formatCompactDuration(ms) {
  const t = formatTime(ms);
  if (t.days > 0) return `${t.days}d ${pad2(t.hours)}h`;
  if (t.hours > 0) return `${t.hours}h ${pad2(t.minutes)}m`;
  return `${t.minutes}m ${pad2(t.seconds)}s`;
}

function formatBdtDateTime(iso) {
  return formatDateTime(iso, BDT_TZ, "BDT");
}

function formatLeagueDateTime(iso, league) {
  return formatDateTime(iso, league.timezoneIana);
}

function formatDateTime(iso, ianaZone, explicitSuffix = "") {
  if (!iso) return "TBD";
  const date = new Date(iso);
  const opts = {
    timeZone: ianaZone,
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  };
  if (!explicitSuffix) opts.timeZoneName = "short";
  const formatted = new Intl.DateTimeFormat("en-US", opts).format(date);
  return explicitSuffix ? `${formatted} ${explicitSuffix}` : formatted;
}

function formatShortDate(iso, ianaZone) {
  if (!iso) return "TBD";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: ianaZone,
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(iso));
}

function formatWindowRange(win, ianaZone) {
  if (!win) return "TBD";
  return `${formatShortDate(win.openIso, ianaZone)} — ${formatShortDate(win.closeIso, ianaZone)}`;
}

function formatLiveClockInZone(now, ianaZone, explicitSuffix = "") {
  const timeOpts = {
    timeZone: ianaZone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  };
  if (!explicitSuffix) timeOpts.timeZoneName = "short";
  const timeStr = now.toLocaleTimeString("en-US", timeOpts);
  const dateStr = now.toLocaleDateString("en-US", {
    timeZone: ianaZone,
    month: "short",
    day: "numeric",
  });
  return explicitSuffix ? `${dateStr} · ${timeStr} ${explicitSuffix}` : `${dateStr} · ${timeStr}`;
}

/* -------------------------------------------------------------------------
   5. SPLIT-FLAP BOARD RENDERING
   ------------------------------------------------------------------------- */
const HERO_UNITS = [
  { key: "days", label: "DAYS" },
  { key: "hours", label: "HRS" },
  { key: "minutes", label: "MIN" },
  { key: "seconds", label: "SEC" },
];

function buildFlapTile(digit, size) {
  const cls = size === "hero" ? "flap flap-hero" : "flap flap-card";
  return `<div class="${cls}" data-flap><span>${digit}</span></div>`;
}

function renderHeroBoardSkeleton() {
  const board = document.getElementById("hero-board");
  if (!board) return;

  board.innerHTML = HERO_UNITS.map(unit => `
    <div class="hero-unit">
      <div class="hero-digits" id="hero-${unit.key}">
        ${buildFlapTile("0", "hero")}${buildFlapTile("0", "hero")}
      </div>
      <span class="board-label">${unit.label}</span>
    </div>
  `).join(`<span class="hero-separator" aria-hidden="true">:</span>`);
}

function syncDigitTiles(container, value, size, previousValue, allowThreeDigits = false) {
  if (!container) return;
  const minLen = allowThreeDigits && value >= 100 ? 3 : 2;
  const str = String(value).padStart(minLen, "0");
  const prevStr = previousValue === undefined ? null : String(previousValue).padStart(minLen, "0");

  // Dynamically grow/shrink tile count if days crosses 99 <-> 100
  if (container.children.length !== str.length) {
    container.innerHTML = str.split("").map(d => buildFlapTile(d, size)).join("");
    return;
  }

  const tiles = container.querySelectorAll("[data-flap]");
  str.split("").forEach((digit, i) => {
    const tile = tiles[i];
    if (!tile) return;
    const span = tile.querySelector("span");
    if (!prevStr || prevStr.length !== str.length || prevStr[i] !== digit) {
      span.textContent = digit;
      tile.classList.remove("flap-digit-change");
      void tile.offsetWidth;
      tile.classList.add("flap-digit-change");
    }
  });
}

/* -------------------------------------------------------------------------
   6. HERO SELECTOR, TZ SWITCHER & FILTER CONTROLS
   ------------------------------------------------------------------------- */
function renderHeroLeagueSelector(states) {
  const selector = document.getElementById("hero-league-selector");
  if (!selector) return;

  selector.innerHTML = states.map(state => {
    const { league } = state;
    const isActive = league.id === activeHeroLeagueId;
    return `
      <button
        type="button"
        class="league-pill ${isActive ? "is-active" : ""}"
        data-hero-league="${league.id}"
        aria-pressed="${isActive}"
        style="--pill-color: ${league.color}"
      >
        <span class="league-pill-mono">${league.monogram}</span>
        <span class="league-pill-name">${league.name}</span>
        <span class="league-pill-dot" style="background:${state.statusColor}" title="${state.phase}"></span>
      </button>
    `;
  }).join("");

  selector.querySelectorAll("[data-hero-league]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-hero-league");
      if (!id || id === activeHeroLeagueId) return;
      activeHeroLeagueId = id;
      delete lastRenderedValues["__hero__"];
      updateAll();
    });
  });
}

function updateHeroSelectorStates(states) {
  const selector = document.getElementById("hero-league-selector");
  if (!selector || !selector.children.length) {
    renderHeroLeagueSelector(states);
    return;
  }
  states.forEach(state => {
    const btn = selector.querySelector(`[data-hero-league="${state.league.id}"]`);
    if (!btn) return;
    const isActive = state.league.id === activeHeroLeagueId;
    btn.classList.toggle("is-active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
    const dot = btn.querySelector(".league-pill-dot");
    if (dot) {
      dot.style.background = state.statusColor;
      dot.title = state.phase;
    }
  });
}

function wireFilterTabs() {
  const tabs = document.querySelectorAll("[data-filter]");
  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      const f = tab.getAttribute("data-filter");
      if (!f || f === activeFilter) return;
      activeFilter = f;
      tabs.forEach(t => {
        const active = t.getAttribute("data-filter") === activeFilter;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-pressed", String(active));
      });
      applyLeagueFilter();
    });
  });
}

function applyLeagueFilter() {
  const states = getAllStates();
  let visibleCount = 0;
  states.forEach(state => {
    const card = document.querySelector(`#league-grid [data-league-id="${state.league.id}"]`);
    if (!card) return;
    let show = true;
    if (activeFilter === "open") show = state.isOpen;
    else if (activeFilter === "opening") show = !state.isOpen;
    else if (activeFilter === "closing") show = state.isOpen && state.phaseKey === "closing";
    card.classList.toggle("hidden", !show);
    card.style.display = show ? "" : "none";
    if (show) visibleCount++;
  });

  const emptyEl = document.getElementById("league-empty");
  if (emptyEl) emptyEl.classList.toggle("hidden", visibleCount > 0);
}

/* -------------------------------------------------------------------------
   7. LEAGUE BOARDS & CALENDAR TIMELINE
   ------------------------------------------------------------------------- */
function renderLeagueCards(states) {
  const grid = document.getElementById("league-grid");
  if (!grid) return;

  // Reset cached card digits so newly rendered DOM tiles always paint immediately
  states.forEach(s => {
    delete lastRenderedValues[s.league.id];
  });

  const sorted = [...states].sort((a, b) => {
    if (a.isOpen !== b.isOpen) return a.isOpen ? -1 : 1;
    return a.remainingMs - b.remainingMs;
  });

  grid.innerHTML = sorted.map(state => {
    const { league, focusWindow, nextWindow } = state;
    const bdtDateStr = formatBdtDateTime(state.targetIso);
    const leagueDateStr = formatLeagueDateTime(state.targetIso, league);
    const confirmedBadge = focusWindow && focusWindow.confirmed
      ? `<span class="meta-chip meta-chip-confirmed">Confirmed</span>`
      : `<span class="meta-chip meta-chip-projected">Projected</span>`;

    return `
      <article class="league-card league-board-row" data-league-id="${league.id}" style="--league-color:${league.color}">
        <div class="accent-bar" style="background:${league.color}"></div>

        <div class="league-identity">
          <div class="card-crest" style="background:${league.accentSoft}; border-color:${league.color}55; color:${league.color}">
            ${league.monogram}
          </div>
          <div class="min-w-0">
            <h3 class="league-name">${league.name}</h3>
            <p class="league-country"><span aria-hidden="true">${league.flag}</span> ${league.country}</p>
            <div class="league-chips">
              <span class="meta-chip" data-window-label>${focusWindow ? focusWindow.label : "TBD"}</span>
              ${confirmedBadge}
            </div>
          </div>
        </div>

        <div class="league-status-wrap">
          <span class="badge ${state.badgeClass}" data-status-badge>
            <span class="badge-dot"></span>${state.phase}
          </span>
        </div>

        <div class="league-deadline">
          <div class="cell-kicker" data-target-kicker>${state.targetLabel} · ${focusWindow ? focusWindow.shortLabel : ""}</div>
          <div class="dual-clock">
            <div class="clock-big" data-deadline-label>${bdtDateStr}</div>
            <div class="clock-small" data-league-time-label><span aria-hidden="true">${league.flag}</span> ${league.country}: ${leagueDateStr}</div>
          </div>
          <div class="cell-next" data-next-label>Next: ${nextWindow ? nextWindow.label : "TBD"}</div>
        </div>

        <div class="league-countdown" id="card-flaps-${league.id}">
          ${["d", "h", "m", "s"].map(u => `
            <div class="card-unit">
              <div class="card-digits" id="card-${league.id}-${u}">
                ${buildFlapTile("0", "card")}${buildFlapTile("0", "card")}
              </div>
              <span class="card-unit-label">${u.toUpperCase()}</span>
            </div>
          `).join(`<span class="card-sep" aria-hidden="true">:</span>`)}
        </div>

        <div class="league-progress">
          <div class="progress-head">
            <span data-progress-label>${state.progressLabel}</span>
            <span data-progress-pct>${state.progressPct.toFixed(0)}%</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" data-progress-fill style="width:${state.progressPct.toFixed(1)}%; background:${league.color}"></div>
          </div>
        </div>

        <button type="button" class="league-action btn-ghost" data-view-details="${league.id}">
          Details
        </button>
      </article>
    `;
  }).join("");

  grid.querySelectorAll("[data-view-details]").forEach(btn => {
    btn.addEventListener("click", () => openLeagueDetails(btn.getAttribute("data-view-details")));
  });

  applyLeagueFilter();
}

function renderWindowCalendar(states) {
  const container = document.getElementById("window-calendar");
  if (!container) return;

  container.innerHTML = states.map(state => {
    const { league, previousWindow, focusWindow, nextWindow } = state;
    return `
      <div class="cal-card" style="--league-color:${league.color}">
        <div class="cal-head">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="cal-mono" style="background:${league.accentSoft}; color:${league.color}; border-color:${league.color}55">${league.monogram}</span>
            <div class="min-w-0">
              <h3 class="cal-league">${league.name}</h3>
              <p class="cal-country">${league.flag} ${league.country}</p>
            </div>
          </div>
          <span class="badge ${state.badgeClass} badge-sm"><span class="badge-dot"></span>${state.phase}</span>
        </div>

        <div class="cal-steps">
          <div class="cal-step is-past">
            <span class="cal-step-tag">Previous</span>
            <span class="cal-step-title">${previousWindow ? previousWindow.label : "—"}</span>
            <span class="cal-step-dates">${previousWindow ? `${formatWindowRange(previousWindow, BDT_TZ)} BDT` : "TBD"}</span>
            <span class="cal-step-sub">${previousWindow ? `${league.flag} ${formatWindowRange(previousWindow, league.timezoneIana)}` : ""}</span>
          </div>
          <div class="cal-step ${state.isOpen ? "is-live" : "is-focus"}">
            <span class="cal-step-tag">${state.isOpen ? "Running Now" : "Up Next"}</span>
            <span class="cal-step-title">${focusWindow ? focusWindow.label : "—"}</span>
            <span class="cal-step-dates">${focusWindow ? `${formatWindowRange(focusWindow, BDT_TZ)} BDT` : "TBD"}</span>
            <span class="cal-step-sub">${focusWindow ? `${league.flag} ${formatWindowRange(focusWindow, league.timezoneIana)}` : ""}</span>
          </div>
          <div class="cal-step is-future">
            <span class="cal-step-tag">Following</span>
            <span class="cal-step-title">${nextWindow ? nextWindow.label : "—"}</span>
            <span class="cal-step-dates">${nextWindow ? `${formatWindowRange(nextWindow, BDT_TZ)} BDT` : "TBD"}</span>
            <span class="cal-step-sub">${nextWindow ? `${league.flag} ${formatWindowRange(nextWindow, league.timezoneIana)}` : ""}</span>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

/* -------------------------------------------------------------------------
   8. MODAL / LEAGUE DETAILS (in-place updates, zero focus loss)
   ------------------------------------------------------------------------- */
function openLeagueDetails(leagueId) {
  const state = getLeagueState(LEAGUES.find(l => l.id === leagueId));
  if (!state || !state.league) return;

  activeModalLeagueId = leagueId;
  const { league, focusWindow, nextWindow, previousWindow } = state;
  const t = formatTime(state.remainingMs);
  const bdtTarget = formatBdtDateTime(state.targetIso);
  const leagueTarget = formatLeagueDateTime(state.targetIso, league);
  const now = new Date();
  const liveBdtNow = formatLiveClockInZone(now, BDT_TZ, "BDT");
  const liveLeagueNow = `${league.flag} ${formatLiveClockInZone(now, league.timezoneIana)}`;

  const content = document.getElementById("modal-content");
  content.innerHTML = `
    <div class="modal-head">
      <div class="card-crest" style="background:${league.accentSoft}; border-color:${league.color}55; color:${league.color}">
        ${league.monogram}
      </div>
      <div class="min-w-0 flex-1">
        <h2 id="modal-title" class="font-display text-2xl sm:text-3xl tracking-wide text-white leading-none">${league.name.toUpperCase()}</h2>
        <p class="text-xs text-slate-400 mt-1">${league.flag} ${league.country} · ${focusWindow ? focusWindow.label : ""}</p>
      </div>
      <span class="badge ${state.badgeClass}" id="modal-badge"><span class="badge-dot"></span>${state.phase}</span>
    </div>

    <div class="modal-countdown-label" id="modal-countdown-label">${state.targetLabel} · ${focusWindow ? focusWindow.label : ""}</div>
    <div class="modal-timer-grid">
      <div class="modal-stat"><span id="modal-d">${pad2(t.days)}</span><small>Days</small></div>
      <div class="modal-stat"><span id="modal-h">${pad2(t.hours)}</span><small>Hours</small></div>
      <div class="modal-stat"><span id="modal-m">${pad2(t.minutes)}</span><small>Minutes</small></div>
      <div class="modal-stat"><span id="modal-s">${pad2(t.seconds)}</span><small>Seconds</small></div>
    </div>

    <div class="modal-dual-box">
      <div class="cell-kicker">${state.isOpen ? "Closes" : "Opens"} · Dual Clock</div>
      <div class="clock-big">${bdtTarget}</div>
      <div class="clock-small">${league.flag} ${league.country} time: ${leagueTarget}</div>
    </div>

    <dl class="modal-dl">
      <div>
        <dt>Live clock (Bangladesh)</dt>
        <dd id="modal-live-bdt">${liveBdtNow}</dd>
      </div>
      <div>
        <dt>Live clock (${league.country})</dt>
        <dd class="text-xs text-slate-400" id="modal-live-league">${liveLeagueNow}</dd>
      </div>
      <div>
        <dt>Active / upcoming window</dt>
        <dd>${focusWindow ? `${focusWindow.label} (${focusWindow.confirmed ? "Confirmed" : "Projected"})` : "TBD"}</dd>
      </div>
      <div>
        <dt>Window dates (BDT)</dt>
        <dd>${focusWindow ? `${formatWindowRange(focusWindow, BDT_TZ)} BDT` : "TBD"}</dd>
      </div>
      <div>
        <dt>Next window after this</dt>
        <dd>${nextWindow ? `${nextWindow.label} · ${formatShortDate(nextWindow.openIso, BDT_TZ)} BDT` : "TBD"}</dd>
      </div>
      <div>
        <dt>Previous window</dt>
        <dd>${previousWindow ? `${previousWindow.label} · Closed ${formatShortDate(previousWindow.closeIso, BDT_TZ)} BDT` : "TBD"}</dd>
      </div>
    </dl>

    <div class="modal-note">
      <p>${focusWindow && focusWindow.note ? focusWindow.note + " " : ""}${league.notes}</p>
    </div>
  `;

  lastFocusedElement = document.activeElement;
  const backdrop = document.getElementById("modal-backdrop");
  const panel = document.getElementById("modal-panel");
  backdrop.classList.remove("hidden");
  backdrop.classList.add("flex");
  document.body.style.overflow = "hidden";
  panel.focus();
}

function updateOpenModal(states) {
  if (!activeModalLeagueId) return;
  const state = states.find(s => s.league.id === activeModalLeagueId);
  if (!state) return;

  const t = formatTime(state.remainingMs);
  const d = document.getElementById("modal-d");
  const h = document.getElementById("modal-h");
  const m = document.getElementById("modal-m");
  const s = document.getElementById("modal-s");
  if (d) d.textContent = pad2(t.days);
  if (h) h.textContent = pad2(t.hours);
  if (m) m.textContent = pad2(t.minutes);
  if (s) s.textContent = pad2(t.seconds);

  const badge = document.getElementById("modal-badge");
  if (badge) {
    badge.className = `badge ${state.badgeClass}`;
    badge.innerHTML = `<span class="badge-dot"></span>${state.phase}`;
  }

  const now = new Date();
  const modalLiveBdt = document.getElementById("modal-live-bdt");
  const modalLiveLeague = document.getElementById("modal-live-league");
  if (modalLiveBdt) modalLiveBdt.textContent = formatLiveClockInZone(now, BDT_TZ, "BDT");
  if (modalLiveLeague) modalLiveLeague.textContent = `${state.league.flag} ${formatLiveClockInZone(now, state.league.timezoneIana)}`;
}

function closeModal() {
  const backdrop = document.getElementById("modal-backdrop");
  if (!backdrop) return;
  backdrop.classList.add("hidden");
  backdrop.classList.remove("flex");
  document.body.style.overflow = "";
  activeModalLeagueId = null;
  if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
    lastFocusedElement.focus();
  }
}

function trapFocus(e) {
  const backdrop = document.getElementById("modal-backdrop");
  if (!backdrop || backdrop.classList.contains("hidden")) return;
  if (e.key === "Escape") {
    closeModal();
    return;
  }
  if (e.key !== "Tab") return;
  const panel = document.getElementById("modal-panel");
  const focusable = panel.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])');
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

/* -------------------------------------------------------------------------
   9. MAIN LIVE TICK LOOP
   ------------------------------------------------------------------------- */
function updateStats(states) {
  const openCount = states.filter(s => s.isOpen).length;
  const openingSoonCount = states.filter(s => !s.isOpen && s.remainingMs <= FOURTEEN_DAYS_MS).length;
  const soonest = [...states].sort((a, b) => a.remainingMs - b.remainingMs)[0];

  const statOpen = document.getElementById("stat-open");
  const statOpening = document.getElementById("stat-opening");
  const statCycle = document.getElementById("stat-cycle");
  const statNext = document.getElementById("stat-next");

  if (statOpen) statOpen.textContent = String(openCount);
  if (statOpening) statOpening.textContent = String(openingSoonCount);
  if (statCycle && soonest && soonest.focusWindow) {
    statCycle.textContent = soonest.focusWindow.shortLabel;
  }
  if (statNext && soonest) {
    statNext.textContent = `${soonest.isOpen ? "Closes" : "Opens"} ${formatCompactDuration(soonest.remainingMs)}`;
  }

  // Update ticker strip
  const ticker = document.getElementById("ticker-text");
  if (ticker && soonest && soonest.focusWindow) {
    if (openCount > 0) {
      ticker.textContent = `${openCount}/${states.length} windows open now · ${soonest.league.name} closes in ${formatCompactDuration(soonest.remainingMs)}`;
    } else {
      ticker.textContent = `${soonest.focusWindow.label} incoming · ${soonest.league.name} opens in ${formatCompactDuration(soonest.remainingMs)}`;
    }
  }

  // Update filter button counts
  const counts = {
    all: states.length,
    open: openCount,
    opening: states.filter(s => !s.isOpen).length,
    closing: states.filter(s => s.isOpen && s.phaseKey === "closing").length,
  };
  Object.entries(counts).forEach(([key, val]) => {
    const el = document.querySelector(`[data-filter-count="${key}"]`);
    if (el) el.textContent = String(val);
  });
}

function updateHero(states) {
  const heroState = states.find(s => s.league.id === activeHeroLeagueId) || states[0];
  if (!heroState) return;

  const { league, focusWindow, nextWindow } = heroState;
  const t = formatTime(heroState.remainingMs);
  const prev = lastRenderedValues["__hero__"];

  syncDigitTiles(document.getElementById("hero-days"), t.days, "hero", prev && prev.days, true);
  syncDigitTiles(document.getElementById("hero-hours"), t.hours, "hero", prev && prev.hours);
  syncDigitTiles(document.getElementById("hero-minutes"), t.minutes, "hero", prev && prev.minutes);
  syncDigitTiles(document.getElementById("hero-seconds"), t.seconds, "hero", prev && prev.seconds);
  lastRenderedValues["__hero__"] = t;

  // Urgency glow on hero digits
  document.querySelectorAll("#hero-board [data-flap]").forEach(tile => {
    tile.classList.toggle("pulse-urgent", heroState.isUrgent);
  });

  // Hero pills & labels
  const heroBadge = document.getElementById("hero-badge");
  if (heroBadge) {
    heroBadge.innerHTML = `<span class="badge-dot" style="background:${heroState.statusColor}"></span>${heroState.phase} · ${focusWindow ? focusWindow.label : "Transfer Window"}`;
  }

  const heroNextLabel = document.getElementById("hero-next-label");
  if (heroNextLabel) {
    heroNextLabel.textContent = `${league.name} · ${heroState.targetLabel}`;
  }

  const heroTargetDate = document.getElementById("hero-target-date");
  if (heroTargetDate) {
    heroTargetDate.textContent = formatBdtDateTime(heroState.targetIso);
  }

  const heroLeagueDate = document.getElementById("hero-target-date-league");
  if (heroLeagueDate) {
    heroLeagueDate.textContent = `${league.flag} ${league.country} time: ${formatLeagueDateTime(heroState.targetIso, league)}`;
  }

  const heroSub = document.getElementById("hero-sub-status");
  if (heroSub) {
    heroSub.textContent = nextWindow
      ? `Following window: ${nextWindow.label} (${formatShortDate(nextWindow.openIso, BDT_TZ)} BDT)`
      : "Live countdown synced to Bangladesh & league time";
  }

  const heroCta = document.getElementById("hero-details-btn");
  if (heroCta) {
    heroCta.dataset.heroLeagueId = league.id;
    heroCta.textContent = `${league.shortName} Window Details`;
  }
}

function updateCards(states) {
  states.forEach(state => {
    const { league } = state;
    const t = formatTime(state.remainingMs);
    const prev = lastRenderedValues[league.id];

    syncDigitTiles(document.getElementById(`card-${league.id}-d`), t.days, "card", prev && prev.days, true);
    syncDigitTiles(document.getElementById(`card-${league.id}-h`), t.hours, "card", prev && prev.hours);
    syncDigitTiles(document.getElementById(`card-${league.id}-m`), t.minutes, "card", prev && prev.minutes);
    syncDigitTiles(document.getElementById(`card-${league.id}-s`), t.seconds, "card", prev && prev.seconds);
    lastRenderedValues[league.id] = t;

    const card = document.querySelector(`[data-league-id="${league.id}"]`);
    if (!card) return;

    const badge = card.querySelector("[data-status-badge]");
    if (badge) {
      badge.className = `badge ${state.badgeClass}`;
      badge.innerHTML = `<span class="badge-dot"></span>${state.phase}`;
    }

    card.querySelectorAll(`#card-flaps-${league.id} [data-flap]`).forEach(tile => {
      tile.classList.toggle("pulse-urgent", state.isUrgent);
    });

    const pct = state.progressPct.toFixed(0);
    const pctLabel = card.querySelector("[data-progress-pct]");
    const pctFill = card.querySelector("[data-progress-fill]");
    if (pctLabel) pctLabel.textContent = `${pct}%`;
    if (pctFill) pctFill.style.width = `${state.progressPct.toFixed(1)}%`;
  });
}

function updateClocks(states) {
  const now = new Date();
  const heroLeague = (states && (states.find(s => s.league.id === activeHeroLeagueId) || states[0])?.league) || LEAGUES[0];

  const bdtText = formatLiveClockInZone(now, BDT_TZ, "BDT");
  const leagueText = `${heroLeague.flag} ${heroLeague.country}: ${formatLiveClockInZone(now, heroLeague.timezoneIana)}`;

  const desktopBdt = document.getElementById("live-clock-bdt");
  const desktopLeague = document.getElementById("live-clock-league");
  if (desktopBdt) desktopBdt.textContent = bdtText;
  if (desktopLeague) desktopLeague.textContent = leagueText;

  const mobileBdt = document.getElementById("live-clock-mobile-bdt");
  const mobileLeague = document.getElementById("live-clock-mobile-league");
  if (mobileBdt) mobileBdt.textContent = bdtText;
  if (mobileLeague) mobileLeague.textContent = leagueText;
}

function updateAll() {
  const nowMs = Date.now();
  const states = getAllStates(nowMs);

  // Detect if any league rolled over into a new window phase
  const needsCardRebuild = states.some(state => {
    const card = document.querySelector(`#league-grid [data-league-id="${state.league.id}"]`);
    if (!card) return true;
    const currentWindowLabel = card.querySelector("[data-window-label]");
    return currentWindowLabel && state.focusWindow && currentWindowLabel.textContent !== state.focusWindow.label;
  });

  if (needsCardRebuild) {
    renderLeagueCards(states);
    renderWindowCalendar(states);
  }

  updateHero(states);
  updateHeroSelectorStates(states);
  updateCards(states);
  updateStats(states);
  updateOpenModal(states);
  updateClocks(states);
}

/* -------------------------------------------------------------------------
   10. UI WIRING & INIT
   ------------------------------------------------------------------------- */
function renderFooterLinks() {
  const list = document.getElementById("footer-league-links");
  if (!list) return;
  list.innerHTML = LEAGUES.map(l => `
    <li><a href="#leagues" class="hover:text-pitch transition-colors" data-footer-link="${l.id}">${l.flag} ${l.name}</a></li>
  `).join("");
  list.querySelectorAll("[data-footer-link]").forEach(a => {
    a.addEventListener("click", () => {
      setTimeout(() => openLeagueDetails(a.getAttribute("data-footer-link")), 350);
    });
  });
}

function wireHamburger() {
  const btn = document.getElementById("hamburger-btn");
  const menu = document.getElementById("mobile-menu");
  if (!btn || !menu) return;
  btn.addEventListener("click", () => {
    const isOpen = btn.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(isOpen));
    menu.classList.toggle("hidden");
  });
  menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    btn.classList.remove("open");
    btn.setAttribute("aria-expanded", "false");
    menu.classList.add("hidden");
  }));
}

function wireModal() {
  const closeBtn = document.getElementById("modal-close");
  const backdrop = document.getElementById("modal-backdrop");
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (backdrop) {
    backdrop.addEventListener("click", (e) => {
      if (e.target.id === "modal-backdrop") closeModal();
    });
  }
  document.addEventListener("keydown", trapFocus);

  const heroCta = document.getElementById("hero-details-btn");
  if (heroCta) {
    heroCta.addEventListener("click", () => {
      openLeagueDetails(heroCta.dataset.heroLeagueId || activeHeroLeagueId);
    });
  }
}

function init() {
  const yearEl = document.getElementById("footer-year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const initialStates = getAllStates();
  activeHeroLeagueId = pickDefaultHeroLeagueId(initialStates);

  renderHeroBoardSkeleton();
  renderHeroLeagueSelector(initialStates);
  renderLeagueCards(initialStates);
  renderWindowCalendar(initialStates);
  renderFooterLinks();
  wireFilterTabs();
  wireHamburger();
  wireModal();

  updateAll();
  intervalHandle = setInterval(updateAll, 1000);
}

document.addEventListener("DOMContentLoaded", init);
