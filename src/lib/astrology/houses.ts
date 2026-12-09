import type { ChartSnapshot } from "@/lib/astrology/chart-engine";
import type { BirthPlace } from "@/lib/astrology/domain";

export type HouseModel = { ascendant: number; ascendantSign: number; houseSystem: "whole-sign"; cusps: number[] };

/**
 * Whole-sign houses are the default study model. The exact rising degree is
 * computed in the chart engine; this wrapper keeps the older call signature.
 */
export function calculateHouses(chart: ChartSnapshot, place?: BirthPlace): HouseModel {
  void place;
  const cusps = Array.from({ length: 12 }, (_, index) => (((chart.ascendantSign - 1 + index) % 12) + 1));
  return { ascendant: chart.ascendant, ascendantSign: chart.ascendantSign, houseSystem: "whole-sign", cusps };
}

export const HOUSE_MEANINGS = [
  "body, self, direction",
  "wealth, speech, family",
  "siblings, courage, effort",
  "home, mother, comfort",
  "children, creativity, merit",
  "health, service, debt",
  "partnership, marriage",
  "longevity, transformation",
  "fortune, guru, dharma",
  "career, status, karma",
  "gains, network, fulfilment",
  "expenses, foreign lands, release",
];
