import { calculateChart, calculateTransits, type ChartSnapshot, type PlanetName } from "@/lib/astrology/chart-engine";
import { calculateAntardashas, calculateMahadashas, calculateSookshmas } from "@/lib/astrology/dasha";
import { calculateKpDivisions } from "@/lib/astrology/kp";
import { calculateMilan } from "@/lib/astrology/milan";
import { calculateNumerology, NUMBER_MEANINGS } from "@/lib/astrology/numerology";
import { nakshatra } from "@/lib/astrology/nakshatra";
import { calculatePanchang } from "@/lib/astrology/panchang";
import { generateRectificationCandidates } from "@/lib/astrology/rectification";
import { scanMuhurat, type MuhuratEventType } from "@/lib/astrology/muhurat";
import { detectYogas } from "@/lib/astrology/yogas";
import { HOUSES, PLANETS, SIGNS, signName } from "@/lib/interpretation";
import { getTool } from "@/lib/tools/defs";
import type { ToolBlock, ToolDef, ToolInput, ToolResult } from "@/lib/tools/schema";
import { dayCast, nowcast, pastPeriod, periodForecast, placeByName, remedyPlan, taraOf, PLACE_CITIES } from "@/lib/forecast";
import { analyzeVastu, type Direction, type RoomName } from "@/lib/vastu";
import { fmtDate, fmtDateTime, fmtTime, isoDate } from "@/lib/format";
import type { BirthProfile, LifeEvent } from "@/lib/astrology/domain";

const str = (input: ToolInput, key: string, fallback = ""): string => (input[key] ?? "").trim() || fallback;

export function withDefaults(tool: ToolDef, input: ToolInput): ToolInput {
  const filled: ToolInput = { ...input };
  for (const field of tool.fields) {
    const current = filled[field.name];
    if ((current === undefined || current === "") && field.def !== undefined) filled[field.name] = field.def;
  }
  if (filled.place && !PLACE_CITIES.some((city) => city.name === filled.place)) filled.place = "Mumbai, India";
  if (filled.place2 && !PLACE_CITIES.some((city) => city.name === filled.place2)) filled.place2 = filled.place;
  return filled;
}

function profileOf(input: ToolInput, prefix = ""): BirthProfile {
  const placeName = str(input, `place${prefix}`, "Mumbai, India");
  return {
    id: `${prefix || "a"}-${Date.now()}`,
    name: str(input, `name${prefix}`, "Seeker"),
    dateOfBirth: str(input, `dob${prefix}`, "1990-01-01"),
    timeOfBirth: normalizeTime(str(input, `tob${prefix}`, "12:00")),
    place: placeByName(placeName),
    gender: str(input, `gender${prefix}`) || undefined,
  };
}

function normalizeTime(value: string): string {
  if (!value) return "12:00:00";
  return value.length === 5 ? `${value}:00` : value.slice(0, 8);
}

function chartOf(input: ToolInput): ChartSnapshot {
  return calculateChart({ profile: profileOf(input), ayanamsa: "lahiri" });
}

function dms(degree: number): string {
  const d = Math.floor(degree);
  const m = Math.floor((degree - d) * 60);
  const s = Math.round((((degree - d) * 60) - m) * 60);
  return `${d}°${String(m).padStart(2, "0")}'${String(s).padStart(2, "0")}"`;
}

function cells(chart: ChartSnapshot) {
  return Array.from({ length: 12 }, (_, index) => {
    const house = index + 1;
    const sign = chart.houses[index];
    const planets = chart.positions.filter((position) => position.house === house).map((position) => position.planet);
    return { house, sign: signName(sign), signIndex: sign, planets };
  });
}

function chartBlocks(chart: ChartSnapshot, style: "north" | "south"): ToolBlock[] {
  return [
    { kind: "chart-grid", label: style === "north" ? "D1 · North Indian chart" : "D1 · South Indian chart", cells: cells(chart) },
    {
      kind: "table",
      title: "Planetary positions",
      columns: ["Planet", "Sign", "Degree", "Nakshatra", "Pada", "House", "Dignity"],
      rows: chart.positions.map((position) => [
        `${position.planet}${position.retrograde ? " ℞" : ""}${position.combust ? " · c" : ""}`,
        signName(position.sign),
        dms(position.degree),
        nakshatra(position.nakshatra).name,
        String(position.pada),
        String(position.house),
        position.dignity,
      ]),
    },
  ];
}

function score(value: number, max: number, label: string, note: string): ToolBlock {
  return { kind: "score", label, value, max, note };
}

function monthStart(): string {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
}

/* ------------------------------------------------------------------ tools */

function runChart(input: ToolInput): ToolResult {
  const profile = profileOf(input);
  const chart = chartOf(input);
  const style = (str(input, "style", "north") === "south" ? "south" : "north") as "north" | "south";
  const moon = chart.positions.find((position) => position.planet === "Moon")!;
  const retro = chart.positions.filter((position) => position.retrograde).map((position) => position.planet);
  const combust = chart.positions.filter((position) => position.combust).map((position) => position.planet);

  return {
    tool: "chart",
    title: "Birth chart",
    subtitle: `${profile.name} · ${fmtDate(profile.dateOfBirth)} ${profile.timeOfBirth.slice(0, 5)} · ${profile.place.name}`,
    meta: [`Lahiri ayanamsa ${chart.ayanamsaValue.toFixed(4)}°`, `Whole-sign houses`, `Ascendant ${signName(chart.ascendantSign)} ${dms(chart.ascendantDegree)}`],
    blocks: [
      {
        kind: "facts",
        items: [
          { label: "Lagna", value: `${signName(chart.ascendantSign)} ${dms(chart.ascendantDegree)}` },
          { label: "Lagna nakshatra", value: nakshatra(chart.ascendantNakshatra).name },
          { label: "Lagna lord", value: SIGNS[chart.ascendantSign - 1].lord },
          { label: "Moon", value: `${signName(chart.moonSign)} · ${nakshatra(moon.nakshatra).name} pada ${moon.pada}` },
          { label: "Sun", value: signName(chart.sunSign) },
          { label: "Navamsa lagna", value: signName(chart.navamsaLagna) },
          { label: "Day lord", value: chart.weekdayLord },
          { label: "Tithi at birth", value: `${chart.paksha} · tithi ${chart.tithi}` },
        ],
      },
      ...chartBlocks(chart, style),
      {
        kind: "text",
        title: "What the placements say",
        paragraphs: [
          `The chart rises in ${SIGNS[chart.ascendantSign - 1].name}, ruled by ${SIGNS[chart.ascendantSign - 1].lord}. That lord's own placement is where the chart's direction gets decided — everything else describes the material it works with.`,
          `The Moon sits in ${signName(chart.moonSign)} in the ${moon.house}th, in ${nakshatra(moon.nakshatra).name}. ${nakshatra(moon.nakshatra).nature}. Moon in the ${moon.house}th puts the emotional attention on ${HOUSES[moon.house - 1]}.`,
          retro.length ? `Retrograde at birth: ${retro.join(", ")}. A retrograde planet works inward before it works outward — the faculty is present but arrives after reflection.` : "No planet is retrograde at birth.",
          combust.length ? `Combust (too close to the Sun): ${combust.join(", ")}. The planet's expression is filtered through the ego and needs deliberate articulation.` : "No planet is combust.",
        ],
      },
    ],
  };
}

function runPanchang(input: ToolInput): ToolResult {
  const date = str(input, "date", isoDate());
  const place = placeByName(str(input, "place", "Mumbai, India"));
  const panchang = calculatePanchang(date, place, "lahiri");
  const tz = place.timeZone;

  return {
    tool: "panchang",
    title: "Panchang",
    subtitle: `${fmtDate(date)} · ${place.name}`,
    meta: [
      panchang.sunrise ? `Sunrise ${fmtTime(panchang.sunrise, tz)}` : "Sunrise unavailable",
      panchang.sunset ? `Sunset ${fmtTime(panchang.sunset, tz)}` : "Sunset unavailable",
      panchang.weekdayName,
    ],
    blocks: [
      {
        kind: "facts",
        items: [
          { label: "Tithi", value: `${panchang.tithi.name}${panchang.tithi.endsAt ? ` · ends ${fmtTime(panchang.tithi.endsAt, tz)}` : ""}` },
          { label: "Nakshatra", value: `${panchang.nakshatra.name}${panchang.nakshatra.endsAt ? ` · ends ${fmtTime(panchang.nakshatra.endsAt, tz)}` : ""}` },
          { label: "Yoga", value: `${panchang.yoga.name}${panchang.yoga.endsAt ? ` · ends ${fmtTime(panchang.yoga.endsAt, tz)}` : ""}` },
          { label: "Karana", value: `${panchang.karana.name}${panchang.karana.endsAt ? ` · ends ${fmtTime(panchang.karana.endsAt, tz)}` : ""}` },
          { label: "Moon sign", value: signName(panchang.moonSign) },
          { label: "Rahu Kaal", value: panchang.rahuKaal ? `${fmtTime(panchang.rahuKaal.start, tz)} – ${fmtTime(panchang.rahuKaal.end, tz)}` : "—" },
          { label: "Gulika Kaal", value: panchang.gulikaKaal ? `${fmtTime(panchang.gulikaKaal.start, tz)} – ${fmtTime(panchang.gulikaKaal.end, tz)}` : "—" },
          { label: "Yamaganda", value: panchang.yamaganda ? `${fmtTime(panchang.yamaganda.start, tz)} – ${fmtTime(panchang.yamaganda.end, tz)}` : "—" },
          { label: "Abhijit", value: panchang.abhijit ? `${fmtTime(panchang.abhijit.start, tz)} – ${fmtTime(panchang.abhijit.end, tz)}` : "—" },
        ],
      },
      {
        kind: "table",
        title: "Choghadiya",
        columns: ["Segment", "Quality", "From", "To"],
        rows: panchang.choghadiya.map((part) => [part.name, part.kind, fmtTime(part.start, tz), fmtTime(part.end, tz)]),
      },
      {
        kind: "table",
        title: "Hora · planetary hours",
        columns: ["Part", "Lord", "From", "To"],
        rows: panchang.hora.map((part) => [part.part, part.lord, fmtTime(part.start, tz), fmtTime(part.end, tz)]),
      },
      {
        kind: "text",
        paragraphs: [
          `${panchang.tithi.name} sets the day's emotional pitch; ${panchang.nakshatra.name} decides which kind of work the day supports. ${nakshatra(panchang.nakshatra.number).career} is the star's own domain.`,
          "Rahu Kaal, Gulika and Yamaganda are the three segments of the daylight that classical practice leaves for maintenance rather than initiation. They are spans to avoid starting things in, not to fear.",
        ],
      },
    ],
  };
}

function runMuhurat(input: ToolInput): ToolResult {
  const place = placeByName(str(input, "place", "Mumbai, India"));
  const eventType = str(input, "event", "marriage") as MuhuratEventType;
  const days = Number(str(input, "days", "60"));
  const from = str(input, "fromDate", isoDate());
  const scan = scanMuhurat(eventType, place, from, undefined, days);
  const tz = place.timeZone;
  const top = scan.candidates.slice(0, 8);

  const blocks: ToolBlock[] = [
    {
      kind: "table",
      title: `${top.length} workable days for ${eventType.replace(/-/g, " ")}`,
      columns: ["Date", "Score", "Tithi", "Nakshatra", "Best window"],
      rows: top.map((candidate) => [
        fmtDate(candidate.date),
        candidate.score.toFixed(1),
        `${candidate.day.paksha} ${candidate.day.tithi}`,
        nakshatra(candidate.day.nakshatra).name,
        candidate.bestWindows[0] ? `${fmtTime(candidate.bestWindows[0].start, tz)} – ${fmtTime(candidate.bestWindows[0].end, tz)}` : "—",
      ]),
    },
  ];

  const best = top[0];
  if (best) {
    blocks.push({
      kind: "table",
      title: `Windows on ${fmtDate(best.date)}`,
      columns: ["Window", "Favourable", "Pakshi strength", "Reasons"],
      rows: best.day.windows.map((window) => [
        `${fmtTime(window.start, tz)} – ${fmtTime(window.end, tz)}`,
        window.favourable ? "Yes" : "No",
        window.pakshiStrength === null ? "—" : window.pakshiStrength.toFixed(1),
        window.reasons.slice(0, 3).join("; ") || "—",
      ]),
    });
  }

  blocks.push({
    kind: "list",
    title: "How to read this scan",
    items: [
      `Rule set: ${scan.ruleSet}.`,
      `Scanned ${scan.daysScanned} days from ${fmtDate(scan.fromDate)}. ${scan.candidates.length} days passed.`,
      "The score weighs tithi, nakshatra, weekday, yoga and karana. A passing day is a day that does not obstruct — never a guarantee of outcome.",
      "Take the window, not the whole day. Within a passing day, only a few horas and choghadiya carry the action.",
    ],
  });

  return {
    tool: "muhurat",
    title: "Muhurat scan",
    subtitle: `${eventType.replace(/-/g, " ")} · ${place.name} · from ${fmtDate(from)}`,
    meta: [`${scan.candidates.length} passing days in ${scan.daysScanned}`, `Time zone ${place.timeZone}`],
    blocks,
  };
}

function runDasha(input: ToolInput): ToolResult {
  const profile = profileOf(input);
  const chart = chartOf(input);
  const count = Number(str(input, "years", "9"));
  const periods = calculateMahadashas(profile, chart, count);
  const now = Date.now();
  const current = periods.find((period) => new Date(period.start).getTime() <= now && new Date(period.end).getTime() > now) ?? periods[0];
  const antardashas = calculateAntardashas(current);
  const running = antardashas.find((period) => new Date(period.start).getTime() <= now && new Date(period.end).getTime() > now) ?? antardashas[0];
  const sookshmas = calculateSookshmas(running);

  return {
    tool: "dasha",
    title: "Vimshottari dasha",
    subtitle: `${profile.name} · from the Moon in ${nakshatra(chart.positions.find((p) => p.planet === "Moon")!.nakshatra).name}`,
    meta: [`Moon nakshatra ${nakshatra(chart.positions.find((p) => p.planet === "Moon")!.nakshatra).name}`, `Balance of first period carried from birth`],
    blocks: [
      {
        kind: "facts",
        items: [
          { label: "Mahadasha", value: `${current.lord} · ${fmtDate(current.start)} – ${fmtDate(current.end)}` },
          { label: "Antardasha", value: `${running.lord} · ${fmtDate(running.start)} – ${fmtDate(running.end)}` },
          { label: "Sookshma", value: `${sookshmas[0].lord} · ${fmtDate(sookshmas[0].start)} – ${fmtDate(sookshmas[0].end)}` },
        ],
      },
      {
        kind: "table",
        title: "Mahadasha sequence",
        columns: ["Lord", "From", "To", "Years", "Running"],
        rows: periods.map((period) => [
          MATCH_LORD[period.lord] ?? period.lord,
          fmtDate(period.start),
          fmtDate(period.end),
          period.nominalYears.toFixed(2),
          period === current ? "●" : "",
        ]),
      },
      {
        kind: "table",
        title: `Antardasha inside ${current.lord}`,
        columns: ["Lord", "From", "To", "Years", "Running"],
        rows: antardashas.map((period) => [
          period.lord,
          fmtDate(period.start),
          fmtDate(period.end),
          period.nominalYears.toFixed(2),
          period === running ? "●" : "",
        ]),
      },
      {
        kind: "text",
        title: "How to use it",
        paragraphs: [
          `${current.lord} Mahadasha governs the chapter: ${PLANETS[current.lord as PlanetName].karaka}.`,
          `${running.lord} colours this stretch of it, and the two together are the sentence. A supportive antardasha inside a taxing mahadasha produces a narrow opening, not a change of weather.`,
          "The dasha does not describe events that will happen to you. It describes which function of the chart is under load, and therefore which part of life a decision lands on.",
        ],
      },
    ],
  };
}

const MATCH_LORD: Record<string, string> = { Ketu: "Ketu", Venus: "Venus", Sun: "Sun", Moon: "Moon", Mars: "Mars", Rahu: "Rahu", Jupiter: "Jupiter", Saturn: "Saturn", Mercury: "Mercury" };

function runKp(input: ToolInput): ToolResult {
  const chart = chartOf(input);
  const divisions = calculateKpDivisions(chart.positions);

  return {
    tool: "kp",
    title: "KP sub-lord analysis",
    subtitle: `${str(input, "name", "Seeker")} · ${fmtDate(str(input, "dob", isoDate()))}`,
    meta: ["Star lord · sub lord · sub-sub lord", "Vimshottari proportions inside each nakshatra"],
    blocks: [
      {
        kind: "table",
        columns: ["Planet", "Nakshatra", "Star lord", "Sub lord", "Sub-sub lord", "Position in star"],
        rows: divisions.map((division) => [
          division.planet,
          nakshatra(division.nakshatra).name,
          division.starLord,
          division.subLord,
          division.subSubLord,
          `${(division.positionInNakshatra ?? 0).toFixed(2)}°`,
        ]),
      },
      {
        kind: "text",
        paragraphs: [
          "In KP the nakshatra lord promises, the sub lord fulfils or denies, and the sub-sub lord describes the manner. A planet whose sub lord does not support the matter it rules will produce the promise without the delivery.",
          `The ascendant here is ${signName(chart.ascendantSign)} ${dms(chart.ascendantDegree)}, in ${nakshatra(chart.ascendantNakshatra).name}, whose lord is ${nakshatra(chart.ascendantNakshatra).lord}. That lord's own sub decides the first house's tone.`,
        ],
      },
    ],
  };
}

function runNumerology(input: ToolInput): ToolResult {
  const name = str(input, "name", "Seeker");
  const dob = str(input, "dob", "1990-01-01");
  const values = calculateNumerology(dob, name, str(input, "gender") || undefined);

  return {
    tool: "numerology",
    title: "Vedic numerology",
    subtitle: `${name} · ${fmtDate(dob)}`,
    meta: [`Moolank ${values.moolank}`, `Bhagyank ${values.bhagyank}`, `Chaldean ${values.chaldean.compound}/${values.chaldean.reduced}`],
    blocks: [
      {
        kind: "facts",
        items: [
          { label: "Moolank (birth number)", value: `${values.moolank} — ${NUMBER_MEANINGS[values.moolank]}` },
          { label: "Bhagyank (destiny number)", value: `${values.bhagyank} — ${NUMBER_MEANINGS[values.bhagyank]}` },
          { label: "Expression / destiny", value: String(values.destiny) },
          { label: "Soul urge", value: String(values.soul) },
          { label: "Personality", value: String(values.personality) },
          { label: "Chaldean name number", value: `${values.chaldean.compound} → ${values.chaldean.reduced}` },
          { label: "Personal year", value: String(values.personalYear) },
          { label: "Ruling planet", value: values.ruler },
          { label: "Lucky numbers", value: values.lucky.numbers.join(", ") },
          { label: "Lucky colours", value: values.lucky.colours.join(", ") },
          { label: "Lucky days", value: values.lucky.days.join(", ") },
        ],
      },
      {
        kind: "table",
        title: "Lo Shu grid (count of each digit)",
        columns: ["4", "9", "2"],
        rows: values.loShu.grid.map((row) => row.map((count) => (count ? String(count) : "·"))),
      },
      {
        kind: "list",
        title: "Missing numbers and what they cost",
        items: values.loShu.missing.length
          ? values.loShu.missing.map((number) => `${number} — ${NUMBER_MEANINGS[number]}: absent from the birth grid, so it is learned rather than inherited.`)
          : ["No digit is missing from the grid."],
      },
      {
        kind: "list",
        title: "Arrows",
        items: values.loShu.arrows
          .filter((arrow) => arrow.kind !== "partial")
          .map((arrow) => `${arrow.name} — ${arrow.kind === "strength" ? "complete, a strength" : "empty, an absence"}`),
      },
    ],
  };
}

function runNakshatra(input: ToolInput): ToolResult {
  const profile = profileOf(input);
  const chart = chartOf(input);
  const moon = chart.positions.find((position) => position.planet === "Moon")!;
  const star = nakshatra(moon.nakshatra);
  const date = str(input, "date", isoDate());
  const panchang = calculatePanchang(date, profile.place, "lahiri");
  const tara = taraOf(moon.nakshatra, panchang.nakshatra.number);

  return {
    tool: "nakshatra",
    title: `${star.name} birth star`,
    subtitle: `${profile.name} · Moon in ${signName(moon.sign)} · pada ${moon.pada}`,
    meta: [`Deity ${star.deity}`, `Lord ${star.lord}`, `Gaṇa ${star.gana}`],
    blocks: [
      {
        kind: "facts",
        items: [
          { label: "Nakshatra", value: `${star.name} (${moon.nakshatra} of 27)` },
          { label: "Pada", value: String(moon.pada) },
          { label: "Ruling planet", value: star.lord },
          { label: "Deity", value: star.deity },
          { label: "Symbol", value: star.symbol },
          { label: "Element", value: star.element },
          { label: "Gaṇa", value: star.gana },
          { label: "Yoni", value: star.yoni },
          { label: "Nāḍī", value: star.nadi },
          { label: "Nature", value: star.nature },
          { label: "Career signature", value: star.career },
        ],
      },
      {
        kind: "text",
        title: "The star's own temperament",
        paragraphs: [
          `${star.name} is ruled by ${star.lord} and belongs to ${star.deity}. ${star.nature.charAt(0).toUpperCase()}${star.nature.slice(1)} is the temperament; ${star.career.toLowerCase()} is where it does its best work.`,
          `The Moon in pada ${moon.pada} shifts the accent within the star — the four padas divide the 13°20' span into navamsa quarters, and the pada changes how the same star behaves.`,
        ],
      },
      {
        kind: "facts",
        items: [
          { label: `Tara bala on ${fmtDate(date)}`, value: `${panchang.nakshatra.name} → ${tara.name}` },
          { label: "Meaning", value: tara.meaning },
          { label: "Verdict", value: tara.good ? "Favourable for new work" : "Keep to maintenance" },
        ],
      },
    ],
  };
}

function runMilan(input: ToolInput): ToolResult {
  const first = profileOf(input, "");
  const second = profileOf(input, "2");
  const result = calculateMilan(first, second, "lahiri");

  return {
    tool: "milan",
    title: "Kundli Milan",
    subtitle: `${first.name} with ${second.name}`,
    meta: [`${result.total} of 36 · ${result.verdict}`, `Moon signs ${signName(result.moonSigns[0])} / ${signName(result.moonSigns[1])}`],
    blocks: [
      score(result.total, 36, "Ashtakoota total", result.verdict),
      {
        kind: "table",
        columns: ["Koota", "Points", "Out of", "Verdict", "Basis"],
        rows: result.kootas.map((koota) => [koota.name, String(koota.points), String(koota.max), koota.verdict, koota.detail]),
      },
      {
        kind: "list",
        title: "Objections worth weighing",
        items: result.notes.length ? result.notes : ["No nāḍī or bhakoṭa dosha in this pair."],
      },
      {
        kind: "text",
        paragraphs: [
          "The eight koota scheme is a first filter built on the two Moons alone. It says nothing about the 7th house of either chart, the dashas both people are running, or how each handles conflict.",
          `Read the ${result.total}/36 as a filter: below 18 the pairing needs a chart-level reason to proceed, above 28 it starts with the wind behind it. Between the two, the charts decide.`,
        ],
      },
    ],
  };
}

const QUESTION_HOUSE: { keywords: string[]; house: number; label: string }[] = [
  { keywords: ["marry", "marriage", "wedding", "spouse", "partner", "relationship", "divorce", "love"], house: 7, label: "partnership" },
  { keywords: ["money", "salary", "income", "wealth", "loan", "debt", "finance", "savings", "invest"], house: 2, label: "money" },
  { keywords: ["job", "career", "promotion", "work", "business", "profession", "resign", "company"], house: 10, label: "career" },
  { keywords: ["child", "pregnan", "conceive", "baby", "son", "daughter"], house: 5, label: "children" },
  { keywords: ["health", "illness", "disease", "surgery", "recover", "body"], house: 6, label: "health" },
  { keywords: ["court", "case", "legal", "litigation", "police", "enemy"], house: 6, label: "dispute" },
  { keywords: ["travel", "abroad", "visa", "foreign", "relocat", "move"], house: 9, label: "travel" },
  { keywords: ["property", "house", "land", "flat", "buy"], house: 4, label: "property" },
  { keywords: ["study", "exam", "education", "college", "admission", "degree"], house: 4, label: "education" },
  { keywords: ["guru", "spiritual", "moksha", "meditat", "temple"], house: 9, label: "dharma" },
  { keywords: ["enemy", "conflict", "fight", "competition"], house: 6, label: "opposition" },
  { keywords: ["injury", "accident", "surgery"], house: 8, label: "crisis" },
];

function routeQuestion(question: string) {
  const needle = question.toLowerCase();
  const hits = QUESTION_HOUSE.filter((row) => row.keywords.some((keyword) => needle.includes(keyword)));
  return hits[0] ?? { keywords: [], house: 1, label: "the self" };
}

function houseAnalysis(chart: ChartSnapshot, house: number) {
  const sign = chart.houses[house - 1];
  const lord = SIGNS[sign - 1].lord;
  const occupants = chart.positions.filter((position) => position.house === house);
  const lordPosition = chart.positions.find((position) => position.planet === lord);
  return { sign, lord, occupants, lordPosition };
}

function runPrashna(input: ToolInput): ToolResult {
  const question = str(input, "question", "What should I do next?");
  const place = placeByName(str(input, "place", "Mumbai, India"));
  const date = str(input, "date", isoDate());
  const time = normalizeTime(str(input, "time", "12:00"));
  const profile: BirthProfile = { id: "prashna", name: "Question", dateOfBirth: date, timeOfBirth: time, place };
  const chart = calculateChart({ profile, ayanamsa: "lahiri" });
  const route = routeQuestion(question);
  const house = houseAnalysis(chart, route.house);
  const moon = chart.positions.find((position) => position.planet === "Moon")!;
  const lagnaLord = SIGNS[chart.ascendantSign - 1].lord;
  const moonLord = SIGNS[moon.sign - 1].lord;

  return {
    tool: "prashna",
    title: "Prashna chart",
    subtitle: question.slice(0, 140),
    meta: [`Cast ${fmtDateTime(new Date(`${date}T${time}`), place.timeZone)} · ${place.name}`, `Ascendant ${signName(chart.ascendantSign)}`],
    blocks: [
      {
        kind: "facts",
        items: [
          { label: "Question routed to", value: `${route.label} · ${route.house}th house` },
          { label: "Ascendant", value: `${signName(chart.ascendantSign)} ${dms(chart.ascendantDegree)}` },
          { label: "Ascendant lord", value: lagnaLord },
          { label: "Moon", value: `${signName(chart.moonSign)} in ${nakshatra(moon.nakshatra).name}` },
          { label: `${route.house}th house sign`, value: signName(house.sign) },
          { label: `${route.house}th lord`, value: `${house.lord} in the ${house.lordPosition?.house}th` },
          { label: "Occupants", value: house.occupants.length ? house.occupants.map((position) => position.planet).join(", ") : "None" },
        ],
      },
      {
        kind: "text",
        title: "The answer the chart gives",
        paragraphs: [
          `The question belongs to the ${route.house}th house — ${HOUSES[route.house - 1]}. It falls in ${signName(house.sign)}, ruled by ${house.lord}.`,
          `${house.lord} sits in the ${house.lordPosition?.house}th house, in ${house.lordPosition ? signName(house.lordPosition.sign) : "—"}. ${house.lordPosition && [6, 8, 12].includes(house.lordPosition.house) ? "A lord in a dusthāna means the matter is caught in obligation, loss or delay before it resolves." : "The lord is not in a dusthāna, so the matter has room to move."}`,
          house.occupants.length
            ? `Occupants of the house: ${house.occupants.map((position) => `${position.planet} in ${signName(position.sign)}`).join(", ")}. Their nature colours the outcome.`
            : "The house is unoccupied, so the matter is judged entirely through its lord and the Moon.",
          `The Moon in ${signName(chart.moonSign)}, ruled by ${moonLord}, is the querent's state of mind. ${[1, 5, 9].includes(moon.house) ? "It sits in a trine, which is the clearest sign of a favourable mind." : [6, 8, 12].includes(moon.house) ? "It sits in a dusthāna, which says the anxiety around the question is larger than the question." : "It sits in a neutral house — the answer depends on action, not on mood."}`,
          "Prashna answers the question as asked, at the moment asked. Re-asking the same question the same day does not produce a second, better chart.",
        ],
      },
      ...chartBlocks(chart, "north"),
    ],
  };
}

function runDaycast(input: ToolInput): ToolResult {
  const profile = profileOf(input);
  const date = str(input, "date", isoDate());
  const cast = dayCast(profile, date);
  const tz = profile.place.timeZone;

  return {
    tool: "daycast",
    title: `${fmtDate(date)} · ${cast.weekday}`,
    subtitle: cast.tone,
    meta: [`${cast.tithi}`, `${cast.nakshatra.name}`, cast.tara ? `Tārā ${cast.tara.name}` : "No tārā"],
    blocks: [
      score(cast.score, 10, "Day bandwidth", cast.tone),
      {
        kind: "facts",
        items: [
          { label: "Tithi", value: cast.tithi },
          { label: "Nakshatra", value: cast.nakshatra.name },
          { label: "Tārā bala", value: cast.tara ? `${cast.tara.name} — ${cast.tara.meaning}` : "—" },
          { label: "Sunrise", value: cast.sunrise ? fmtTime(cast.sunrise, tz) : "—" },
          { label: "Sunset", value: cast.sunset ? fmtTime(cast.sunset, tz) : "—" },
          { label: "Rahu Kaal", value: cast.rahuKaal ? `${fmtTime(cast.rahuKaal.start, tz)} – ${fmtTime(cast.rahuKaal.end, tz)}` : "—" },
        ],
      },
      {
        kind: "table",
        title: "Windows",
        columns: ["Quality", "Segment", "From", "To"],
        rows: [
          ...cast.bestWindows.map((window) => ["Good", window.name, fmtTime(window.start, tz), fmtTime(window.end, tz)]),
          ...cast.avoidWindows.map((window) => ["Avoid", window.name, fmtTime(window.start, tz), fmtTime(window.end, tz)]),
        ],
      },
      { kind: "list", title: "What the day is made of", items: cast.focus },
    ],
  };
}

function runVrask(input: ToolInput): ToolResult {
  const profile = profileOf(input);
  const start = /^\d{4}-\d{2}$/.test(str(input, "startMonth")) ? str(input, "startMonth") : monthStart();
  const months = Number(str(input, "months", "12"));
  const rows = periodForecast(profile, start, months);
  const best = [...rows].sort((a, b) => b.score - a.score).slice(0, 3);
  const worst = [...rows].sort((a, b) => a.score - b.score).slice(0, 2);

  return {
    tool: "vrask",
    title: `${months}-month transit forecast`,
    subtitle: `${profile.name} · from ${rows[0]?.month ?? start}`,
    meta: [`${rows.length} months`, `Natal Moon ${signName(calculateChart({ profile, ayanamsa: "lahiri" }).moonSign)}`],
    blocks: [
      {
        kind: "table",
        title: "Month by month",
        columns: ["Month", "Score", "Jupiter (house from Moon)", "Saturn", "Rahu", "Dasha", "Headline"],
        rows: rows.map((row) => [
          row.month,
          `${row.score}/10`,
          `${signName(row.jupiter.sign)} · ${row.jupiter.house}`,
          `${signName(row.saturn.sign)} · ${row.saturn.house}`,
          `${signName(row.rahu.sign)} · ${row.rahu.house}`,
          row.dasha,
          row.headline,
        ]),
      },
      { kind: "list", title: "Months to use", items: best.map((row) => `${row.month} — ${row.headline}. ${row.actions[0]}`) },
      { kind: "list", title: "Months to hold", items: worst.map((row) => `${row.month} — ${row.headline}. ${row.actions[row.actions.length - 1]}`) },
      { kind: "text", title: "Reading notes", paragraphs: rows.slice(0, 3).map((row) => `${row.month}: ${row.body}`) },
    ],
  };
}

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const MONTH_TONE: Record<number, string> = {
  1: "start, visibility, a decision to lead",
  2: "patience, partnership, quiet accumulation",
  3: "expression, teaching, social expansion",
  4: "structure, systems, unglamorous groundwork",
  5: "movement, change, appetite for risk",
  6: "home, responsibility, service to family",
  7: "study, withdrawal, analysis",
  8: "money, contract, and the cost of both",
  9: "completion, release, clearing the desk",
  11: "intuition, teaching, public exposure",
  22: "large build; rare and heavy",
  33: "counsel; rare and heavy",
};

function runVraskNumber(input: ToolInput): ToolResult {
  const name = str(input, "name", "Seeker");
  const dob = str(input, "dob", "1990-01-01");
  const year = Number(str(input, "year", String(new Date().getFullYear())));
  const base = calculateNumerology(dob, name, undefined, year);
  const day = Number(dob.slice(8, 10)) || 1;
  const month = Number(dob.slice(5, 7)) || 1;

  const rows = MONTH_NAMES.map((label, index) => {
    const personalMonth = reduceNumber(day + month + year + (index + 1));
    return {
      label,
      number: personalMonth,
      tone: MONTH_TONE[personalMonth] ?? "mixed",
    };
  });

  return {
    tool: "vrask-number",
    title: `Numerology year ${year}`,
    subtitle: `${name} · personal year ${base.personalYear}`,
    meta: [`Moolank ${base.moolank}`, `Bhagyank ${base.bhagyank}`, `Personal year ${base.personalYear}`],
    blocks: [
      score(base.personalYear === 9 ? 7 : 6, 10, "Year tone", MONTH_TONE[base.personalYear] ?? "an in-between year"),
      {
        kind: "facts",
        items: [
          { label: "Personal year", value: `${base.personalYear} — ${MONTH_TONE[base.personalYear] ?? "mixed"}` },
          { label: "Moolank", value: String(base.moolank) },
          { label: "Bhagyank", value: String(base.bhagyank) },
          { label: "Ruling planet", value: base.ruler },
        ],
      },
      {
        kind: "table",
        title: "Personal month",
        columns: ["Month", "Number", "Rewards"],
        rows: rows.map((row) => [row.label, String(row.number), row.tone]),
      },
      {
        kind: "text",
        paragraphs: [
          `A personal year ${base.personalYear} asks for ${MONTH_TONE[base.personalYear] ?? "steady movement"}. The month numbers are read inside it — a 5 month in a 4 year is a disruption inside a structure, not a new direction.`,
          "These are cycles of attention, not a calendar of outcomes. The date tells you what to pay attention to; nothing about it forces an event.",
        ],
      },
    ],
  };
}

function reduceNumber(value: number): number {
  let result = Math.abs(value);
  while (result > 9) result = String(result).split("").reduce((sum, digit) => sum + Number(digit), 0);
  return result;
}

function runVraskNow(input: ToolInput): ToolResult {
  const profile = profileOf(input);
  const cast = nowcast(profile);
  const tz = profile.place.timeZone;

  return {
    tool: "vrask-now",
    title: "Nowcast",
    subtitle: cast.headline,
    meta: [`${fmtDateTime(new Date(cast.at), tz)} · ${cast.place}`],
    blocks: [
      score(cast.score, 10, "Bandwidth now", cast.headline),
      {
        kind: "table",
        title: "Transits against natal houses",
        columns: ["Planet", "Transit sign", "House from natal Moon", "Natal house", "Retrograde"],
        rows: cast.transits.map((row) => [row.planet, signName(row.sign), String(row.natalHouse), String(row.house), row.retrograde ? "Yes" : "No"]),
      },
      { kind: "list", title: "What is actually happening", items: cast.body },
    ],
  };
}

function runPast(input: ToolInput): ToolResult {
  const profile = profileOf(input);
  const from = str(input, "from", "2015-01-01");
  const to = str(input, "to", "2020-12-31");
  const period = pastPeriod(profile, from, to);

  return {
    tool: "past",
    title: "Past period",
    subtitle: `${fmtDate(from)} – ${fmtDate(to)} · ${period.years} years`,
    meta: [`Saturn was ${period.saturnHouse}th from the Moon`, `Jupiter was ${period.jupiterHouse}th`],
    blocks: [
      {
        kind: "table",
        title: "Dashas that ran",
        columns: ["Mahadasha", "From", "To"],
        rows: period.mahadashas.map((row) => [row.lord, fmtDate(row.from), fmtDate(row.to)]),
      },
      { kind: "list", title: "What the sky was doing", items: period.narrative },
      { kind: "list", title: "How to read the memory", items: period.lessons },
      {
        kind: "text",
        paragraphs: [
          "A past reading is a calibration, not a verdict. If the themes below match what you actually lived, the chart's timing is trustworthy for you; if they do not, suspect the birth time before you suspect the sky.",
        ],
      },
    ],
  };
}

function runOracle(input: ToolInput): ToolResult {
  const profile = profileOf(input);
  const question = str(input, "question", "What should I focus on?");
  const chart = calculateChart({ profile, ayanamsa: "lahiri" });
  const route = routeQuestion(question);
  const house = houseAnalysis(chart, route.house);
  const dashas = calculateMahadashas(profile, chart, 12);
  const now = Date.now();
  const current = dashas.find((period) => new Date(period.start).getTime() <= now && new Date(period.end).getTime() > now) ?? dashas[0];
  const next = dashas[dashas.indexOf(current) + 1];
  const yogas = detectYogas(chart).filter((yoga) => yoga.present);
  const lordIsDusthana = house.lordPosition ? [6, 8, 12].includes(house.lordPosition.house) : false;
  const supported = house.occupants.some((position) => position.dignity === "Exalted" || position.dignity === "Own sign");

  return {
    tool: "oracle",
    title: "Vedic Oracle",
    subtitle: question.slice(0, 150),
    meta: [`Routed to the ${route.house}th house (${route.label})`, `${current.lord} mahadasha until ${fmtDate(current.end)}`],
    blocks: [
      {
        kind: "facts",
        items: [
          { label: "Question domain", value: `${route.label} · ${HOUSE_LABEL[route.house - 1]}` },
          { label: "House sign", value: signName(house.sign) },
          { label: "House lord", value: `${house.lord} in the ${house.lordPosition?.house}th` },
          { label: "Occupants", value: house.occupants.map((position) => position.planet).join(", ") || "None" },
          { label: "Running period", value: `${current.lord} / ${calculateAntardashas(current).find((row) => new Date(row.start).getTime() <= now && new Date(row.end).getTime() > now)?.lord ?? "—"}` },
          { label: "Next chapter", value: next ? `${next.lord} from ${fmtDate(next.start)}` : "—" },
        ],
      },
      {
        kind: "text",
        title: "The answer",
        paragraphs: [
          `You asked about ${route.label}. The chart answers through the ${route.house}th house, which falls in ${signName(house.sign)} under ${house.lord}.`,
          house.occupants.length
            ? `${house.occupants.map((position) => `${position.planet} (${position.dignity})`).join(", ")} sits there. ${supported ? "A well-placed occupant means the matter itself is strong — what it needs is a decision, not more preparation." : "The occupants are not comfortable in this house, so the matter will move, but not without friction."}`
            : `Nothing occupies the house. The lord, ${house.lord}, carries the matter by itself, from the ${house.lordPosition?.house}th.`,
          lordIsDusthana
            ? `The lord sits in a dusthāna, which is the chart's way of saying the answer is tied up with obligation, loss or something being cleared before it can be answered cleanly.`
            : `The lord is not in a dusthāna, so nothing structural blocks the answer — it is a question of timing and nerve.`,
          yogas.length ? `Supporting configurations: ${yogas.slice(0, 3).map((yoga) => yoga.name).join(", ")}.` : "No named yoga bears on this question; the reading rests on the house and its lord.",
        ],
      },
      {
        kind: "list",
        title: "What to do, in order",
        items: [
          `Work the ${route.house}th house's own domain: ${HOUSES[route.house - 1]}.`,
          `${current.lord} governs the current chapter (${PLANETS[current.lord as PlanetName].karaka}); decisions taken now land there.`,
          next ? `The next chapter, ${next.lord} from ${fmtDate(next.start)}, will re-frame this. Anything started in the last month of a dasha carries into the next one.` : "",
          "Ask this question again only when the dasha changes. The chart does not give a new answer to the same question in the same period.",
        ].filter(Boolean),
      },
    ],
  };
}

const HOUSE_LABEL = [
  "self and body", "wealth and speech", "effort and siblings", "home and comfort", "children and merit",
  "health and service", "partnership", "crisis and inheritance", "fortune and teachers", "career and status",
  "gains and network", "expense and release",
];

const TASK_EVENT: { keywords: string[]; event: MuhuratEventType }[] = [
  { keywords: ["marry", "wedding", "marriage", "engagement"], event: "marriage" },
  { keywords: ["sign", "contract", "agreement", "lease", "register"], event: "property" },
  { keywords: ["house", "flat", "home", "griha", "move in"], event: "griha-pravesh" },
  { keywords: ["car", "vehicle", "bike"], event: "vehicle" },
  { keywords: ["business", "shop", "launch", "startup", "open"], event: "business-opening" },
  { keywords: ["job", "join", "office", "offer"], event: "job-joining" },
  { keywords: ["invest", "stock", "mutual fund", "deposit"], event: "investment" },
  { keywords: ["travel", "flight", "abroad", "visa"], event: "foreign-travel" },
  { keywords: ["exam", "admission", "study", "course"], event: "education" },
  { keywords: ["surgery", "operation"], event: "surgery" },
  { keywords: ["court", "filing", "hearing", "case"], event: "court" },
  { keywords: ["name", "naming"], event: "naming" },
];

function runWaqt(input: ToolInput): ToolResult {
  const task = str(input, "task", "signing a contract");
  const place = placeByName(str(input, "place", "Mumbai, India"));
  const from = str(input, "fromDate", isoDate());
  const needle = task.toLowerCase();
  const matched = TASK_EVENT.find((row) => row.keywords.some((keyword) => needle.includes(keyword)));
  const event = matched?.event ?? "business-opening";
  const scan = scanMuhurat(event, place, from, undefined, 60);
  const tz = place.timeZone;
  const top = scan.candidates.slice(0, 6);

  return {
    tool: "waqt",
    title: "Waqt · timing",
    subtitle: `"${task}" · ${place.name}`,
    meta: [`Routed to the ${event.replace(/-/g, " ")} rule set`, `${scan.candidates.length} usable days in 60`],
    blocks: [
      {
        kind: "table",
        title: "Windows that hold",
        columns: ["Date", "Score", "Window", "Tithi", "Nakshatra"],
        rows: top.flatMap((candidate) =>
          (candidate.bestWindows.length ? candidate.bestWindows.slice(0, 2) : [null]).map((window) => [
            fmtDate(candidate.date),
            candidate.score.toFixed(1),
            window ? `${fmtTime(window.start, tz)} – ${fmtTime(window.end, tz)}` : "—",
            `${candidate.day.paksha} ${candidate.day.tithi}`,
            nakshatra(candidate.day.nakshatra).name,
          ]),
        ),
      },
      {
        kind: "text",
        paragraphs: [
          matched
            ? `Your wording routed to the ${event.replace(/-/g, " ")} rule set. If that is the wrong family — signing a lease is not the same as entering a house — say the action plainly in the task field and run it again.`
            : `No specific rule set matched your wording, so the scan used the general new-venture rules. Name the action more plainly for a tighter scan.`,
          "A muhurat window is a window that does not obstruct. It does not make a bad contract good, and it will not fix a decision already made badly.",
        ],
      },
    ],
  };
}

function runBtr(input: ToolInput): ToolResult {
  const profile = profileOf(input);
  const window = Number(str(input, "window", "30"));
  const raw = str(input, "events", "");
  const events: LifeEvent[] = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [datePart, ...rest] = line.split(",");
      const type = (rest.join(",").trim() || "other") as LifeEvent["type"];
      const allowed: LifeEvent["type"][] = ["marriage", "child", "career", "education", "health", "legal", "property", "relocation", "accident", "other"];
      return { date: datePart.trim(), type: allowed.includes(type) ? type : "other", confidence: "approximate" as const };
    })
    .filter((event) => /^\d{4}-\d{2}-\d{2}$/.test(event.date));

  if (!events.length) throw new Error("Add at least one dated event (YYYY-MM-DD, type) to score candidates against.");

  const candidates = generateRectificationCandidates(profile, events, window, 5);
  const eventHouse: Record<LifeEvent["type"], number> = {
    marriage: 7, child: 5, career: 10, education: 4, health: 6, legal: 6, property: 4, relocation: 9, accident: 8, other: 1,
  };

  const scored = candidates.map((candidate) => {
    let points = 0;
    const matches: string[] = [];
    for (const event of events) {
      const at = new Date(event.date).getTime();
      const house = eventHouse[event.type];
      const lord = SIGNS[candidate.chart.houses[house - 1] - 1].lord;
      const dashas = calculateMahadashas(profile, candidate.chart, 18);
      const running = dashas.find((period) => new Date(period.start).getTime() <= at && new Date(period.end).getTime() >= at);
      const antardashas = running ? calculateAntardashas(running) : [];
      const sub = antardashas.find((period) => new Date(period.start).getTime() <= at && new Date(period.end).getTime() >= at);
      if (running?.lord === lord) {
        points += 2;
        matches.push(`${event.date}: ${running.lord} mahadasha matches the ${house}th lord`);
      } else if (sub?.lord === lord) {
        points += 1;
        matches.push(`${event.date}: ${sub.lord} antardasha matches the ${house}th lord`);
      }
      const transit = calculateTransits(candidate.chart, new Date(event.date), profile.place).find((row) => row.planet === "Saturn");
      if (transit && [house, ((house + 5) % 12) + 1].includes(transit.natalHouse)) {
        points += 1;
        matches.push(`${event.date}: Saturn transiting the ${transit.natalHouse}th from the Moon`);
      }
    }
    return { instant: candidate.instant, ascendant: candidate.chart.ascendantSign, points, matches };
  });

  const ranked = scored.sort((a, b) => b.points - a.points);
  const best = ranked[0];

  return {
    tool: "btr",
    title: "Birth time rectification",
    subtitle: `±${window} minutes around ${profile.timeOfBirth.slice(0, 5)} · ${events.length} events`,
    meta: [`${ranked.length} candidate times`, `Highest score ${best.points}`],
    blocks: [
      {
        kind: "facts",
        items: [
          { label: "Best candidate", value: new Date(best.instant).toISOString().slice(11, 19) + " UT" },
          { label: "Ascendant at that time", value: signName(best.ascendant) },
          { label: "Score", value: `${best.points} point${best.points === 1 ? "" : "s"} across ${events.length} events` },
        ],
      },
      {
        kind: "table",
        title: "Candidates ranked",
        columns: ["Time (UT)", "Ascendant", "Score"],
        rows: ranked.slice(0, 10).map((candidate) => [candidate.instant.slice(11, 19), signName(candidate.ascendant), String(candidate.points)]),
      },
      { kind: "list", title: "Evidence for the top candidate", items: best.matches.length ? best.matches : ["No event matched the leading candidate's dasha or transit signature."] },
      {
        kind: "text",
        title: "How much to trust this",
        paragraphs: [
          "Each candidate time produces a different chart, and each chart is asked whether its dasha and Saturn transit for that date actually agree with the event you listed. The time that agrees most often is the best evidence available from events alone.",
          "This is a ranking, not a proof. Two births minutes apart share most of a chart; a birth certificate, a hospital record or a family diary outranks this method every time. Use it to choose between two times you already suspect, not to invent one.",
        ],
      },
    ],
  };
}

function runKarmic(input: ToolInput): ToolResult {
  const profile = profileOf(input);
  const chart = calculateChart({ profile, ayanamsa: "lahiri" });
  const rahu = chart.positions.find((position) => position.planet === "Rahu")!;
  const ketu = chart.positions.find((position) => position.planet === "Ketu")!;
  const saturn = chart.positions.find((position) => position.planet === "Saturn")!;
  const eighth = houseAnalysis(chart, 8);
  const twelfth = houseAnalysis(chart, 12);
  const yogas = detectYogas(chart).filter((yoga) => yoga.present);

  return {
    tool: "karmic",
    title: "Karmic signature",
    subtitle: `${profile.name} · Rahu in the ${rahu.house}th, Ketu in the ${ketu.house}th`,
    meta: [`Nodal axis ${signName(rahu.sign)}–${signName(ketu.sign)}`, `Saturn ${saturn.dignity} in the ${saturn.house}th`],
    blocks: [
      {
        kind: "facts",
        items: [
          { label: "Rahu", value: `${signName(rahu.sign)} · ${rahu.house}th house` },
          { label: "Ketu", value: `${signName(ketu.sign)} · ${ketu.house}th house` },
          { label: "Saturn", value: `${signName(saturn.sign)} · ${saturn.house}th · ${saturn.dignity}` },
          { label: "8th house", value: `${signName(eighth.sign)} · lord ${eighth.lord} in the ${eighth.lordPosition?.house}th` },
          { label: "12th house", value: `${signName(twelfth.sign)} · lord ${twelfth.lord} in the ${twelfth.lordPosition?.house}th` },
        ],
      },
      {
        kind: "text",
        title: "The pattern",
        paragraphs: [
          `Rahu sits in the ${rahu.house}th — ${HOUSES[rahu.house - 1]}. This is where the chart is hungry, where effort is spent faster than satisfaction arrives, and where the person keeps re-entering the same kind of situation hoping it will finally resolve.`,
          `Ketu sits opposite, in the ${ketu.house}th — ${HOUSES[ketu.house - 1]}. That is the domain already mastered and therefore half-abandoned; the chart assumes competence there and stops paying attention to it.`,
          `The axis is ${signName(rahu.sign)} to ${signName(ketu.sign)}: ${SIGNS[rahu.sign - 1].keywords} against ${SIGNS[ketu.sign - 1].keywords}. The lesson is never to choose one end — it is to bring the mastered end back into the hungry one.`,
          `Saturn is ${saturn.dignity.toLowerCase()} in the ${saturn.house}th. ${saturn.dignity === "Exalted" || saturn.dignity === "Own sign" ? "Saturn is strong, so the delays it imposes are the kind that eventually pay." : "Saturn is not comfortable, so its delays read as obstruction rather than training until they are consciously accepted."}`,
          `The 8th lord ${eighth.lord} in the ${eighth.lordPosition?.house}th and the 12th lord ${twelfth.lord} in the ${twelfth.lordPosition?.house}th describe where the release work actually happens.`,
        ],
      },
      {
        kind: "list",
        title: "What keeps repeating",
        items: [
          `Situations that touch ${HOUSES[rahu.house - 1]} keep arriving with a different face and the same shape.`,
          `The competence in ${HOUSES[ketu.house - 1]} is real and undervalued by you; others rely on it more than you notice.`,
          yogas.length ? `The chart's named combinations (${yogas.map((yoga) => yoga.name).slice(0, 3).join(", ")}) describe the structure the pattern works inside.` : "No named yoga frames the pattern; it runs through house rulership alone.",
          "Karma in this reading is not punishment. It is the part of the pattern that repeats until it is seen clearly — after that it usually stops repeating.",
        ],
      },
    ],
  };
}

function runLoshu(input: ToolInput): ToolResult {
  const name = str(input, "name", "Seeker");
  const dob = str(input, "dob", "1990-01-01");
  const values = calculateNumerology(dob, name, str(input, "gender") || undefined);
  const arrows = values.loShu.arrows;

  return {
    tool: "loshu",
    title: "Lo Shu analysis",
    subtitle: `${name} · ${fmtDate(dob)}`,
    meta: [`${values.loShu.missing.length} numbers missing`, `Kua ${values.loShu.kua ?? "—"}`],
    blocks: [
      {
        kind: "table",
        title: "Grid",
        columns: ["4 · Thought", "9 · Ambition", "2 · Sensitivity"],
        rows: values.loShu.grid.map((row) => row.map((count) => (count ? String(count) : "·"))),
      },
      {
        kind: "facts",
        items: [
          { label: "Digits present", value: values.loShu.digits.filter((digit) => digit >= 1 && digit <= 9).join(" ") || "—" },
          { label: "Missing", value: values.loShu.missing.join(", ") || "None" },
          { label: "Mental plane (4-9-2)", value: String(values.loShu.planes.mental) },
          { label: "Emotional plane (3-5-7)", value: String(values.loShu.planes.emotional) },
          { label: "Practical plane (8-1-6)", value: String(values.loShu.planes.practical) },
          { label: "Kua number", value: values.loShu.kua ? String(values.loShu.kua) : "Gender needed" },
        ],
      },
      {
        kind: "table",
        title: "Arrows",
        columns: ["Line", "State", "Numbers"],
        rows: arrows.map((arrow) => [arrow.name, arrow.kind, arrow.numbers.join("-")]),
      },
      {
        kind: "list",
        title: "Reading the planes",
        items: [
          `Mental ${values.loShu.planes.mental}/3 — ${values.loShu.planes.mental >= 2 ? "thinking is well supplied; ideas arrive faster than they are executed" : "thinking is under-supplied; decisions need writing down and outside counsel"}.`,
          `Emotional ${values.loShu.planes.emotional}/3 — ${values.loShu.planes.emotional >= 2 ? "feeling is well supplied; relationships are central and costly" : "feeling is under-supplied; closeness has to be built deliberately"}.`,
          `Practical ${values.loShu.planes.practical}/3 — ${values.loShu.planes.practical >= 2 ? "execution is well supplied; the hands finish what the head starts" : "execution is under-supplied; pair yourself with someone who finishes"}.`,
          "An empty line is not a defect. In the Lo Shu reading it marks a faculty that must be learned rather than inherited, which is slower but no weaker.",
        ],
      },
    ],
  };
}

function hashSeed(text: string): number {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function prng(seed: number): () => number {
  let state = seed || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return ((state >>> 0) % 1_000_000) / 1_000_000;
  };
}

const PLANET_ORDER: PlanetName[] = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];

const DECK = PLANET_ORDER.flatMap((planet) =>
  ["Dharma", "Artha", "Kāma", "Mokṣa"].map((aim) => ({ planet, aim })),
);

const CARD_MEANING: Record<string, { upright: string; reversed: string }> = {
  Dharma: { upright: "the right action, even when it costs", reversed: "duty performed for appearance" },
  Artha: { upright: "the means arriving — resources, tools, money", reversed: "means mistaken for the end" },
  "Kāma": { upright: "desire shown plainly; ask for what you want", reversed: "desire running the decision" },
  "Mokṣa": { upright: "release; something is finished and can be put down", reversed: "holding on past its end" },
};

function runCards(input: ToolInput): ToolResult {
  const name = str(input, "name", "Seeker");
  const question = str(input, "question", "What do I need to see?");
  const spread = str(input, "spread", "3") === "1" ? 1 : 3;
  const seed = hashSeed(`${name}|${str(input, "dob")}|${question}|${isoDate()}`);
  const random = prng(seed);
  const pool = [...DECK];
  const drawn: { planet: PlanetName; aim: string; reversed: boolean }[] = [];
  for (let index = 0; index < spread; index += 1) {
    const pick = Math.floor(random() * pool.length);
    const card = pool.splice(pick, 1)[0];
    drawn.push({ ...card, reversed: random() > 0.65 });
  }

  const labels = spread === 1 ? ["The card"] : ["Where you are", "What stands in the way", "What the chart asks"];

  return {
    tool: "cards",
    title: "Vedic cards",
    subtitle: question.slice(0, 140),
    meta: ["36-card deck: nine grahas × four puruṣārthas", `Draw seeded for ${fmtDate(isoDate())}`],
    blocks: [
      {
        kind: "facts",
        items: drawn.map((card, index) => ({
          label: labels[index],
          value: `${card.planet} of ${card.aim}${card.reversed ? " (reversed)" : ""} — ${card.reversed ? CARD_MEANING[card.aim].reversed : CARD_MEANING[card.aim].upright}`,
        })),
      },
      {
        kind: "text",
        title: "Reading",
        paragraphs: drawn.map((card, index) => {
          const meta = PLANETS[card.planet as PlanetName];
          return `${labels[index]}: ${card.planet} (${meta.sanskrit}) of ${card.aim}${card.reversed ? ", reversed" : ""}. ${meta.keywords}. As ${card.aim.toLowerCase()}, this is ${card.reversed ? CARD_MEANING[card.aim].reversed : CARD_MEANING[card.aim].upright}.`;
        }),
      },
      {
        kind: "list",
        title: "How the spread reads",
        items:
          spread === 1
            ? ["A single card is a theme, not a prediction. Ask what in the next week belongs to it."]
            : [
                "The first card describes the ground you are standing on — not what you think, what is actually true of the situation.",
                "The second is the obstruction. It is usually the card people want to argue with.",
                "The third is what the chart asks of you, which is rarely what the first two suggest doing.",
              ],
      },
      {
        kind: "text",
        paragraphs: [
          "The draw is deterministic: the same question, the same name and the same date return the same cards. That removes the theatre of reshuffling, and it also means drawing again today gives no new answer.",
        ],
      },
    ],
  };
}

function runRemedies(input: ToolInput): ToolResult {
  const profile = profileOf(input);
  const chart = calculateChart({ profile, ayanamsa: "lahiri" });
  const plan = remedyPlan(chart);

  return {
    tool: "remedies",
    title: "Remedial direction",
    subtitle: `${plan.primary.planet} (${plan.primary.sanskrit}) · ${plan.primary.dignity} in the ${plan.primary.house}th`,
    meta: [`${plan.primary.planet} in ${signName(plan.primary.sign)}`, `Weakest dignified planet in the chart`],
    blocks: [
      {
        kind: "facts",
        items: [
          { label: "Most constrained planet", value: `${plan.primary.planet} — ${plan.primary.dignity}` },
          { label: "Why", value: plan.primary.reason },
        ],
      },
      { kind: "list", title: "Conduct — do this first", items: plan.conduct, style: "number" },
      { kind: "list", title: "Discipline — weekly, unbroken", items: plan.discipline, style: "number" },
      { kind: "list", title: "Charity — give away what it over-demands", items: plan.charity, style: "number" },
      { kind: "list", title: "Timing", items: plan.timing },
      {
        kind: "text",
        paragraphs: [
          "Nothing here requires a purchase. The classical upay are conduct, discipline and charity in that order; a gemstone or a ritual without the conduct change is decoration, and an expensive one is worse than none.",
        ],
      },
    ],
  };
}

function runGrid(input: ToolInput): ToolResult {
  const name = str(input, "name", "Seeker");
  const dob = str(input, "dob", "1990-01-01");
  const values = calculateNumerology(dob, name, str(input, "gender") || undefined);

  return {
    tool: "grid",
    title: "Lo Shu grid",
    subtitle: `${name} · ${fmtDate(dob)}`,
    meta: [`Moolank ${values.moolank}`, `Bhagyank ${values.bhagyank}`],
    blocks: [
      {
        kind: "table",
        title: "Birth grid",
        columns: ["4", "9", "2"],
        rows: values.loShu.grid.map((row) => row.map((count) => (count ? String(count) : "·"))),
      },
      { kind: "list", title: "Present", items: [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => !values.loShu.missing.includes(n)).map((n) => `${n} — ${NUMBER_MEANINGS[n]}`) },
      { kind: "list", title: "Missing", items: values.loShu.missing.length ? values.loShu.missing.map((n) => `${n} — ${NUMBER_MEANINGS[n]}`) : ["None"] },
    ],
  };
}

function runHasta(input: ToolInput): ToolResult {
  const hand = str(input, "hand", "right");
  const heart = str(input, "heart", "long, curving to the index");
  const head = str(input, "head", "long, sloping");
  const life = str(input, "life", "clear and unbroken");
  const fate = str(input, "fate", "present from the wrist");

  const heartText: Record<string, string> = {
    "long, curving to the index": "A long heart line curving to the index is the classical mark of someone who loves deliberately and expects the same in return. Disappointment comes from people who cannot match that steadiness.",
    "straight and short": "A short, straight heart line reads as contained affection: feelings are real but rarely announced, and partners mistake restraint for distance.",
    "chained or broken": "A chained heart line marks a history of interrupted attachments. The pattern is not inability to love, it is a habit of leaving before being left.",
    "branched at the end": "Branching at the end of the heart line is generosity that outruns judgement — many people are helped, few are chosen.",
  };
  const headText: Record<string, string> = {
    "long, sloping": "A long sloping head line is imagination with follow-through: ideas are visual first, verbal second.",
    "straight and long": "A straight long head line reads as logic that insists on sequence — strong in analysis, impatient with ambiguity.",
    short: "A short head line is decisiveness bought with depth: fast calls, less interest in the reasoning behind them.",
    "chained or wavy": "A wavy head line marks concentration that comes and goes; the work is real but the attention needs structure around it.",
    "joined to the life line at the start": "The joined start is caution — early decisions were made with the family's permission before your own.",
  };
  const lifeText: Record<string, string> = {
    "clear and unbroken": "A clear life line is vitality that recovers: the body takes a hit and comes back.",
    broken: "A broken life line records a break in continuity — a move, an illness, a change of country. It is not a length-of-life statement.",
    chained: "A chained life line reads as a body that runs on nervous energy; rest is the remedy and it is always deferred.",
    "wide sweep around the thumb": "A wide sweep is appetite for life and a large physical threshold.",
    "close to the thumb": "A life line close to the thumb is caution and a smaller physical margin — the body asks for regularity.",
  };
  const fateText: Record<string, string> = {
    "present from the wrist": "A fate line from the wrist marks a direction chosen early, or imposed early.",
    "starts mid-palm": "Starting mid-palm means the direction arrived later; the first decades were not the real work.",
    absent: "An absent fate line is the mark of a self-made pattern: no single lane, several attempts.",
    double: "A double fate line reads as two simultaneous commitments, often a job and a vocation.",
    faint: "A faint fate line means the direction exists but is not defended; it bends to other people's plans.",
  };

  return {
    tool: "hasta",
    title: "Palm reading",
    subtitle: `${str(input, "name", "Seeker")} · ${hand} hand`,
    meta: ["Computed from your own description of the lines", "No image was uploaded"],
    blocks: [
      {
        kind: "table",
        columns: ["Line", "What you described", "Reading"],
        rows: [
          ["Heart", heart, heartText[heart] ?? ""],
          ["Head", head, headText[head] ?? ""],
          ["Life", life, lifeText[life] ?? ""],
          ["Fate", fate, fateText[fate] ?? ""],
        ],
      },
      {
        kind: "text",
        paragraphs: [
          "Palmistry is read on the dominant hand, because the lines record what is being done rather than what was inherited. The passive hand shows the inherited tendency; the dominant hand shows the current state.",
          "None of these lines is a fixed verdict. Lines deepen and fade with use; the classical readers treated them as a map of habit, not of fate.",
        ],
      },
    ],
  };
}

const LAL_KITAB_HOUSE: Record<number, string> = {
  1: "self, body and the direction of the life",
  2: "family, speech, food and the money that stays",
  3: "effort, siblings and the courage to act",
  4: "mother, home and peace of mind",
  5: "children, intelligence and the house of the heart",
  6: "enemies, debt, illness and service",
  7: "spouse, partnership and the public",
  8: "inheritance, accidents and hidden matters",
  9: "father, fortune and dharma",
  10: "career, authority and reputation",
  11: "friends, elder siblings and gains",
  12: "expense, foreign places and sleep",
};

function runLalKitab(input: ToolInput): ToolResult {
  const profile = profileOf(input);
  const chart = calculateChart({ profile, ayanamsa: "lahiri" });
  const rows = chart.positions.map((position) => {
    const sleeping = position.house === 6 || position.house === 8 || position.house === 12;
    const blind = position.combust || (position.planet !== "Sun" && position.house === 1);
    const debt = position.house === 2 ? "family debt" : position.house === 4 ? "mother's debt" : position.house === 6 ? "enemy debt" : position.house === 7 ? "spouse debt" : position.house === 11 ? "friend debt" : "—";
    return [
      position.planet,
      String(position.house),
      LAL_KITAB_HOUSE[position.house] ?? "",
      sleeping ? "sleeping" : blind ? "blind" : "active",
      debt,
    ];
  });

  return {
    tool: "lal-kitab",
    title: "Lal Kitab reading",
    subtitle: `${profile.name} · ${signName(chart.ascendantSign)} ascendant`,
    meta: ["House-based reading", "Planets read by house, not by sign"],
    blocks: [
      {
        kind: "table",
        columns: ["Planet", "House", "Domain", "Condition", "Debt"],
        rows,
      },
      {
        kind: "text",
        paragraphs: [
          "Lal Kitab reads planets by the house they occupy and treats the houses themselves as the story. A planet in the 6th, 8th or 12th is 'sleeping' — its remedy is to keep that domain quiet rather than to strengthen it.",
          "A planet in a dusthāna does not get a gemstone in this system. It gets a change of behaviour in the house it occupies: less argument in the 6th, less secrecy in the 8th, less expenditure in the 12th.",
          `Your 2nd house carries ${chart.positions.filter((position) => position.house === 2).map((position) => position.planet).join(", ") || "no planet"}, and the 7th carries ${chart.positions.filter((position) => position.house === 7).map((position) => position.planet).join(", ") || "no planet"}. Those two houses are where Lal Kitab looks first for family and partnership matters.`,
        ],
      },
      {
        kind: "list",
        title: "Practical upay for this chart",
        items: [
          "Keep the 6th, 8th and 12th houses physically uncluttered — Lal Kitab treats the room as the house.",
          "Give away the object associated with the sleeping planet rather than buying more of it.",
          "Do not strengthen a planet that is already causing damage; change the behaviour the house describes.",
        ],
      },
    ],
  };
}

const VASTU_ROOMS: { field: string; room: RoomName }[] = [
  { field: "entrance", room: "Main entrance" },
  { field: "kitchen", room: "Kitchen" },
  { field: "living", room: "Living room" },
  { field: "bedroom", room: "Master bedroom" },
  { field: "puja", room: "Puja room" },
  { field: "toilet", room: "Toilet" },
  { field: "study", room: "Study" },
  { field: "treasury", room: "Treasury/safe" },
  { field: "children", room: "Children bedroom" },
  { field: "dining", room: "Dining" },
  { field: "staircase", room: "Staircase" },
];

function vastuResult(input: ToolInput, deep: boolean): ToolResult {
  const rooms = VASTU_ROOMS.filter((row) => input[row.field] !== undefined).map((row) => ({
    room: row.room,
    direction: str(input, row.field, "N") as Direction,
  }));
  const result = analyzeVastu({
    facing: str(input, "facing", "N") as Direction,
    plot: str(input, "plot", "square") as "square" | "rectangle" | "irregular" | "extended-ne" | "extended-sw",
    rooms,
  });

  return {
    tool: deep ? "vastu-analyser" : "vastu",
    title: deep ? "Vastu analyser" : "Vastu Vidya",
    subtitle: `Facing ${result.facing.direction} · score ${result.score}/100`,
    meta: [`${rooms.length} rooms audited`, `${result.conflicts.length} conflicts`],
    blocks: [
      score(result.score, 100, "Vastu score", result.score >= 75 ? "Structurally sound" : result.score >= 50 ? "Workable with corrections" : "Needs architectural attention"),
      {
        kind: "facts",
        items: [
          { label: "Facing", value: `${result.facing.direction} — ${result.facing.deity}, ${result.facing.element}` },
          { label: "Plot", value: result.plot },
        ],
      },
      {
        kind: "table",
        title: "Room audit",
        columns: ["Room", "Direction", "Verdict", "Deity", "Reason"],
        rows: result.rooms.map((room) => [room.room, room.direction, room.verdict, room.deity, room.note]),
      },
      { kind: "list", title: "What is already right", items: result.strengths.length ? result.strengths : ["Nothing in the audited set lands in its ideal quadrant."] },
      { kind: "list", title: "Conflicts", items: result.conflicts.length ? result.conflicts : ["No direct conflicts in the audited set."] },
      { kind: "list", title: "Remedies, in order", items: result.remedies.length ? result.remedies : ["No remedy needed."] },
      {
        kind: "text",
        paragraphs: [
          "Vāstu judgements are structural first. Moving a kitchen is architecture; placing a copper vessel is a gesture. This report separates the two so nothing gets sold to you as a solution to a layout problem.",
          deep
            ? "The analyser adds the plot shape and entrance to the weighting: an entrance that fights the facing direction costs more than a mis-placed store room, because it is used every day by everyone."
            : "The room audit judges each placement against the sixteen-direction mandala. Run the analyser for the plot-and-entrance weighting.",
        ],
      },
    ],
  };
}

function runSutra(input: ToolInput): ToolResult {
  const profile = profileOf(input);
  const chart = calculateChart({ profile, ayanamsa: "lahiri" });
  const mercury = chart.positions.find((position) => position.planet === "Mercury")!;
  const second = houseAnalysis(chart, 2);
  const speech = str(input, "speech", "I explain before I answer");
  const writing = str(input, "writing", "long drafts");
  const listening = str(input, "listening", "for the flaw");

  return {
    tool: "sutra",
    title: "Sutra · voice and presence",
    subtitle: `${profile.name} · Mercury ${mercury.dignity} in the ${mercury.house}th`,
    meta: [`Second house ${signName(second.sign)}`, `Mercury in ${signName(mercury.sign)}`],
    blocks: [
      {
        kind: "facts",
        items: [
          { label: "Mercury", value: `${signName(mercury.sign)} · ${mercury.house}th · ${mercury.dignity}${mercury.retrograde ? " · retrograde" : ""}${mercury.combust ? " · combust" : ""}` },
          { label: "Second house (speech)", value: `${signName(second.sign)} · lord ${second.lord} in the ${second.lordPosition?.house}th` },
          { label: "Your own account", value: `${speech}; writes ${writing}; listens ${listening}` },
        ],
      },
      {
        kind: "text",
        title: "How you land",
        paragraphs: [
          `Mercury in the ${mercury.house}th puts the speaking function on ${HOUSES[mercury.house - 1]}. That is the subject you are fluent in whether or not you intend to be.`,
          `${mercury.dignity === "Exalted" || mercury.dignity === "Own sign" ? "Well-placed Mercury means the words arrive formed. The risk is that they arrive faster than the listener can take them in." : mercury.dignity === "Inimical" || mercury.dignity === "Debilitated" ? "A constrained Mercury means the thought is clearer than the sentence. Writing before speaking is the single highest-return habit for this placement." : "Neutral Mercury means delivery is learned rather than automatic — it improves with rehearsal and deteriorates under pressure."}`,
          mercury.combust ? "Combust Mercury filters speech through the ego: what is said is technically true but aimed at winning. Pause before the second sentence." : "",
          `You said you ${speech.toLowerCase()} and listen ${listening.toLowerCase()}. ${listening === "for the flaw" ? "Listening for the flaw is a strength in review and a liability in intimacy — the other person hears judgement before they hear attention." : listening === "I interrupt" ? "Interrupting costs you the second half of every sentence, which is usually where the actual information was." : "That listening style buys you information most people never receive."}`,
          second.lord === "Mercury"
            ? "Mercury also rules the second house here, which doubles the weight of speech in this chart — what is said carries more karmic weight than usual."
            : `The second house is ruled by ${second.lord}, so speech is coloured by ${PLANETS[second.lord as PlanetName].keywords}.`,
        ].filter(Boolean),
      },
      {
        kind: "list",
        title: "Practice",
        items: [
          "Write the difficult sentence before you say it. Both placements improve when the sentence is edited once.",
          "In meetings, answer in one sentence first, then expand. Long preambles read as uncertainty.",
          "Once a week, listen to someone without offering a fix. Note how uncomfortable it is; that discomfort is the habit.",
        ],
      },
    ],
  };
}

const RUNNERS: Record<string, (input: ToolInput) => ToolResult> = {
  chart: runChart,
  panchang: runPanchang,
  muhurat: runMuhurat,
  dasha: runDasha,
  kp: runKp,
  numerology: runNumerology,
  nakshatra: runNakshatra,
  milan: runMilan,
  prashna: runPrashna,
  daycast: runDaycast,
  vrask: runVrask,
  "vrask-number": runVraskNumber,
  "vrask-now": runVraskNow,
  past: runPast,
  oracle: runOracle,
  waqt: runWaqt,
  btr: runBtr,
  karmic: runKarmic,
  loshu: runLoshu,
  hasta: runHasta,
  "lal-kitab": runLalKitab,
  vastu: (input) => vastuResult(input, false),
  "vastu-analyser": (input) => vastuResult(input, true),
  sutra: runSutra,
  cards: runCards,
  remedies: runRemedies,
  grid: runGrid,
};

export function runTool(key: string, rawInput: ToolInput): ToolResult {
  const tool = getTool(key);
  if (!tool) throw new Error(`Unknown tool: ${key}`);
  const runner = RUNNERS[key];
  if (!runner) throw new Error(`Tool ${key} has no engine yet.`);
  return runner(withDefaults(tool, rawInput));
}

export { vastuResult };
