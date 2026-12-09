// Generates data/catalog.json from the public /api/showcase endpoint.
// Public product metadata only: names, slugs, descriptions, credit prices,
// input requirements. No private data, no keys.
import { writeFileSync } from "node:fs";

const res = await fetch("https://myday.vedajyoti.org/api/showcase", {
  headers: { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" },
});
if (!res.ok) throw new Error("showcase fetch failed: " + res.status);
const raw = await res.json();

const creditsFromNote = (note) => {
  if (!note) return 0;
  const m = String(note).match(/(\d+)\s*Credit/i);
  if (m) return Number(m[1]);
  if (/free/i.test(note)) return 0;
  return null;
};

const sections = (raw.sections ?? []).map((s) => ({
  key: s.key,
  label: s.label,
  icon: s.icon ?? "",
  cards: (s.live ?? []).map((c) => ({
    key: c.key,
    name: c.name,
    subtitle: c.subtitle ?? "",
    tagline: c.tagline ?? "",
    description: c.description ?? "",
    icon: c.icon ?? "",
    tags: c.tags ?? [],
    note: c.note ?? "",
    credits: creditsFromNote(c.note),
    bestFor: c.best_for ?? "",
    requiresChart: !!c.requires_chart,
    requiresDob: !!c.requires_dob,
    requiresImage: !!c.requires_image,
    requiresFace: !!c.requires_face,
    audiences: c.audiences ?? [],
    soon: false,
  })),
  soon: (s.soon ?? []).map((c) => ({
    key: c.key ?? c.name,
    name: c.name,
    description: c.description ?? "",
    icon: c.icon ?? "",
    soon: true,
  })),
}));

const norm = (r, soon) => ({
  id: r.id ?? null,
  name: r.name,
  slug: r.slug ?? "",
  tagline: r.tagline ?? "",
  description: r.description ?? "",
  icon: r.icon ?? "",
  category: r.category ?? "other",
  credits: r.credits ?? 0,
  badge: r.badge_text ?? "",
  sampleUrl: r.sample_url ?? "",
  audiences: r.audiences ?? [],
  soon,
});

const reports = {
  live: (raw.reports?.live ?? []).map((r) => norm(r, false)),
  soon: (raw.reports?.soon ?? []).map((r) => norm(r, true)),
};

const programs = (raw.learn?.programs ?? []).map((p) => ({
  slug: p.slug,
  title: p.title,
  description: p.description ?? "",
  icon: p.icon ?? "",
  courses: p.courses ?? 0,
  lessons: p.lessons ?? 0,
  quizzes: p.quizzes ?? 0,
  freeCourses: p.free_courses ?? 0,
  unlockMin: p.unlock_min ?? null,
  unlockMax: p.unlock_max ?? null,
  tiers: p.tiers ?? [],
}));

const apps = [
  ...(raw.apps?.live ?? []).map((a) => ({ ...a, soon: false })),
  ...(raw.apps?.soon ?? []).map((a) => ({ ...a, soon: true })),
];

const catalog = {
  generatedAt: new Date().toISOString(),
  source: "https://myday.vedajyoti.org/api/showcase",
  sections,
  reports,
  learn: { totals: raw.learn?.totals ?? {}, programs },
  apps,
  packs: [
    { credits: 5, label: "Starter", price: null },
    { credits: 20, label: "Reader", price: null },
    { credits: 50, label: "Practitioner", price: null },
  ],
};

writeFileSync(new URL("../data/catalog.json", import.meta.url), JSON.stringify(catalog, null, 2));
console.log(
  "cards", sections.reduce((n, s) => n + s.cards.length, 0),
  "reports", reports.live.length, "+", reports.soon.length,
  "programs", programs.length,
  "apps", apps.length,
);
