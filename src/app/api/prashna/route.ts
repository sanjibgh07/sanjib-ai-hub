import { calculateChart } from "@/lib/astrology/chart-engine";
import type { BirthPlace, ChartCalculationRequest } from "@/lib/astrology/domain";

export async function POST(request: Request) {
  const body = (await request.json()) as { question?: string; instant?: string; place?: BirthPlace; ayanamsa?: ChartCalculationRequest["ayanamsa"] };
  if (!body.question?.trim() || !body.place?.name || typeof body.place.latitude !== "number" || typeof body.place.longitude !== "number" || !body.place.timeZone) {
    return Response.json({ error: "question and a complete place are required" }, { status: 400 });
  }
  const instant = new Date(body.instant ?? new Date().toISOString());
  if (Number.isNaN(instant.getTime())) return Response.json({ error: "instant must be a valid ISO date" }, { status: 400 });
  const profile = { id: `prashna-${instant.getTime()}`, name: "Prashna", dateOfBirth: instant.toISOString().slice(0, 10), timeOfBirth: instant.toISOString().slice(11, 19), place: { ...body.place, timeZone: "UTC" } };
  try {
    const chart = calculateChart({ profile, ayanamsa: body.ayanamsa ?? "lahiri" });
    return Response.json({ question: body.question.trim(), instant: instant.toISOString(), place: body.place, chart, verdict: null, methodology: "prashna-chart-cast-v1" });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to cast Prashna chart" }, { status: 400 });
  }
}
