/* =========================================================================
   TRANSFER DEADLINE COUNTDOWN
   Vanilla JS — no frameworks, no build step.
   ========================================================================= */

/* -------------------------------------------------------------------------
   1. LEAGUE DATA
   Central source of truth. Update deadlines here and everything downstream
   (badges, progress bars, countdowns, modal) recalculates automatically.
   All deadline/open strings are ISO-8601 WITH explicit UTC offsets, so the
   countdown math is correct regardless of the visitor's own timezone.
   ------------------------------------------------------------------------- */
const LEAGUES = [
  {
    id: "premier-league",
    name: "Premier League",
    country: "England",
    flag: "🏴",
    monogram: "PL",
    color: "#33D17A", // card accent (kept within the site palette)
    brandColor: "#38003C",
    windowOpen: "2026-06-15T00:00:00+01:00",
    deadline: "2026-09-01T23:00:00+01:00",
    timezoneLabel: "British Summer Time (BST, UTC+1)",
    timezoneIana: "Europe/London",
    notes: "Deadline day falls on a Tuesday. Deals must be submitted to the Premier League before the 23:00 BST cut-off; paperwork can still be filed up to 02:00 the following morning."
  },
  {
    id: "la-liga",
    name: "La Liga",
    country: "Spain",
    flag: "🇪🇸",
    monogram: "LL",
    color: "#F5A623",
    brandColor: "#EE8707",
    windowOpen: "2026-07-01T00:00:00+02:00",
    deadline: "2026-09-01T23:59:00+02:00",
    timezoneLabel: "Central European Summer Time (CEST, UTC+2)",
    timezoneIana: "Europe/Madrid",
    notes: "La Liga's window closes just before midnight local time, roughly an hour after the Premier League's English deadline."
  },
  {
    id: "serie-a",
    name: "Serie A",
    country: "Italy",
    flag: "🇮🇹",
    monogram: "SA",
    color: "#3E9DFF",
    brandColor: "#024494",
    windowOpen: "2026-06-29T00:00:00+02:00",
    deadline: "2026-09-01T20:00:00+02:00",
    timezoneLabel: "Central European Summer Time (CEST, UTC+2)",
    timezoneIana: "Europe/Rome",
    notes: "Serie A shuts its window earlier in the evening than La Liga, giving Italian clubs a shorter final day."
  },
  {
    id: "bundesliga",
    name: "Bundesliga",
    country: "Germany",
    flag: "🇩🇪",
    monogram: "BL",
    color: "#FF3B4E",
    brandColor: "#D3010C",
    windowOpen: "2026-07-01T00:00:00+02:00",
    deadline: "2026-08-31T20:00:00+02:00",
    timezoneLabel: "Central European Summer Time (CEST, UTC+2)",
    timezoneIana: "Europe/Berlin",
    notes: "The Bundesliga is first to close, a full day ahead of the Premier League, La Liga and Serie A."
  },
  {
    id: "ligue-1",
    name: "Ligue 1",
    country: "France",
    flag: "🇫🇷",
    monogram: "L1",
    color: "#A78BFA",
    brandColor: "#091C3E",
    windowOpen: "2026-07-01T00:00:00+02:00",
    deadline: "2026-08-31T20:00:00+02:00",
    timezoneLabel: "Central European Summer Time (CEST, UTC+2)",
    timezoneIana: "Europe/Paris",
    notes: "Ligue 1 closes alongside the Bundesliga, a day before the other three of Europe's top five leagues."
  },
];

/* -------------------------------------------------------------------------
   2. STATE
   ------------------------------------------------------------------------- */
const BOARD_TIMEZONE = "Asia/Dhaka";
const BOARD_TIMEZONE_LABEL = "Bangladesh Time (BDT, UTC+6)";

let activeHeroLeagueId = "premier-league";
let lastRenderedValues = {}; // id -> {d,h,m,s} to detect digit changes for flap animation
let activeModalLeagueId = null;
let intervalHandle = null;

/* -------------------------------------------------------------------------
   3. TIME HELPERS
   ------------------------------------------------------------------------- */

/**
 * Returns the remaining time (ms) between now and a target ISO date.
 * Never negative from the caller's perspective — callers clamp separately.
 */
function getRemainingMs(targetIso) {
  return new Date(targetIso).getTime() - Date.now();
}

/**
 * Breaks a millisecond duration into days/hours/minutes/seconds.
 * Clamped at zero. This is the single formatting function used by both
 * the hero board and every league card.
 */
function formatTime(ms) {
  const clamped = Math.max(0, ms);
  const totalSeconds = Math.floor(clamped / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}

/**
 * Determines a league's status from its remaining time.
 *   CLOSED       -> deadline has passed
 *   CLOSING SOON -> 7 days or less remain
 *   OPEN         -> more than 7 days remain
 */
function getLeagueStatus(remainingMs) {
  if (remainingMs <= 0) return "CLOSED";
  const sevenDays = 7 * 24 * 60 * 60 * 1000;
  if (remainingMs <= sevenDays) return "CLOSING SOON";
  return "OPEN";
}

/** True when a league is inside its final 24 hours — drives the pulse effect. */
function isUrgent(remainingMs) {
  const oneDay = 24 * 60 * 60 * 1000;
  return remainingMs > 0 && remainingMs <= oneDay;
}

/**
 * Converts a league's deadline into a human-readable string in either the
 * league's own timezone or the visitor's local timezone, using the native
 * Intl.DateTimeFormat API (no external libraries required).
 */
function convertToLocalTime(iso, ianaZone) {
  const date = new Date(iso);
  const formatter = new Intl.DateTimeFormat(undefined, {
    timeZone: ianaZone,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  return formatter.format(date);
}

function formatBoardTime(iso) {
  const date = new Date(iso);
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: BOARD_TIMEZONE,
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  return `${formatter.format(date)} BDT`;
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

/* -------------------------------------------------------------------------
   4. HERO SPLIT-FLAP BOARD
   ------------------------------------------------------------------------- */

const HERO_UNITS = [
  { key: "days", label: "DAYS" },
  { key: "hours", label: "HRS" },
  { key: "minutes", label: "MIN" },
  { key: "seconds", label: "SEC" },
];

function buildFlapTile(digit, size) {
  const w = size === "hero"
    ? "w-[30px] h-11 sm:w-[46px] sm:h-[60px] md:w-16 md:h-[82px] lg:w-[74px] lg:h-[92px] text-3xl sm:text-4xl md:text-5xl lg:text-6xl"
    : "w-6 h-8 sm:w-7 sm:h-9 text-lg sm:text-xl";
  return `<div class="flap ${w}" data-flap><span>${digit}</span></div>`;
}

function renderHeroBoardSkeleton() {
  const board = document.getElementById("hero-board");
  board.innerHTML = HERO_UNITS.map(unit => `
    <div class="flex flex-col items-center gap-2">
      <div class="flex gap-1" id="hero-${unit.key}">
        ${buildFlapTile("0", "hero")}${buildFlapTile("0", "hero")}
      </div>
      <span class="board-label text-[10px] sm:text-xs text-slate-500">${unit.label}</span>
    </div>
  `).join(`<span class="hero-separator hidden sm:block font-display text-3xl md:text-4xl lg:text-5xl text-slate-700 self-center pb-5">:</span>`);
}

function renderHeroLeagueSelector() {
  const selector = document.getElementById("hero-league-selector");
  if (!selector) return;

  selector.innerHTML = LEAGUES.map(league => {
    const isActive = league.id === activeHeroLeagueId;
    const activeClasses = "bg-pitch text-[#06170C] border-pitch";
    const inactiveClasses = "bg-board-panel/70 text-slate-300 border-board-line hover:border-pitch hover:text-pitch";

    return `
      <button
        type="button"
        class="shrink-0 inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${isActive ? activeClasses : inactiveClasses}"
        data-hero-league="${league.id}"
        aria-pressed="${isActive}"
      >
        <span class="font-display text-base leading-none">${league.monogram}</span>
        <span class="whitespace-nowrap">${league.name}</span>
      </button>
    `;
  }).join("");

  selector.querySelectorAll("[data-hero-league]").forEach(button => {
    button.addEventListener("click", () => {
      const nextLeagueId = button.getAttribute("data-hero-league");
      if (!nextLeagueId || nextLeagueId === activeHeroLeagueId) return;

      activeHeroLeagueId = nextLeagueId;
      delete lastRenderedValues["__hero__"];
      renderHeroLeagueSelector();
      updateCountdown();
    });
  });
}

function updateFlapGroup(containerId, value, previousValue) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const str = pad2(value);
  const tiles = container.querySelectorAll("[data-flap]");
  const prevStr = previousValue === undefined ? null : pad2(previousValue);
  str.split("").forEach((digit, i) => {
    const tile = tiles[i];
    const span = tile.querySelector("span");
    if (!prevStr || prevStr[i] !== digit) {
      span.textContent = digit;
      tile.classList.remove("flap-digit-change");
      // Force reflow so the animation can re-trigger on rapid updates
      void tile.offsetWidth;
      tile.classList.add("flap-digit-change");
    }
  });
}

/* -------------------------------------------------------------------------
   5. LEAGUE CARDS
   ------------------------------------------------------------------------- */

function statusBadgeClasses(status) {
  if (status === "OPEN") return "badge-open";
  if (status === "CLOSING SOON") return "badge-soon";
  return "badge-closed";
}

function progressPercent(league) {
  const start = new Date(league.windowOpen).getTime();
  const end = new Date(league.deadline).getTime();
  const now = Date.now();
  if (now <= start) return 0;
  if (now >= end) return 100;
  return ((now - start) / (end - start)) * 100;
}

function renderLeagueCards() {
  const grid = document.getElementById("league-grid");
  grid.innerHTML = LEAGUES.map(league => {
    const remaining = getRemainingMs(league.deadline);
    const status = getLeagueStatus(remaining);
    const badgeClass = statusBadgeClasses(status);
    const pct = progressPercent(league).toFixed(0);
    const deadlineDisplay = formatBoardTime(league.deadline);

    return `
    <article class="league-card league-board-row rounded-lg" data-league-id="${league.id}">
      <div class="accent-bar rounded-full" style="background:${league.color}"></div>

      <div class="league-identity flex items-center gap-3">
          <div class="card-crest w-11 h-11 rounded-lg flex items-center justify-center font-display text-lg tracking-wide border shrink-0"
               style="background:${league.color}1A; border-color:${league.color}55; color:${league.color}">
            ${league.monogram}
          </div>
          <div class="min-w-0">
            <h3 class="font-semibold text-white leading-tight">${league.name}</h3>
            <p class="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
              <span aria-hidden="true">${league.flag}</span> ${league.country}
            </p>
          </div>
      </div>

      <span class="league-status badge ${badgeClass} text-[10px] font-mono uppercase tracking-wider font-semibold px-2.5 py-1 rounded-full flex items-center justify-center gap-1.5 whitespace-nowrap">
        <span class="badge-dot" style="background:currentColor"></span>${status}
      </span>

      <div class="league-deadline">
        <div class="text-[10px] font-mono uppercase tracking-wider text-slate-600 mb-1">Deadline in Bangladesh</div>
        <div class="text-xs sm:text-sm font-mono text-slate-300 leading-relaxed break-words" data-deadline-label>${deadlineDisplay}</div>
        <div class="text-xs font-mono text-slate-600 leading-relaxed break-words">${BOARD_TIMEZONE_LABEL}</div>
      </div>

      <div class="league-countdown flex items-end gap-1.5" id="card-flaps-${league.id}">
        <!-- filled by updateCountdown -->
      </div>

      <div class="league-progress">
        <div class="flex justify-between text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-1.5">
          <span>Window progress</span>
          <span data-progress-pct>${pct}%</span>
        </div>
        <div class="progress-track h-1.5 rounded-full overflow-hidden">
          <div class="progress-fill h-full rounded-full" data-progress-fill style="width:${pct}%; background:${league.color}"></div>
        </div>
      </div>

      <button class="league-action btn-ghost text-sm font-medium px-4 py-2.5 rounded-lg" data-view-details="${league.id}">
        View Details
      </button>
    </article>`;
  }).join("");

  // build the compact flap digits for each card (days/hrs/min/sec, smaller scale)
  LEAGUES.forEach(league => {
    const holder = document.getElementById(`card-flaps-${league.id}`);
    holder.innerHTML = ["d", "h", "m", "s"].map(unit => `
      <div class="flex flex-col items-center">
        <div class="flex gap-0.5" id="card-${league.id}-${unit}">
          ${buildFlapTile("0", "card")}${buildFlapTile("0", "card")}
        </div>
      </div>
    `).join(`<span class="font-mono text-slate-700 pb-2 sm:pb-2.5">:</span>`);
  });

  // wire up "View Details"
  grid.querySelectorAll("[data-view-details]").forEach(btn => {
    btn.addEventListener("click", () => openLeagueDetails(btn.getAttribute("data-view-details")));
  });
}

/* -------------------------------------------------------------------------
   6. MODAL / LEAGUE DETAILS
   ------------------------------------------------------------------------- */

let lastFocusedElement = null;

function openLeagueDetails(leagueId) {
  const league = LEAGUES.find(l => l.id === leagueId);
  if (!league) return;
  activeModalLeagueId = leagueId;

  const remaining = getRemainingMs(league.deadline);
  const status = getLeagueStatus(remaining);
  const badgeClass = statusBadgeClasses(status);
  const t = formatTime(remaining);
  const leagueLocal = convertToLocalTime(league.deadline, league.timezoneIana);
  const boardLocal = formatBoardTime(league.deadline);

  const content = document.getElementById("modal-content");
  content.innerHTML = `
    <div class="flex items-center gap-3 mb-5">
      <div class="w-12 h-12 rounded-xl flex items-center justify-center font-display text-xl tracking-wide border"
           style="background:${league.color}1A; border-color:${league.color}55; color:${league.color}">
        ${league.monogram}
      </div>
      <div>
        <h2 id="modal-title" class="font-display text-2xl tracking-wide text-white leading-none">${league.name.toUpperCase()}</h2>
        <p class="text-xs text-slate-500 mt-1">${league.flag} ${league.country}</p>
      </div>
      <span class="badge ${badgeClass} ml-auto text-[10px] font-mono uppercase tracking-wider font-semibold px-2.5 py-1 rounded-full whitespace-nowrap self-start">${status}</span>
    </div>

    <div class="grid grid-cols-2 gap-4 mb-5">
      ${["days","hours","minutes","seconds"].map((k,i) => `
        <div class="stat-card rounded-lg px-3 py-3 text-center" style="grid-column: span 1;">
          <p class="font-display text-3xl text-white">${pad2(t[k])}</p>
          <p class="text-[10px] font-mono uppercase tracking-wider text-slate-500 mt-0.5">${k}</p>
        </div>
      `).join("")}
    </div>

    <dl class="space-y-3 text-sm">
      <div class="flex justify-between gap-4 py-2.5 border-b border-board-line">
        <dt class="text-slate-500">Deadline in Bangladesh</dt>
        <dd class="text-slate-200 text-right font-medium">${boardLocal}</dd>
      </div>
      <div class="flex justify-between gap-4 py-2.5 border-b border-board-line">
        <dt class="text-slate-500">League timezone</dt>
        <dd class="text-slate-200 text-right font-medium">${league.timezoneLabel}</dd>
      </div>
      <div class="flex justify-between gap-4 py-2.5 border-b border-board-line">
        <dt class="text-slate-500">Original league time</dt>
        <dd class="text-slate-200 text-right font-medium">${leagueLocal}</dd>
      </div>
      <div class="flex justify-between gap-4 py-2.5 border-b border-board-line">
        <dt class="text-slate-500">Status</dt>
        <dd class="text-right font-medium" style="color:${status === 'CLOSED' ? '#FF3B4E' : status === 'CLOSING SOON' ? '#F5A623' : '#33D17A'}">${status}</dd>
      </div>
      <div class="flex justify-between gap-4 py-2.5">
        <dt class="text-slate-500">Remaining</dt>
        <dd class="text-slate-200 text-right font-medium">${status === "CLOSED" ? "Window closed" : `${t.days}d ${pad2(t.hours)}h ${pad2(t.minutes)}m ${pad2(t.seconds)}s`}</dd>
      </div>
    </dl>

    <p class="mt-5 text-xs text-slate-500 leading-relaxed">${league.notes}</p>
  `;

  lastFocusedElement = document.activeElement;
  const backdrop = document.getElementById("modal-backdrop");
  const panel = document.getElementById("modal-panel");
  backdrop.classList.remove("hidden");
  backdrop.classList.add("flex");
  document.body.style.overflow = "hidden";
  panel.focus();
}

function closeModal() {
  const backdrop = document.getElementById("modal-backdrop");
  backdrop.classList.add("hidden");
  backdrop.classList.remove("flex");
  document.body.style.overflow = "";
  activeModalLeagueId = null;
  if (lastFocusedElement) lastFocusedElement.focus();
}

function trapFocus(e) {
  const backdrop = document.getElementById("modal-backdrop");
  if (backdrop.classList.contains("hidden")) return;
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
   7. MAIN COUNTDOWN LOOP (single interval for everything)
   ------------------------------------------------------------------------- */

function updateCountdown() {
  // ---- Hero: countdown to the selected league, Premier League by default ----
  const heroLeague = LEAGUES.find(l => l.id === activeHeroLeagueId) || LEAGUES[0];
  const heroRemaining = getRemainingMs(heroLeague.deadline);
  const heroLabel = document.getElementById("hero-next-label");
  const heroSub = document.getElementById("hero-sub-status");

  if (heroRemaining > 0) {
    heroLabel.textContent = `Main board - ${heroLeague.name}`;
    const t = formatTime(heroRemaining);
    const prev = lastRenderedValues["__hero__"];
    updateFlapGroup("hero-days", t.days, prev && prev.days);
    updateFlapGroup("hero-hours", t.hours, prev && prev.hours);
    updateFlapGroup("hero-minutes", t.minutes, prev && prev.minutes);
    updateFlapGroup("hero-seconds", t.seconds, prev && prev.seconds);
    lastRenderedValues["__hero__"] = t;

    const urgent = isUrgent(heroRemaining);
    document.querySelectorAll("#hero-board [data-flap]").forEach(tile => {
      tile.classList.toggle("pulse-urgent", urgent);
    });
    heroSub.textContent = urgent
      ? `Under 24 hours remaining for ${heroLeague.name}.`
      : `Countdown to the ${heroLeague.name} transfer deadline.`;
  } else {
    heroLabel.textContent = `Main board - ${heroLeague.name}`;
    heroSub.textContent = `${heroLeague.name} transfer window has closed.`;
    ["days", "hours", "minutes", "seconds"].forEach(k => updateFlapGroup(`hero-${k}`, 0, 0));
  }

  // ---- League cards ----
  LEAGUES.forEach(league => {
    const remaining = getRemainingMs(league.deadline);
    const status = getLeagueStatus(remaining);
    const t = formatTime(remaining);
    const prev = lastRenderedValues[league.id];

    updateFlapGroup(`card-${league.id}-d`, t.days, prev && prev.days);
    updateFlapGroup(`card-${league.id}-h`, t.hours, prev && prev.hours);
    updateFlapGroup(`card-${league.id}-m`, t.minutes, prev && prev.minutes);
    updateFlapGroup(`card-${league.id}-s`, t.seconds, prev && prev.seconds);
    lastRenderedValues[league.id] = t;

    const card = document.querySelector(`[data-league-id="${league.id}"]`);
    if (!card) return;

    const badge = card.querySelector(".badge");
    if (badge) {
      badge.className = `league-status badge ${statusBadgeClasses(status)} text-[10px] font-mono uppercase tracking-wider font-semibold px-2.5 py-1 rounded-full flex items-center justify-center gap-1.5 whitespace-nowrap`;
      badge.innerHTML = `<span class="badge-dot" style="background:currentColor"></span>${status}`;
    }

    const urgent = isUrgent(remaining);
    card.querySelectorAll(`#card-flaps-${league.id} [data-flap]`).forEach(tile => {
      tile.classList.toggle("pulse-urgent", urgent);
    });

    const pct = progressPercent(league).toFixed(0);
    const pctLabel = card.querySelector("[data-progress-pct]");
    const pctFill = card.querySelector("[data-progress-fill]");
    if (pctLabel) pctLabel.textContent = `${pct}%`;
    if (pctFill) pctFill.style.width = `${pct}%`;

    // Refresh the modal in-place if it's open for this league
    if (activeModalLeagueId === league.id) {
      openLeagueDetails(league.id);
    }
  });

  // ---- Header live clock (visitor's local time) ----
  const now = new Date();
  const clockStr = now.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const clockEl = document.getElementById("live-clock");
  const clockElMobile = document.getElementById("live-clock-mobile");
  if (clockEl) clockEl.textContent = clockStr;
  if (clockElMobile) clockElMobile.textContent = clockStr;
}

/* -------------------------------------------------------------------------
   8. MISC UI WIRING
   ------------------------------------------------------------------------- */

function renderFooterLinks() {
  const list = document.getElementById("footer-league-links");
  list.innerHTML = LEAGUES.map(l => `<li><a href="#leagues" class="hover:text-pitch transition-colors" data-footer-link="${l.id}">${l.name}</a></li>`).join("");
  list.querySelectorAll("[data-footer-link]").forEach(a => {
    a.addEventListener("click", (e) => {
      // scroll happens via href; open details shortly after scroll settles
      setTimeout(() => openLeagueDetails(a.getAttribute("data-footer-link")), 400);
    });
  });
}

function wireHamburger() {
  const btn = document.getElementById("hamburger-btn");
  const menu = document.getElementById("mobile-menu");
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
  document.getElementById("modal-close").addEventListener("click", closeModal);
  document.getElementById("modal-backdrop").addEventListener("click", (e) => {
    if (e.target.id === "modal-backdrop") closeModal();
  });
  document.addEventListener("keydown", trapFocus);
}

/* -------------------------------------------------------------------------
   9. INIT
   ------------------------------------------------------------------------- */

function init() {
  document.getElementById("footer-year").textContent = new Date().getFullYear();
  renderHeroBoardSkeleton();
  renderHeroLeagueSelector();
  renderLeagueCards();
  renderFooterLinks();
  wireHamburger();
  wireModal();

  updateCountdown(); // immediate paint, no 1s flash of zeros
  intervalHandle = setInterval(updateCountdown, 1000);
}

document.addEventListener("DOMContentLoaded", init);
