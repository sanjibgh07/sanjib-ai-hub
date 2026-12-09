import type { ChartSnapshot } from "@/lib/astrology/chart-engine";

export type Yoga = { name: string; present: boolean; detail: string };

const KENDRA = [1, 4, 7, 10];
const TRIKONA = [1, 5, 9];
const DUSTHANA = [6, 8, 12];

function houseOf(chart: ChartSnapshot, planet: string): number {
  return chart.positions.find((position) => position.planet === planet)?.house ?? 0;
}

function signOf(chart: ChartSnapshot, planet: string): number {
  return chart.positions.find((position) => position.planet === planet)?.sign ?? 0;
}

export function detectYogas(chart: ChartSnapshot): Yoga[] {
  const yogas: Yoga[] = [];
  const moonHouse = houseOf(chart, "Moon");
  const jupiterHouse = houseOf(chart, "Jupiter");

  const gajakesari = KENDRA.includes(((moonHouse - jupiterHouse + 12) % 12) + 1);
  yogas.push({
    name: "Gajakesarī",
    present: gajakesari,
    detail: gajakesari ? "Jupiter stands in a kendra from the Moon — the classical wisdom-and-standing combination." : "Jupiter does not stand in a kendra from the Moon.",
  });

  const sunSign = signOf(chart, "Sun");
  const mercurySign = signOf(chart, "Mercury");
  const budhaAditya = sunSign === mercurySign;
  yogas.push({
    name: "Budha-Āditya",
    present: budhaAditya,
    detail: budhaAditya ? "Sun and Mercury share a sign — analysis serving authority, or authority serving analysis." : "Sun and Mercury occupy different signs.",
  });

  const moonSign = signOf(chart, "Moon");
  const marsSign = signOf(chart, "Mars");
  const chandraMangala = moonSign === marsSign;
  yogas.push({
    name: "Candra-Maṅgala",
    present: chandraMangala,
    detail: chandraMangala ? "Moon and Mars share a sign — earning through initiative, with emotional appetite attached." : "Moon and Mars do not conjoin.",
  });

  const secondFromMoon = chart.positions.filter((position) => position.house === ((moonHouse % 12) + 1)).length + 1;
  const kemadruma = secondFromMoon === 1 && chart.positions.every((position) => position.planet === "Moon" || position.house !== moonHouse);
  yogas.push({
    name: "Kemadruma",
    present: kemadruma,
    detail: kemadruma ? "No planet sits with or opposite the Moon — the mind carries its work alone." : "The Moon has company or support, so Kemadruma does not form.",
  });

  const mahapurusha = [
    { planet: "Mars", name: "Rucaka", signs: [1, 10] },
    { planet: "Mercury", name: "Bhadra", signs: [6, 3] },
    { planet: "Jupiter", name: "Haṃsa", signs: [4, 9, 12] },
    { planet: "Venus", name: "Mālavya", signs: [2, 7] },
    { planet: "Saturn", name: "Śaśa", signs: [10, 11, 7] },
  ];
  for (const rule of mahapurusha) {
    const house = houseOf(chart, rule.planet);
    const sign = signOf(chart, rule.planet);
    const present = KENDRA.includes(house) && rule.signs.includes(sign);
    if (present) {
      yogas.push({ name: `${rule.name} (Pañca Mahāpuruṣa)`, present: true, detail: `${rule.planet} occupies its own or exaltation sign in a kendra.` });
    }
  }

  const lagnaLord = chart.positions.find((position) => position.signLord === chart.positions.find((p) => p.sign === chart.ascendantSign)?.signLord);
  const lagnaLordHouse = lagnaLord ? lagnaLord.house : 0;
  const rajaYoga = TRIKONA.includes(lagnaLordHouse) || KENDRA.includes(lagnaLordHouse);
  yogas.push({
    name: "Rāja yoga (lagna-lord support)",
    present: rajaYoga,
    detail: rajaYoga ? `The lagna lord sits in the ${lagnaLordHouse}th, a kendra or trikoṇa — position that carries weight.` : `The lagna lord sits in the ${lagnaLordHouse}th, outside the kendra and trikoṇa houses.`,
  });

  const dusthanaPlanets = chart.positions.filter((position) => DUSTHANA.includes(position.house));
  const vipreet = dusthanaPlanets.length >= 2 && dusthanaPlanets.some((position) => ["Saturn", "Mars", "Rahu", "Ketu"].includes(position.planet));
  yogas.push({
    name: "Vipreet Rāja yoga (candidate)",
    present: vipreet,
    detail: vipreet ? "Two or more planets, including a natural malefic, occupy the 6th, 8th or 12th — the reversal pattern classical texts watch for." : "Not enough dusthāna occupation for a reversal pattern.",
  });

  const rahuSign = signOf(chart, "Rahu");
  const ketuSign = signOf(chart, "Ketu");
  const occupied = new Set(chart.positions.slice(0, 7).map((position) => position.sign));
  const arc = new Set<number>();
  for (let sign = rahuSign; sign !== ketuSign; sign = (sign % 12) + 1) arc.add(sign);
  const kalaSarpa = [...occupied].every((sign) => arc.has(sign));
  yogas.push({
    name: "Kāla Sarpa (candidate)",
    present: kalaSarpa,
    detail: kalaSarpa ? "All seven planets fall on one side of the Rahu–Ketu axis — the pattern the texts call Kāla Sarpa." : "Planets fall on both sides of the nodal axis.",
  });

  return yogas;
}

export type SadeSati = { active: boolean; phase: "rising" | "peak" | "setting" | null; detail: string };

export function sadeSati(chart: ChartSnapshot, transitSaturnSign: number): SadeSati {
  const moonSign = chart.moonSign;
  const distance = ((transitSaturnSign - moonSign + 12) % 12) + 1;
  if (distance === 12) return { active: true, phase: "rising", detail: "Saturn transits the 12th from the Moon: the opening phase of Sade Sati." };
  if (distance === 1) return { active: true, phase: "peak", detail: "Saturn transits the Moon sign itself: the middle, heaviest phase of Sade Sati." };
  if (distance === 2) return { active: true, phase: "setting", detail: "Saturn transits the 2nd from the Moon: the closing phase of Sade Sati." };
  return { active: false, phase: null, detail: "Saturn is outside the 12th, 1st and 2nd from the Moon, so Sade Sati is not running." };
}
