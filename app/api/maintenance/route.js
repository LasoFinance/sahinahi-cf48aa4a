import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { ensureSchema } from "@/lib/db";

export const dynamic = "force-dynamic";

// Agent-only: removes test accounts (username prefix zz_test_) and their ratings.
export async function DELETE(req) {
  const expected = process.env.MAINT_TOKEN_SHA256 || "";
  const token = (req.headers.get("authorization") || "").replace(/^Bearer /, "");
  const got = crypto.createHash("sha256").update(token).digest("hex");
  if (!token || expected.length !== 64 || !crypto.timingSafeEqual(Buffer.from(got), Buffer.from(expected))) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const sql = await ensureSchema();
  const rows = await sql`DELETE FROM users WHERE username LIKE 'zz\_test\_%' RETURNING id`;
  await sql`DELETE FROM sessions WHERE expires_at < now()`;
  await sql`DELETE FROM login_attempts WHERE at < now() - interval '1 day'`;
  return NextResponse.json({ ok: true, deletedUsers: rows.length });
}
