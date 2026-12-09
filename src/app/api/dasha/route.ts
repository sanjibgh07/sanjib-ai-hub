import { calculateChart } from "@/lib/astrology/chart-engine";
import { calculateAntardashas, calculateMahadashas, calculateSookshmas } from "@/lib/astrology/dasha";
import type { ChartCalculationRequest } from "@/lib/astrology/domain";

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<ChartCalculationRequest>;
  if (!body.profile || !body.ayanamsa) return Response.json({ error: "profile and ayanamsa are required" }, { status: 400 });
  try {
    const chart = calculateChart(body as ChartCalculationRequest);
    const mahadashas = calculateMahadashas(body.profile, chart);
    const antardashas = mahadashas.map(calculateAntardashas).flat();
    return Response.json({ chart, mahadashas, antardashas, sookshmas: antardashas.map(calculateSookshmas).flat(), methodology: "vimshottari-nested-timing-v1" });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to calculate dasha" }, { status: 400 });
  }
}
