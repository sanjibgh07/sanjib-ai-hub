import { calculateNumerology } from "@/lib/astrology/numerology";

export async function POST(request: Request) {
  const body = (await request.json()) as { dateOfBirth?: string; fullName?: string };
  if (!body.dateOfBirth || !body.fullName?.trim()) {
    return Response.json({ error: "dateOfBirth and fullName are required" }, { status: 400 });
  }

  const result = calculateNumerology(body.dateOfBirth, body.fullName);
  return Response.json({ result, methodology: "deterministic-pythagorean-lo-shu-v1" });
}
