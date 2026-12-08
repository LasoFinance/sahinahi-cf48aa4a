import { NextResponse } from "next/server";
import { ensureSchema } from "@/lib/db";
import { checkOrigin, verifyPassword, createSession, tooManyAttempts, recordAttempt, clientIp } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req) {
  if (!(await checkOrigin(req))) return NextResponse.json({ error: "Bad request." }, { status: 403 });
  let body;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Bad request." }, { status: 400 }); }
  const username = String(body.username || "").trim().toLowerCase();
  const password = String(body.password || "");
  try {
    const sql = await ensureSchema();
    if (!sql) return NextResponse.json({ error: "Accounts are offline right now." }, { status: 503 });
    const ip = await clientIp();
    if ((await tooManyAttempts(sql, "login:" + ip, 8, 15)) || (await tooManyAttempts(sql, "login-user:" + username, 8, 15))) {
      return NextResponse.json({ error: "Too many tries. Wait 15 minutes." }, { status: 429 });
    }
    const rows = await sql`SELECT id, pw_hash FROM users WHERE username = ${username}`;
    if (!rows.length || !verifyPassword(password, rows[0].pw_hash)) {
      await recordAttempt(sql, "login:" + ip);
      await recordAttempt(sql, "login-user:" + username);
      return NextResponse.json({ error: "Wrong username or password." }, { status: 401 });
    }
    await createSession(sql, rows[0].id);
    return NextResponse.json({ ok: true, username });
  } catch {
    return NextResponse.json({ error: "Something went wrong. Try again." }, { status: 500 });
  }
}
