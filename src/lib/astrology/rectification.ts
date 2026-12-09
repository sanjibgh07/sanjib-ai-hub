import { calculateChart } from "@/lib/astrology/chart-engine";
import { calculateKpDivisions } from "@/lib/astrology/kp";
import type { BirthProfile, LifeEvent } from "@/lib/astrology/domain";

export type RectificationCandidate = { instant: string; chart: ReturnType<typeof calculateChart>; kp: ReturnType<typeof calculateKpDivisions>; eventCount: number; score: null };

export function generateRectificationCandidates(profile: BirthProfile, events: LifeEvent[], windowMinutes = 60, stepMinutes = 5): RectificationCandidate[] {
  if (!events.length) throw new Error("At least one dated life event is required");
  if (windowMinutes < 0 || stepMinutes <= 0 || windowMinutes > 720) throw new Error("Invalid rectification window");
  const base = calculateChart({ profile, ayanamsa: "kp" });
  const baseTime = new Date(base.instant);
  const candidates: RectificationCandidate[] = [];
  for (let offset = -windowMinutes; offset <= windowMinutes; offset += stepMinutes) {
    const instant = new Date(baseTime.getTime() + offset * 60_000);
    const candidateProfile: BirthProfile = { ...profile, timeOfBirth: instant.toISOString().slice(11, 19), place: { ...profile.place, timeZone: "UTC" } };
    const chart = calculateChart({ profile: candidateProfile, ayanamsa: "kp" });
    candidates.push({ instant: instant.toISOString(), chart, kp: calculateKpDivisions(chart.positions), eventCount: events.length, score: null });
  }
  return candidates;
}
