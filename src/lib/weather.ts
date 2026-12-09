import { calculatePanchang } from "@/lib/astrology/panchang";
import { nakshatra } from "@/lib/astrology/nakshatra";
import { PLACE_CITIES, placeByName } from "@/lib/forecast";
import { isoDate } from "@/lib/format";
import { signName } from "@/lib/interpretation";

export type Span = { start: string; end: string };

export type CityWeather = {
  name: string;
  slug: string;
  date: string;
  weekday: string;
  tithi: string;
  paksha: string;
  nakshatra: string;
  nakshatraNumber: number;
  yoga: string;
  karana: string;
  moonSign: string;
  sunrise: string | null;
  sunset: string | null;
  rahuKaal: Span | null;
  abhijit: Span | null;
  goodWindows: ({ name: string } & Span)[];
  avoidWindows: ({ name: string } & Span)[];
  hora: { part: string; lord: string; start: string; end: string }[];
  tone: string;
  guidance: string[];
  score: number;
};

export function citySlug(name: string): string {
  return name.split(",")[0].toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

export const WEATHER_CITIES = PLACE_CITIES.map((city) => ({ name: city.name, slug: citySlug(city.name) }));

export function cityBySlug(slug: string): string | null {
  const match = WEATHER_CITIES.find((city) => city.slug === slug);
  return match ? match.name : null;
}

const GOOD_TITHIS = ["Pratipada", "Dvitiya", "Tritiya", "Pancami", "Saptami", "Dasami", "Ekadasi", "Trayodasi"];
const HEAVY_TITHIS = ["Caturthi", "Astami", "Navami", "Caturdasi", "Amavasya", "Purṇima", "Purnima"];

export function spiritualWeather(cityName: string, date = isoDate()): CityWeather {
  const place = placeByName(cityName);
  const panchang = calculatePanchang(date, place, "lahiri");
  const star = nakshatra(panchang.nakshatra.number);

  const good = panchang.choghadiya
    .filter((part) => part.kind === "good")
    .map((part) => ({ name: part.name, start: part.start, end: part.end }));
  const avoid = panchang.choghadiya
    .filter((part) => part.kind !== "good")
    .map((part) => ({ name: part.name, start: part.start, end: part.end }));

  const bare = panchang.tithi.name.replace(/^(Shukla|Krishna)\s+/, "");
  const goodDay = GOOD_TITHIS.includes(bare);
  const heavyDay = HEAVY_TITHIS.includes(bare);

  const score = Math.max(2, Math.min(9, 5 + (goodDay ? 2 : 0) - (heavyDay ? 2 : 0) + Math.max(-2, Math.min(2, good.length - 3))));

  const tone = goodDay
    ? "A day that supports beginning something small and finishing something overdue."
    : heavyDay
      ? "A day the tradition marks as unsuited to initiation. Maintenance and clearing out, not launching."
      : "An ordinary day: neither marked for beginning nor for holding back.";

  const guidance = [
    `${star.nature} is the star's temperament. ${star.career} is where it works best.`,
    panchang.rahuKaal
      ? "Rahu Kaal is a span for maintenance, not for starting. It is not inauspicious in itself; it simply does not carry beginnings well."
      : "No Rahu Kaal could be computed for this latitude on this date.",
    panchang.abhijit
      ? "Abhijit, the eighth muhurta of the day, is the classical window for decisive action."
      : "Abhijit falls outside daylight at this latitude today.",
    `The Moon is in ${signName(panchang.moonSign)}; the day's emotional pitch follows that sign's element.`,
  ];

  return {
    name: place.name,
    slug: citySlug(place.name),
    date,
    weekday: panchang.weekdayName,
    tithi: bare,
    paksha: panchang.tithi.paksha,
    nakshatra: panchang.nakshatra.name,
    nakshatraNumber: panchang.nakshatra.number,
    yoga: panchang.yoga.name,
    karana: panchang.karana.name,
    moonSign: signName(panchang.moonSign),
    sunrise: panchang.sunrise,
    sunset: panchang.sunset,
    rahuKaal: panchang.rahuKaal,
    abhijit: panchang.abhijit,
    goodWindows: good,
    avoidWindows: avoid,
    hora: panchang.hora.map((part) => ({ part: part.part, lord: part.lord, start: part.start, end: part.end })),
    tone,
    guidance,
    score,
  };
}
