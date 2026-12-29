/**
 * Pure ES6 Core Web Vitals scoring engine and asset byte-savings calculator.
 * Shared between the interactive Performance Lab UI and automated Node tests.
 */

export const CWV_THRESHOLDS = Object.freeze({
  lcp:  { good: 2500, needsImprovement: 4000, unit: "ms" },
  inp:  { good: 200,  needsImprovement: 500,  unit: "ms" },
  cls:  { good: 0.1,  needsImprovement: 0.25, unit: "" },
  ttfb: { good: 800,  needsImprovement: 1800, unit: "ms" },
});

export const PROFILE_BEFORE = Object.freeze({
  mode: "before",
  label: "Unoptimized WordPress",
  lcpMs: 3180,
  inpMs: 218,
  cls: 0.194,
  ttfbMs: 385,
  cacheHitRatio: 0.0,
  totalBytesKb: 1842,
  requests: 47,
  blockingCss: 6,
  blockingJs: 11,
});

export const PROFILE_AFTER = Object.freeze({
  mode: "after",
  label: "Turbo Edge Perf Active",
  lcpMs: 800,
  inpMs: 34,
  cls: 0.004,
  ttfbMs: 42,
  cacheHitRatio: 98.4,
  totalBytesKb: 318,
  requests: 14,
  blockingCss: 0,
  blockingJs: 0,
});

/**
 * Rate a single Core Web Vital metric according to Google Web Vitals thresholds.
 * @param {"lcp"|"inp"|"cls"|"ttfb"} metric
 * @param {number} value
 * @returns {"good"|"needs-improvement"|"poor"}
 */
export function rateVital(metric, value) {
  const t = CWV_THRESHOLDS[metric];
  if (!t) {
    throw new Error(`Unknown metric: ${metric}`);
  }
  if (value <= t.good) return "good";
  if (value <= t.needsImprovement) return "needs-improvement";
  return "poor";
}

/**
 * Compute a normalized 0–100 sub-score for an individual vital using smooth curve interpolation.
 * @param {"lcp"|"inp"|"cls"|"ttfb"} metric
 * @param {number} value
 * @returns {number}
 */
export function scoreVital(metric, value) {
  const t = CWV_THRESHOLDS[metric];
  if (!t) {
    throw new Error(`Unknown metric: ${metric}`);
  }
  if (value <= 0) return 100;
  if (value <= t.good) {
    const ratio = value / t.good;
    return Math.round(100 - ratio * 10);
  }
  if (value <= t.needsImprovement) {
    const ratio = (value - t.good) / (t.needsImprovement - t.good);
    return Math.round(90 - ratio * 40);
  }
  const excess = (value - t.needsImprovement) / t.needsImprovement;
  return Math.max(5, Math.round(50 - excess * 45));
}

/**
 * Compute weighted Lighthouse-style performance score (0–100).
 * Weights: LCP 35%, INP 25%, CLS 25%, TTFB 15%.
 * @param {{ lcpMs: number, inpMs: number, cls: number, ttfbMs: number }} metrics
 * @returns {number}
 */
export function calculateLighthouseScore(metrics) {
  const lcp = scoreVital("lcp", metrics.lcpMs);
  const inp = scoreVital("inp", metrics.inpMs);
  const cls = scoreVital("cls", metrics.cls);
  const ttfb = scoreVital("ttfb", metrics.ttfbMs);

  const weighted = lcp * 0.35 + inp * 0.25 + cls * 0.25 + ttfb * 0.15;
  // Bonus polish when all 4 vitals are deep in the green zone
  const allElite =
    metrics.lcpMs <= 1000 &&
    metrics.inpMs <= 50 &&
    metrics.cls <= 0.01 &&
    metrics.ttfbMs <= 100;

  return Math.min(100, Math.round(allElite ? Math.max(99, weighted) : weighted));
}

/**
 * Calculate byte savings across an array of asset items.
 * @param {Array<{ name: string, beforeKb: number, afterKb: number, type: string }>} assets
 * @returns {{ beforeKb: number, afterKb: number, savedKb: number, reductionPct: number, byType: Record<string, { beforeKb: number, afterKb: number, savedKb: number, reductionPct: number }> }}
 */
export function calculateByteSavings(assets) {
  let beforeKb = 0;
  let afterKb = 0;
  const byType = {};

  for (const item of assets) {
    const b = Math.max(0, Number(item.beforeKb) || 0);
    const a = Math.max(0, Number(item.afterKb) || 0);
    beforeKb += b;
    afterKb += a;

    const type = item.type || "other";
    if (!byType[type]) {
      byType[type] = { beforeKb: 0, afterKb: 0, savedKb: 0, reductionPct: 0 };
    }
    byType[type].beforeKb += b;
    byType[type].afterKb += a;
  }

  for (const key of Object.keys(byType)) {
    const group = byType[key];
    group.savedKb = Math.max(0, Math.round((group.beforeKb - group.afterKb) * 10) / 10);
    group.reductionPct =
      group.beforeKb > 0
        ? Math.round(((group.beforeKb - group.afterKb) / group.beforeKb) * 1000) / 10
        : 0;
  }

  const savedKb = Math.max(0, Math.round((beforeKb - afterKb) * 10) / 10);
  const reductionPct =
    beforeKb > 0 ? Math.round(((beforeKb - afterKb) / beforeKb) * 1000) / 10 : 0;

  return {
    beforeKb: Math.round(beforeKb * 10) / 10,
    afterKb: Math.round(afterKb * 10) / 10,
    savedKb,
    reductionPct,
    byType,
  };
}

/**
 * Compute percentage delta between a before and after measurement.
 * Negative value means improvement (reduction).
 */
export function computeDeltaPct(beforeVal, afterVal) {
  if (beforeVal === 0) return 0;
  return Math.round(((afterVal - beforeVal) / beforeVal) * 1000) / 10;
}
