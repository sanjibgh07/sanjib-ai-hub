import raw from "../../data/catalog.json";

export type Card = {
  key: string;
  name: string;
  subtitle: string;
  tagline: string;
  description: string;
  icon: string;
  tags: string[];
  note: string;
  credits: number | null;
  bestFor: string;
  requiresChart: boolean;
  requiresDob: boolean;
  requiresImage: boolean;
  requiresFace: boolean;
  audiences: string[];
  soon?: boolean;
};

export type CardSection = { key: string; label: string; icon: string; cards: Card[]; soon: Card[] };

export type Report = {
  id: number | null;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  icon: string;
  category: string;
  credits: number;
  badge: string;
  sampleUrl: string;
  audiences: string[];
  soon: boolean;
};

export type Program = {
  slug: string;
  title: string;
  description: string;
  icon: string;
  courses: number;
  lessons: number;
  quizzes: number;
  freeCourses: number;
  unlockMin: number | null;
  unlockMax: number | null;
  tiers: string[];
};

export type AppEntry = { key?: string; name: string; tagline?: string; description?: string; icon?: string; href?: string; soon: boolean };

type Catalog = {
  generatedAt: string;
  source: string;
  sections: CardSection[];
  reports: { live: Report[]; soon: Report[] };
  learn: { totals: { programs?: number; courses?: number; lessons?: number; quizzes?: number; certifications?: number }; programs: Program[] };
  apps: AppEntry[];
  packs: { credits: number; label: string; price: number | null }[];
};

export const catalog = raw as unknown as Catalog;
export const sections = catalog.sections;
export const cards = sections.flatMap((section) => section.cards);
export const upcomingCards = sections.flatMap((section) => section.soon);
export const reportsLive = catalog.reports.live;
export const reportsSoon = catalog.reports.soon;
export const allReports = [...reportsLive, ...reportsSoon];
export const programs = catalog.learn.programs;
export const learnTotals = catalog.learn.totals;
export const apps = catalog.apps;
export const packs = catalog.packs;

export function findCard(key: string): Card | undefined {
  return [...cards, ...upcomingCards].find((card) => card.key === key);
}

export function findReport(slug: string): Report | undefined {
  return allReports.find((report) => report.slug === slug);
}

export function findProgram(slug: string): Program | undefined {
  return programs.find((program) => program.slug === slug);
}

export const reportCategories = Array.from(new Set(reportsLive.map((report) => report.category)));

export const CREDIT_COSTS = {
  muhurat: 0,
  panchang: 0,
  numerology: 0,
  chart: 0,
  dasha: 0,
  kp: 0,
  prashna: 0,
  milan: 1,
  btr: 15,
  vastu: 1,
  daycast: 0,
} as const;
