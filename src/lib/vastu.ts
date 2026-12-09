// Vāstu engine: direction–element–deity rule set of our own implementation.
// The classical maṇḍala assigns each of the sixteen directions a deity, an
// element and a planetary ruler. Rooms are judged by how closely their use
// matches the direction's nature, not by any proprietary score.

export const DIRECTIONS = [
  "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
  "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW",
] as const;

export type Direction = (typeof DIRECTIONS)[number];

export type DirectionMeta = {
  key: Direction;
  degrees: string;
  deity: string;
  element: "Water" | "Fire" | "Earth" | "Air" | "Space";
  planet: string;
  nature: string;
  goodFor: string[];
  avoid: string[];
};

export const VASTU_DIRECTIONS: DirectionMeta[] = [
  { key: "N", degrees: "337.5–22.5°", deity: "Kubera", element: "Water", planet: "Mercury", nature: "wealth, opportunity, flow", goodFor: ["treasury", "living", "office"], avoid: ["kitchen", "heavy storage"] },
  { key: "NNE", degrees: "22.5–45°", deity: "Bhallāṭa", element: "Water", planet: "Jupiter", nature: "immunity, recovery", goodFor: ["bath", "medicine"], avoid: ["main door", "bed head"] },
  { key: "NE", degrees: "45–67.5°", deity: "Īśāna", element: "Water", planet: "Jupiter", nature: "clarity, prayer, water", goodFor: ["puja", "meditation", "water source", "study"], avoid: ["kitchen", "toilet", "heavy load"] },
  { key: "ENE", degrees: "67.5–90°", deity: "Parjanya", element: "Water", planet: "Jupiter", nature: "nourishment, rain", goodFor: ["dining", "entertainment"], avoid: ["fire", "sharp storage"] },
  { key: "E", degrees: "90–112.5°", deity: "Indra", element: "Air", planet: "Sun", nature: "status, social opening", goodFor: ["entrance", "living", "reception"], avoid: ["toilet", "heavy storage"] },
  { key: "ESE", degrees: "112.5–135°", deity: "Sūrya", element: "Fire", planet: "Sun", nature: "vitality, digestion", goodFor: ["kitchen", "dining"], avoid: ["bedroom", "treasury"] },
  { key: "SE", degrees: "135–157.5°", deity: "Agni", element: "Fire", planet: "Venus", nature: "fire, transformation", goodFor: ["kitchen", "boiler", "electrical"], avoid: ["bedroom", "puja", "water tank"] },
  { key: "SSE", degrees: "157.5–180°", deity: "Aśvinī", element: "Fire", planet: "Venus", nature: "movement, confidence", goodFor: ["staircase", "gym"], avoid: ["puja", "bed head"] },
  { key: "S", degrees: "180–202.5°", deity: "Yama", element: "Earth", planet: "Mars", nature: "rest, ancestral duty", goodFor: ["bedroom", "rest", "storage"], avoid: ["entrance", "puja"] },
  { key: "SSW", degrees: "202.5–225°", deity: "Varuṇa", element: "Earth", planet: "Mars", nature: "release, disposal", goodFor: ["toilet", "waste", "laundry"], avoid: ["puja", "study", "treasury"] },
  { key: "SW", degrees: "225–247.5°", deity: "Vāyu", element: "Earth", planet: "Rahu", nature: "stability, relationships", goodFor: ["bedroom", "storage", "heavy furniture"], avoid: ["entrance", "study"] },
  { key: "WSW", degrees: "247.5–270°", deity: "Duḥkha", element: "Earth", planet: "Rahu", nature: "expenditure, endings", goodFor: ["storage", "discard"], avoid: ["puja", "kitchen"] },
  { key: "W", degrees: "270–292.5°", deity: "Mitra", element: "Air", planet: "Saturn", nature: "gain, fulfilment, guests", goodFor: ["dining", "reception", "children"], avoid: ["toilet", "heavy storage"] },
  { key: "WNW", degrees: "292.5–315°", deity: "Rudra", element: "Air", planet: "Saturn", nature: "movement, removal of obstacles", goodFor: ["bath", "laundry"], avoid: ["treasury", "puja"] },
  { key: "NW", degrees: "315–337.5°", deity: "Vāyu", element: "Air", planet: "Moon", nature: "movement, guests, air", goodFor: ["guest room", "store", "grain"], avoid: ["puja", "heavy storage"] },
  { key: "NNW", degrees: "337.5–360°", deity: "Kubhā", element: "Air", planet: "Mercury", nature: "speech, reduction of waste", goodFor: ["utility", "bath"], avoid: ["treasury", "study"] },
];

export function directionOf(angle: number): Direction {
  const norm = ((angle % 360) + 360) % 360;
  return DIRECTIONS[Math.floor(((norm + 11.25) % 360) / 22.5)];
}

export function directionMeta(direction: Direction): DirectionMeta {
  return VASTU_DIRECTIONS.find((row) => row.key === direction) ?? VASTU_DIRECTIONS[0];
}

export const ROOMS = [
  "Main entrance", "Living room", "Kitchen", "Master bedroom", "Children bedroom", "Puja room",
  "Study", "Bathroom", "Toilet", "Treasury/safe", "Dining", "Staircase",
] as const;

export type RoomName = (typeof ROOMS)[number];

const IDEAL: Record<RoomName, Direction[]> = {
  "Main entrance": ["N", "E", "NE", "W"],
  "Living room": ["N", "E", "NE", "W", "NW"],
  Kitchen: ["SE", "ESE", "NW"],
  "Master bedroom": ["SW", "S", "W"],
  "Children bedroom": ["W", "NW", "E"],
  "Puja room": ["NE", "E", "N"],
  Study: ["NE", "E", "N", "WNW"],
  Bathroom: ["NNE", "WNW", "NW"],
  Toilet: ["SSW", "WSW", "NNW", "WNW"],
  "Treasury/safe": ["N", "NE", "E"],
  Dining: ["E", "W", "ENE"],
  Staircase: ["SW", "SSE", "S"],
};

const STRESS: Record<RoomName, Direction[]> = {
  "Main entrance": ["SW", "SSW", "SSE"],
  "Living room": ["SSW", "WSW"],
  Kitchen: ["NE", "NNE", "N"],
  "Master bedroom": ["NE", "SE", "NNE"],
  "Children bedroom": ["SSW", "SW"],
  "Puja room": ["S", "SSW", "SW", "WSW", "WNW"],
  Study: ["SSW", "WSW", "SE"],
  Bathroom: ["NE", "E", "SE"],
  Toilet: ["NE", "E", "N"],
  "Treasury/safe": ["SSW", "SW", "WSW", "SE"],
  Dining: ["SSW", "SW", "SE"],
  Staircase: ["NE", "E", "N"],
};

export type RoomAudit = {
  room: RoomName;
  direction: Direction;
  verdict: "Ideal" | "Workable" | "Conflict";
  deity: string;
  element: string;
  note: string;
  remedy: string;
};

export type VastuInput = {
  facing: Direction;
  plot: "square" | "rectangle" | "irregular" | "extended-ne" | "extended-sw";
  rooms: { room: RoomName; direction: Direction }[];
};

export type VastuResult = {
  score: number;
  rooms: RoomAudit[];
  strengths: string[];
  conflicts: string[];
  plot: string;
  facing: { direction: Direction; deity: string; element: string; note: string };
  remedies: string[];
};

function verdictFor(room: RoomName, direction: Direction): "Ideal" | "Workable" | "Conflict" {
  if (IDEAL[room].includes(direction)) return "Ideal";
  if (STRESS[room].includes(direction)) return "Conflict";
  return "Workable";
}

function noteFor(room: RoomName, direction: Direction, verdict: RoomAudit["verdict"]): string {
  const meta = directionMeta(direction);
  if (verdict === "Ideal") return `${room} in the ${direction} quadrant matches ${meta.deity}'s function — ${meta.nature}.`;
  if (verdict === "Conflict") return `${meta.deity} governs this quadrant with ${meta.element}. ${room} sitting here puts its daily activity against the direction's own nature.`;
  return `${meta.deity} is neutral about ${room}; the placement is liveable but does not draw the full benefit of either the room or the direction.`;
}

function remedyFor(room: RoomName, direction: Direction, verdict: RoomAudit["verdict"]): string {
  const meta = directionMeta(direction);
  if (verdict === "Ideal") return `Keep it uncluttered and let light reach ${direction}-side walls.`;
  if (room === "Kitchen") return "Move the cooking flame to the south-east if structure allows; otherwise keep water pots and a copper vessel away from the flame corner.";
  if (room === "Puja room") return "Place the altar against the west or south wall inside the room and face east while sitting — the room's own direction stays as it is.";
  if (room === "Toilet" || room === "Bathroom") return "Keep the door closed, keep the floor dry, and use a sea-salt bowl changed weekly.";
  if (room === "Treasury/safe") return "Set the safe against the room's south or west wall and keep it at chest height rather than underfoot.";
  if (verdict === "Conflict") return `Reduce the room's draw on this quadrant: keep ${direction}-side walls light, avoid heavy furniture there, and place a ${meta.element.toLowerCase()} element to steady it.`;
  return "No structural change needed. Repaint in a light tone and keep the corner ventilated.";
}

export function analyzeVastu(input: VastuInput): VastuResult {
  const rooms: RoomAudit[] = input.rooms.map(({ room, direction }) => {
    const verdict = verdictFor(room, direction);
    return {
      room,
      direction,
      verdict,
      deity: directionMeta(direction).deity,
      element: directionMeta(direction).element,
      note: noteFor(room, direction, verdict),
      remedy: remedyFor(room, direction, verdict),
    };
  });

  const points = rooms.reduce((sum, row) => sum + (row.verdict === "Ideal" ? 2 : row.verdict === "Workable" ? 1 : 0), 0);
  const score = rooms.length ? Math.round((points / (rooms.length * 2)) * 100) : 0;
  const plotMeta: Record<VastuInput["plot"], string> = {
    square: "A square plot distributes the maṇḍala evenly — the classical ideal, each direction carrying its own share.",
    rectangle: "A rectangle is acceptable when the longer side runs north–south; the extra length adds to the north and south quadrants rather than distorting the corners.",
    irregular: "An irregular plot leaves one quadrant short. Vāstu reads this as a permanently under-supplied direction, and the remedy is architectural rather than ritual.",
    "extended-ne": "A north-east extension is the most favourable irregular shape in the classical texts: it enlarges Īśāna's domain.",
    "extended-sw": "A south-west extension is read as a heavy, slow shape; it strengthens stability at the cost of movement and opportunity.",
  };
  const meta = directionMeta(input.facing);

  return {
    score,
    rooms,
    strengths: rooms.filter((row) => row.verdict === "Ideal").map((row) => `${row.room} in ${row.direction} — ${row.deity} supports it.`),
    conflicts: rooms.filter((row) => row.verdict === "Conflict").map((row) => `${row.room} in ${row.direction} — ${row.deity} is against it.`),
    plot: plotMeta[input.plot],
    facing: { direction: input.facing, deity: meta.deity, element: meta.element, note: `${meta.deity} guards the ${input.facing} quadrant with ${meta.element}. ${meta.nature}.` },
    remedies: rooms.filter((row) => row.verdict !== "Ideal").slice(0, 6).map((row) => `${row.room} (${row.direction}): ${row.remedy}`),
  };
}
