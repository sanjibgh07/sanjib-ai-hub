import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { GeneratedReport } from "@/lib/reports/generate";

export type StoredReport = {
  id: string;
  userId: string;
  slug: string;
  title: string;
  profileName: string;
  partnerName?: string;
  createdAt: string;
  report: GeneratedReport;
};

const DIR = join(process.cwd(), "data", "store", "reports");

export function saveStoredReport(record: StoredReport): void {
  if (!existsSync(DIR)) mkdirSync(DIR, { recursive: true });
  writeFileSync(join(DIR, `${record.id}.json`), JSON.stringify(record, null, 2), "utf8");
}

export function loadStoredReport(id: string): StoredReport | null {
  if (!/^[a-z0-9-]{8,64}$/i.test(id)) return null;
  const file = join(DIR, `${id}.json`);
  if (!existsSync(file)) return null;
  try {
    return JSON.parse(readFileSync(file, "utf8")) as StoredReport;
  } catch {
    return null;
  }
}

export function storedReportsFor(userId: string): StoredReport[] {
  if (!existsSync(DIR)) return [];
  const records: StoredReport[] = [];
  for (const file of readdirSync(DIR)) {
    if (!file.endsWith(".json")) continue;
    try {
      const parsed = JSON.parse(readFileSync(join(DIR, file), "utf8")) as StoredReport;
      if (parsed.userId === userId) records.push(parsed);
    } catch {
      // skip unreadable record
    }
  }
  return records.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}
