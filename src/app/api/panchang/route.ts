import { calculatePanchang } from "@/lib/astrology/panchang";
import type { BirthPlace } from "@/lib/astrology/domain";

export async function POST(request: Request) {
  const body = (await request.json()) as { date?: string; place?: BirthPlace; ayanamsa?: "lahiri" | "kp" | "raman" };
  if (!body.date || !body.place?.name || typeof body.place.latitude !== "number" || typeof body.place.longitude !== "number" || !body.place.timeZone) return Response.json({ error: "date and a complete place are required" }, { status: 400 });
  try { return Response.json({ panchang: calculatePanchang(body.date, body.place, body.ayanamsa), methodology: "panchang-solar-lunar-v1" }); }
  catch (error) { return Response.json({ error: error instanceof Error ? error.message : "Unable to calculate Panchang" }, { status: 400 }); }
}
