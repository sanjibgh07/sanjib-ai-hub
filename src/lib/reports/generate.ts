import { calculateChart, calculateTransits, type ChartSnapshot } from "@/lib/astrology/chart-engine";
import { calculateAntardashas, calculateMahadashas, calculateSookshmas, type MahadashaPeriod } from "@/lib/astrology/dasha";
import { calculateKpDivisions } from "@/lib/astrology/kp";
import { calculateMilan } from "@/lib/astrology/milan";
import { calculateNumerology, NUMBER_MEANINGS } from "@/lib/astrology/numerology";
import { nakshatra } from "@/lib/astrology/nakshatra";
import { detectYogas, sadeSati } from "@/lib/astrology/yogas";
import { HOUSES, PLANETS, SIGNS, elementBalance, modeBalance, planetInHouseSentence, signFull, signName } from "@/lib/interpretation";
import type { BirthProfile } from "@/lib/astrology/domain";
import type { Report } from "@/lib/catalog";
import { fmtDate } from "@/lib/format";

export type ReportSection = {
  heading: string;
  paragraphs: string[];
  table?: { columns: string[]; rows: string[][] };
};

export type GeneratedReport = {
  slug: string;
  title: string;
  subtitle: string;
  meta: string[];
  sections: ReportSection[];
  generatedAt: string;
};

type Ctx = {
  profile: BirthProfile;
  chart: ChartSnapshot;
  partner?: BirthProfile;
  report: Report;
  deep: boolean;
};

const CURRENT = new Date();

function planetTable(chart: ChartSnapshot) {
  return {
    columns: ["Planet", "Sign", "Degree", "Nakshatra", "Pada", "House", "Dignity"],
    rows: chart.positions.map((position) => [
      `${position.planet}${position.retrograde ? " ℞" : ""}${position.combust ? " · combust" : ""}`,
      signName(position.sign),
      `${Math.floor(position.degree)}°${String(Math.round((position.degree % 1) * 60)).padStart(2, "0")}'`,
      nakshatra(position.nakshatra).name,
      String(position.pada),
      String(position.house),
      position.dignity,
    ]),
  };
}

function houseTable(chart: ChartSnapshot) {
  const byHouse = new Map<number, string[]>();
  for (let house = 1; house <= 12; house += 1) byHouse.set(house, []);
  for (const position of chart.positions) {
    if (position.planet === "Rahu" || position.planet === "Ketu") continue;
    byHouse.get(position.house)?.push(position.planet);
  }
  return {
    columns: ["House", "Sign", "Signifies", "Occupants"],
    rows: Array.from({ length: 12 }, (_, index) => {
      const house = index + 1;
      const sign = chart.houses[index];
      return [String(house), signName(sign), HOUSES[index], byHouse.get(house)?.join(", ") || "—"];
    }),
  };
}

function dashaTable(profile: BirthProfile, chart: ChartSnapshot, count = 9) {
  const periods = calculateMahadashas(profile, chart, count);
  return {
    columns: ["Mahadasha", "From", "To", "Years"],
    rows: periods.map((period) => [period.lord, fmtDate(period.start), fmtDate(period.end), period.nominalYears.toFixed(1)]),
  };
}

function currentPeriod(profile: BirthProfile, chart: ChartSnapshot) {
  const mahadashas = calculateMahadashas(profile, chart, 12);
  const now = Date.now();
  const mahadasha = mahadashas.find((period) => new Date(period.start).getTime() <= now && new Date(period.end).getTime() > now) ?? mahadashas[0];
  const antardashas = calculateAntardashas(mahadasha);
  const antardasha = antardashas.find((period) => new Date(period.start).getTime() <= now && new Date(period.end).getTime() > now) ?? antardashas[0];
  const sookshmas = calculateSookshmas(antardasha);
  const sookshma = sookshmas.find((period) => new Date(period.start).getTime() <= now && new Date(period.end).getTime() > now) ?? sookshmas[0];
  return { mahadasha, antardasha, sookshma };
}

function planetsIn(chart: ChartSnapshot, houses: number[]) {
  return chart.positions.filter((position) => houses.includes(position.house));
}

function describe(chart: ChartSnapshot, houses: number[], label: string): string[] {
  const occupants = planetsIn(chart, houses);
  if (!occupants.length) {
    const lord = chart.houses[houses[0] - 1];
    return [`No planet occupies the ${houses.join("/")} houses that carry ${label}. Read them through their lord, ${SIGNS[lord - 1].lord}, and through the periods of that lord.`];
  }
  return occupants.map((position) => planetInHouseSentence(position.planet, position.house, position.sign, position.dignity));
}

function lagnaSection(ctx: Ctx): ReportSection {
  const { chart } = ctx;
  const lagnaStar = nakshatra(chart.ascendantNakshatra);
  const lagnaPada = Math.floor((chart.ascendant % (360 / 27)) / (360 / 108)) + 1;
  return {
    heading: "Ascendant and the mind",
    paragraphs: [
      `The rising degree is ${signFull(chart.ascendantSign)} ${Math.floor(chart.ascendantDegree)}°${String(Math.round((chart.ascendantDegree % 1) * 60)).padStart(2, "0")}' in ${lagnaStar.name}, pada ${lagnaPada}. The lagna lord is ${SIGNS[chart.ascendantSign - 1].lord}, which sets the tone of the whole chart.`,
      `The Moon stands in ${signFull(chart.moonSign)} in the ${chart.positions.find((p) => p.planet === "Moon")?.house}th house, in ${nakshatra(chart.positions.find((p) => p.planet === "Moon")?.nakshatra ?? 1).name}. Moon sign describes the emotional weather you live inside; the lagna describes how it is presented outward.`,
      `Sun in ${signFull(chart.sunSign)} gives the chart its visible direction. Born on a ${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][chart.weekday]}, the day lord is ${chart.weekdayLord}.`,
    ],
  };
}

function yogaSection(ctx: Ctx): ReportSection {
  const yogas = detectYogas(ctx.chart);
  const present = yogas.filter((yoga) => yoga.present);
  return {
    heading: "Yogas actually present",
    paragraphs: present.length
      ? present.map((yoga) => `${yoga.name} — ${yoga.detail}`)
      : ["None of the combinations checked here form in this chart. That is not a deficiency; most charts carry their structure in house rulership and dasha rather than in named yogas."],
    table: {
      columns: ["Combination", "Present", "Basis"],
      rows: yogas.map((yoga) => [yoga.name, yoga.present ? "Yes" : "No", yoga.detail]),
    },
  };
}

function dashaSection(ctx: Ctx): ReportSection {
  const { mahadasha, antardasha, sookshma } = currentPeriod(ctx.profile, ctx.chart);
  return {
    heading: "Where the clock stands",
    paragraphs: [
      `Running Mahadasha: ${mahadasha.lord}, ${fmtDate(mahadasha.start)} to ${fmtDate(mahadasha.end)}.`,
      `Antardasha: ${antardasha.lord}, ${fmtDate(antardasha.start)} to ${fmtDate(antardasha.end)}.`,
      `Sookshma: ${sookshma.lord}, ${fmtDate(sookshma.start)} to ${fmtDate(sookshma.end)}.`,
      `${mahadasha.lord} governs the chapter; ${antardasha.lord} colours this stretch of it. Reading the two together is what separates a useful timing statement from a generic one.`,
    ],
    table: dashaTable(ctx.profile, ctx.chart),
  };
}

function transitSection(ctx: Ctx): ReportSection {
  const rows = calculateTransits(ctx.chart, CURRENT, ctx.profile.place);
  const saturn = rows.find((row) => row.planet === "Saturn");
  const jupiter = rows.find((row) => row.planet === "Jupiter");
  const sade = sadeSati(ctx.chart, saturn?.sign ?? 1);
  return {
    heading: "Transits against the natal chart",
    paragraphs: [
      `Saturn transits ${signName(saturn?.sign ?? 1)} — the ${saturn?.natalHouse}th from the natal Moon. ${sade.detail}`,
      `Jupiter transits ${signName(jupiter?.sign ?? 1)} — the ${jupiter?.natalHouse}th from the natal Moon, which is where the year's openings and indulgences tend to show up.`,
      `Rahu and Ketu move through ${signName(rows.find((row) => row.planet === "Rahu")?.sign ?? 1)} and ${signName(rows.find((row) => row.planet === "Ketu")?.sign ?? 1)}, pulling the axis of appetite and detachment.`,
    ],
    table: {
      columns: ["Planet", "Transit sign", "House from Moon", "Retrograde"],
      rows: rows.map((row) => [row.planet, signName(row.sign), String(row.natalHouse), row.retrograde ? "Yes" : "No"]),
    },
  };
}

function elementSection(ctx: Ctx): ReportSection {
  const signs = ctx.chart.positions.map((position) => position.sign);
  const elements = elementBalance(signs);
  const modes = modeBalance(signs);
  return {
    heading: "Balance of elements and modes",
    paragraphs: [
      `Fire ${elements.Fire}, Earth ${elements.Earth}, Air ${elements.Air}, Water ${elements.Water} across the nine placements.`,
      `Movable ${modes.Movable}, Fixed ${modes.Fixed}, Dual ${modes.Dual}. Where a chart leans too far into one mode, the reading is about what it costs — initiative without follow-through, or stability without movement.`,
    ],
    table: {
      columns: ["Element", "Count", "Reads as"],
      rows: [
        ["Fire", String(elements.Fire), "drive, visibility, impatience"],
        ["Earth", String(elements.Earth), "practicality, endurance, inertia"],
        ["Air", String(elements.Air), "ideas, words, distance"],
        ["Water", String(elements.Water), "feeling, memory, attachment"],
      ],
    },
  };
}

function kpSection(ctx: Ctx): ReportSection {
  const divisions = calculateKpDivisions(ctx.chart.positions);
  return {
    heading: "Cuspal sub-lord view",
    paragraphs: [
      "In the stellar method the house is judged from the planet that rules the exact starting degree of the house, and from that planet's own star and sub. The table below lists star lord and sub lord for each planet in this chart.",
    ],
    table: {
      columns: ["Planet", "Nakshatra", "Star lord", "Sub lord", "Sub-sub lord"],
      rows: divisions.map((division) => [division.planet, nakshatra(division.nakshatra).name, division.starLord, division.subLord, division.subSubLord]),
    },
  };
}

function numerologySection(ctx: Ctx): ReportSection {
  const values = calculateNumerology(ctx.profile.dateOfBirth, ctx.profile.name, ctx.profile.gender);
  return {
    heading: "Numbers from name and birth date",
    paragraphs: [
      `Moolank ${values.moolank} (birth day, read as ${NUMBER_MEANINGS[values.moolank]}).`,
      `Bhagyank ${values.bhagyank} (the whole date, read as ${NUMBER_MEANINGS[values.bhagyank]}).`,
      `Chaldean name number ${values.chaldean.compound} → ${values.chaldean.reduced}. Pythagorean destiny ${values.destiny}, soul ${values.soul}, personality ${values.personality}.`,
      `Personal year ${values.personalYear}. Missing Lo Shu numbers: ${values.loShu.missing.join(", ") || "none"}.`,
    ],
    table: {
      columns: ["Position", "Count"],
      rows: values.loShu.grid.flatMap((row, rowIndex) =>
        row.map((count, columnIndex) => [`${[4, 9, 2, 3, 5, 7, 8, 1, 6][rowIndex * 3 + columnIndex]}`, String(count)]),
      ),
    },
  };
}

function milanSection(ctx: Ctx): ReportSection | null {
  if (!ctx.partner) return null;
  const result = calculateMilan(ctx.profile, ctx.partner, ctx.chart.ayanamsa);
  return {
    heading: `Kundli Milan — ${ctx.profile.name} with ${ctx.partner.name}`,
    paragraphs: [
      `Total ${result.total} of 36: ${result.verdict}.`,
      ...result.notes,
      "The eight-koota score is a first filter, not a verdict. Two charts can score high and still need the dasha view; two can score low and work because the Moons are supported elsewhere.",
    ],
    table: {
      columns: ["Koota", "Points", "Out of", "Detail"],
      rows: result.kootas.map((koota) => [koota.name, String(koota.points), String(koota.max), koota.detail]),
    },
  };
}

function careerSection(ctx: Ctx): ReportSection {
  const tenth = ctx.chart.positions.find((position) => position.house === 10);
  const tenthSign = ctx.chart.houses[9];
  const lord = SIGNS[tenthSign - 1].lord;
  return {
    heading: "Career and public work",
    paragraphs: [
      `The 10th house falls in ${signFull(tenthSign)}, ruled by ${lord}. Career reads through ${lord}'s placement and period more than through any single "best profession" list.`,
      tenth ? `${tenth.planet} occupies the 10th — ${PLANETS[tenth.planet].keywords} colour the public role.` : "The 10th is unoccupied, so the career signature is carried by the 10th lord and by the dasha of that lord.",
      `Planets in the 2nd, 6th, 10th and 11th carry income and service. ${describe(ctx.chart, [2, 6, 10, 11], "income and service").join(" ")}`,
    ],
  };
}

function healthSection(ctx: Ctx): ReportSection {
  return {
    heading: "Vitality and the body's weak points",
    paragraphs: [
      "This section reads the chart's structural tendencies only. It is not medical advice and cannot substitute for diagnosis.",
      ...describe(ctx.chart, [1, 6, 8], "constitution, illness and endurance"),
      `The 6th house sits in ${signFull(ctx.chart.houses[5])}, the 8th in ${signFull(ctx.chart.houses[7])}. Where malefics occupy these, the reading is about recovery time rather than illness itself.`,
    ],
  };
}

function educationSection(ctx: Ctx): ReportSection {
  return {
    heading: "Study, learning and examinations",
    paragraphs: [
      `The 4th (schooling), 5th (intelligence) and 9th (higher learning) houses sit in ${signName(ctx.chart.houses[3])}, ${signName(ctx.chart.houses[4])} and ${signName(ctx.chart.houses[8])}.`,
      ...describe(ctx.chart, [4, 5, 9], "learning"),
      `Mercury sits in ${signName(ctx.chart.positions.find((p) => p.planet === "Mercury")?.sign ?? 1)}, Jupiter in ${signName(ctx.chart.positions.find((p) => p.planet === "Jupiter")?.sign ?? 1)}. Mercury governs the mechanics of study; Jupiter governs the appetite for it.`,
    ],
  };
}

function relationshipSection(ctx: Ctx): ReportSection {
  return {
    heading: "Relationship pattern",
    paragraphs: [
      `The 7th house falls in ${signFull(ctx.chart.houses[6])}, ruled by ${SIGNS[ctx.chart.houses[6] - 1].lord}. Venus sits in ${signName(ctx.chart.positions.find((p) => p.planet === "Venus")?.sign ?? 1)}, the Moon in ${signName(ctx.chart.moonSign)}.`,
      ...describe(ctx.chart, [7, 5, 11], "partnership, affection and friendship"),
      "The 7th describes what partnership is asked to provide; the 5th describes how affection is offered; the 11th describes the network a relationship lives inside.",
    ],
  };
}

function moneySection(ctx: Ctx): ReportSection {
  return {
    heading: "Money, assets and debt",
    paragraphs: [
      `The 2nd house (accumulation) sits in ${signFull(ctx.chart.houses[1])}, the 11th (gains) in ${signFull(ctx.chart.houses[10])}, the 12th (expense) in ${signFull(ctx.chart.houses[11])}.`,
      ...describe(ctx.chart, [2, 11, 12], "earning, gains and outflow"),
      `Debt and obligation read through the 6th: ${describe(ctx.chart, [6], "debt").join(" ")}`,
    ],
  };
}

function remediesSection(ctx: Ctx): ReportSection {
  const weakest = [...ctx.chart.positions]
    .filter((position) => position.planet !== "Rahu" && position.planet !== "Ketu")
    .sort((a, b) => rank(a.dignity) - rank(b.dignity))[0];
  const meta = PLANETS[weakest.planet];
  return {
    heading: "Remedial direction",
    paragraphs: [
      `The weakest dignified placement in this chart is ${weakest.planet} in ${signName(weakest.sign)} (${weakest.dignity}), in the ${weakest.house}th house.`,
      `${weakest.planet} (${meta.sanskrit}) carries ${meta.karaka}. Classical remedial practice works on three levels: conduct (how the karaka's domain is treated in daily life), discipline (day, colour, and habit associated with the planet), and charity (giving away what the planet over-demands).`,
      "Any remedy taken without the conduct change is decoration. The chart shows where the pressure sits; it does not prescribe a purchase.",
    ],
  };
}

function rank(dignity: string): number {
  if (dignity === "Exalted") return 0;
  if (dignity === "Own sign") return 1;
  if (dignity === "Friendly") return 2;
  if (dignity === "Neutral") return 3;
  if (dignity === "Inimical") return 4;
  return 5;
}

const SPECIFIC: Record<string, (ctx: Ctx) => ReportSection[]> = {
  "career-wealth-chart-reading": (ctx) => [careerSection(ctx), moneySection(ctx)],
  "profession-chart-reading": (ctx) => [careerSection(ctx)],
  "career-vedic-numerology": (ctx) => [numerologySection(ctx)],
  "general-reading-vedic-numerology": (ctx) => [numerologySection(ctx)],
  "day-reading-vedic-numerology": (ctx) => [numerologySection(ctx)],
  "name-numerology-report": (ctx) => [numerologySection(ctx)],
  "vedic-numerology-pro": (ctx) => [numerologySection(ctx)],
  "relationship-chart-reading": (ctx) => [relationshipSection(ctx)],
  "love-and-relationship-journey-prem-awastha": (ctx) => [relationshipSection(ctx)],
  "marriage-dynamics-reading-vivah-awastha": (ctx) => [relationshipSection(ctx), milanSection(ctx)].filter(Boolean) as ReportSection[],
  "intimacy-chemistry-for-two-kama-milan": (ctx) => [milanSection(ctx), relationshipSection(ctx)].filter(Boolean) as ReportSection[],
  "education-chart-reading": (ctx) => [educationSection(ctx)],
  "exam-and-result-journey-pariksha-awastha": (ctx) => [educationSection(ctx)],
  "skill-and-talent-discovery-kaushal-awastha": (ctx) => [educationSection(ctx), careerSection(ctx)],
  "vitality-constitution-reading-arogya-awastha": (ctx) => [healthSection(ctx)],
  "mindfulness-mental-health-chaitanya-awastha": (ctx) => [healthSection(ctx), lagnaSection(ctx)],
  "pregnancy-journey-garbh-awastha": (ctx) => [healthSection(ctx)],
  "3-month-food-schedule-anna-vidhi": (ctx) => [healthSection(ctx), dashaSection(ctx)],
  "founders-business-chart-reading-nigam-awastha": (ctx) => [careerSection(ctx), moneySection(ctx)],
  "workplace-career-dynamics-seva-awastha": (ctx) => [careerSection(ctx)],
  "spiritual-path-reading-sadhana-awastha": (ctx) => [lagnaSection(ctx), yogaSection(ctx)],
  "soul-journey-karmic-architecture-atma-yatra-awastha": (ctx) => [yogaSection(ctx), dashaSection(ctx)],
  "karmic-chart-reading": (ctx) => [yogaSection(ctx), dashaSection(ctx)],
  "personality-duality-the-inner-mask-vyaktitva-dvaita-awastha": (ctx) => [lagnaSection(ctx), elementSection(ctx)],
  "communication-influence-style-samvaad-awastha": (ctx) => [lagnaSection(ctx), careerSection(ctx)],
  "physical-portrait-deha-darshan": (ctx) => [lagnaSection(ctx), healthSection(ctx)],
  "strategic-charity-karmic-remediation-daana-awastha": (ctx) => [remediesSection(ctx)],
  "travel-adventure-blueprint-bhraman-awastha": (ctx) => [dashaSection(ctx), transitSection(ctx)],
  "leisure-hobbies-hidden-self-kreeda-awastha": (ctx) => [lagnaSection(ctx), elementSection(ctx)],
  "friendship-social-circle-maitri-awastha": (ctx) => [relationshipSection(ctx)],
  "family-dynamics-reading-kutumb-awastha": (ctx) => [relationshipSection(ctx), healthSection(ctx)],
};

const BY_CATEGORY: Record<string, (ctx: Ctx) => ReportSection[]> = {
  birth: (ctx) => [lagnaSection(ctx), elementSection(ctx), yogaSection(ctx), dashaSection(ctx), transitSection(ctx)],
  numerology: (ctx) => [numerologySection(ctx), dashaSection(ctx)],
  compatibility: (ctx) => [relationshipSection(ctx), elementSection(ctx), dashaSection(ctx)],
  health: (ctx) => [healthSection(ctx), elementSection(ctx), dashaSection(ctx)],
  education: (ctx) => [educationSection(ctx), dashaSection(ctx)],
  prediction: (ctx) => [dashaSection(ctx), transitSection(ctx), yogaSection(ctx)],
  other: (ctx) => [lagnaSection(ctx), dashaSection(ctx)],
};

export function generateReport(profile: BirthProfile, report: Report, partner?: BirthProfile): GeneratedReport {
  const chart = calculateChart({ profile, ayanamsa: "lahiri" });
  const ctx: Ctx = { profile, chart, partner, report, deep: report.credits >= 50 };
  const specific = SPECIFIC[report.slug];
  const sections: ReportSection[] = [];

  sections.push({
    heading: "Chart basis",
    paragraphs: [
      `${profile.name}, born ${fmtDate(profile.dateOfBirth)} at ${profile.timeOfBirth} in ${profile.place.name}.`,
      `All calculations use the Lahiri ayanamsa (${chart.ayanamsaValue.toFixed(4)}°), whole-sign houses and the Vimshottari dasha. The moment is converted from the birthplace time zone before any longitude is taken.`,
    ],
    table: planetTable(chart),
  });

  sections.push(...(specific ? specific(ctx) : (BY_CATEGORY[report.category] ?? BY_CATEGORY.other)(ctx)));

  if (!specific || report.credits >= 20) sections.push(yogaSection(ctx));
  if (report.credits >= 20) sections.push(dashaSection(ctx), transitSection(ctx));
  if (report.credits >= 50) sections.push(houseTableSection(ctx), kpSection(ctx), remediesSection(ctx));

  return {
    slug: report.slug,
    title: report.name,
    subtitle: report.tagline,
    meta: [profile.name, `${fmtDate(profile.dateOfBirth)} · ${profile.timeOfBirth}`, profile.place.name, `Lahiri ${chart.ayanamsaValue.toFixed(3)}°`],
    sections,
    generatedAt: new Date().toISOString(),
  };
}

function houseTableSection(ctx: Ctx): ReportSection {
  return {
    heading: "All twelve houses",
    paragraphs: ["Whole-sign houses from the ascending sign. Occupants are given with the house lord's sign for reference."],
    table: houseTable(ctx.chart),
  };
}

export { planetTable, houseTable, currentPeriod };
export type { MahadashaPeriod };
