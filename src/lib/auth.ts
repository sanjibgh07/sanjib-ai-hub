import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { mutate, readDb, userById, type User } from "@/lib/store";
import { newToken } from "@/lib/password";

export const SESSION_COOKIE = "vs_session";
const SESSION_DAYS = 30;

export async function createSession(userId: string): Promise<string> {
  const token = newToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000).toISOString();
  await mutate((db) => {
    db.sessions = db.sessions.filter((session) => new Date(session.expiresAt).getTime() > Date.now());
    db.sessions.push({ token, userId, expiresAt });
  });
  return token;
}

export function setSessionCookie(token: string): void {
  // cookies().set is only valid in Server Actions and Route Handlers.
  // Callers that run in those contexts use this helper; see actions.ts.
  void token;
}

export async function currentUser(): Promise<User | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = readDb();
  const session = db.sessions.find((item) => item.token === token);
  if (!session) return null;
  if (new Date(session.expiresAt).getTime() < Date.now()) return null;
  return userById(session.userId) ?? null;
}

export async function requireUser(): Promise<User> {
  const user = await currentUser();
  if (!user) redirect("/login");
  return user;
}

export async function destroySession(token: string | undefined): Promise<void> {
  if (!token) return;
  await mutate((db) => {
    db.sessions = db.sessions.filter((item) => item.token !== token);
  });
}
