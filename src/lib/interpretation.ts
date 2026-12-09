import type { PlanetName } from "@/lib/astrology/chart-engine";

export const PLANETS: Record<PlanetName, { sanskrit: string; nature: "benefic" | "malefic" | "neutral"; karaka: string; keywords: string }> = {
  Sun: { sanskrit: "Sūrya", nature: "malefic", karaka: "soul, father, authority, visibility", keywords: "authority, dignity, the will to be seen" },
  Moon: { sanskrit: "Candra", nature: "benefic", karaka: "mind, mother, nourishment", keywords: "feeling, memory, receptivity" },
  Mars: { sanskrit: "Maṅgala", nature: "malefic", karaka: "strength, siblings, courage", keywords: "force, competition, technical skill" },
  Mercury: { sanskrit: "Budha", nature: "neutral", karaka: "speech, commerce, learning", keywords: "analysis, language, trade" },
  Jupiter: { sanskrit: "Guru", nature: "benefic", karaka: "wisdom, children, fortune", keywords: "growth, counsel, meaning" },
  Venus: { sanskrit: "Śukra", nature: "benefic", karaka: "relationship, beauty, comfort", keywords: "attraction, taste, pleasure" },
  Saturn: { sanskrit: "Śani", nature: "malefic", karaka: "time, labour, endurance", keywords: "structure, delay, responsibility" },
  Rahu: { sanskrit: "Rāhu", nature: "malefic", karaka: "obsession, foreign, invention", keywords: "hunger, disruption, the unconventional" },
  Ketu: { sanskrit: "Ketu", nature: "malefic", karaka: "detachment, liberation, research", keywords: "cutting away, insight, the hidden" },
};

export const SIGNS = [
  { name: "Aries", sanskrit: "Meṣa", lord: "Mars", element: "Fire", mode: "Movable", keywords: "initiating, direct, impatient" },
  { name: "Taurus", sanskrit: "Vṛṣabha", lord: "Venus", element: "Earth", mode: "Fixed", keywords: "steady, sensual, possessive" },
  { name: "Gemini", sanskrit: "Mithuna", lord: "Mercury", element: "Air", mode: "Dual", keywords: "curious, verbal, restless" },
  { name: "Cancer", sanskrit: "Karka", lord: "Moon", element: "Water", mode: "Movable", keywords: "protective, emotional, retentive" },
  { name: "Leo", sanskrit: "Siṃha", lord: "Sun", element: "Fire", mode: "Fixed", keywords: "proud, generous, performative" },
  { name: "Virgo", sanskrit: "Kanyā", lord: "Mercury", element: "Earth", mode: "Dual", keywords: "exacting, service-minded, critical" },
  { name: "Libra", sanskrit: "Tulā", lord: "Venus", element: "Air", mode: "Movable", keywords: "relational, diplomatic, indecisive" },
  { name: "Scorpio", sanskrit: "Vṛścika", lord: "Mars", element: "Water", mode: "Fixed", keywords: "intense, private, transformative" },
  { name: "Sagittarius", sanskrit: "Dhanu", lord: "Jupiter", element: "Fire", mode: "Dual", keywords: "seeking, principled, expansive" },
  { name: "Capricorn", sanskrit: "Makara", lord: "Saturn", element: "Earth", mode: "Movable", keywords: "strategic, patient, status-aware" },
  { name: "Aquarius", sanskrit: "Kumbha", lord: "Saturn", element: "Air", mode: "Fixed", keywords: "systemic, detached, unconventional" },
  { name: "Pisces", sanskrit: "Mīna", lord: "Jupiter", element: "Water", mode: "Dual", keywords: "permeable, imaginative, compassionate" },
];

export const HOUSES = [
  "body, self, the direction of the life",
  "wealth, speech, family, what you keep",
  "siblings, courage, hands, effort",
  "home, mother, property, inner comfort",
  "children, creativity, merit, romance",
  "health, service, debt, daily work",
  "partnership, marriage, contract, the other",
  "longevity, transformation, inheritance, research",
  "fortune, guru, dharma, long journeys",
  "career, status, public karma, authority",
  "gains, network, fulfilment of desire",
  "expense, foreign lands, sleep, release",
];

export const HOUSE_CLASSIFICATION = {
  kendra: [1, 4, 7, 10],
  trikona: [1, 5, 9],
  dusthana: [6, 8, 12],
  upachaya: [3, 6, 10, 11],
  maraka: [2, 7],
};

export const SIGN_ELEMENTS = ["Fire", "Earth", "Air", "Water"];

export function signName(sign: number): string {
  return SIGNS[sign - 1]?.name ?? "";
}

export function signFull(sign: number): string {
  const row = SIGNS[sign - 1];
  return row ? `${row.name} (${row.sanskrit})` : "";
}

export function planetInHouseSentence(planet: PlanetName, house: number, sign: number, dignity: string): string {
  const meta = PLANETS[planet];
  const signMeta = SIGNS[sign - 1];
  return `${planet} in the ${ordinal(house)} house, in ${signMeta.name}: ${meta.keywords} meet ${HOUSES[house - 1]}. ${dignity === "Exalted" ? "Exalted here, the planet acts at its strongest." : dignity === "Debilitated" ? "Debilitated here, the same force has to be worked for rather than received." : dignity === "Own sign" ? "In its own sign, it behaves the way it was built to behave." : ""}`.trim();
}

export function ordinal(n: number): string {
  const suffixes = ["th", "st", "nd", "rd"];
  const value = n % 100;
  return `${n}${suffixes[(value - 20) % 10] ?? suffixes[value] ?? suffixes[0]}`;
}

export function elementBalance(chartSigns: number[]): Record<string, number> {
  const balance: Record<string, number> = { Fire: 0, Earth: 0, Air: 0, Water: 0 };
  for (const sign of chartSigns) balance[SIGNS[sign - 1].element] += 1;
  return balance;
}

export function modeBalance(chartSigns: number[]): Record<string, number> {
  const balance: Record<string, number> = { Movable: 0, Fixed: 0, Dual: 0 };
  for (const sign of chartSigns) balance[SIGNS[sign - 1].mode] += 1;
  return balance;
}
