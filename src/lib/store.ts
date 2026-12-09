import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { hashPassword, newSalt } from "@/lib/password";

export type Settings = {
  language: "en" | "hi";
  theme: "light" | "dark";
  chartStyle: "north" | "south";
  chartDivision: "d1" | "d9";
  ayanamsa: "lahiri" | "kp" | "raman";
  textSize: "sm" | "md" | "lg";
  notifyOnAnswer: boolean;
  appLock: boolean;
  widgets: boolean;
  emailDigest: boolean;
};

export const defaultSettings: Settings = {
  language: "en",
  theme: "light",
  chartStyle: "north",
  chartDivision: "d1",
  ayanamsa: "lahiri",
  textSize: "md",
  notifyOnAnswer: true,
  appLock: false,
  widgets: true,
  emailDigest: false,
};

export type Place = { name: string; latitude: number; longitude: number; timeZone: string };

export type User = {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  salt: string;
  role: "seeker" | "practitioner" | "consultant";
  createdAt: string;
  settings: Settings;
};

export type Profile = {
  id: string;
  userId: string;
  name: string;
  dateOfBirth: string;
  timeOfBirth: string;
  place: Place;
  gender?: string;
  isDefault?: boolean;
  createdAt: string;
};

export type SavedChart = {
  id: string;
  userId: string;
  profileId: string;
  label: string;
  style: "north" | "south";
  division: "d1" | "d9";
  ayanamsa: "lahiri" | "kp" | "raman";
  createdAt: string;
};

export type HistoryEntry = {
  id: string;
  userId: string;
  kind: string;
  title: string;
  detail: string;
  credits: number;
  createdAt: string;
};

export type LedgerEntry = {
  id: string;
  userId: string;
  type: "grant" | "purchase" | "consume";
  units: number;
  reason: string;
  createdAt: string;
};

export type Note = { id: string; userId: string; slug: string; body: string; createdAt: string };

export type Session = { token: string; userId: string; expiresAt: string };

export type Db = {
  users: User[];
  profiles: Profile[];
  charts: SavedChart[];
  history: HistoryEntry[];
  ledger: LedgerEntry[];
  notes: Note[];
  sessions: Session[];
};

/**
 * On Vercel / AWS Lambda the deployment filesystem is read-only except /tmp.
 * Locally we keep the original data/store path so the project stays offline-first.
 */
function resolveStoreDir(): string {
  const isServerless =
    Boolean(process.env.VERCEL) ||
    Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME) ||
    Boolean(process.env.VERCEL_ENV);
  if (isServerless) {
    return join("/tmp", "vedic-samay-store");
  }
  return join(process.cwd(), "data", "store");
}

const DIR = resolveStoreDir();
const FILE = join(DIR, "db.json");

const emptyDb: Db = { users: [], profiles: [], charts: [], history: [], ledger: [], notes: [], sessions: [] };

function seed(db: Db): Db {
  if (db.users.length) return db;
  const salt = newSalt();
  const user: User = {
    id: crypto.randomUUID(),
    email: "demo@vedic.local",
    name: "Demo Seeker",
    salt,
    passwordHash: hashPassword("demo1234", salt),
    role: "seeker",
    createdAt: new Date().toISOString(),
    settings: { ...defaultSettings },
  };
  const profile: Profile = {
    id: crypto.randomUUID(),
    userId: user.id,
    name: "Demo Chart",
    dateOfBirth: "1980-10-02",
    timeOfBirth: "14:40:00",
    place: { name: "Mumbai, India", latitude: 19.0959, longitude: 72.8403, timeZone: "Asia/Kolkata" },
    gender: "other",
    isDefault: true,
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  db.profiles.push(profile);
  db.ledger.push({
    id: crypto.randomUUID(),
    userId: user.id,
    type: "grant",
    units: 100000,
    reason: "Unlimited practice credits",
    createdAt: new Date().toISOString(),
  });
  return db;
}

export function readDb(): Db {
  if (!existsSync(DIR)) mkdirSync(DIR, { recursive: true });
  let db: Db;
  if (!existsSync(FILE)) {
    db = seed(structuredClone(emptyDb));
    writeFileSync(FILE, JSON.stringify(db, null, 2), "utf8");
    return db;
  }
  try {
    db = JSON.parse(readFileSync(FILE, "utf8")) as Db;
  } catch {
    db = structuredClone(emptyDb);
  }
  for (const key of Object.keys(emptyDb) as (keyof Db)[]) {
    if (!Array.isArray(db[key])) (db as unknown as Record<string, unknown>)[key] = [];
  }
  const seeded = seed(db);
  return seeded;
}

export function saveDb(db: Db): void {
  if (!existsSync(DIR)) mkdirSync(DIR, { recursive: true });
  writeFileSync(FILE, JSON.stringify(db, null, 2), "utf8");
}

let chain: Promise<unknown> = Promise.resolve();

export function mutate<T>(fn: (db: Db) => T): Promise<T> {
  const run = chain.then(() => {
    const db = readDb();
    const result = fn(db);
    saveDb(db);
    return result;
  });
  chain = run.catch(() => undefined);
  return run as Promise<T>;
}

export function userById(id: string): User | undefined {
  return readDb().users.find((user) => user.id === id);
}

export function userByEmail(email: string): User | undefined {
  const needle = email.trim().toLowerCase();
  return readDb().users.find((user) => user.email.toLowerCase() === needle);
}

export function balanceOf(userId: string): number {
  return readDb()
    .ledger.filter((entry) => entry.userId === userId)
    .reduce((sum, entry) => sum + entry.units, 0);
}

export function ledgerOf(userId: string): LedgerEntry[] {
  return readDb()
    .ledger.filter((entry) => entry.userId === userId)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export function profilesOf(userId: string): Profile[] {
  return readDb().profiles.filter((profile) => profile.userId === userId);
}

export function profileById(userId: string, id: string): Profile | undefined {
  return readDb().profiles.find((profile) => profile.userId === userId && profile.id === id);
}

export function historyOf(userId: string, limit = 100): HistoryEntry[] {
  return readDb()
    .history.filter((entry) => entry.userId === userId)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .slice(0, limit);
}

export function chartsOf(userId: string): SavedChart[] {
  return readDb()
    .charts.filter((chart) => chart.userId === userId)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export function notesOf(userId: string): Note[] {
  return readDb()
    .notes.filter((note) => note.userId === userId)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export const HISTORY_FREE_KINDS = new Set([
  "panchang",
  "muhurat",
  "numerology",
  "chart",
  "dasha",
  "kp",
  "prashna",
  "daycast",
  "nakshatra",
]);
