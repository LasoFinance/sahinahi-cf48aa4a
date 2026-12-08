import { NextResponse } from "next/server";
import { getTitle } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export async function GET(_req, { params }) {
  const { slug } = await params;
  const t = await getTitle(slug);
  if (!t) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const { synopsis, popularity, trending, ...rest } = t;
  return NextResponse.json(rest, { headers: { "Cache-Control": "public, s-maxage=5, stale-while-revalidate=5" } });
}
