import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

export type LibraryEntry = {
  slug: string;
  url: string;
  kind: "article" | "collection" | "home";
  discipline: string;
  title: string;
  description: string;
  excerpt: string;
  date: string;
  tags: string[];
  hero: string;
  words: number;
  minutes: number;
};

type LibraryIndex = {
  generatedAt: string;
  source: string;
  entries: LibraryEntry[];
  collections: { slug: string; title: string; count: number | null; description: string }[];
};

const DATA = join(process.cwd(), "data", "library");
let cachedIndex: LibraryIndex | null = null;
const bodyCache = new Map<string, string>();

export function libraryIndex(): LibraryIndex {
  if (cachedIndex) return cachedIndex;
  const file = join(DATA, "index.json");
  if (!existsSync(file)) {
    cachedIndex = { generatedAt: "", source: "", entries: [], collections: [] };
    return cachedIndex;
  }
  cachedIndex = JSON.parse(readFileSync(file, "utf8")) as LibraryIndex;
  return cachedIndex;
}

export function allEntries(): LibraryEntry[] {
  return libraryIndex().entries;
}

export function articles(): LibraryEntry[] {
  return allEntries().filter((entry) => entry.kind === "article" && entry.slug !== "home");
}

export function collections() {
  return libraryIndex().collections;
}

export function getEntry(slug: string): LibraryEntry | undefined {
  return allEntries().find((entry) => entry.slug === slug);
}

export function getBody(slug: string): string {
  const cached = bodyCache.get(slug);
  if (cached) return cached;
  const file = join(DATA, `${slug}.json`);
  if (!existsSync(file)) return "";
  const parsed = JSON.parse(readFileSync(file, "utf8")) as { html?: string };
  const html = parsed.html ?? "";
  bodyCache.set(slug, html);
  return html;
}

export function byDiscipline(discipline: string): LibraryEntry[] {
  const tags = DISCIPLINE_TAGS[discipline] ?? [discipline];
  return articles()
    .filter((entry) => entry.discipline === discipline || entry.tags.some((tag) => tags.includes(tag)))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

const DISCIPLINE_TAGS: Record<string, string[]> = {
  astrology: ["astrology", "planets", "nakshatra", "stars", "zodiac", "houses", "stellar-astrology", "transits", "dasha"],
  palmistry: ["palmistry", "hand", "mounts"],
  numerology: ["numerlogy", "numerology", "numbers", "lo-shou-grid", "name-numerology"],
  vastu: ["vastu", "vaastu", "vaastu-basic", "vastu-devata", "feng-shui"],
  devotional: ["devotional", "mantra", "stotram", "bhakti", "deities"],
  pooja: ["pooja", "puja", "ritual", "remedies"],
  writings: ["writings", "mythology", "essays", "about-us"],
};

export function byTag(tag: string): LibraryEntry[] {
  const slug = tag.replace(/^tag-/, "");
  return articles().filter((entry) => entry.tags.includes(slug) || entry.slug.startsWith(`tag-${slug}`));
}

export function latest(count = 9): LibraryEntry[] {
  return [...articles()]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, count);
}

export function related(entry: LibraryEntry, count = 4): LibraryEntry[] {
  const pool = articles().filter((other) => other.slug !== entry.slug);
  const scored = pool.map((other) => {
    const tagScore = other.tags.filter((tag) => entry.tags.includes(tag)).length * 3;
    const disciplineScore = other.discipline === entry.discipline ? 2 : 0;
    return { other, score: tagScore + disciplineScore };
  });
  return scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map((item) => item.other);
}

const STOP = new Set(["the", "and", "for", "with", "that", "this", "from", "are", "was", "you", "your", "not", "but", "his", "her", "they", "them", "have", "has", "had", "will", "would", "what", "when", "which", "how", "who", "about", "into", "than", "then", "there", "their", "its", "our"]);

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097F ]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP.has(word));
}

export type SearchHit = { entry: LibraryEntry; score: number; snippet: string };

export function search(query: string, limit = 24): SearchHit[] {
  const terms = tokens(query);
  if (!terms.length) return [];
  const hits: SearchHit[] = [];
  for (const entry of articles()) {
    const title = entry.title.toLowerCase();
    const excerpt = entry.excerpt.toLowerCase();
    let score = 0;
    for (const term of terms) {
      if (title.includes(term)) score += 8;
      else if (entry.tags.some((tag) => tag.includes(term))) score += 4;
      if (excerpt.includes(term)) score += 3;
    }
    if (score === 0) {
      const body = getBody(entry.slug).toLowerCase();
      let snippet = "";
      for (const term of terms) {
        const at = body.indexOf(term);
        if (at >= 0) {
          score += 2;
          snippet = body.slice(Math.max(0, at - 90), at + 120).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
          break;
        }
      }
      if (score === 0) continue;
      hits.push({ entry, score, snippet: snippet || entry.excerpt });
      continue;
    }
    hits.push({ entry, score, snippet: entry.excerpt });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}

export function disciplines() {
  const labels: Record<string, string> = {
    astrology: "Astrology",
    palmistry: "Palmistry",
    numerology: "Numerology",
    vastu: "Vāstu",
    devotional: "Devotional",
    pooja: "Pooja",
    writings: "Writings",
  };
  return Object.keys(labels).map((key) => ({ key, label: labels[key], count: byDiscipline(key).length }));
}

export function libraryStats() {
  const entries = articles();
  return {
    entries: entries.length,
    collections: collections().length,
    disciplines: new Set(entries.map((entry) => entry.discipline)).size,
    words: entries.reduce((sum, entry) => sum + (entry.words || 0), 0),
  };
}

export function keywordContext(query: string, limit = 3): { title: string; slug: string; excerpt: string }[] {
  return search(query, limit).map((hit) => ({ title: hit.entry.title, slug: hit.entry.slug, excerpt: hit.snippet.replace(/<[^>]+>/g, "").slice(0, 400) }));
}
