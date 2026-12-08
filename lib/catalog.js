import { TITLES } from "@/data/titles";
import { POSTERS } from "@/data/posters";
import { ensureSchema } from "./db";
import { sahiPct, isCertified, certifiedGap, verdictOf, trendingScore } from "./scores";

// Live audience aggregates from the database, keyed by slug.
async function audienceAggregates() {
  try {
    const sql = await ensureSchema();
    if (!sql) return {};
    const rows = await sql`SELECT slug,
        count(*)::int AS total,
        count(*) FILTER (WHERE verdict = 'sahi')::int AS sahi,
        count(*) FILTER (WHERE updated_at > now() - interval '7 days')::int AS recent
      FROM ratings GROUP BY slug`;
    return Object.fromEntries(rows.map((r) => [r.slug, r]));
  } catch {
    return {};
  }
}

export function decorate(t, agg = {}) {
  const [criticTotal, criticSahi] = t.critic;
  const audienceTotal = t.audienceSeed[0] + (agg.total || 0);
  const audienceSahi = t.audienceSeed[1] + (agg.sahi || 0);
  const criticPct = sahiPct(criticSahi, criticTotal);
  const audiencePct = sahiPct(audienceSahi, audienceTotal);
  return {
    ...t,
    poster: POSTERS[t.slug] || null,
    year: t.released.slice(0, 4),
    criticTotal, criticSahi, criticPct, criticVerdict: verdictOf(criticPct),
    audienceTotal, audienceSahi, audiencePct, audienceVerdict: verdictOf(audiencePct),
    userRatings: agg.total || 0,
    certified: isCertified({ criticSahi, criticTotal, audienceSahi, audienceTotal }),
    certifiedGap: certifiedGap({ criticSahi, criticTotal, audienceSahi, audienceTotal }),
    trending: trendingScore(t, agg.recent || 0),
  };
}

export async function getCatalog() {
  const aggs = await audienceAggregates();
  return TITLES.map((t) => decorate(t, aggs[t.slug]));
}

export async function getTitle(slug) {
  const t = TITLES.find((x) => x.slug === slug);
  if (!t) return null;
  const aggs = await audienceAggregates();
  return decorate(t, aggs[slug]);
}

export async function getUserReviews(slug, limit = 30) {
  try {
    const sql = await ensureSchema();
    if (!sql) return [];
    return await sql`SELECT r.verdict, r.review, r.updated_at, u.username
      FROM ratings r JOIN users u ON u.id = r.user_id
      WHERE r.slug = ${slug} ORDER BY r.updated_at DESC LIMIT ${limit}`;
  } catch {
    return [];
  }
}

export async function getMyRating(userId, slug) {
  if (!userId) return null;
  const sql = await ensureSchema();
  const rows = await sql`SELECT verdict, review FROM ratings WHERE user_id = ${userId} AND slug = ${slug}`;
  return rows[0] || null;
}

export const ALL_GENRES = [...new Set(TITLES.flatMap((t) => t.genres))].sort();
