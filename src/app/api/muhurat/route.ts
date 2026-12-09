import { calculateMuhuratDay, scanMuhurat, type MuhuratEventType } from "@/lib/astrology/muhurat";
import type { BirthPlace } from "@/lib/astrology/domain";

const EVENT_TYPES: MuhuratEventType[] = [
  "marriage", "engagement", "naming", "thread-ceremony", "mundan", "annaprashan",
  "griha-pravesh", "property", "vehicle", "business-opening", "job-joining",
  "investment", "education", "foreign-travel", "surgery", "court",
];

function validPlace(value: unknown): value is BirthPlace {
  const p = value as BirthPlace;
  return !!p && typeof p.name === "string" && typeof p.latitude === "number"
    && typeof p.longitude === "number" && typeof p.timeZone === "string";
}

export async function POST(request: Request) {
  const body = (await request.json()) as {
    mode?: "scan" | "day";
    eventType?: MuhuratEventType;
    place?: BirthPlace;
    date?: string;
    fromDate?: string;
    days?: number;
    birthNakshatra?: number;
    profile?: Parameters<typeof scanMuhurat>[3];
  };

  if (!validPlace(body.place)) {
    return Response.json({ error: "place with name, latitude, longitude and timeZone is required" }, { status: 400 });
  }

  try {
    if (body.mode === "day") {
      if (!body.date || Number.isNaN(Date.parse(body.date))) {
        return Response.json({ error: "a valid date is required for day mode" }, { status: 400 });
      }
      const day = calculateMuhuratDay(body.date, body.place, { birthNakshatra: body.birthNakshatra });
      return Response.json({ day, ruleSet: "personal-muhurat-v1" });
    }

    if (!body.eventType || !EVENT_TYPES.includes(body.eventType)) {
      return Response.json({ error: `eventType must be one of: ${EVENT_TYPES.join(", ")}` }, { status: 400 });
    }
    const fromDate = body.fromDate ?? new Date().toISOString().slice(0, 10);
    if (Number.isNaN(Date.parse(fromDate))) return Response.json({ error: "invalid fromDate" }, { status: 400 });
    const days = Math.min(Math.max(body.days ?? 90, 1), 365);
    return Response.json(scanMuhurat(body.eventType, body.place, fromDate, body.profile, days));
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Unable to calculate Muhurat" }, { status: 400 });
  }
}
