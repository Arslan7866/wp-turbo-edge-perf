import assert from "node:assert/strict";
import {
  CWV_THRESHOLDS,
  PROFILE_BEFORE,
  PROFILE_AFTER,
  rateVital,
  scoreVital,
  calculateLighthouseScore,
  calculateByteSavings,
  computeDeltaPct,
} from "../assets/js/cwv-engine.mjs";

let passed = 0;

function test(name, fn) {
  fn();
  passed += 1;
  console.log(`  [PASS] ${name}`);
}

console.log("Running WP Turbo Edge Perf Node ES6 Test Suite...\n");

test("Core Web Vitals thresholds match Google standard boundaries", () => {
  assert.equal(CWV_THRESHOLDS.lcp.good, 2500);
  assert.equal(CWV_THRESHOLDS.inp.good, 200);
  assert.equal(CWV_THRESHOLDS.cls.good, 0.1);
  assert.equal(CWV_THRESHOLDS.ttfb.good, 800);
});

test("rateVital classifies good, needs-improvement, and poor accurately", () => {
  assert.equal(rateVital("lcp", 800), "good");
  assert.equal(rateVital("lcp", 3180), "needs-improvement");
  assert.equal(rateVital("lcp", 4600), "poor");

  assert.equal(rateVital("inp", 34), "good");
  assert.equal(rateVital("inp", 218), "needs-improvement");
  assert.equal(rateVital("inp", 650), "poor");

  assert.equal(rateVital("cls", 0.004), "good");
  assert.equal(rateVital("cls", 0.194), "needs-improvement");
  assert.equal(rateVital("cls", 0.35), "poor");

  assert.equal(rateVital("ttfb", 42), "good");
  assert.equal(rateVital("ttfb", 950), "needs-improvement");
  assert.equal(rateVital("ttfb", 2100), "poor");
});

test("scoreVital produces high scores for optimized profile and lower scores for baseline", () => {
  assert.ok(scoreVital("lcp", PROFILE_AFTER.lcpMs) >= 95);
  assert.ok(scoreVital("lcp", PROFILE_BEFORE.lcpMs) < 80);
  assert.ok(scoreVital("cls", PROFILE_AFTER.cls) >= 99);
});

test("calculateLighthouseScore returns 99 for Turbo Edge Perf profile and <80 for baseline", () => {
  const afterScore = calculateLighthouseScore(PROFILE_AFTER);
  const beforeScore = calculateLighthouseScore(PROFILE_BEFORE);
  assert.equal(afterScore, 99);
  assert.ok(beforeScore >= 60 && beforeScore < 80, `Expected baseline score 60-79, got ${beforeScore}`);
});

test("calculateByteSavings computes accurate total and per-type WebP/AVIF savings", () => {
  const sample = [
    { name: "hero.avif", type: "media", beforeKb: 842, afterKb: 94 },
    { name: "gallery.webp", type: "media", beforeKb: 268, afterKb: 69 },
    { name: "critical.css", type: "css", beforeKb: 186, afterKb: 11 },
    { name: "app.js", type: "js", beforeKb: 224, afterKb: 62 },
  ];
  const res = calculateByteSavings(sample);
  assert.equal(res.beforeKb, 1520);
  assert.equal(res.afterKb, 236);
  assert.equal(res.savedKb, 1284);
  assert.equal(res.reductionPct, 84.5);
  assert.equal(res.byType.media.beforeKb, 1110);
  assert.equal(res.byType.media.afterKb, 163);
  assert.equal(res.byType.media.reductionPct, 85.3);
});

test("computeDeltaPct computes negative improvement percentages accurately", () => {
  assert.equal(computeDeltaPct(3180, 800), -74.8);
  assert.equal(computeDeltaPct(385, 42), -89.1);
  assert.equal(computeDeltaPct(0, 100), 0);
});

console.log(`\nSummary: ${passed} passed, 0 failed.\n`);
