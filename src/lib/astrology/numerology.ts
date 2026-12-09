export type NumerologyResult = {
  moolank: number;
  bhagyank: number;
  lifePath: number;
  destiny: number;
  soul: number;
  personality: number;
  chaldean: { compound: number; reduced: number; values: { letter: string; value: number }[] };
  loShu: {
    grid: number[][];
    digits: number[];
    missing: number[];
    arrows: { name: string; kind: "strength" | "absence" | "partial"; numbers: number[] }[];
    planes: { mental: number; emotional: number; practical: number };
    kua: number | null;
  };
  personalYear: number;
  lucky: { numbers: number[]; colours: string[]; days: string[] };
  ruler: string;
};

const PYTHAGOREAN: Record<string, number> = {
  A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, I: 9,
  J: 1, K: 2, L: 3, M: 4, N: 5, O: 6, P: 7, Q: 8, R: 9,
  S: 1, T: 2, U: 3, V: 4, W: 5, X: 6, Y: 7, Z: 8,
};

const CHALDEAN: Record<string, number> = {
  A: 1, B: 2, C: 3, D: 4, E: 5, F: 8, G: 3, H: 5, I: 1,
  J: 1, K: 2, L: 3, M: 4, N: 5, O: 7, P: 8, Q: 1, R: 2,
  S: 3, T: 4, U: 6, V: 6, W: 6, X: 5, Y: 1, Z: 7,
};

const RULERS: Record<number, string> = {
  1: "Sun", 2: "Moon", 3: "Jupiter", 4: "Rahu", 5: "Mercury", 6: "Venus", 7: "Ketu", 8: "Saturn", 9: "Mars",
};

const COLOURS: Record<number, string[]> = {
  1: ["gold", "amber", "orange"],
  2: ["white", "cream", "silver"],
  3: ["yellow", "saffron", "turmeric"],
  4: ["grey", "smoke", "electric blue"],
  5: ["green", "emerald"],
  6: ["rose", "pastel blue", "white"],
  7: ["sea green", "smoke grey"],
  8: ["black", "navy", "dark blue"],
  9: ["red", "coral"],
};

const DAYS: Record<number, string[]> = {
  1: ["Sunday"], 2: ["Monday"], 3: ["Thursday"], 4: ["Saturday"], 5: ["Wednesday"],
  6: ["Friday"], 7: ["Tuesday"], 8: ["Saturday"], 9: ["Tuesday"],
};

const MASTER = new Set([11, 22, 33]);

function reduce(value: number, keepMaster = true): number {
  let n = Math.abs(value);
  while (n > 9) {
    if (keepMaster && MASTER.has(n)) return n;
    n = String(n).split("").reduce((sum, digit) => sum + Number(digit), 0);
  }
  return n;
}

function digitsOf(dateOfBirth: string): number[] {
  return dateOfBirth.replace(/\D/g, "").split("").map(Number);
}

function letterValues(name: string, table: Record<string, number>) {
  return name
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .split("")
    .map((letter) => ({ letter, value: table[letter] ?? 0 }));
}

const gridPositions: [number, number, number][] = [
  [4, 9, 2],
  [3, 5, 7],
  [8, 1, 6],
];

function kuaNumber(dateOfBirth: string, gender?: string): number | null {
  if (!gender) return null;
  const year = Number(dateOfBirth.slice(0, 4));
  if (!year) return null;
  let sum = String(year).split("").reduce((total, digit) => total + Number(digit), 0);
  while (sum > 9) sum = String(sum).split("").reduce((total, digit) => total + Number(digit), 0);
  const female = /f|woman|female/i.test(gender);
  let kua = female ? 5 + sum : 10 - sum;
  if (kua > 9) kua -= 9;
  if (kua === 0) kua = 9;
  if (kua === 5) kua = female ? 8 : 2;
  return kua;
}

function loShuFrom(digits: number[], dateOfBirth: string, gender?: string) {
  const grid = gridPositions.map((row) => row.map((cell) => digits.filter((digit) => digit === cell).length));
  const present = new Set(digits.filter((digit) => digit >= 1 && digit <= 9));
  const missing = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((number) => !present.has(number));

  const lines: { name: string; numbers: number[] }[] = [
    { name: "4-9-2 · Thought", numbers: [4, 9, 2] },
    { name: "3-5-7 · Will", numbers: [3, 5, 7] },
    { name: "8-1-6 · Action", numbers: [8, 1, 6] },
    { name: "4-3-8 · Plan", numbers: [4, 3, 8] },
    { name: "9-5-1 · Determination", numbers: [9, 5, 1] },
    { name: "2-7-6 · Practicality", numbers: [2, 7, 6] },
    { name: "4-5-6 · Success", numbers: [4, 5, 6] },
    { name: "2-5-8 · Progress", numbers: [2, 5, 8] },
  ];

  const arrows = lines.map((line) => {
    const filled = line.numbers.filter((number) => present.has(number)).length;
    return {
      name: line.name,
      numbers: line.numbers,
      kind: (filled === 3 ? "strength" : filled === 0 ? "absence" : "partial") as "strength" | "absence" | "partial",
    };
  });

  return {
    grid,
    digits,
    missing,
    arrows,
    planes: {
      mental: [4, 9, 2].filter((n) => present.has(n)).length,
      emotional: [3, 5, 7].filter((n) => present.has(n)).length,
      practical: [8, 1, 6].filter((n) => present.has(n)).length,
    },
    kua: kuaNumber(dateOfBirth, gender),
  };
}

export function calculateNumerology(dateOfBirth: string, fullName: string, gender?: string, referenceYear?: number): NumerologyResult {
  const digits = digitsOf(dateOfBirth);
  const day = Number(dateOfBirth.slice(8, 10)) || Number(digits.slice(-2).join("")) || 1;
  const nameValues = letterValues(fullName, PYTHAGOREAN);
  const chaldeanValues = letterValues(fullName, CHALDEAN);
  const vowels = new Set(["A", "E", "I", "O", "U"]);
  const soulValues = nameValues.filter((item) => vowels.has(item.letter)).map((item) => item.value);
  const consonantValues = nameValues.filter((item) => !vowels.has(item.letter)).map((item) => item.value);

  const moolank = reduce(day);
  const bhagyank = reduce(digits.reduce((sum, digit) => sum + digit, 0));
  const chaldeanCompound = chaldeanValues.reduce((sum, item) => sum + item.value, 0);
  const personalYear = reduce(day + Number(dateOfBirth.slice(5, 7)) + (referenceYear ?? new Date().getFullYear()));

  return {
    moolank,
    bhagyank,
    lifePath: bhagyank,
    destiny: reduce(nameValues.reduce((sum, item) => sum + item.value, 0)),
    soul: reduce(soulValues.reduce((sum, value) => sum + value, 0)),
    personality: reduce(consonantValues.reduce((sum, value) => sum + value, 0)),
    chaldean: { compound: chaldeanCompound, reduced: reduce(chaldeanCompound), values: chaldeanValues },
    loShu: loShuFrom(digits, dateOfBirth, gender),
    personalYear,
    lucky: {
      numbers: Array.from(new Set([moolank, bhagyank, reduce(moolank + bhagyank)])),
      colours: COLOURS[moolank] ?? [],
      days: DAYS[moolank] ?? [],
    },
    ruler: RULERS[moolank] ?? "",
  };
}

/** Number friendship derived from the classical planetary friendships of the number rulers. */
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

export type NumberMatch = {
  first: number;
  second: number;
  rulerFirst: string;
  rulerSecond: string;
  verdict: "Excellent" | "Good" | "Neutral" | "Strained";
  score: number;
  note: string;
};

export function numberCompatibility(first: number, second: number): NumberMatch {
  const a = reduce(first, false);
  const b = reduce(second, false);
  const rulerFirst = RULERS[a] ?? "";
  const rulerSecond = RULERS[b] ?? "";
  let score = 3;
  if (a === b) score = 4;
  if (FRIENDS[rulerFirst]?.includes(rulerSecond)) score = 4;
  if (ENEMIES[rulerFirst]?.includes(rulerSecond)) score = 1;
  const verdict: NumberMatch["verdict"] = score >= 4 ? (a === b ? "Excellent" : "Good") : score === 3 ? "Neutral" : "Strained";
  return {
    first: a,
    second: b,
    rulerFirst,
    rulerSecond,
    verdict,
    score,
    note:
      a === b
        ? `Both numbers carry ${rulerFirst}. Shared rhythm, shared blind spots.`
        : `${rulerFirst} and ${rulerSecond} are ${FRIENDS[rulerFirst]?.includes(rulerSecond) ? "natural friends" : ENEMIES[rulerFirst]?.includes(rulerSecond) ? "natural opponents" : "neutral to one another"}.`,
  };
}

export const NUMBER_MEANINGS: Record<number, string> = {
  1: "Sun · initiative, visibility, the need to lead",
  2: "Moon · feeling, receptivity, partnership",
  3: "Jupiter · teaching, expansion, counsel",
  4: "Rahu · disruption, invention, unconventional routes",
  5: "Mercury · communication, trade, adaptability",
  6: "Venus · beauty, comfort, relationship",
  7: "Ketu · detachment, research, the hidden",
  8: "Saturn · structure, delay, endurance",
  9: "Mars · force, competition, completion",
};
