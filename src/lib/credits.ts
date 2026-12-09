import { mutate } from "@/lib/store";

// Per-feature credit cost. 0 = free.
export const PRICES: Record<string, number> = {
  chart: 0,
  dasha: 0,
  panchang: 0,
  muhurat: 0,
  numerology: 0,
  nakshatra: 0,
  daycast: 0,
  kp: 0,
  prashna: 0,
  milan: 1,
  vastu: 1,
  btr: 15,
  card: 1,
  report: 5,
};

export type ChargeResult = { ok: boolean; balance: number; cost: number };

export async function chargeCredits(
  userId: string,
  kind: string,
  title: string,
  detail: string,
  costOverride?: number,
): Promise<ChargeResult> {
  const cost = costOverride ?? PRICES[kind] ?? 0;
  return mutate((db) => {
    const balance = db.ledger.filter((entry) => entry.userId === userId).reduce((sum, entry) => sum + entry.units, 0);
    if (cost > 0 && balance < cost) return { ok: false, balance, cost };
    if (cost > 0) {
      db.ledger.push({
        id: crypto.randomUUID(),
        userId,
        type: "consume",
        units: -cost,
        reason: `${kind} · ${title}`,
        createdAt: new Date().toISOString(),
      });
    }
    db.history.push({
      id: crypto.randomUUID(),
      userId,
      kind,
      title,
      detail,
      credits: cost,
      createdAt: new Date().toISOString(),
    });
    return { ok: true, balance: balance - cost, cost };
  });
}

export async function refundCredits(userId: string, cost: number, reason: string): Promise<void> {
  if (cost <= 0) return;
  await mutate((db) => {
    db.ledger.push({
      id: crypto.randomUUID(),
      userId,
      type: "grant",
      units: cost,
      reason: `Refund · ${reason}`,
      createdAt: new Date().toISOString(),
    });
  });
}
