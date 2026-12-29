import {
  PROFILE_BEFORE,
  PROFILE_AFTER,
  calculateLighthouseScore,
  calculateByteSavings,
  computeDeltaPct,
  rateVital,
  scoreVital,
} from "./cwv-engine.mjs";

const WATERFALL_ASSETS = [
  {
    name: "GET /fr/ (Edge HTML)",
    type: "html",
    beforeStart: 0, beforeDur: 385, beforeKb: 64,
    afterStart: 0,  afterDur: 42,   afterKb: 18,
    note: "Surrogate-Key HIT · Brotli"
  },
  {
    name: "critical.inline.css",
    type: "css",
    beforeStart: 385, beforeDur: 440, beforeKb: 186,
    afterStart: 42,   afterDur: 14,   afterKb: 11,
    note: "Inlined in &lt;head&gt; · 0 blocking"
  },
  {
    name: "hero-banner.avif (LCP)",
    type: "media",
    beforeStart: 825, beforeDur: 1240, beforeKb: 842,
    afterStart: 56,   afterDur: 168,   afterKb: 94,
    note: "AVIF + fetchpriority=high"
  },
  {
    name: "bricks-frontend.min.css",
    type: "css",
    beforeStart: 410, beforeDur: 510, beforeKb: 148,
    afterStart: 70,   afterDur: 64,   afterKb: 38,
    note: "Preload + non-blocking swap"
  },
  {
    name: "app-interactions.js",
    type: "js",
    beforeStart: 520, beforeDur: 620, beforeKb: 224,
    afterStart: 120,  afterDur: 78,   afterKb: 62,
    note: "Deferred ES6 · zero jQuery"
  },
  {
    name: "gallery-cards.webp (3x)",
    type: "media",
    beforeStart: 1120, beforeDur: 890, beforeKb: 268,
    afterStart: 224,   afterDur: 110,  afterKb: 69,
    note: "WebP srcset + loading=lazy"
  },
  {
    name: "analytics-tag.js",
    type: "js",
    beforeStart: 640, beforeDur: 540, beforeKb: 110,
    afterStart: 380,  afterDur: 36,   afterKb: 26,
    note: "Delayed until first interaction"
  },
];

const CACHE_TAGS = [
  { tag: "post:42",    entries: 12, locale: "all" },
  { tag: "locale:fr",  entries: 84, locale: "fr" },
  { tag: "locale:en",  entries: 78, locale: "en" },
  { tag: "locale:de",  entries: 74, locale: "de" },
  { tag: "term:news",  entries: 29, locale: "all" },
  { tag: "home:v2",    entries: 6,  locale: "all" },
];

const I18N_ROUTES = [
  {
    key: "home",
    label: "Homepage",
    fr: "/fr/",
    en: "/en/",
    de: "/de/",
    tag: "home:v2",
    status: "valid",
  },
  {
    key: "services",
    label: "Agency Services",
    fr: "/fr/services/",
    en: "/en/services/",
    de: "/de/leistungen/",
    tag: "post:14",
    status: "valid",
  },
  {
    key: "performance-audit",
    label: "Core Web Vitals Audit",
    fr: "/fr/audit-performance/",
    en: "/en/performance-audit/",
    de: "/de/performance-audit/",
    tag: "post:42",
    status: "valid",
  },
  {
    key: "case-studies",
    label: "Client Case Studies",
    fr: "/fr/etudes-de-cas/",
    en: "/en/case-studies/",
    de: "/de/fallstudien/",
    tag: "term:cases",
    status: "valid",
  },
  {
    key: "contact",
    label: "Contact & Quote",
    fr: "/fr/contact/",
    en: "/en/contact/",
    de: "/de/kontakt/",
    tag: "post:88",
    status: "valid",
  },
  {
    key: "changelog",
    label: "Release Notes (Draft)",
    fr: "/fr/notes-de-version/",
    en: "/en/release-notes/",
    de: "",
    tag: "term:news",
    status: "missing-de",
  },
];

let currentMode = "after";
let selectedRouteKey = "performance-audit";
let purgeCount = 0;

const CIRCLE_LG = 2 * Math.PI * 64;
const CIRCLE_SM = 2 * Math.PI * 25;

function animateValue(el, from, to, duration, formatter) {
  const start = performance.now();
  function tick(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const current = from + (to - from) * eased;
    el.textContent = formatter(current);
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function colorForRating(rating) {
  if (rating === "good") return "#059669";
  if (rating === "needs-improvement") return "#d97706";
  return "#e11d48";
}

function badgeClassForRating(rating) {
  if (rating === "good") return "vital-badge";
  if (rating === "needs-improvement") return "vital-badge is-warn";
  return "vital-badge is-poor";
}

function labelForRating(rating) {
  if (rating === "good") return "PASS";
  if (rating === "needs-improvement") return "WARN";
  return "POOR";
}

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function renderOverview(mode, animate = true) {
  const profile = mode === "after" ? PROFILE_AFTER : PROFILE_BEFORE;
  const prevProfile = mode === "after" ? PROFILE_BEFORE : PROFILE_AFTER;
  const lhScore = calculateLighthouseScore(profile);
  const prevLhScore = calculateLighthouseScore(prevProfile);

  // Update status chip
  const chip = document.getElementById("overview-status-chip");
  if (chip) {
    chip.classList.toggle("is-warn", mode === "before");
    chip.innerHTML =
      mode === "after"
        ? '<span class="pulse-dot"></span> Edge Cache Active · All Core Web Vitals Passing'
        : '<span class="pulse-dot"></span> Baseline Mode · Render-Blocking Assets Detected';
  }

  // Lighthouse large gauge
  const lhCircle = document.getElementById("lh-progress");
  const lhNum = document.getElementById("lh-score");
  const lhColor = lhScore >= 90 ? "#059669" : lhScore >= 50 ? "#d97706" : "#e11d48";
  if (lhCircle) {
    lhCircle.style.strokeDasharray = String(CIRCLE_LG);
    lhCircle.style.strokeDashoffset = String(CIRCLE_LG * (1 - lhScore / 100));
    lhCircle.style.stroke = lhColor;
  }
  if (lhNum) {
    lhNum.style.color = lhColor;
    if (animate) {
      animateValue(lhNum, prevLhScore, lhScore, 620, (v) => String(Math.round(v)));
    } else {
      lhNum.textContent = String(lhScore);
    }
  }

  const vitals = [
    {
      id: "lcp",
      val: profile.lcpMs,
      prev: prevProfile.lcpMs,
      fmt: (v) => `${(v / 1000).toFixed(1)}s`,
      delta: computeDeltaPct(PROFILE_BEFORE.lcpMs, PROFILE_AFTER.lcpMs),
    },
    {
      id: "inp",
      val: profile.inpMs,
      prev: prevProfile.inpMs,
      fmt: (v) => `${Math.round(v)}ms`,
      delta: computeDeltaPct(PROFILE_BEFORE.inpMs, PROFILE_AFTER.inpMs),
    },
    {
      id: "cls",
      val: profile.cls,
      prev: prevProfile.cls,
      fmt: (v) => v.toFixed(3),
      delta: computeDeltaPct(PROFILE_BEFORE.cls, PROFILE_AFTER.cls),
    },
    {
      id: "ttfb",
      val: profile.ttfbMs,
      prev: prevProfile.ttfbMs,
      fmt: (v) => `${Math.round(v)}ms`,
      delta: computeDeltaPct(PROFILE_BEFORE.ttfbMs, PROFILE_AFTER.ttfbMs),
    },
  ];

  for (const v of vitals) {
    const rating = rateVital(v.id, v.val);
    const subScore = scoreVital(v.id, v.val);
    const color = colorForRating(rating);

    const circle = document.getElementById(`gauge-${v.id}`);
    if (circle) {
      circle.style.strokeDasharray = String(CIRCLE_SM);
      circle.style.strokeDashoffset = String(CIRCLE_SM * (1 - subScore / 100));
      circle.style.stroke = color;
    }

    const scoreEl = document.getElementById(`subscore-${v.id}`);
    if (scoreEl) scoreEl.textContent = String(subScore);

    const badge = document.getElementById(`badge-${v.id}`);
    if (badge) {
      badge.className = badgeClassForRating(rating);
      badge.textContent = labelForRating(rating);
    }

    const valEl = document.getElementById(`val-${v.id}`);
    if (valEl) {
      if (animate) {
        animateValue(valEl, v.prev, v.val, 620, v.fmt);
      } else {
        valEl.textContent = v.fmt(v.val);
      }
    }

    const deltaEl = document.getElementById(`delta-${v.id}`);
    if (deltaEl) {
      deltaEl.textContent = mode === "after" ? `${v.delta}%` : "Baseline";
      deltaEl.style.color = mode === "after" ? "#059669" : "#e11d48";
    }
  }

  // Edge Cache Ratio
  const hitEl = document.getElementById("cache-hit-ratio");
  if (hitEl) {
    hitEl.textContent = `${profile.cacheHitRatio.toFixed(1)}%`;
    hitEl.style.color = mode === "after" ? "#059669" : "#e11d48";
  }

  const reqEl = document.getElementById("cache-requests-count");
  if (reqEl) reqEl.textContent = String(profile.requests);

  const bytesEl = document.getElementById("cache-bytes-count");
  if (bytesEl) bytesEl.textContent = `${profile.totalBytesKb} KB`;

  renderComparisonBars();
}

function renderComparisonBars() {
  const container = document.getElementById("compare-list");
  if (!container) return;

  const rows = [
    { label: "LCP Paint", before: 3180, after: 800, max: 3500, delta: "-74.8%" },
    { label: "TTFB Edge", before: 385,  after: 42,  max: 420,  delta: "-89.1%" },
    { label: "Total Payload", before: 1842, after: 318, max: 2000, delta: "-82.7%" },
    { label: "HTTP Requests", before: 47, after: 14, max: 52, delta: "-70.2%" },
    { label: "Layout Shift", before: 194, after: 4, max: 220, delta: "-97.9%" },
  ];

  container.innerHTML = rows
    .map(
      (r) => `
      <div class="compare-row">
        <div class="compare-label">${r.label}</div>
        <div class="compare-bars">
          <div class="bar-track"><div class="bar-fill is-before" style="width:${Math.round((r.before / r.max) * 100)}%"></div></div>
          <div class="bar-track"><div class="bar-fill is-after" style="width:${Math.max(4, Math.round((r.after / r.max) * 100))}%"></div></div>
        </div>
        <div class="compare-delta">${r.delta}</div>
      </div>`
    )
    .join("");
}

function renderCacheTags() {
  const cloud = document.getElementById("tag-cloud");
  if (!cloud) return;

  cloud.innerHTML = CACHE_TAGS.map(
    (t) => `
      <button type="button" class="tag-pill" data-tag="${t.tag}">
        <span>${t.tag}</span>
        <span class="tag-count">${t.entries}</span>
      </button>`
  ).join("");

  cloud.querySelectorAll(".tag-pill").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const tag = btn.getAttribute("data-tag");
      triggerPurgeRipple(btn, e);
      purgeCount += 1;
      const purgeEl = document.getElementById("cache-purge-count");
      if (purgeEl) purgeEl.textContent = String(purgeCount);
      showToast(`Surrogate-Key purged: ${tag} (revalidating in background via SWR)`);
    });
  });
}

function triggerPurgeRipple(target, event) {
  const rect = target.getBoundingClientRect();
  const ripple = document.createElement("span");
  ripple.className = "purge-ripple";
  const size = Math.max(rect.width, rect.height);
  ripple.style.width = ripple.style.height = `${size}px`;
  ripple.style.left = `${(event.clientX ? event.clientX - rect.left : rect.width / 2) - size / 2}px`;
  ripple.style.top = `${(event.clientY ? event.clientY - rect.top : rect.height / 2) - size / 2}px`;
  target.appendChild(ripple);
  setTimeout(() => ripple.remove(), 680);
}

function renderWaterfall(mode) {
  const container = document.getElementById("waterfall-table");
  if (!container) return;

  const scaleMax = mode === "after" ? 500 : 2200;
  const savings = calculateByteSavings(WATERFALL_ASSETS);

  const beforeEl = document.getElementById("savings-before");
  const afterEl = document.getElementById("savings-after");
  const pctEl = document.getElementById("savings-pct");
  if (beforeEl) beforeEl.textContent = `${savings.beforeKb} KB`;
  if (afterEl) afterEl.textContent = `${savings.afterKb} KB`;
  if (pctEl) pctEl.textContent = `-${savings.reductionPct}%`;

  container.innerHTML = WATERFALL_ASSETS.map((a) => {
    const start = mode === "after" ? a.afterStart : a.beforeStart;
    const dur = mode === "after" ? a.afterDur : a.beforeDur;
    const kb = mode === "after" ? a.afterKb : a.beforeKb;
    const leftPct = Math.min(92, (start / scaleMax) * 100);
    const widthPct = Math.max(4, Math.min(100 - leftPct, (dur / scaleMax) * 100));

    return `
      <div class="wf-row">
        <div>
          <div class="wf-name">${a.name}</div>
          <div style="font-size:11px;color:#64748b">${a.note} · ${kb} KB</div>
        </div>
        <span class="wf-badge ${a.type}">${a.type}</span>
        <div class="wf-timeline">
          <div class="wf-bar ${a.type}" style="left:${leftPct.toFixed(1)}%;width:${widthPct.toFixed(1)}%"></div>
        </div>
        <div class="wf-ms">${dur} ms</div>
      </div>`;
  }).join("");
}

function renderMultilingualMatrix() {
  const tbody = document.getElementById("i18n-matrix-body");
  if (!tbody) return;

  tbody.innerHTML = I18N_ROUTES.map((r) => {
    const isSel = r.key === selectedRouteKey;
    const badge =
      r.status === "valid"
        ? '<span class="valid-pill">✓ 3/3 hreflang</span>'
        : '<span class="valid-pill is-missing">! Missing DE</span>';

    return `
      <tr class="is-selectable ${isSel ? "is-selected" : ""}" data-route="${r.key}">
        <td><strong>${r.label}</strong></td>
        <td class="slug-mono">${r.fr}</td>
        <td class="slug-mono">${r.en}</td>
        <td class="slug-mono">${r.de || '<span style="color:#d97706">— missing —</span>'}</td>
        <td>${badge}</td>
      </tr>`;
  }).join("");

  tbody.querySelectorAll("tr[data-route]").forEach((row) => {
    row.addEventListener("click", () => {
      selectedRouteKey = row.getAttribute("data-route");
      renderMultilingualMatrix();
      renderHreflangPreview(selectedRouteKey);
    });
  });

  renderHreflangPreview(selectedRouteKey);
}

function renderHreflangPreview(routeKey) {
  const pre = document.getElementById("hreflang-code-preview");
  const route = I18N_ROUTES.find((r) => r.key === routeKey) || I18N_ROUTES[0];
  if (!pre || !route) return;

  const origin = "https://stellarweb.solutions";
  const lines = [
    `<span class="c-dim">&lt;!-- Active Route: ${route.key} | Cache-Tag: ${route.tag} --&gt;</span>`,
    `<span class="c-tag">&lt;link</span> <span class="c-attr">rel</span>=<span class="c-str">"canonical"</span> <span class="c-attr">href</span>=<span class="c-str">"${origin}${route.fr}"</span><span class="c-tag">&gt;</span>`,
    `<span class="c-tag">&lt;link</span> <span class="c-attr">rel</span>=<span class="c-str">"alternate"</span> <span class="c-attr">hreflang</span>=<span class="c-str">"fr-FR"</span> <span class="c-attr">href</span>=<span class="c-str">"${origin}${route.fr}"</span><span class="c-tag">&gt;</span>`,
    `<span class="c-tag">&lt;link</span> <span class="c-attr">rel</span>=<span class="c-str">"alternate"</span> <span class="c-attr">hreflang</span>=<span class="c-str">"en-US"</span> <span class="c-attr">href</span>=<span class="c-str">"${origin}${route.en}"</span><span class="c-tag">&gt;</span>`,
  ];

  if (route.de) {
    lines.push(
      `<span class="c-tag">&lt;link</span> <span class="c-attr">rel</span>=<span class="c-str">"alternate"</span> <span class="c-attr">hreflang</span>=<span class="c-str">"de-DE"</span> <span class="c-attr">href</span>=<span class="c-str">"${origin}${route.de}"</span><span class="c-tag">&gt;</span>`
    );
  } else {
    lines.push(`<span class="c-dim">&lt;!-- Parity Audit: de-DE translation pending --&gt;</span>`);
  }

  lines.push(
    `<span class="c-tag">&lt;link</span> <span class="c-attr">rel</span>=<span class="c-str">"alternate"</span> <span class="c-attr">hreflang</span>=<span class="c-str">"x-default"</span> <span class="c-attr">href</span>=<span class="c-str">"${origin}${route.fr}"</span><span class="c-tag">&gt;</span>`
  );

  pre.innerHTML = lines.join("\n");
}

function setupTabs() {
  const tabs = document.querySelectorAll(".nav-tab");
  const panels = document.querySelectorAll(".tab-panel");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-tab");
      tabs.forEach((t) => t.classList.toggle("is-active", t === tab));
      panels.forEach((p) => p.classList.toggle("is-active", p.id === `panel-${target}`));
    });
  });
}

function setupModeToggle() {
  const buttons = document.querySelectorAll(".mode-btn");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.getAttribute("data-mode");
      if (mode === currentMode) return;
      currentMode = mode;
      buttons.forEach((b) => b.classList.toggle("is-active", b === btn));
      renderOverview(currentMode, true);
      renderWaterfall(currentMode);
    });
  });
}

function setupPurgeAll() {
  const btn = document.getElementById("btn-purge-all");
  if (!btn) return;
  btn.addEventListener("click", () => {
    purgeCount += CACHE_TAGS.length;
    const purgeEl = document.getElementById("cache-purge-count");
    if (purgeEl) purgeEl.textContent = String(purgeCount);
    const hero = document.querySelector(".cache-hero-row");
    if (hero) triggerPurgeRipple(hero, {});
    showToast("Edge cache flushed across 3 PoPs (CDG · LHR · FRA) with SWR grace active");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setupTabs();
  setupModeToggle();
  setupPurgeAll();
  renderCacheTags();
  renderOverview(currentMode, false);
  renderWaterfall(currentMode);
  renderMultilingualMatrix();
});
