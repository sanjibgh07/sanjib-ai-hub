import type { BirthProfile } from "@/lib/astrology/domain";
import type { ChartSnapshot } from "@/lib/astrology/chart-engine";

export type DashaLord = "Ketu" | "Venus" | "Sun" | "Moon" | "Mars" | "Rahu" | "Jupiter" | "Saturn" | "Mercury";
export type MahadashaPeriod = { lord: DashaLord; start: string; end: string; nominalYears: number; balanceAtBirth: boolean };
export type AntardashaPeriod = { mahadashaLord: DashaLord; lord: DashaLord; start: string; end: string; nominalYears: number };
export type SookshmaPeriod = { mahadashaLord: DashaLord; antardashaLord: DashaLord; lord: DashaLord; start: string; end: string; nominalYears: number };

const sequence: DashaLord[] = ["Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"];
const years: Record<DashaLord, number> = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
const day = 86_400_000;
const year = 365.2425 * day;

function addYears(date: Date, value: number) {
  return new Date(date.getTime() + value * year);
}

export function calculateMahadashas(profile: BirthProfile, chart: ChartSnapshot, count = 18): MahadashaPeriod[] {
  const moon = chart.positions.find((position) => position.planet === "Moon");
  if (!moon) throw new Error("Moon position is required for Vimshottari dasha");
  const birth = new Date(chart.instant);
  const withinNakshatra = (moon.siderealLongitude % (360 / 27)) / (360 / 27);
  const startIndex = (moon.nakshatra - 1) % sequence.length;
  const result: MahadashaPeriod[] = [];
  let cursor = birth;
  for (let index = 0; result.length < count; index += 1) {
    const lord = sequence[(startIndex + index) % sequence.length];
    const nominalYears = years[lord];
    const duration = index === 0 ? nominalYears * (1 - withinNakshatra) : nominalYears;
    const end = addYears(cursor, duration);
    result.push({ lord, start: cursor.toISOString(), end: end.toISOString(), nominalYears, balanceAtBirth: index === 0 });
    cursor = end;
  }
  return result;
}

export function calculateAntardashas(mahadasha: MahadashaPeriod): AntardashaPeriod[] {
  const startIndex = sequence.indexOf(mahadasha.lord);
  const start = new Date(mahadasha.start);
  const periods: AntardashaPeriod[] = [];
  let cursor = start;
  for (let index = 0; index < sequence.length; index += 1) {
    const lord = sequence[(startIndex + index) % sequence.length];
    const durationYears = (mahadasha.nominalYears * years[lord]) / 120;
    const end = addYears(cursor, durationYears);
    periods.push({ mahadashaLord: mahadasha.lord, lord, start: cursor.toISOString(), end: end.toISOString(), nominalYears: durationYears });
    cursor = end;
  }
  return periods;
}

export function calculateSookshmas(antardasha: AntardashaPeriod): SookshmaPeriod[] {
  const startIndex = sequence.indexOf(antardasha.lord);
  const start = new Date(antardasha.start);
  const parentYears = (new Date(antardasha.end).getTime() - start.getTime()) / year;
  const periods: SookshmaPeriod[] = [];
  let cursor = start;
  for (let index = 0; index < sequence.length; index += 1) {
    const lord = sequence[(startIndex + index) % sequence.length];
    const durationYears = (parentYears * years[lord]) / 120;
    const end = addYears(cursor, durationYears);
    periods.push({ mahadashaLord: antardasha.mahadashaLord, antardashaLord: antardasha.lord, lord, start: cursor.toISOString(), end: end.toISOString(), nominalYears: durationYears });
    cursor = end;
  }
  return periods;
}
