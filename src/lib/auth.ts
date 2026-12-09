import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { userById, type User } from "@/lib/store";

export const SESSION_COOKIE = "vs_session";
const SESSION_DAYS = 30;

/** Secret for HMAC-signed session cookies. Prefer SESSION_SECRET env in production. */
function sessionSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    process.env.VERCEL_GIT_COMMIT_SHA ||
    "vedic-samay-local-dev-secret-change-me"
  );
}

function sign(payload: string): string {
  return createHmac("sha256", sessionSecret()).update(payload).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return timingSafeEqual(ba, bb);
}

/**
 * Cookie value format: userId.expiresAtUnix.signature
 * No server-side session table required — works across Vercel instances.
 */
export async function createSession(userId: string): Promise<string> {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_DAYS * 86_400;
  const payload = `${userId}.${expiresAt}`;
  const signature = sign(payload);
  return `${payload}.${signature}`;
}

export function setSessionCookie(token: string): void {
  void token;
}

function parseSessionToken(token: string): { userId: string; expiresAt: number } | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [userId, expiresStr, signature] = parts;
  if (!userId || !expiresStr || !signature) return null;
  const expiresAt = Number(expiresStr);
  if (!Number.isFinite(expiresAt)) return null;
  const expected = sign(`${userId}.${expiresStr}`);
  if (!safeEqual(signature, expected)) return null;
  if (expiresAt * 1000 < Date.now()) return null;
  return { userId, expiresAt };
}

export async function currentUser(): Promise<User | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const parsed = parseSessionToken(token);
  if (!parsed) return null;
  return userById(parsed.userId) ?? null;
}

export async function requireUser(): Promise<User> {
  const user = await currentUser();
  if (!user) redirect("/login");
  return user;
}

export async function destroySession(_token: string | undefined): Promise<void> {
  // Stateless signed cookie — nothing to revoke server-side.
  void _token;
}
