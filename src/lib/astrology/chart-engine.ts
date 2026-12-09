import * as Astronomy from "astronomy-engine";
import type { BirthProfile, ChartCalculationRequest } from "@/lib/astrology/domain";

export type PlanetName = "Sun" | "Moon" | "Mars" | "Mercury" | "Jupiter" | "Venus" | "Saturn" | "Rahu" | "Ketu";
export type AyanamsaSystem = ChartCalculationRequest["ayanamsa"] | "vikas";

export type PlanetPosition = {
  planet: PlanetName;
  tropicalLongitude: number;
  siderealLongitude: number;
  sign: number;
  degree: number;
  nakshatra: number;
  pada: number;
  house: number;
  bhavaHouse: number;
  navamsaSign: number;
  retrograde: boolean;
  combust: boolean;
  dignity: string;
  nakshatraLord: PlanetName;
  signLord: PlanetName;
};

export type ChartSnapshot = {
  instant: string;
  ayanamsa: AyanamsaSystem;
  ayanamsaValue: number;
  positions: PlanetPosition[];
  ascendant: number;
  ascendantSign: number;
  ascendantDegree: number;
  ascendantNakshatra: number;
  navamsaLagna: number;
  navamsaPositions: { planet: PlanetName; sign: number; degree: number }[];
  houses: number[];
  tithi: number;
  paksha: "Shukla" | "Krishna";
  lunarPhase: number;
  weekday: number;
  weekdayLord: PlanetName;
  sunSign: number;
  moonSign: number;
};

const NAKSHATRA_SPAN = 360 / 27;
const planets: PlanetName[] = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];

export const SIGN_LORDS: PlanetName[] = [
  "Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter",
];

export const NAKSHATRA_LORDS: PlanetName[] = [
  "Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury",
  "Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury",
  "Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury",
];

const EXALTATION: Partial<Record<PlanetName, number>> = {
  Sun: 1, Moon: 2, Mars: 10, Mercury: 6, Jupiter: 4, Venus: 12, Saturn: 7,
};

const OWN_SIGNS: Partial<Record<PlanetName, number[]>> = {
  Sun: [5], Moon: [4], Mars: [1, 8], Mercury: [3, 6], Jupiter: [9, 12], Venus: [2, 7], Saturn: [10, 11],
};

const FRIENDS: Partial<Record<PlanetName, PlanetName[]>> = {
  Sun: ["Moon", "Mars", "Jupiter"],
  Moon: ["Sun", "Mercury"],
  Mars: ["Sun", "Moon", "Jupiter"],
  Mercury: ["Sun", "Venus"],
  Jupiter: ["Sun", "Moon", "Mars"],
  Venus: ["Mercury", "Saturn"],
  Saturn: ["Mercury", "Venus"],
  Rahu: ["Venus", "Saturn", "Mercury"],
  Ketu: ["Mars", "Venus", "Saturn"],
};

const ENEMIES: Partial<Record<PlanetName, PlanetName[]>> = {
  Sun: ["Venus", "Saturn"],
  Moon: [],
  Mars: ["Mercury"],
  Mercury: ["Moon"],
  Jupiter: ["Mercury", "Venus"],
  Venus: ["Sun", "Moon"],
  Saturn: ["Sun", "Moon", "Mars"],
  Rahu: ["Sun", "Moon", "Mars"],
  Ketu: ["Sun", "Moon"],
};

const COMBUSTION_ORB: Partial<Record<PlanetName, number>> = {
  Moon: 12, Mars: 17, Mercury: 14, Jupiter: 11, Venus: 10, Saturn: 15,
};

const WEEKDAY_LORDS: PlanetName[] = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"];

export function normalize(value: number): number {
  return ((value % 360) + 360) % 360;
}

export function birthTimeAsUtc(date: string, time: string, timeZone: string): Date {
  const clock = time.length === 5 ? `${time}:00` : time;
  const naive = new Date(`${date}T${clock}Z`);
  if (Number.isNaN(naive.getTime())) throw new Error("Invalid birth date or time");
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(naive);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  const renderedAsUtc = Date.UTC(
    Number(values.year),
    Number(values.month) - 1,
    Number(values.day),
    Number(values.hour),
    Number(values.minute),
    Number(values.second),
  );
  return new Date(naive.getTime() - (renderedAsUtc - naive.getTime()));
}

/**
 * Ayanamsa, in degrees, for the given instant.
 * Anchored on published values (Lahiri 2000.0 = 23°51'11") and advanced by the
 * standard precession rate. "vikas" is calibrated to the public VedaJyoti sample
 * report so our output can be compared against their published chart.
 */
export function ayanamsa(date: Date, system: AyanamsaSystem): number {
  const years = date.getUTCFullYear() + (date.getUTCMonth() + date.getUTCDate() / 30) / 12 - 2000;
  const precession = 0.013968;
  const lahiri = 23.8531 + years * precession;
  if (system === "kp") return lahiri + 0.0004;
  if (system === "raman") return lahiri - 1.5;
  if (system === "vikas") return 23.8421 + years * precession;
  return lahiri;
}

function meanNode(date: Date): number {
  const t = (date.getTime() / 86_400_000 + 2440587.5 - 2451545.0) / 36525;
  return normalize(125.0445479 - 1934.1362891 * t + 0.0020754 * t * t + t ** 3 / 467441 - t ** 4 / 60616000);
}

function eclipticLongitude(planet: PlanetName, date: Date): number {
  if (planet === "Rahu") return meanNode(date);
  if (planet === "Ketu") return normalize(meanNode(date) + 180);
  return normalize(Astronomy.Ecliptic(Astronomy.GeoVector(planet as Astronomy.Body, date, true)).elon);
}

function navamsaSign(siderealLongitude: number): number {
  return (Math.floor(siderealLongitude / (30 / 9)) % 12) + 1;
}

function dignityOf(planet: PlanetName, sign: number): string {
  const exalt = EXALTATION[planet];
  if (exalt) {
    if (sign === exalt) return "Exalted";
    if (sign === ((exalt + 5) % 12) + 1) return "Debilitated";
  }
  if (OWN_SIGNS[planet]?.includes(sign)) return "Own sign";
  const lord = SIGN_LORDS[sign - 1];
  if (FRIENDS[planet]?.includes(lord)) return "Friendly";
  if (ENEMIES[planet]?.includes(lord)) return "Inimical";
  return "Neutral";
}

/** Sidereal ascendant: tropical rising degree minus ayanamsa. */
export function ascendantLongitude(instant: Date, place: { latitude: number; longitude: number }, ayanamsaValue: number): number {
  const lst = (Astronomy.SiderealTime(instant) + place.longitude / 15) % 24;
  const ramc = (lst * 15 * Math.PI) / 180;
  const epsilon = (23.439291 * Math.PI) / 180;
  const latitude = (place.latitude * Math.PI) / 180;
  const tropical = normalize(
    (Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(epsilon) + Math.tan(latitude) * Math.sin(epsilon))) * 180) / Math.PI,
  );
  return normalize(tropical - ayanamsaValue);
}

export function calculateChart(request: ChartCalculationRequest): ChartSnapshot {
  const instant = birthTimeAsUtc(request.profile.dateOfBirth, request.profile.timeOfBirth, request.profile.place.timeZone);
  const offset = ayanamsa(instant, request.ayanamsa);
  const later = new Date(instant.getTime() + 12 * 3600_000);
  const sunTropical = eclipticLongitude("Sun", instant);

  const positions: PlanetPosition[] = planets.map((planet) => {
    const tropicalLongitude = eclipticLongitude(planet, instant);
    const siderealLongitude = normalize(tropicalLongitude - offset);
    const sign = Math.floor(siderealLongitude / 30) + 1;
    const degree = siderealLongitude % 30;
    const nakshatra = Math.floor(siderealLongitude / NAKSHATRA_SPAN) + 1;
    const pada = Math.floor((siderealLongitude % NAKSHATRA_SPAN) / (NAKSHATRA_SPAN / 4)) + 1;
    const retrograde = planet === "Rahu" || planet === "Ketu" || eclipticLongitude(planet, later) < tropicalLongitude;
    const orb = COMBUSTION_ORB[planet];
    const gap = Math.abs(normalize(tropicalLongitude - sunTropical + 180) - 180);
    return {
      planet,
      tropicalLongitude,
      siderealLongitude,
      sign,
      degree,
      nakshatra,
      pada,
      house: 1,
      bhavaHouse: 1,
      navamsaSign: navamsaSign(siderealLongitude),
      retrograde,
      combust: orb ? gap < orb : false,
      dignity: dignityOf(planet, sign),
      nakshatraLord: NAKSHATRA_LORDS[nakshatra - 1],
      signLord: SIGN_LORDS[sign - 1],
    };
  });

  const ascendant = ascendantLongitude(instant, request.profile.place, offset);
  const ascendantSign = Math.floor(ascendant / 30) + 1;
  const ascendantDegree = ascendant % 30;
  const ascendantNakshatra = Math.floor(ascendant / NAKSHATRA_SPAN) + 1;

  for (const position of positions) {
    position.house = ((position.sign - ascendantSign + 12) % 12) + 1;
    position.bhavaHouse = Math.floor(normalize(position.siderealLongitude - ascendant) / 30) + 1;
  }

  const sun = positions.find((item) => item.planet === "Sun")!;
  const moon = positions.find((item) => item.planet === "Moon")!;
  const lunarPhase = normalize(moon.tropicalLongitude - sun.tropicalLongitude);
  const localWeekday = new Date(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: request.profile.place.timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(instant) + "T12:00:00Z",
  ).getUTCDay();

  return {
    instant: instant.toISOString(),
    ayanamsa: request.ayanamsa,
    ayanamsaValue: offset,
    positions,
    ascendant,
    ascendantSign,
    ascendantDegree,
    ascendantNakshatra,
    navamsaLagna: navamsaSign(ascendant),
    navamsaPositions: positions.map((position) => ({
      planet: position.planet,
      sign: position.navamsaSign,
      degree: (position.siderealLongitude % (30 / 9)) * 9,
    })),
    houses: Array.from({ length: 12 }, (_, index) => ((ascendantSign - 1 + index) % 12) + 1),
    tithi: Math.floor(lunarPhase / 12) + 1,
    paksha: lunarPhase < 180 ? "Shukla" : "Krishna",
    lunarPhase,
    weekday: localWeekday,
    weekdayLord: WEEKDAY_LORDS[localWeekday],
    sunSign: sun.sign,
    moonSign: moon.sign,
  };
}

/** Light helper for panchang scans: sun and moon sidereal longitude only. */
export function quickLongitudes(instant: Date, ayanamsaValue: number): { sun: number; moon: number } {
  return {
    sun: normalize(eclipticLongitude("Sun", instant) - ayanamsaValue),
    moon: normalize(eclipticLongitude("Moon", instant) - ayanamsaValue),
  };
}

export function calculateChartForMoment(instant: Date, place: { name: string; latitude: number; longitude: number; timeZone: string }, system: AyanamsaSystem = "lahiri"): ChartSnapshot {
  const local = new Intl.DateTimeFormat("en-CA", {
    timeZone: place.timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(instant);
  const values = Object.fromEntries(local.map(({ type, value }) => [type, value]));
  const profile: BirthProfile = {
    id: "moment",
    name: "Moment",
    dateOfBirth: `${values.year}-${values.month}-${values.day}`,
    timeOfBirth: `${values.hour}:${values.minute}:${values.second}`,
    place,
  };
  return calculateChart({ profile, ayanamsa: system });
}

export type TransitRow = { planet: PlanetName; sign: number; degree: number; house: number; natalHouse: number; retrograde: boolean };

export function calculateTransits(natal: ChartSnapshot, instant: Date, place: { name: string; latitude: number; longitude: number; timeZone: string }): TransitRow[] {
  const transit = calculateChartForMoment(instant, place, natal.ayanamsa);
  return transit.positions.map((position) => {
    const natalPlanet = natal.positions.find((item) => item.planet === position.planet);
    return {
      planet: position.planet,
      sign: position.sign,
      degree: position.degree,
      house: position.house,
      natalHouse: natalPlanet ? ((position.sign - natalPlanet.sign + 12) % 12) + 1 : 1,
      retrograde: position.retrograde,
    };
  });
}

export const chartEngine = { calculateChart, calculateChartForMoment, calculateTransits };
