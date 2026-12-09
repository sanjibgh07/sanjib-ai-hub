import { calculateChart, SIGN_LORDS, type ChartSnapshot, type PlanetName } from "@/lib/astrology/chart-engine";
import { nakshatra, yoniScore } from "@/lib/astrology/nakshatra";
import type { BirthProfile } from "@/lib/astrology/domain";

export type Koota = {
  key: string;
  name: string;
  points: number;
  max: number;
  verdict: "Excellent" | "Good" | "Acceptable" | "Poor";
  detail: string;
};

export type MilanResult = {
  first: ChartSnapshot;
  second: ChartSnapshot;
  kootas: Koota[];
  total: number;
  max: number;
  verdict: string;
  moonSigns: [number, number];
  nakshatras: [number, number];
  notes: string[];
};

const VARNA_BY_SIGN = ["Kshatriya", "Vaishya", "Shudra", "Brahmin", "Kshatriya", "Vaishya", "Shudra", "Brahmin", "Kshatriya", "Vaishya", "Shudra", "Brahmin"];
const VARNA_RANK: Record<string, number> = { Brahmin: 4, Kshatriya: 3, Vaishya: 2, Shudra: 1 };
const VASHYA_GROUPS: Record<number, string> = {
  1: "Chatushpada", 2: "Chatushpada", 3: "Manava", 4: "Jalachara", 5: "Vanachara", 6: "Manava",
  7: "Manava", 8: "Keeta", 9: "Chatushpada", 10: "Jalachara", 11: "Manava", 12: "Jalachara",
};

const FRIENDS: Record<string, string[]> = {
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

const ENEMIES: Record<string, string[]> = {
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

const verdictFor = (points: number, max: number): Koota["verdict"] => {
  const ratio = points / max;
  if (ratio >= 0.85) return "Excellent";
  if (ratio >= 0.6) return "Good";
  if (ratio >= 0.35) return "Acceptable";
  return "Poor";
};

function varnaPoints(a: number, b: number): number {
  const first = VARNA_BY_SIGN[a - 1];
  const second = VARNA_BY_SIGN[b - 1];
  return VARNA_RANK[first] >= VARNA_RANK[second] ? 1 : 0;
}

function vashyaPoints(a: number, b: number): number {
  const first = VASHYA_GROUPS[a];
  const second = VASHYA_GROUPS[b];
  if (first === second) return 2;
  const pairs: [string, string][] = [
    ["Chatushpada", "Manava"], ["Manava", "Chatushpada"],
    ["Jalachara", "Chatushpada"], ["Chatushpada", "Jalachara"],
    ["Vanachara", "Manava"], ["Manava", "Vanachara"],
  ];
  return pairs.some(([x, y]) => x === first && y === second) ? 1 : 0;
}

function taraPoints(firstStar: number, secondStar: number): number {
  const count = ((secondStar - firstStar + 27) % 27) + 1;
  const remainder = count % 9;
  const good = [2, 4, 6, 8, 9, 0];
  return good.includes(remainder) ? 3 : 1.5;
}

function ganaPoints(a: string, b: string): number {
  if (a === b) return 6;
  const x = a === "Deva" ? 0 : a === "Manushya" ? 1 : 2;
  const y = b === "Deva" ? 0 : b === "Manushya" ? 1 : 2;
  const table = [
    [6, 6, 0],
    [5, 6, 0],
    [1, 0, 6],
  ];
  return table[x][y];
}

function bhakootPoints(a: number, b: number): number {
  const forward = ((b - a + 12) % 12) + 1;
  const backward = ((a - b + 12) % 12) + 1;
  const pair = new Set([forward, backward]);
  const bad = [[2, 12], [5, 9], [6, 8]];
  return bad.some(([x, y]) => pair.has(x) && pair.has(y)) ? 0 : 7;
}

function nadiPoints(a: string, b: string): number {
  return a === b ? 0 : 8;
}

function lordRelation(a: PlanetName, b: PlanetName): { points: number; detail: string } {
  if (a === b) return { points: 5, detail: `${a} with ${b} — one ruler, one rhythm.` };
  if (FRIENDS[a]?.includes(b) && FRIENDS[b]?.includes(a)) return { points: 5, detail: `${a} and ${b} are mutual friends.` };
  if (ENEMIES[a]?.includes(b) || ENEMIES[b]?.includes(a)) return { points: 0, detail: `${a} and ${b} pull in opposite directions.` };
  if (FRIENDS[a]?.includes(b) || FRIENDS[b]?.includes(a)) return { points: 4, detail: `${a} and ${b} share one-sided friendship.` };
  return { points: 3, detail: `${a} and ${b} are neutral.` };
}

export function calculateMilan(firstProfile: BirthProfile, secondProfile: BirthProfile, ayanamsa: ChartSnapshot["ayanamsa"] = "lahiri"): MilanResult {
  const first = calculateChart({ profile: firstProfile, ayanamsa });
  const second = calculateChart({ profile: secondProfile, ayanamsa });
  const moonFirst = first.positions.find((position) => position.planet === "Moon")!;
  const moonSecond = second.positions.find((position) => position.planet === "Moon")!;
  const starFirst = nakshatra(moonFirst.nakshatra);
  const starSecond = nakshatra(moonSecond.nakshatra);

  const varna = varnaPoints(moonFirst.sign, moonSecond.sign);
  const vashya = vashyaPoints(moonFirst.sign, moonSecond.sign);
  const tara = taraPoints(moonFirst.nakshatra, moonSecond.nakshatra);
  const yoni = yoniScore(starFirst.yoni, starSecond.yoni);
  const relation = lordRelation(SIGN_LORDS[moonFirst.sign - 1], SIGN_LORDS[moonSecond.sign - 1]);
  const grahaMaitri = relation.points;
  const gana = ganaPoints(starFirst.gana, starSecond.gana);
  const bhakoot = bhakootPoints(moonFirst.sign, moonSecond.sign);
  const nadi = nadiPoints(starFirst.nadi, starSecond.nadi);

  const kootas: Koota[] = [
    { key: "varna", name: "Varṇa", points: varna, max: 1, verdict: verdictFor(varna, 1), detail: `${VARNA_BY_SIGN[moonFirst.sign - 1]} meets ${VARNA_BY_SIGN[moonSecond.sign - 1]}.` },
    { key: "vashya", name: "Vaśya", points: vashya, max: 2, verdict: verdictFor(vashya, 2), detail: `${VASHYA_GROUPS[moonFirst.sign]} with ${VASHYA_GROUPS[moonSecond.sign]}.` },
    { key: "tara", name: "Tārā", points: tara, max: 3, verdict: verdictFor(tara, 3), detail: `${starFirst.name} to ${starSecond.name}: ${tara === 3 ? "favourable star count" : "mixed star count"}.` },
    { key: "yoni", name: "Yoni", points: yoni, max: 4, verdict: verdictFor(yoni, 4), detail: `${starFirst.yoni} with ${starSecond.yoni}.` },
    { key: "graha-maitri", name: "Graha Maitrī", points: grahaMaitri, max: 5, verdict: verdictFor(grahaMaitri, 5), detail: relation.detail },
    { key: "gana", name: "Gaṇa", points: gana, max: 6, verdict: verdictFor(gana, 6), detail: `${starFirst.gana} with ${starSecond.gana}.` },
    { key: "bhakoot", name: "Bhakoṭa", points: bhakoot, max: 7, verdict: verdictFor(bhakoot, 7), detail: bhakoot === 7 ? "Moon signs sit in a supportive axis." : "Moon signs fall on a 2-12, 5-9 or 6-8 axis." },
    { key: "nadi", name: "Nāḍī", points: nadi, max: 8, verdict: verdictFor(nadi, 8), detail: nadi === 8 ? `Different nāḍī (${starFirst.nadi} / ${starSecond.nadi}).` : `Same nāḍī (${starFirst.nadi}) — the classical objection.` },
  ];

  const total = kootas.reduce((sum, koota) => sum + koota.points, 0);
  const notes: string[] = [];
  if (nadi === 0) notes.push("Nāḍī dosha present: the classical texts treat same-nāḍī as the heaviest single objection in the eight-koota scheme.");
  if (bhakoot === 0) notes.push("Bhakoṭa dosha present: the Moon-sign axis is one the classical texts advise weighing against the rest of the chart.");
  if (moonFirst.sign === moonSecond.sign) notes.push("Both Moons sit in the same sign — temperament is similar, and friction comes from mirrored weaknesses rather than contrast.");

  return {
    first,
    second,
    kootas,
    total: Math.round(total * 2) / 2,
    max: 36,
    verdict: total >= 28 ? "Strong match" : total >= 18 ? "Workable match" : total >= 12 ? "Needs judgement" : "Thin match",
    moonSigns: [moonFirst.sign, moonSecond.sign],
    nakshatras: [moonFirst.nakshatra, moonSecond.nakshatra],
    notes,
  };
}
