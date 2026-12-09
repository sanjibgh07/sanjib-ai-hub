import { calculateChart, calculateChartForMoment, calculateTransits, type ChartSnapshot } from "@/lib/astrology/chart-engine";
import { calculateMahadashas, calculateAntardashas } from "@/lib/astrology/dasha";
import { calculatePanchang } from "@/lib/astrology/panchang";
import { nakshatra } from "@/lib/astrology/nakshatra";
import { sadeSati } from "@/lib/astrology/yogas";
import { PLANETS, SIGNS, signName } from "@/lib/interpretation";
import { fmtDate } from "@/lib/format";
import type { BirthPlace, BirthProfile } from "@/lib/astrology/domain";

export const TARA = [
  "Janma", "Sampat", "Vipat", "Kṣema", "Pratyari", "Sādhaka", "Vadha", "Mitra", "Ati-Mitra",
];

export const TARA_MEANING: Record<string, string> = {
  Janma: "the birth star itself — body-level sensitivity, best for maintenance, not for launches",
  Sampat: "wealth star — trade, negotiation, anything that should accumulate",
  Vipat: "danger star — losses, avoid signing and travelling",
  "Kṣema": "well-being star — recovery, medicine, long-term repair",
  Pratyari: "obstacle star — friction, avoid confrontation and surgery",
  "Sādhaka": "achievement star — exams, applications, proposals",
  Vadha: "destruction star — the classical 'do nothing important' day",
  Mitra: "friend star — alliances, partnerships, social work",
  "Ati-Mitra": "great friend star — the best of the nine for new beginnings",
};

export const TARA_GOOD = new Set(["Sampat", "Kṣema", "Sādhaka", "Mitra", "Ati-Mitra"]);

export function taraOf(birthStar: number, dayStar: number): { index: number; name: string; meaning: string; good: boolean } {
  const count = ((dayStar - birthStar + 27) % 27) + 1;
  const index = ((count - 1) % 9) + 1;
  const name = TARA[index - 1];
  return { index, name, meaning: TARA_MEANING[name], good: TARA_GOOD.has(name) };
}

export type DayCast = {
  date: string;
  weekday: string;
  tithi: string;
  nakshatra: { name: string; number: number };
  tara: { name: string; meaning: string; good: boolean } | null;
  sunrise: string | null;
  sunset: string | null;
  rahuKaal: { start: string; end: string } | null;
  bestWindows: { name: string; start: string; end: string }[];
  avoidWindows: { name: string; start: string; end: string }[];
  moonSign: number;
  tone: string;
  score: number;
  focus: string[];
};

export function dayCast(profile: BirthProfile, date: string): DayCast {
  const chart = calculateChart({ profile, ayanamsa: "lahiri" });
  const panchang = calculatePanchang(date, profile.place, "lahiri");
  const birthStar = chart.positions.find((position) => position.planet === "Moon")?.nakshatra ?? 1;
  const tara = taraOf(birthStar, panchang.nakshatra.number);

  const good = panchang.choghadiya.filter((part) => part.kind === "good").slice(0, 4);
  const bad = panchang.choghadiya.filter((part) => part.kind === "bad").slice(0, 3);

  const tithiNumber = ((panchang.tithi.number - 1) % 15) + 1;
  const hardTithis = new Set([4, 8, 9, 14]);
  const soft = !hardTithis.has(tithiNumber);
  let score = 5;
  if (tara.good) score += 2;
  else score -= 1;
  if (soft) score += 1;
  if (panchang.weekday === 0 || panchang.weekday === 3) score += 1;
  score = Math.max(1, Math.min(10, score));

  const tone =
    score >= 8 ? "A day that opens on its own — start the thing you have been deferring."
      : score >= 6 ? "Workable, with a clear best window. Use the good choghadiya and let the rest run on maintenance."
      : score >= 4 ? "Mixed. Do scheduled labour, not launches, and keep decisions to the morning."
      : "A day to hold. Repair, read, rest; push nothing that needs a favourable sky.";

  const focus = [
    `${panchang.tithi.name} — the ${tithiNumber === 15 ? "fortnight junction" : `${tithiNumber}th lunar day`} sets the emotional pace.`,
    `${panchang.nakshatra.name} is a ${nakshatra(panchang.nakshatra.number).gana} star, ${nakshatra(panchang.nakshatra.number).nature}.`,
    tara.good ? `Your tārā bala is ${tara.name} — ${tara.meaning}.` : `Tārā bala is ${tara.name} — ${tara.meaning}.`,
  ];

  return {
    date,
    weekday: panchang.weekdayName,
    tithi: panchang.tithi.name,
    nakshatra: { name: panchang.nakshatra.name, number: panchang.nakshatra.number },
    tara: { name: tara.name, meaning: tara.meaning, good: tara.good },
    sunrise: panchang.sunrise,
    sunset: panchang.sunset,
    rahuKaal: panchang.rahuKaal,
    bestWindows: good.map((part) => ({ name: part.name, start: part.start, end: part.end })),
    avoidWindows: bad.map((part) => ({ name: part.name, start: part.start, end: part.end })),
    moonSign: panchang.moonSign,
    tone,
    score,
    focus,
  };
}

export type MonthForecast = {
  month: string;
  from: string;
  to: string;
  score: number;
  saturn: { sign: number; house: number };
  jupiter: { sign: number; house: number };
  rahu: { sign: number; house: number };
  dasha: string;
  headline: string;
  body: string;
  actions: string[];
};

const HOUSE_THEME = [
  "the body and direction of the year",
  "money, speech and family",
  "effort, siblings and short travel",
  "home, mother and inner comfort",
  "children, creativity and merit",
  "health, service and obligation",
  "partnership and the other person",
  "transformation, research and inheritance",
  "fortune, teachers and long travel",
  "career, status and public karma",
  "gains, network and fulfilment",
  "expense, foreign ground and release",
];

function monthLabel(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" }).format(date);
}

function scoreTransit(house: number, planet: "Saturn" | "Jupiter" | "Rahu"): number {
  const goodJupiter = [2, 5, 7, 9, 11];
  const goodSaturn = [3, 6, 11];
  const badSaturn = [1, 2, 5, 7, 8, 12];
  if (planet === "Jupiter") return goodJupiter.includes(house) ? 2 : house === 1 || house === 4 || house === 10 ? 1 : 0;
  if (planet === "Saturn") return goodSaturn.includes(house) ? 2 : badSaturn.includes(house) ? -1 : 0;
  return [3, 6, 10, 11].includes(house) ? 1 : house === 1 || house === 5 || house === 9 ? 0 : -1;
}

export function periodForecast(profile: BirthProfile, startMonth: string, months = 12): MonthForecast[] {
  const chart = calculateChart({ profile, ayanamsa: "lahiri" });
  const moonSign = chart.moonSign;
  const dashas = calculateMahadashas(profile, chart, 12);
  const [year, month] = startMonth.split("-").map(Number);
  const rows: MonthForecast[] = [];

  for (let index = 0; index < months; index += 1) {
    const date = new Date(Date.UTC(year, month - 1 + index, 15, 6, 0, 0));
    const transit = calculateChartForMoment(date, profile.place, "lahiri");
    const houseFromMoon = (sign: number) => ((sign - moonSign + 12) % 12) + 1;
    const saturn = transit.positions.find((position) => position.planet === "Saturn")!;
    const jupiter = transit.positions.find((position) => position.planet === "Jupiter")!;
    const rahu = transit.positions.find((position) => position.planet === "Rahu")!;

    const saturnHouse = houseFromMoon(saturn.sign);
    const jupiterHouse = houseFromMoon(jupiter.sign);
    const rahuHouse = houseFromMoon(rahu.sign);

    let score = 5;
    score += scoreTransit(jupiterHouse, "Jupiter");
    score += scoreTransit(saturnHouse, "Saturn");
    score += scoreTransit(rahuHouse, "Rahu");
    score = Math.max(1, Math.min(10, score));

    const mahadasha = dashas.find((period) => new Date(period.start) <= date && new Date(period.end) >= date) ?? dashas[0];
    const antardasha = calculateAntardashas(mahadasha).find((period) => new Date(period.start) <= date && new Date(period.end) >= date);

    const sade = sadeSati(chart, saturn.sign);
    const headline =
      score >= 8 ? "Open month — the sky is cooperating with movement"
        : score >= 6 ? "Workable month with one strong opening"
        : score >= 4 ? "Mixed month — build, don't gamble"
        : "Holding month — protect what already exists";

    const body = [
      `Jupiter moves through ${signName(jupiter.sign)}, the ${jupiterHouse}th from your natal Moon — ${HOUSE_THEME[jupiterHouse - 1]}.`,
      `Saturn transits ${signName(saturn.sign)}, the ${saturnHouse}th from the Moon. ${sade.active ? `Sade Sati is running (${sade.phase} phase).` : "Sade Sati is not running."}`,
      `Rahu occupies ${signName(rahu.sign)}, the ${rahuHouse}th — appetite and restlessness gather around ${HOUSE_THEME[rahuHouse - 1]}.`,
      `The running period is ${mahadasha.lord}${antardasha ? ` / ${antardasha.lord}` : ""}, which is the chapter this month's weather happens inside.`,
    ];

    const actions: string[] = [];
    if (jupiterHouse === 2 || jupiterHouse === 11) actions.push("Push money conversations: Jupiter is in a gain house from the Moon.");
    if (jupiterHouse === 7) actions.push("Partnership and contract work is supported — bring the conversation forward.");
    if (jupiterHouse === 10) actions.push("Ask for the role, the raise, the mandate; the 10th from the Moon is where Jupiter lends credibility.");
    if ([3, 6, 11].includes(saturnHouse)) actions.push("Saturn in an upachaya house from the Moon rewards sustained, unglamorous work.");
    if ([1, 2, 8, 12].includes(saturnHouse)) actions.push("Keep the load light; Saturn here taxes the body and the budget, so add nothing new that needs daily upkeep.");
    if ([5, 9].includes(rahuHouse)) actions.push("Rahu in a trine from the Moon gives sudden openings — check who benefits before you sign.");
    if (!actions.length) actions.push("Steady month: consolidate, finish what is already in motion, and keep the cash buffer.");

    rows.push({
      month: monthLabel(date),
      from: new Date(Date.UTC(year, month - 1 + index, 1)).toISOString(),
      to: new Date(Date.UTC(year, month + index, 0)).toISOString(),
      score,
      saturn: { sign: saturn.sign, house: saturnHouse },
      jupiter: { sign: jupiter.sign, house: jupiterHouse },
      rahu: { sign: rahu.sign, house: rahuHouse },
      dasha: `${mahadasha.lord}${antardasha ? ` / ${antardasha.lord}` : ""}`,
      headline,
      body: body.join(" "),
      actions,
    });
  }

  return rows;
}

export type PastPeriod = {
  from: string;
  to: string;
  years: number;
  mahadashas: { lord: string; from: string; to: string }[];
  saturnHouse: number;
  jupiterHouse: number;
  narrative: string[];
  lessons: string[];
};

export function pastPeriod(profile: BirthProfile, fromDate: string, toDate: string): PastPeriod {
  const chart = calculateChart({ profile, ayanamsa: "lahiri" });
  const dashas = calculateMahadashas(profile, chart, 18);
  const from = new Date(fromDate);
  const to = new Date(toDate);
  const overlap = dashas
    .filter((period) => new Date(period.end) >= from && new Date(period.start) <= to)
    .map((period) => ({ lord: period.lord, from: period.start, to: period.end }));

  const mid = new Date((from.getTime() + to.getTime()) / 2);
  const transit = calculateChartForMoment(mid, profile.place, "lahiri");
  const houseFromMoon = (sign: number) => ((sign - moonSign(chart) + 12) % 12) + 1;
  const saturn = transit.positions.find((position) => position.planet === "Saturn")!;
  const jupiter = transit.positions.find((position) => position.planet === "Jupiter")!;

  const narrative: string[] = [];
  for (const period of overlap) {
    narrative.push(`${period.lord} Mahadasha ran across part of this window (${fmtDate(period.from)} – ${fmtDate(period.to)}). ${PLANETS[period.lord as keyof typeof PLANETS]?.karaka ?? "Its own domain"} was the theme being tested.`);
  }
  narrative.push(
    `Midway through the period Saturn was transiting ${signName(saturn.sign)}, the ${houseFromMoon(saturn.sign)}th from the natal Moon — ${HOUSE_THEME[houseFromMoon(saturn.sign) - 1]}.`,
  );
  narrative.push(
    `Jupiter stood in ${signName(jupiter.sign)}, the ${houseFromMoon(jupiter.sign)}th from the Moon, which is where the window's openings or indulgences came from.`,
  );

  const lessons: string[] = [];
  const worst = Math.min(houseFromMoon(saturn.sign) === 1 ? 1 : 9);
  if (worst === 1) lessons.push("A Saturn-on-Moon stretch is remembered as heavy even when nothing dramatic happened. Expect fatigue to be part of the memory, not a failing.");
  lessons.push(`Review what was started and finished between ${fmtDate(from)} and ${fmtDate(to)} against the ${overlap.map((period) => period.lord).join("/")} theme — that is the period's actual signature.`);

  return {
    from: fromDate,
    to: toDate,
    years: Math.round(((to.getTime() - from.getTime()) / 31_557_600_000) * 10) / 10,
    mahadashas: overlap,
    saturnHouse: houseFromMoon(saturn.sign),
    jupiterHouse: houseFromMoon(jupiter.sign),
    narrative,
    lessons,
  };
}

function moonSign(chart: ChartSnapshot): number {
  return chart.positions.find((position) => position.planet === "Moon")?.sign ?? 1;
}

export type Nowcast = {
  at: string;
  place: string;
  transits: ReturnType<typeof calculateTransits>;
  headline: string;
  body: string[];
  score: number;
};

export function nowcast(profile: BirthProfile, at: Date = new Date()): Nowcast {
  const chart = calculateChart({ profile, ayanamsa: "lahiri" });
  const transits = calculateTransits(chart, at, profile.place);
  const saturn = transits.find((row) => row.planet === "Saturn")!;
  const jupiter = transits.find((row) => row.planet === "Jupiter")!;
  const moon = transits.find((row) => row.planet === "Moon")!;

  let score = 5;
  if ([3, 6, 10, 11].includes(moon.natalHouse)) score += 2;
  if ([1, 8, 12].includes(moon.natalHouse)) score -= 1;
  if ([2, 5, 7, 9, 11].includes(jupiter.natalHouse)) score += 1;
  if ([1, 2, 8, 12].includes(saturn.natalHouse)) score -= 1;
  score = Math.max(1, Math.min(10, score));

  return {
    at: at.toISOString(),
    place: profile.place.name,
    transits,
    headline: score >= 7 ? "The next few hours favour action" : score >= 5 ? "Neutral bandwidth — routine work fits" : "Low bandwidth — protect attention, not output",
    body: [
      `The Moon is transiting ${signName(moon.sign)}, the ${moon.natalHouse}th from your natal Moon.`,
      `Jupiter sits in ${signName(jupiter.sign)} (${jupiter.natalHouse}th), Saturn in ${signName(saturn.sign)} (${saturn.natalHouse}th).`,
      `Right now ${SIGNS[chart.moonSign - 1].name} is your emotional baseline and ${signName(chart.moonSign)} carries it; the transit Moon over it is what makes today feel unlike yesterday.`,
    ],
    score,
  };
}

export type RemedyPlan = {
  primary: { planet: string; sanskrit: string; house: number; sign: number; dignity: string; reason: string };
  conduct: string[];
  discipline: string[];
  charity: string[];
  timing: string[];
};

const REMEDY_TABLE: Record<string, { conduct: string[]; discipline: string[]; charity: string[] }> = {
  Sun: {
    conduct: ["Meet obligations in daylight; finish what you promised before sunset.", "Address the person whose authority you have been avoiding."],
    discipline: ["Sunday sunrise salutation, facing east.", "Copper vessel of water offered to the sun, then to a plant."],
    charity: ["Wheat, jaggery or copper given on a Sunday.", "Support a father-figure or an elder who has no one."],
  },
  Moon: {
    conduct: ["Sleep at the same hour; the Moon's remedy is rhythm.", "Speak about feelings before they become arguments."],
    discipline: ["Monday evening walk under the moon.", "White food, no alcohol on Mondays."],
    charity: ["Rice, milk or white cloth on a Monday.", "Feed someone who lives alone."],
  },
  Mars: {
    conduct: ["Channel force into training rather than argument.", "Say no to a fight that costs more than it fixes."],
    discipline: ["Tuesday strength practice, 20 minutes.", "Avoid red meat and confrontation on Tuesdays."],
    charity: ["Red lentils or jaggery on a Tuesday.", "Support a sports or surgical fund."],
  },
  Mercury: {
    conduct: ["Write the thing down before you speak it.", "Read one difficult page a day aloud."],
    discipline: ["Wednesday green-moong daal; hand-copy a verse.", "No gossip for one week."],
    charity: ["Green gram or books on a Wednesday.", "Teach or fund a child's stationery."],
  },
  Jupiter: {
    conduct: ["Keep a promise made to someone with less power than you.", "Give counsel without being asked to lead."],
    discipline: ["Thursday yellow food; study for 30 minutes.", "Respect the teacher you have been dismissing."],
    charity: ["Turmeric, chana dal or yellow cloth on a Thursday.", "Fund a student's fees."],
  },
  Venus: {
    conduct: ["Restore one relationship you have let go dull.", "Keep your surroundings beautiful; Venus remedies start with the room."],
    discipline: ["Friday white or pastel, no intoxicants.", "Practice one art weekly, badly and regularly."],
    charity: ["White rice, curd, perfume or cloth on a Friday.", "Support a woman's education or a care home."],
  },
  Saturn: {
    conduct: ["Do the unpaid, unglamorous task first.", "Keep a schedule for six weeks without negotiating with it."],
    discipline: ["Saturday sesame oil lamp under a peepal or in the south-west.", "Serve someone older for an hour weekly."],
    charity: ["Black sesame, mustard oil, iron or black cloth on a Saturday.", "Pay a worker before they ask."],
  },
  Rahu: {
    conduct: ["Delay any purchase over one month's income by one week.", "Name the obsession out loud — Rahu's remedy is visibility."],
    discipline: ["No screens after 22:00 for one week.", "Keep a written log of what you chase."],
    charity: ["Coconut, blue or dark cloth on a Saturday.", "Feed stray dogs."],
  },
  Ketu: {
    conduct: ["Finish the abandoned thing before starting a new one.", "Sit still for ten minutes without input."],
    discipline: ["Meditation, twice daily, short and unbroken.", "Give away one object a week."],
    charity: ["Blankets, sesame or a two-coloured blanket on a Tuesday.", "Support a hospice or a shelter."],
  },
};

export function remedyPlan(chart: ChartSnapshot): RemedyPlan {
  const ranked = [...chart.positions]
    .filter((position) => position.planet !== "Rahu" && position.planet !== "Ketu")
    .sort((a, b) => scoreDignity(b.dignity) - scoreDignity(a.dignity));
  const weakest = ranked[0];
  const table = REMEDY_TABLE[weakest.planet] ?? REMEDY_TABLE.Saturn;
  return {
    primary: {
      planet: weakest.planet,
      sanskrit: PLANETS[weakest.planet].sanskrit,
      house: weakest.house,
      sign: weakest.sign,
      dignity: weakest.dignity,
      reason: `${weakest.planet} is the chart's most constrained planet (${weakest.dignity} in ${signName(weakest.sign)}, ${weakest.house}th house) and rules ${PLANETS[weakest.planet].karaka}.`,
    },
    conduct: table.conduct,
    discipline: table.discipline,
    charity: table.charity,
    timing: [
      `${weakest.planet} days are the weekly anchor for these practices.`,
      "Start on the waxing Moon and hold for six weeks before judging anything.",
      "Any remedy without the conduct change is decoration.",
    ],
  };
}

function scoreDignity(dignity: string): number {
  if (dignity === "Exalted") return 0;
  if (dignity === "Own sign") return 1;
  if (dignity === "Friendly") return 2;
  if (dignity === "Neutral") return 3;
  if (dignity === "Inimical") return 4;
  return 5;
}

export const PLACE_CITIES: { name: string; latitude: number; longitude: number; timeZone: string }[] = [
  { name: "Mumbai, India", latitude: 19.076, longitude: 72.8777, timeZone: "Asia/Kolkata" },
  { name: "Delhi, India", latitude: 28.6139, longitude: 77.209, timeZone: "Asia/Kolkata" },
  { name: "Kolkata, India", latitude: 22.5726, longitude: 88.3639, timeZone: "Asia/Kolkata" },
  { name: "Bengaluru, India", latitude: 12.9716, longitude: 77.5946, timeZone: "Asia/Kolkata" },
  { name: "Chennai, India", latitude: 13.0827, longitude: 80.2707, timeZone: "Asia/Kolkata" },
  { name: "Hyderabad, India", latitude: 17.385, longitude: 78.4867, timeZone: "Asia/Kolkata" },
  { name: "Pune, India", latitude: 18.5204, longitude: 73.8567, timeZone: "Asia/Kolkata" },
  { name: "Ahmedabad, India", latitude: 23.0225, longitude: 72.5714, timeZone: "Asia/Kolkata" },
  { name: "Jaipur, India", latitude: 26.9124, longitude: 75.7873, timeZone: "Asia/Kolkata" },
  { name: "Varanasi, India", latitude: 25.3176, longitude: 82.9739, timeZone: "Asia/Kolkata" },
  { name: "Amritsar, India", latitude: 31.634, longitude: 74.8723, timeZone: "Asia/Kolkata" },
  { name: "Dubai, UAE", latitude: 25.2048, longitude: 55.2708, timeZone: "Asia/Dubai" },
  { name: "London, UK", latitude: 51.5074, longitude: -0.1278, timeZone: "Europe/London" },
  { name: "Singapore", latitude: 1.3521, longitude: 103.8198, timeZone: "Asia/Singapore" },
  { name: "New York, USA", latitude: 40.7128, longitude: -74.006, timeZone: "America/New_York" },
];

export function placeByName(name: string): BirthPlace {
  const needle = name.trim().toLowerCase();
  return PLACE_CITIES.find((city) => city.name.toLowerCase().startsWith(needle) || needle.startsWith(city.name.toLowerCase().split(",")[0])) ?? PLACE_CITIES[0];
}
