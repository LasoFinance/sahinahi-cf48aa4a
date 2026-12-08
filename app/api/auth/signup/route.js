import { NextResponse } from "next/server";
import { ensureSchema } from "@/lib/db";
import { checkOrigin, validUsername, hashPassword, createSession, tooManyAttempts, recordAttempt, clientIp } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req) {
  if (!(await checkOrigin(req))) return NextResponse.json({ error: "Bad request." }, { status: 403 });
  let body;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Bad request." }, { status: 400 }); }
  const username = String(body.username || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!validUsername(username)) return NextResponse.json({ error: "Username: 3 to 24 lowercase letters, digits or _." }, { status: 400 });
  if (password.length < 10) return NextResponse.json({ error: "Password needs at least 10 characters." }, { status: 400 });
  try {
    const sql = await ensureSchema();
    if (!sql) return NextResponse.json({ error: "Accounts are offline right now." }, { status: 503 });
    const ip = await clientIp();
    if (await tooManyAttempts(sql, "signup:" + ip, 10, 60)) return NextResponse.json({ error: "Too many sign-ups from here. Try later." }, { status: 429 });
    await recordAttempt(sql, "signup:" + ip);
    const rows = await sql`INSERT INTO users (username, pw_hash) VALUES (${username}, ${hashPassword(password)})
      ON CONFLICT (username) DO NOTHING RETURNING id`;
    if (!rows.length) return NextResponse.json({ error: "That username is taken." }, { status: 409 });
    await createSession(sql, rows[0].id);
    return NextResponse.json({ ok: true, username });
  } catch {
    return NextResponse.json({ error: "Something went wrong. Try again." }, { status: 500 });
  }
}
