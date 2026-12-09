import { currentUser } from "@/lib/auth";
import { chargeCredits, refundCredits } from "@/lib/credits";
import { getTool } from "@/lib/tools/defs";
import { runTool } from "@/lib/tools/run";

export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ key: string }> }) {
  const { key } = await context.params;
  const tool = getTool(key);
  if (!tool) return Response.json({ ok: false, error: "Unknown tool." }, { status: 404 });

  const user = await currentUser();
  if (!user) return Response.json({ ok: false, error: "Sign in to run calculations." }, { status: 401 });

  let input: Record<string, string>;
  try {
    input = (await request.json()) as Record<string, string>;
  } catch {
    return Response.json({ ok: false, error: "Malformed request body." }, { status: 400 });
  }

  const missing = tool.fields
    .filter((field) => field.required && !String(input[field.name] ?? "").trim())
    .map((field) => field.label);
  if (missing.length) {
    return Response.json({ ok: false, error: `Missing: ${missing.join(", ")}.` }, { status: 422 });
  }

  const charge = await chargeCredits(user.id, key, tool.name, `${tool.tagline}`, tool.cost);
  if (!charge.ok) {
    return Response.json(
      { ok: false, error: `This needs ${tool.cost} credits and you have ${charge.balance}.`, balance: charge.balance },
      { status: 402 },
    );
  }

  try {
    const result = runTool(key, input);
    return Response.json({ ok: true, result, balance: charge.balance });
  } catch (error) {
    await refundCredits(user.id, tool.cost, `${tool.name} failed`);
    const message = error instanceof Error ? error.message : "Calculation failed.";
    return Response.json({ ok: false, error: message, balance: charge.balance + tool.cost }, { status: 500 });
  }
}
