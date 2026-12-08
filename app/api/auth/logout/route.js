import { NextResponse } from "next/server";
import { ensureSchema } from "@/lib/db";
import { checkOrigin, destroySession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req) {
  if (!(await checkOrigin(req))) return NextResponse.json({ error: "Bad request." }, { status: 403 });
  let sql = null;
  try { sql = await ensureSchema(); } catch {}
  await destroySession(sql);
  return NextResponse.json({ ok: true });
}
