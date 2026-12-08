import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { ensureSchema } from "./db";

const COOKIE = "sn_session";
const SESSION_DAYS = 14;

export function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const h = crypto.scryptSync(pw, salt, 64);
  return `s1$${salt.toString("hex")}$${h.toString("hex")}`;
}

export function verifyPassword(pw, stored) {
  const [v, saltHex, hashHex] = String(stored).split("$");
  if (v !== "s1" || !saltHex || !hashHex) return false;
  const h = crypto.scryptSync(pw, Buffer.from(saltHex, "hex"), 64);
  const expected = Buffer.from(hashHex, "hex");
  return expected.length === h.length && crypto.timingSafeEqual(h, expected);
}

const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");

export function validUsername(u) {
  return typeof u === "string" && /^[a-z0-9_]{3,24}$/.test(u);
}

export async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
}

// Same-origin JSON check for every state-changing route.
export async function checkOrigin(req) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host) return false;
  try { if (new URL(origin).host !== host) return false; } catch { return false; }
  return (req.headers.get("content-type") || "").includes("application/json");
}

export async function tooManyAttempts(sql, key, limit, minutes) {
  const [{ n }] = await sql`SELECT count(*)::int AS n FROM login_attempts
    WHERE key = ${key} AND at > now() - (${minutes} || ' minutes')::interval`;
  return n >= limit;
}

export async function recordAttempt(sql, key) {
  await sql`INSERT INTO login_attempts (key) VALUES (${key})`;
}

export async function createSession(sql, userId) {
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_DAYS * 86400000);
  await sql`INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (${sha(token)}, ${userId}, ${expires})`;
  const jar = await cookies();
  jar.set(COOKIE, token, { httpOnly: true, secure: true, sameSite: "lax", path: "/", expires });
}

export async function destroySession(sql) {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token && sql) await sql`DELETE FROM sessions WHERE token_hash = ${sha(token)}`;
  jar.delete(COOKIE);
}

export async function currentUser() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  let sql;
  try { sql = await ensureSchema(); } catch { return null; }
  if (!sql) return null;
  const rows = await sql`SELECT u.id, u.username FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ${sha(token)} AND s.expires_at > now()`;
  return rows[0] || null;
}
