import { test } from "node:test";
import assert from "node:assert/strict";
import { sahiPct, isCertified, verdictOf, certifiedGap } from "../lib/scores.js";
import { criticReviewsFor } from "../lib/critics.js";
import { filterTitles } from "../lib/filter.js";
import { TITLES, LANGUAGES } from "../data/titles.js";

test("sahiPct is the rounded share of Sahi reviews", () => {
  assert.equal(sahiPct(13, 14), 93);
  assert.equal(sahiPct(0, 5), 0);
  assert.equal(sahiPct(0, 0), null);
});

test("Certified Sahi needs both thresholds and enough reviews", () => {
  assert.equal(isCertified({ criticSahi: 9, criticTotal: 12, audienceSahi: 18, audienceTotal: 22 }), true);
  assert.equal(isCertified({ criticSahi: 8, criticTotal: 12, audienceSahi: 18, audienceTotal: 22 }), false); // critics 67
  assert.equal(isCertified({ criticSahi: 5, criticTotal: 6, audienceSahi: 10, audienceTotal: 12 }), false); // too few critics
  assert.equal(isCertified({ criticSahi: 12, criticTotal: 12, audienceSahi: 6, audienceTotal: 10 }), false); // audience 60
});

test("verdict line is 60%", () => {
  assert.equal(verdictOf(60), "sahi");
  assert.equal(verdictOf(59), "nahi");
});

test("seed critic panel matches each title's counts", () => {
  for (const t of TITLES) {
    const r = criticReviewsFor(t);
    assert.equal(r.length, t.critic[0], t.slug);
    assert.equal(r.filter((x) => x.verdict === "sahi").length, t.critic[1], t.slug);
  }
});

test("catalogue covers every language, films and series, about 20+ titles", () => {
  assert.ok(TITLES.length >= 20);
  for (const l of LANGUAGES) assert.ok(TITLES.some((t) => t.language === l), l);
  assert.ok(TITLES.some((t) => t.type === "series"));
  assert.equal(new Set(TITLES.map((t) => t.slug)).size, TITLES.length);
});

test("filters: search, language, genre, type", () => {
  const all = TITLES.map((t) => ({ ...t, trending: t.popularity, criticPct: 0, audiencePct: 0, certified: false }));
  assert.deepEqual(filterTitles(all, { q: "fahadh" }).map((t) => t.slug).sort(), ["aavesham", "pushpa-the-rise", "vikram"]);
  assert.ok(filterTitles(all, { lang: "Kannada" }).every((t) => t.language === "Kannada"));
  assert.ok(filterTitles(all, { genre: "Horror" }).every((t) => t.genres.includes("Horror")));
  assert.ok(filterTitles(all, { type: "series" }).every((t) => t.type === "series"));
});

test("certifiedGap explains a missing badge", () => {
  assert.equal(certifiedGap({ criticSahi: 9, criticTotal: 12, audienceSahi: 18, audienceTotal: 22 }), null);
  assert.match(certifiedGap({ criticSahi: 5, criticTotal: 6, audienceSahi: 10, audienceTotal: 12 }), /only 6 critic reviews/);
});
