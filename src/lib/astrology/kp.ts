import type { PlanetPosition } from "@/lib/astrology/chart-engine";
import type { DashaLord } from "@/lib/astrology/dasha";

export type KpDivision = { planet: PlanetPosition["planet"]; nakshatra: number; starLord: DashaLord; subLord: DashaLord; subSubLord: DashaLord; positionInNakshatra: number };
const sequence: DashaLord[] = ["Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"];
const years: Record<DashaLord, number> = { Ketu: 7, Venus: 20, Sun: 6, Moon: 10, Mars: 7, Rahu: 18, Jupiter: 16, Saturn: 19, Mercury: 17 };
const nakshatraSpan = 360 / 27;

function findLord(fraction: number, startLord: DashaLord) {
  let cursor = 0;
  const start = sequence.indexOf(startLord);
  for (let index = 0; index < sequence.length; index += 1) {
    const lord = sequence[(start + index) % sequence.length];
    const span = years[lord] / 120;
    if (fraction < cursor + span || index === sequence.length - 1) return lord;
    cursor += span;
  }
  return startLord;
}

export function calculateKpDivision(position: PlanetPosition): KpDivision {
  const positionInNakshatra = (position.siderealLongitude % nakshatraSpan) / nakshatraSpan;
  const starLord = sequence[(position.nakshatra - 1) % sequence.length];
  const subLord = findLord(positionInNakshatra, starLord);
  const subStart = sequence.indexOf(starLord);
  let cursor = 0;
  let subFraction = 0;
  for (let index = 0; index < sequence.length; index += 1) {
    const lord = sequence[(subStart + index) % sequence.length];
    const span = years[lord] / 120;
    if (lord === subLord) { subFraction = (positionInNakshatra - cursor) / span; break; }
    cursor += span;
  }
  return { planet: position.planet, nakshatra: position.nakshatra, starLord, subLord, subSubLord: findLord(Math.max(0, Math.min(0.999999, subFraction)), subLord), positionInNakshatra };
}

export function calculateKpDivisions(positions: PlanetPosition[]) { return positions.map(calculateKpDivision); }
