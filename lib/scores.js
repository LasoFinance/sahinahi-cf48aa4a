// Pure scoring rules, shared by the server and the tests.

export const CERTIFIED = {
  minCriticPct: 75,
  minCriticReviews: 8,
  minAudiencePct: 70,
  minAudienceRatings: 10,
};

// Percentage of Sahi reviews, rounded. null when there are no reviews.
export function sahiPct(sahi, total) {
  if (!total) return null;
  return Math.round((sahi / total) * 100);
}

export function isCertified({ criticSahi, criticTotal, audienceSahi, audienceTotal }) {
  const c = sahiPct(criticSahi, criticTotal);
  const a = sahiPct(audienceSahi, audienceTotal);
  return (
    c !== null && a !== null &&
    criticTotal >= CERTIFIED.minCriticReviews && c >= CERTIFIED.minCriticPct &&
    audienceTotal >= CERTIFIED.minAudienceRatings && a >= CERTIFIED.minAudiencePct
  );
}

// Overall verdict for a score: Sahi at 60% and above, like the fresh line elsewhere.
export function verdictOf(pct) {
  if (pct === null || pct === undefined) return null;
  return pct >= 60 ? "sahi" : "nahi";
}

// Trending: base popularity plus recent audience activity, decayed by age.
export function trendingScore(title, recentRatings = 0, now = Date.now()) {
  const ageDays = Math.max(0, (now - Date.parse(title.released)) / 86400000);
  const freshness = Math.max(0, 30 - ageDays / 60); // up to +30 for brand new
  return title.popularity + freshness + recentRatings * 6;
}

// Why a title is not Certified Sahi, in plain words; null when it is.
export function certifiedGap({ criticSahi, criticTotal, audienceSahi, audienceTotal }) {
  if (isCertified({ criticSahi, criticTotal, audienceSahi, audienceTotal })) return null;
  const c = sahiPct(criticSahi, criticTotal), a = sahiPct(audienceSahi, audienceTotal);
  const gaps = [];
  if (c === null || c < CERTIFIED.minCriticPct) gaps.push(`critics are at ${c ?? 0}% (needs ${CERTIFIED.minCriticPct}%)`);
  if (criticTotal < CERTIFIED.minCriticReviews) gaps.push(`only ${criticTotal} critic reviews (needs ${CERTIFIED.minCriticReviews})`);
  if (a === null || a < CERTIFIED.minAudiencePct) gaps.push(`audience is at ${a ?? 0}% (needs ${CERTIFIED.minAudiencePct}%)`);
  if (audienceTotal < CERTIFIED.minAudienceRatings) gaps.push(`only ${audienceTotal} audience ratings (needs ${CERTIFIED.minAudienceRatings})`);
  return "Not Certified Sahi: " + gaps.join("; ") + ".";
}
