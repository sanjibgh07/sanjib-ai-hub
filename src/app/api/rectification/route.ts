import { generateRectificationCandidates } from "@/lib/astrology/rectification";
import type { BirthProfile, LifeEvent } from "@/lib/astrology/domain";

export async function POST(request: Request) {
  const body = (await request.json()) as { profile?: BirthProfile; events?: LifeEvent[]; windowMinutes?: number; stepMinutes?: number };
  if (!body.profile || !body.events?.length) return Response.json({ error: "profile and at least one life event are required" }, { status: 400 });
  try { return Response.json({ candidates: generateRectificationCandidates(body.profile, body.events, body.windowMinutes, body.stepMinutes), scoring: "pending-reference-rules", methodology: "birth-time-candidate-grid-v1" }); }
  catch (error) { return Response.json({ error: error instanceof Error ? error.message : "Unable to generate rectification candidates" }, { status: 400 }); }
}
