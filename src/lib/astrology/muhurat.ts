// Personal rule-set v1 for Muhurat Finder and Pancha Pakshi.
// Rule sources in docs/CLONE_SPEC.md and the local public-library mirror.
// These are our own implementation of published classical rules, not the
// proprietary engine of any hosted service.

import * as Astronomy from "astronomy-engine";
import type { BirthPlace, BirthProfile } from "@/lib/astrology/domain";

export type MuhuratEventType =
  | "marriage" | "engagement" | "naming" | "thread-ceremony" | "mundan"
  | "annaprashan" | "griha-pravesh" | "property" | "vehicle"
  | "business-opening" | "job-joining" | "investment"
  | "education" | "foreign-travel" | "surgery" | "court";

export type Window = { start: string; end: string };
export type InauspiciousWindow = Window & { kind: "rahuKaal" | "gulikaKaal" | "yamaganda" };
export type HoraWindow = Window & { lord: string };
export type AbhijitWindow = Window & { contested: boolean; contestedBy: string | null };
export type MuhuratWindow = Window & {
  index: number;
  favourable: boolean;
  reasons: string[];
  pakshiStrength: number | null;
};
export type PakshiWindow = Window & {
  bird: string;
  mainActivity: string;
  subActivity: string;
  strength: number;
  rating: string;
};
export type MuhuratDay = {
  date: string;
  place: BirthPlace;
  sunrise: string | null;
  sunset: string | null;
  nextSunrise: string | null;
  paksha: "waxing" | "waning";
  tithi: number;
  tithiEnd: string | null;
  nakshatra: number;
  nakshatraEnd: string | null;
  yoga: number;
  yogaEnd: string | null;
  karana: number;
  karanaEnd: string | null;
  inauspicious: InauspiciousWindow[];
  abhijit: AbhijitWindow | null;
  hora: HoraWindow[];
  windows: MuhuratWindow[];
  rulingBird: string;
  nightRulingBird: string;
  dyingBird: string;
  pakshi: PakshiWindow[];
};
export type MuhuratCandidate = {
  date: string;
  score: number;
  day: MuhuratDay;
  bestWindows: MuhuratWindow[];
};
export type MuhuratScan = {
  eventType: MuhuratEventType;
  place: BirthPlace;
  fromDate: string;
  daysScanned: number;
  ruleSet: string;
  candidates: MuhuratCandidate[];
};

const normalize = (v: number) => ((v % 360) + 360) % 360;
const BIRDS = ["Vulture", "Owl", "Crow", "Cock", "Peacock"] as const;
const ACTIVITIES = ["Ruling", "Eating", "Walking", "Sleeping", "Dying"] as const;
const ACTIVITY_WEIGHT = { Ruling: 1, Eating: 0.8, Walking: 0.6, Sleeping: 0.4, Dying: 0.2 } as const;
const ACTIVITY_UNITS = { Ruling: 8, Eating: 5, Walking: 6, Sleeping: 3, Dying: 2 } as const;
// Canonical waxing-Friday daylight grid from the public worked example.
const CANONICAL_YAMA = [0, 3, 4, 1, 2]; // daylight: indices into ACTIVITIES for Vulture
const CANONICAL_NIGHT = [0, 4, 2, 3, 1]; // night: inferred from the published worked example
const RAHU_SEGMENTS = [8, 2, 7, 5, 6, 4, 3];
const GULIKA_SEGMENTS = [5, 6, 4, 3, 2, 1, 7];
const YAMAGANDA_SEGMENTS = [4, 5, 3, 2, 1, 7, 6];
const DYING_WAXING = [1, 2, 3, 4, 0, 1, 0];
const DYING_WANING = [2, 1, 0, 4, 3, 4, 3];
const HORA_ORDER = ["Sun", "Venus", "Mercury", "Moon", "Saturn", "Jupiter", "Mars", "Rahu", "Ketu"];
const WEEKDAY_LORD = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];

type EventRule = { allowedTithis: number[]; allowedWeekdays: number[]; avoidBirthNakshatra: boolean; avoidBirthSign: boolean; note: string };
const EVENT_RULES: Record<MuhuratEventType, EventRule> = {
  marriage: { allowedTithis: [2, 3, 5, 7, 10, 11, 12, 13], allowedWeekdays: [1, 2, 3, 4, 5], avoidBirthNakshatra: true, avoidBirthSign: true, note: "Classical auspicious tithis; birth Moon sign and star avoided" },
  engagement: { allowedTithis: [2, 3, 5, 7, 10, 11, 13], allowedWeekdays: [1, 2, 3, 4, 5], avoidBirthNakshatra: true, avoidBirthSign: false, note: "Same family as marriage, lighter restrictions" },
  naming: { allowedTithis: [2, 3, 5, 7, 9, 10, 11, 13], allowedWeekdays: [0, 1, 2, 3, 4, 5], avoidBirthNakshatra: false, avoidBirthSign: false, note: "General auspicious tithis" },
  "thread-ceremony": { allowedTithis: [2, 3, 5, 7, 10, 11, 13], allowedWeekdays: [1, 2, 3, 4, 5], avoidBirthNakshatra: false, avoidBirthSign: false, note: "Education-facing tithis" },
  mundan: { allowedTithis: [3, 5, 7, 10, 11, 13], allowedWeekdays: [0, 2, 3, 4], avoidBirthNakshatra: false, avoidBirthSign: false, note: "General auspicious tithis" },
  annaprashan: { allowedTithis: [2, 3, 5, 7, 10, 11, 13], allowedWeekdays: [0, 1, 2, 3, 4, 5], avoidBirthNakshatra: false, avoidBirthSign: false, note: "First-food timing" },
  "griha-pravesh": { allowedTithis: [2, 3, 5, 7, 10, 11, 13], allowedWeekdays: [0, 1, 2, 4, 5], avoidBirthNakshatra: false, avoidBirthSign: false, note: "House entry; avoid Amavasya and Purnima" },
  property: { allowedTithis: [2, 3, 5, 7, 10, 11, 13], allowedWeekdays: [0, 1, 2, 4, 5], avoidBirthNakshatra: false, avoidBirthSign: false, note: "Property registration" },
  vehicle: { allowedTithis: [2, 3, 5, 7, 10, 11, 13], allowedWeekdays: [1, 2, 3, 4, 5], avoidBirthNakshatra: false, avoidBirthSign: false, note: "Vehicle purchase" },
  "business-opening": { allowedTithis: [2, 3, 5, 7, 10, 11, 13], allowedWeekdays: [1, 2, 3, 4, 5], avoidBirthNakshatra: false, avoidBirthSign: false, note: "New venture" },
  "job-joining": { allowedTithis: [2, 3, 5, 7, 10, 11, 13], allowedWeekdays: [1, 2, 3, 4, 5], avoidBirthNakshatra: false, avoidBirthSign: false, note: "Taking up service" },
  investment: { allowedTithis: [2, 3, 5, 10, 11, 13], allowedWeekdays: [1, 2, 3, 4, 5], avoidBirthNakshatra: false, avoidBirthSign: false, note: "Capital commitment" },
  education: { allowedTithis: [2, 3, 5, 7, 10, 11, 13], allowedWeekdays: [1, 2, 3, 4, 5], avoidBirthNakshatra: false, avoidBirthSign: false, note: "Admission and study start" },
  "foreign-travel": { allowedTithis: [2, 3, 5, 7, 10, 11, 13], allowedWeekdays: [1, 2, 3, 4, 5], avoidBirthNakshatra: false, avoidBirthSign: false, note: "Long travel" },
  surgery: { allowedTithis: [3, 5, 7, 10, 11], allowedWeekdays: [1, 2, 3, 4], avoidBirthNakshatra: true, avoidBirthSign: false, note: "Avoid Moon in the operated sign; check medical advice first" },
  court: { allowedTithis: [2, 3, 5, 10, 11], allowedWeekdays: [1, 2, 3, 4], avoidBirthNakshatra: false, avoidBirthSign: false, note: "Filing and hearings" },
};

function localClockToUtc(date: string, clock: string, timeZone: string): Date {
  const naive = new Date(`${date}T${clock.length === 5 ? `${clock}:00` : clock}Z`);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(naive);
  const v = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const rendered = Date.UTC(+v.year, +v.month - 1, +v.day, +v.hour, +v.minute, +v.second);
  return new Date(naive.getTime() - (rendered - naive.getTime()));
}

function ayanamsaAt(at: Date) {
  const years = at.getUTCFullYear() + at.getUTCMonth() / 12 - 2000;
  return 23.85675 + years * 0.013968;
}

function longitudes(at: Date) {
  const sun = normalize(Astronomy.Ecliptic(Astronomy.GeoVector("Sun" as Astronomy.Body, at, true)).elon);
  const moon = normalize(Astronomy.Ecliptic(Astronomy.GeoVector("Moon" as Astronomy.Body, at, true)).elon);
  return { sun, moon, offset: ayanamsaAt(at) };
}

function indices(at: Date) {
  const { sun, moon, offset } = longitudes(at);
  const phase = normalize(moon - sun);
  return {
    phase,
    tithi: Math.floor(phase / 12) + 1,
    nakshatra: Math.floor(normalize(moon - offset) / (360 / 27)) + 1,
    yoga: Math.floor(normalize(sun + moon - 2 * offset) / (360 / 27)) + 1,
    karana: Math.floor(phase / 6) + 1,
  };
}

function transition(at: Date, kind: "tithi" | "nakshatra" | "yoga" | "karana", maxHours = 36): string | null {
  const before = indices(at)[kind];
  let lo = at.getTime();
  let hi = lo + maxHours * 3600_000;
  if (indices(new Date(hi))[kind] === before) return null;
  for (let i = 0; i < 18; i++) {
    const mid = Math.floor((lo + hi) / 2);
    if (indices(new Date(mid))[kind] === before) lo = mid; else hi = mid;
  }
  return new Date(hi).toISOString();
}

function overlaps(a: Window, b: Window) {
  return new Date(a.start).getTime() < new Date(b.end).getTime() && new Date(b.start).getTime() < new Date(a.end).getTime();
}

function segmentWindow(sunrise: Date, sunset: Date, segment: number): Window {
  const step = (sunset.getTime() - sunrise.getTime()) / 8;
  const start = new Date(sunrise.getTime() + (segment - 1) * step);
  return { start: start.toISOString(), end: new Date(start.getTime() + step).toISOString() };
}

function pakshiBirdForNakshatra(nakshatra: number): number {
  if (nakshatra <= 5) return BIRDS.indexOf("Vulture");
  if (nakshatra <= 11) return BIRDS.indexOf("Owl");
  if (nakshatra <= 16) return BIRDS.indexOf("Crow");
  if (nakshatra <= 21) return BIRDS.indexOf("Cock");
  return BIRDS.indexOf("Peacock");
}

function activityIndexFor(bird: number, yama: number, delta: number, night: boolean) {
  const original = (bird - delta + 5) % 5;
  const canonical = night ? CANONICAL_NIGHT : CANONICAL_YAMA;
  return canonical[(yama + original) % 5];
}

function pakshiWindows(dayStart: Date, dayEnd: Date, dyingIndex: number, bird: number, night: boolean, paksha: "waxing" | "waning"): PakshiWindow[] {
  const delta = (dyingIndex - 1 + 5) % 5;
  const total = dayEnd.getTime() - dayStart.getTime();
  const yamaLength = total / 5;
  const multiplier = paksha === "waxing" ? (night ? 0.875 : 1.125) : (night ? 1.125 : 0.875);
  const overlay = bird === dyingIndex ? 0.5 : 1;
  const out: PakshiWindow[] = [];
  for (let yama = 0; yama < 5; yama++) {
    const yamaStart = dayStart.getTime() + yama * yamaLength;
    const activities = [0, 1, 2, 3, 4].map((b) => ACTIVITIES[activityIndexFor(b, yama, delta, night)]);
    const units = activities.reduce((sum, a) => sum + ACTIVITY_UNITS[a], 0);
    let offset = 0;
    for (let b = 0; b < 5; b++) {
      const main = activities[b];
      const sub = b === bird ? main : activities[b];
      const duration = (yamaLength * ACTIVITY_UNITS[main]) / units;
      const strength = Math.round(ACTIVITY_WEIGHT[main] * ACTIVITY_WEIGHT[sub] * multiplier * overlay * 1000) / 1000;
      out.push({
        start: new Date(yamaStart + offset).toISOString(),
        end: new Date(yamaStart + offset + duration).toISOString(),
        bird: BIRDS[b],
        mainActivity: main,
        subActivity: sub,
        strength,
        rating: rate(strength),
      });
      offset += duration;
    }
  }
  // Keep only the selected person's ten windows.
  return out.filter((w) => w.bird === BIRDS[bird]);
}

function rate(strength: number) {
  if (strength >= 0.9) return "Excellent";
  if (strength >= 0.7) return "Good";
  if (strength >= 0.5) return "Fair";
  if (strength >= 0.35) return "Average";
  if (strength >= 0.2) return "Inadequate";
  if (strength >= 0.1) return "Poor";
  return "Worst";
}

export function calculateMuhuratDay(date: string, place: BirthPlace, opts: { birthNakshatra?: number; withEndTimes?: boolean } = {}): MuhuratDay {
  const observer = new Astronomy.Observer(place.latitude, place.longitude, 0);
  const start = new Date(`${date}T00:00:00Z`);
  const sunrise = Astronomy.SearchRiseSet("Sun" as Astronomy.Body, observer, +1, start, 1)?.date ?? null;
  const sunset = Astronomy.SearchRiseSet("Sun" as Astronomy.Body, observer, -1, start, 1)?.date ?? null;
  const nextSunrise = sunrise ? (Astronomy.SearchRiseSet("Sun" as Astronomy.Body, observer, +1, new Date(sunrise.getTime() + 18 * 3600_000), 1)?.date ?? null) : null;
  if (!sunrise || !sunset || !nextSunrise) throw new Error("Sunrise or sunset unavailable for this date and place");

  const noon = localClockToUtc(date, "12:00", place.timeZone);
  const phase = indices(noon).phase;
  const paksha: "waxing" | "waning" = phase < 180 ? "waxing" : "waning";
  const atSunrise = indices(sunrise);
  const weekday = sunrise.getUTCDay();
  const dyingIndex = paksha === "waxing" ? DYING_WAXING[weekday] : DYING_WANING[weekday];
  const rulingIndex = (dyingIndex + 2) % 5;

  const inauspicious: InauspiciousWindow[] = [
    { ...segmentWindow(sunrise, sunset, RAHU_SEGMENTS[weekday]), kind: "rahuKaal" },
    { ...segmentWindow(sunrise, sunset, GULIKA_SEGMENTS[weekday]), kind: "gulikaKaal" },
    { ...segmentWindow(sunrise, sunset, YAMAGANDA_SEGMENTS[weekday]), kind: "yamaganda" },
  ];
  const mid = sunrise.getTime() + (sunset.getTime() - sunrise.getTime()) / 2;
  const abhijit: AbhijitWindow = {
    start: new Date(mid - 12 * 60_000).toISOString(),
    end: new Date(mid + 12 * 60_000).toISOString(),
    contested: false,
    contestedBy: null,
  };
  const yamaganda = inauspicious.find((w) => w.kind === "yamaganda")!;
  if (overlaps(abhijit, yamaganda)) {
    abhijit.contested = true;
    abhijit.contestedBy = "Yamaganda";
  }

  const lordIndex = HORA_ORDER.indexOf(WEEKDAY_LORD[weekday]);
  const horaLength = (sunset.getTime() - sunrise.getTime()) / 12;
  const hora: HoraWindow[] = Array.from({ length: 12 }, (_, i) => {
    const startMs = sunrise.getTime() + i * horaLength;
    return {
      start: new Date(startMs).toISOString(),
      end: new Date(startMs + horaLength).toISOString(),
      lord: HORA_ORDER[(lordIndex + i) % HORA_ORDER.length],
    };
  });

  const pakshi = opts.birthNakshatra === undefined ? [] : [
    ...pakshiWindows(sunrise, sunset, dyingIndex, pakshiBirdForNakshatra(opts.birthNakshatra), false, paksha),
    ...pakshiWindows(sunset, nextSunrise, dyingIndex, pakshiBirdForNakshatra(opts.birthNakshatra), true, paksha),
  ];
  const windowLength = (sunset.getTime() - sunrise.getTime()) / 15;
  const windows: MuhuratWindow[] = Array.from({ length: 15 }, (_, i) => {
    const w: Window = {
      start: new Date(sunrise.getTime() + i * windowLength).toISOString(),
      end: new Date(sunrise.getTime() + (i + 1) * windowLength).toISOString(),
    };
    const reasons: string[] = [];
    for (const bad of inauspicious) if (overlaps(w, bad)) reasons.push(`overlaps ${bad.kind}`);
    if (abhijit.contested && overlaps(w, abhijit)) reasons.push("Abhijit contested by Yamaganda");
    const strengths = pakshi.filter((p) => overlaps(w, p)).map((p) => p.strength);
    const pakshiStrength = strengths.length ? Math.max(...strengths) : null;
    if (pakshiStrength !== null && pakshiStrength < 0.2) reasons.push("low Pancha Pakshi strength");
    return { index: i + 1, ...w, favourable: reasons.length === 0, reasons, pakshiStrength };
  });

  const withEndTimes = opts.withEndTimes ?? true;
  return {
    date, place,
    sunrise: sunrise.toISOString(), sunset: sunset.toISOString(), nextSunrise: nextSunrise.toISOString(),
    paksha,
    tithi: atSunrise.tithi,
    tithiEnd: withEndTimes ? transition(sunrise, "tithi") : null,
    nakshatra: atSunrise.nakshatra,
    nakshatraEnd: withEndTimes ? transition(sunrise, "nakshatra") : null,
    yoga: atSunrise.yoga,
    yogaEnd: withEndTimes ? transition(sunrise, "yoga") : null,
    karana: atSunrise.karana,
    karanaEnd: withEndTimes ? transition(sunrise, "karana") : null,
    inauspicious, abhijit, hora, windows,
    rulingBird: BIRDS[rulingIndex],
    nightRulingBird: BIRDS[(rulingIndex + 2) % 5],
    dyingBird: BIRDS[dyingIndex],
    pakshi,
  };
}

function birthDetails(profile?: BirthProfile) {
  if (!profile) return { nakshatra: undefined, sign: undefined };
  const at = localClockToUtc(profile.dateOfBirth, profile.timeOfBirth, profile.place.timeZone);
  const { moon, offset } = longitudes(at);
  return { nakshatra: Math.floor(normalize(moon - offset) / (360 / 27)) + 1, sign: Math.floor(normalize(moon - offset) / 30) + 1 };
}

export function scanMuhurat(eventType: MuhuratEventType, place: BirthPlace, fromDate: string, profile?: BirthProfile, days = 90): MuhuratScan {
  const rule = EVENT_RULES[eventType];
  const birth = birthDetails(profile);
  const scanOne = (limit: number) => {
    const candidates: MuhuratCandidate[] = [];
    const base = new Date(`${fromDate}T00:00:00Z`);
    for (let i = 0; i < limit; i++) {
      const date = new Date(base.getTime() + i * 86400_000).toISOString().slice(0, 10);
      try {
        const day = calculateMuhuratDay(date, place, { birthNakshatra: birth.nakshatra, withEndTimes: false });
        const weekday = new Date(day.sunrise!).getUTCDay();
        if (!rule.allowedTithis.includes(day.tithi) || !rule.allowedWeekdays.includes(weekday)) continue;
        if (rule.avoidBirthNakshatra && birth.nakshatra && day.nakshatra === birth.nakshatra) continue;
        if (rule.avoidBirthSign && birth.sign) {
          const { moon, offset } = longitudes(new Date(day.sunrise!));
          if (Math.floor(normalize(moon - offset) / 30) + 1 === birth.sign) continue;
        }
        const best = day.windows.filter((w) => w.favourable).sort((a, b) => (b.pakshiStrength ?? 0) - (a.pakshiStrength ?? 0)).slice(0, 3);
        if (!best.length) continue;
        candidates.push({ date, score: best.reduce((s, w) => s + (w.pakshiStrength ?? 0.4), 0), day, bestWindows: best });
      } catch {
        continue;
      }
    }
    return candidates;
  };
  let candidates = scanOne(days);
  let scanned = days;
  if (!candidates.length && days < 365) {
    candidates = scanOne(365);
    scanned = 365;
  }
  candidates.sort((a, b) => b.score - a.score);
  return {
    eventType, place, fromDate, daysScanned: scanned,
    ruleSet: `personal-muhurat-v1 (${rule.note}; Pancha Pakshi public rules)`,
    candidates: candidates.slice(0, 12).map((c) => ({ ...c, day: { ...c.day, windows: c.day.windows.slice(0, 5), hora: c.day.hora.slice(0, 4) } })),
  };
}
