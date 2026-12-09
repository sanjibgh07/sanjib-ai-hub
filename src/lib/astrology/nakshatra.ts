export type NakshatraInfo = {
  index: number;
  name: string;
  lord: string;
  deity: string;
  symbol: string;
  gana: "Deva" | "Manushya" | "Rakshasa";
  yoni: string;
  nadi: "Adi" | "Madhya" | "Antya";
  element: "Fire" | "Earth" | "Air" | "Water";
  career: string;
  nature: string;
};

const BASE: [string, string, string, string, NakshatraInfo["element"], string, string][] = [
  ["Aśvinī", "Ketu", "Aśvins", "Horse's head", "Fire", "Physician, healer, transport", "Swift, curative, restless"],
  ["Bharaṇī", "Venus", "Yama", "Yoni", "Earth", "Judge, keeper of records, disciplinarian", "Bearing, heavy, decisive"],
  ["Kṛttikā", "Sun", "Agni", "Razor, flame", "Air", "Soldier, surgeon, cook, metalwork", "Cutting, purifying, sharp"],
  ["Rohiṇī", "Moon", "Brahmā", "Ox-cart", "Earth", "Agriculture, beauty, finance, art", "Growing, fertile, sensual"],
  ["Mṛgaśirā", "Mars", "Soma", "Deer's head", "Air", "Research, travel, exploration", "Searching, gentle, curious"],
  ["Ārdrā", "Rahu", "Rudra", "Teardrop", "Water", "Storm-work, technology, medicine", "Turbulent, transforming, intense"],
  ["Punarvasu", "Jupiter", "Aditi", "Quiver of arrows", "Water", "Teaching, restoration, logistics", "Returning, renewing, generous"],
  ["Puṣya", "Saturn", "Bṛhaspati", "Cow's udder, lotus", "Water", "Nourishment, administration, care", "Nourishing, protective, conservative"],
  ["Āśleṣā", "Mercury", "Nāgas", "Coiled serpent", "Water", "Chemistry, negotiation, strategy", "Coiling, binding, penetrating"],
  ["Maghā", "Ketu", "Pitṛs", "Royal throne", "Fire", "Leadership, ancestry, inheritance", "Proud, rooted, authoritative"],
  ["Pūrva Phalgunī", "Venus", "Bhaga", "Front legs of a bed", "Fire", "Art, pleasure, creative partnership", "Playful, romantic, generous"],
  ["Uttara Phalgunī", "Sun", "Aryaman", "Back legs of a bed", "Fire", "Patronage, contracts, public service", "Steady, benevolent, committed"],
  ["Hasta", "Moon", "Savitṛ", "Open hand", "Fire", "Craft, trade, teaching by hand", "Skilful, witty, resourceful"],
  ["Citrā", "Mars", "Tvaṣṭā", "Bright jewel", "Fire", "Design, architecture, engineering", "Brilliant, ornate, ambitious"],
  ["Svātī", "Rahu", "Vāyu", "Young shoot in wind", "Air", "Commerce, diplomacy, independent work", "Independent, flexible, moving"],
  ["Viśākhā", "Jupiter", "Indrāgni", "Triumphal arch", "Air", "Research, law, determined pursuit", "Goal-fixed, ambitious, relentless"],
  ["Anurādhā", "Saturn", "Mitra", "Lotus, staff", "Water", "Friendship, organisation, devotion", "Loyal, friendly, disciplined"],
  ["Jyeṣṭhā", "Mercury", "Indra", "Circular amulet", "Water", "Command, protection, seniority", "Senior, protective, proud"],
  ["Mūla", "Ketu", "Nirṛti", "Tied roots", "Water", "Investigation, roots, medicine", "Root-cutting, investigative, fierce"],
  ["Pūrvāṣāḍhā", "Venus", "Āpas", "Fan, winnowing basket", "Water", "Teaching, public speech, invigoration", "Invigorating, persuasive, proud"],
  ["Uttarāṣāḍhā", "Sun", "Viśvedevās", "Elephant tusk", "Water", "Administration, lasting works", "Enduring, ethical, victorious"],
  ["Śravaṇa", "Moon", "Viṣṇu", "Ear, arrow", "Air", "Listening, learning, communication", "Listening, preserving, connected"],
  ["Dhaniṣṭhā", "Mars", "Vasus", "Drum", "Air", "Music, wealth, group enterprise", "Rhythmic, wealthy, resonant"],
  ["Śatabhiṣā", "Rahu", "Varuṇa", "Empty circle", "Air", "Healing, research, hidden sciences", "Healing, solitary, profound"],
  ["Pūrva Bhādrapadā", "Jupiter", "Aja Ekapāda", "Front legs of a funeral cot", "Air", "Asceticism, finance, teaching", "Ascetic, intense, idealistic"],
  ["Uttara Bhādrapadā", "Saturn", "Ahir Budhnya", "Back legs of a funeral cot", "Air", "Depth, research, patience", "Deep, patient, detached"],
  ["Revatī", "Mercury", "Pūṣan", "Fish, drum", "Water", "Protection, travel, finishing work", "Protective, gentle, completing"],
];

const GANA: NakshatraInfo["gana"][] = [
  "Deva", "Manushya", "Rakshasa", "Manushya", "Deva", "Manushya", "Deva", "Deva", "Rakshasa",
  "Rakshasa", "Manushya", "Manushya", "Deva", "Rakshasa", "Deva", "Rakshasa", "Deva", "Rakshasa",
  "Rakshasa", "Manushya", "Manushya", "Deva", "Rakshasa", "Rakshasa", "Manushya", "Manushya", "Deva",
];

const YONI = [
  "Horse", "Elephant", "Sheep", "Serpent", "Serpent", "Dog", "Cat", "Goat", "Cat",
  "Rat", "Rat", "Cow", "Buffalo", "Tiger", "Buffalo", "Tiger", "Deer", "Deer",
  "Dog", "Monkey", "Mongoose", "Monkey", "Lion", "Horse", "Lion", "Cow", "Elephant",
];

const NADI_CYCLE: NakshatraInfo["nadi"][] = ["Adi", "Madhya", "Antya", "Antya", "Madhya", "Adi"];

export const NAKSHATRAS: NakshatraInfo[] = BASE.map((row, index) => ({
  index: index + 1,
  name: row[0],
  lord: row[1],
  deity: row[2],
  symbol: row[3],
  element: row[4],
  career: row[5],
  nature: row[6],
  gana: GANA[index],
  yoni: YONI[index],
  nadi: NADI_CYCLE[index % 6],
}));

export function nakshatra(index: number): NakshatraInfo {
  return NAKSHATRAS[((index - 1) % 27 + 27) % 27];
}

export function nakshatraByName(name: string): NakshatraInfo | undefined {
  const needle = name.toLowerCase().replace(/[^a-z]/g, "");
  return NAKSHATRAS.find((item) => item.name.toLowerCase().replace(/[^a-z]/g, "").startsWith(needle.slice(0, 4)));
}

/** Yoni compatibility matrix, 0–4 points. Symmetric; diagonal is 4. */
export const YONI_MATRIX: string[][] = [
  //          Hor  Ele  She  Ser  Dog  Cat  Goa  Rat  Cow  Buf  Tig  Dee  Mon  Mng  Lio
  ["Horse", "4", "2", "2", "3", "2", "2", "2", "1", "1", "1", "1", "2", "0", "3", "1"],
  ["Elephant", "2", "4", "3", "3", "2", "2", "2", "2", "3", "3", "1", "2", "2", "2", "0"],
  ["Sheep", "2", "3", "4", "2", "1", "2", "1", "1", "3", "3", "1", "2", "0", "3", "1"],
  ["Serpent", "3", "3", "2", "4", "2", "1", "1", "1", "1", "1", "2", "2", "2", "0", "2"],
  ["Dog", "2", "2", "1", "2", "4", "2", "1", "2", "2", "1", "0", "1", "1", "2", "1"],
  ["Cat", "2", "2", "2", "1", "2", "4", "0", "2", "2", "1", "1", "3", "2", "2", "1"],
  ["Goat", "2", "2", "1", "1", "1", "0", "4", "2", "3", "2", "1", "2", "1", "1", "1"],
  ["Rat", "1", "2", "1", "1", "2", "2", "2", "4", "2", "1", "2", "2", "2", "1", "2"],
  ["Cow", "1", "3", "3", "1", "2", "2", "3", "2", "4", "3", "0", "3", "2", "2", "1"],
  ["Buffalo", "1", "3", "3", "1", "1", "1", "2", "1", "3", "4", "1", "2", "2", "2", "1"],
  ["Tiger", "1", "1", "1", "2", "0", "1", "1", "2", "0", "1", "4", "1", "1", "2", "1"],
  ["Deer", "2", "2", "2", "2", "1", "3", "2", "2", "3", "2", "1", "4", "2", "3", "1"],
  ["Monkey", "0", "2", "0", "2", "1", "2", "1", "2", "2", "2", "1", "2", "4", "3", "2"],
  ["Mongoose", "3", "2", "3", "0", "2", "2", "1", "1", "2", "2", "2", "3", "3", "4", "2"],
  ["Lion", "1", "0", "1", "2", "1", "1", "1", "2", "1", "1", "1", "1", "2", "2", "4"],
];

const YONI_ORDER = ["Horse", "Elephant", "Sheep", "Serpent", "Dog", "Cat", "Goat", "Rat", "Cow", "Buffalo", "Tiger", "Deer", "Monkey", "Mongoose", "Lion"];

export function yoniScore(a: string, b: string): number {
  const row = YONI_ORDER.indexOf(a);
  const column = YONI_ORDER.indexOf(b);
  if (row < 0 || column < 0) return 2;
  return Number(YONI_MATRIX[row][column]);
}
