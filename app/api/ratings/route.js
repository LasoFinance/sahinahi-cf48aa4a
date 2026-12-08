import { NextResponse } from "next/server";
import { ensureSchema } from "@/lib/db";
import { checkOrigin, currentUser } from "@/lib/auth";
import { getTitle } from "@/lib/catalog";
import { TITLES } from "@/data/titles";

export const dynamic = "force-dynamic";

export async function POST(req) {
  if (!(await checkOrigin(req))) return NextResponse.json({ error: "Bad request." }, { status: 403 });
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Sign in to rate." }, { status: 401 });
  let body;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Bad request." }, { status: 400 }); }
  const slug = String(body.slug || "");
  const verdict = body.verdict;
  const review = String(body.review || "").trim();
  if (!TITLES.some((t) => t.slug === slug)) return NextResponse.json({ error: "Unknown title." }, { status: 404 });
  if (verdict !== "sahi" && verdict !== "nahi") return NextResponse.json({ error: "Pick Sahi or Nahi." }, { status: 400 });
  if (review.length > 280) return NextResponse.json({ error: "Keep the review under 280 characters." }, { status: 400 });
  try {
    const sql = await ensureSchema();
    await sql`INSERT INTO ratings (user_id, slug, verdict, review) VALUES (${user.id}, ${slug}, ${verdict}, ${review})
      ON CONFLICT (user_id, slug) DO UPDATE SET verdict = EXCLUDED.verdict, review = EXCLUDED.review, updated_at = now()`;
    const t = await getTitle(slug);
    return NextResponse.json({
      ok: true,
      audiencePct: t.audiencePct, audienceTotal: t.audienceTotal, audienceSahi: t.audienceSahi,
      certified: t.certified,
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Could not save. Try again." }, { status: 500 });
  }
}
