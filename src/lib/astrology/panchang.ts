import * as Astronomy from "astronomy-engine";
import { ayanamsa, birthTimeAsUtc, normalize, quickLongitudes, type AyanamsaSystem } from "@/lib/astrology/chart-engine";
import { nakshatra } from "@/lib/astrology/nakshatra";
import type { BirthPlace } from "@/lib/astrology/domain";

export type Window = { start: string; end: string };
export type PanchangSnapshot = {
  date: string;
  place: BirthPlace;
  weekday: number;
  weekdayName: string;
  sunrise: string | null;
  sunset: string | null;
  nextSunrise: string | null;
  tithi: { number: number; name: string; paksha: "Shukla" | "Krishna"; endsAt: string | null };
  nakshatra: { number: number; name: string; endsAt: string | null };
  yoga: { number: number; name: string; endsAt: string | null };
  karana: { number: number; name: string; endsAt: string | null };
  rahuKaal: Window | null;
  gulikaKaal: Window | null;
  yamaganda: Window | null;
  abhijit: (Window & { contested: boolean }) | null;
  hora: { start: string; end: string; lord: string; part: "day" | "night" }[];
  choghadiya: { name: string; start: string; end: string; kind: "good" | "bad" | "neutral" }[];
  moonSign: number;
  // Backwards-compatible flat fields used by the earlier API surface.
  lunarPhase: number;
};

const TITHI_NAMES = [
  "Pratipadā", "Dvitīyā", "Tṛtīyā", "Caturthī", "Pañcamī", "Ṣaṣṭhī", "Saptamī", "Aṣṭamī", "Navamī", "Daśamī",
  "Ekādaśī", "Dvādaśī", "Trayodaśī", "Caturdaśī",
];
const YOGA_NAMES = [
  "Viṣkambha", "Prīti", "Āyuṣmān", "Saubhāgya", "Śobhana", "Atigaṇḍa", "Sukarman", "Dhṛti", "Śūla", "Gaṇḍa",
  "Vṛddhi", "Dhruva", "Vyāghāta", "Harṣaṇa", "Vajra", "Siddhi", "Vyatipāta", "Varīyān", "Parigha", "Śiva",
  "Siddha", "Sādhya", "Śubha", "Śukla", "Brahma", "Indra", "Vaidhṛti",
];
const KARANA_NAMES = ["Kiṃstughna", "Bava", "Bālava", "Kaulava", "Taitila", "Gara", "Vaṇija", "Viṣṭi"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const HORA_LORDS = ["Sun", "Venus", "Mercury", "Moon", "Saturn", "Jupiter", "Mars"];
const RAHU_SEGMENT = [8, 2, 7, 5, 6, 4, 3];
const GULIKA_SEGMENT = [7, 6, 5, 4, 3, 2, 1];
const YAMAGANDA_SEGMENT = [5, 4, 3, 2, 1, 7, 6];
const CHOGHADIYA: Record<number, { day: string[]; night: string[] }> = {
  0: { day: ["Udveg", "Chal", "Labh", "Amrit", "Kaal", "Shubh", "Rog", "Udveg"], night: ["Shubh", "Amrit", "Chal", "Rog", "Kaal", "Labh", "Udveg", "Shubh"] },
  1: { day: ["Amrit", "Kaal", "Shubh", "Rog", "Udveg", "Chal", "Labh", "Amrit"], night: ["Chal", "Rog", "Kaal", "Labh", "Udveg", "Shubh", "Amrit", "Chal"] },
  2: { day: ["Rog", "Udveg", "Chal", "Labh", "Amrit", "Kaal", "Shubh", "Rog"], night: ["Kaal", "Labh", "Udveg", "Shubh", "Amrit", "Chal", "Rog", "Kaal"] },
  3: { day: ["Labh", "Amrit", "Kaal", "Shubh", "Rog", "Udveg", "Chal", "Labh"], night: ["Udveg", "Shubh", "Amrit", "Chal", "Rog", "Kaal", "Labh", "Udveg"] },
  4: { day: ["Shubh", "Rog", "Udveg", "Chal", "Labh", "Amrit", "Kaal", "Shubh"], night: ["Amrit", "Chal", "Rog", "Kaal", "Labh", "Udveg", "Shubh", "Amrit"] },
  5: { day: ["Chal", "Labh", "Amrit", "Kaal", "Shubh", "Rog", "Udveg", "Chal"], night: ["Rog", "Kaal", "Labh", "Udveg", "Shubh", "Amrit", "Chal", "Rog"] },
  6: { day: ["Kaal", "Shubh", "Rog", "Udveg", "Chal", "Labh", "Amrit", "Kaal"], night: ["Labh", "Udveg", "Shubh", "Amrit", "Chal", "Rog", "Kaal", "Labh"] },
};
const CHOGHADIYA_KIND: Record<string, "good" | "bad" | "neutral"> = {
  Amrit: "good", Shubh: "good", Labh: "good", Chal: "neutral", Udveg: "bad", Rog: "bad", Kaal: "bad",
};

function segmentOf(sunrise: Date, sunset: Date, index: number): { start: string; end: string } {
  const span = (sunset.getTime() - sunrise.getTime()) / 8;
  const start = new Date(sunrise.getTime() + (index - 1) * span);
  return { start: start.toISOString(), end: new Date(start.getTime() + span).toISOString() };
}

type Measure = { phase: number; sum: number; moon: number };

/** Scan forward in 10-minute steps until the measured index changes, then bisect. */
function findEnd(instant: Date, ayanamsaValue: number, indexOf: (measure: Measure) => number, maxHours = 36): string | null {
  const startIndex = indexOf(measureAt(instant, ayanamsaValue));
  let previous = instant.getTime();
  for (let step = 10; step <= maxHours * 60; step += 10) {
    const at = new Date(instant.getTime() + step * 60_000);
    if (indexOf(measureAt(at, ayanamsaValue)) !== startIndex) {
      let low = previous;
      let high = at.getTime();
      while (high - low > 20_000) {
        const middle = Math.floor((low + high) / 2);
        if (indexOf(measureAt(new Date(middle), ayanamsaValue)) === startIndex) low = middle;
        else high = middle;
      }
      return new Date(high).toISOString();
    }
    previous = at.getTime();
  }
  return null;
}

function measureAt(instant: Date, ayanamsaValue: number): Measure {
  const { sun, moon } = quickLongitudes(instant, ayanamsaValue);
  return { phase: normalize(moon - sun), sum: normalize(moon + sun), moon };
}

function tithiIndex(phase: number) {
  return Math.floor(phase / 12);
}
function karanaIndex(phase: number) {
  return Math.floor(phase / 6);
}
function yogaIndex(sum: number) {
  return Math.floor(sum / (360 / 27));
}
function starIndex(moon: number) {
  return Math.floor(moon / (360 / 27));
}

export function calculatePanchang(date: string, place: BirthPlace, system: AyanamsaSystem = "lahiri"): PanchangSnapshot {
  const noon = birthTimeAsUtc(date, "12:00:00", place.timeZone);
  const offset = ayanamsa(noon, system);
  const observer = new Astronomy.Observer(place.latitude, place.longitude, 0);
  const dayStart = new Date(`${date}T00:00:00Z`);
  const sunrise = Astronomy.SearchRiseSet("Sun" as Astronomy.Body, observer, +1, dayStart, 1)?.date ?? null;
  const sunset = sunrise ? Astronomy.SearchRiseSet("Sun" as Astronomy.Body, observer, -1, sunrise, 1)?.date ?? null : null;
  const nextSunrise = sunrise ? Astronomy.SearchRiseSet("Sun" as Astronomy.Body, observer, +1, new Date(sunrise.getTime() + 3_600_000), 2)?.date ?? null : null;

  const localNoon = birthTimeAsUtc(date, "12:00:00", place.timeZone);
  const weekday = new Date(
    new Intl.DateTimeFormat("en-CA", { timeZone: place.timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(localNoon) + "T12:00:00Z",
  ).getUTCDay();

  const measure = measureAt(localNoon, offset);
  const tithiNumber = tithiIndex(measure.phase) + 1;
  const paksha: "Shukla" | "Krishna" = measure.phase < 180 ? "Shukla" : "Krishna";
  const tithiWithinPaksha = ((tithiNumber - 1) % 15) + 1;
  const tithiName =
    tithiWithinPaksha === 15 ? (paksha === "Shukla" ? "Pūrṇimā" : "Amāvasyā") : TITHI_NAMES[tithiWithinPaksha - 1];
  const starNumber = starIndex(measure.moon) + 1;
  const yogaNumber = yogaIndex(measure.sum) + 1;
  const karanaNumber = karanaIndex(measure.phase) % 60;
  const karanaName = KARANA_NAMES[karanaNumber % 7 === 0 ? 0 : (karanaNumber % 7) + 1] ?? KARANA_NAMES[1];

  let rahuKaal: Window | null = null;
  let gulikaKaal: Window | null = null;
  let yamaganda: Window | null = null;
  let abhijit: (Window & { contested: boolean }) | null = null;
  const hora: PanchangSnapshot["hora"] = [];
  const choghadiya: PanchangSnapshot["choghadiya"] = [];

  if (sunrise && sunset) {
    rahuKaal = segmentOf(sunrise, sunset, RAHU_SEGMENT[weekday]);
    gulikaKaal = segmentOf(sunrise, sunset, GULIKA_SEGMENT[weekday]);
    yamaganda = segmentOf(sunrise, sunset, YAMAGANDA_SEGMENT[weekday]);
    const midday = sunrise.getTime() + (sunset.getTime() - sunrise.getTime()) / 2;
    abhijit = {
      start: new Date(midday - 24 * 60_000).toISOString(),
      end: new Date(midday + 24 * 60_000).toISOString(),
      contested: true,
    };

    // Planetary hours: 12 day horas from sunrise, 12 night horas from sunset.
    const daySpan = (sunset.getTime() - sunrise.getTime()) / 12;
    const nightSpan = nextSunrise ? (nextSunrise.getTime() - sunset.getTime()) / 12 : daySpan;
    const dayStartIndex = weekday;
    for (let index = 0; index < 12; index += 1) {
      const start = new Date(sunrise.getTime() + index * daySpan);
      hora.push({
        start: start.toISOString(),
        end: new Date(start.getTime() + daySpan).toISOString(),
        lord: HORA_LORDS[(dayStartIndex + index) % 7],
        part: "day",
      });
    }
    for (let index = 0; index < 12; index += 1) {
      const start = new Date(sunset.getTime() + index * nightSpan);
      hora.push({
        start: start.toISOString(),
        end: new Date(start.getTime() + nightSpan).toISOString(),
        lord: HORA_LORDS[(dayStartIndex + 12 + index) % 7],
        part: "night",
      });
    }

    const dayParts = CHOGHADIYA[weekday]?.day ?? CHOGHADIYA[0].day;
    const nightParts = CHOGHADIYA[weekday]?.night ?? CHOGHADIYA[0].night;
    dayParts.forEach((name, index) => {
      const start = new Date(sunrise.getTime() + index * daySpan);
      choghadiya.push({ name, start: start.toISOString(), end: new Date(start.getTime() + daySpan).toISOString(), kind: CHOGHADIYA_KIND[name] ?? "neutral" });
    });
    nightParts.forEach((name, index) => {
      const start = new Date(sunset.getTime() + index * nightSpan);
      choghadiya.push({ name, start: start.toISOString(), end: new Date(start.getTime() + nightSpan).toISOString(), kind: CHOGHADIYA_KIND[name] ?? "neutral" });
    });
  }

  return {
    date,
    place,
    weekday,
    weekdayName: WEEKDAYS[weekday],
    sunrise: sunrise?.toISOString() ?? null,
    sunset: sunset?.toISOString() ?? null,
    nextSunrise: nextSunrise?.toISOString() ?? null,
    tithi: { number: tithiNumber, name: `${paksha} ${tithiName}`, paksha, endsAt: findEnd(noon, offset, (m) => tithiIndex(m.phase)) },
    nakshatra: { number: starNumber, name: nakshatra(starNumber).name, endsAt: findEnd(noon, offset, (m) => starIndex(m.moon)) },
    yoga: { number: yogaNumber, name: YOGA_NAMES[yogaNumber - 1] ?? "", endsAt: findEnd(noon, offset, (m) => yogaIndex(m.sum)) },
    karana: { number: karanaNumber + 1, name: karanaName, endsAt: findEnd(noon, offset, (m) => karanaIndex(m.phase)) },
    rahuKaal,
    gulikaKaal,
    yamaganda,
    abhijit,
    hora,
    choghadiya,
    moonSign: Math.floor(measure.moon / 30) + 1,
    lunarPhase: measure.phase,
  };
}
