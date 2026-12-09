import { calculateChart } from "@/lib/astrology/chart-engine";
import type { ChartCalculationRequest } from "@/lib/astrology/domain";

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<ChartCalculationRequest>;
  if (!body.profile || !body.ayanamsa) {
    return Response.json({ error: "profile and ayanamsa are required" }, { status: 400 });
  }

  try {
    const chart = calculateChart(body as ChartCalculationRequest);
    return Response.json({ chart, methodology: "astronomy-engine-geocentric-sidereal-v1" });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to calculate chart" }, { status: 400 });
  }
}
