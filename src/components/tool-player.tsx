"use client";

import { useState } from "react";
import { ResultView } from "@/components/result-view";
import type { ToolDef, ToolInput, ToolResult } from "@/lib/tools/schema";

type Props = {
  tool: Pick<ToolDef, "key" | "name" | "tagline" | "cost" | "fields" | "source">;
  balance: number;
  signedIn: boolean;
  initialValues?: ToolInput;
};

export function ToolPlayer({ tool, balance, signedIn, initialValues }: Props) {
  const [values, setValues] = useState<ToolInput>(() => {
    const base: ToolInput = {};
    for (const field of tool.fields) base[field.name] = field.def ?? "";
    return { ...base, ...initialValues };
  });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ToolResult | null>(null);
  const [credits, setCredits] = useState(balance);

  const setField = (field: string) => (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
  };

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!signedIn) {
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = `/login?next=/app/tools/${tool.key}`;
      return;
    }
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/tool/${tool.key}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
      });
      const payload = (await response.json()) as { ok?: boolean; result?: ToolResult; balance?: number; error?: string };
      if (!response.ok || !payload.ok || !payload.result) {
        setError(payload.error ?? "The calculation failed. Check the inputs and try again.");
        if (typeof payload.balance === "number") setCredits(payload.balance);
        return;
      }
      setResult(payload.result);
      if (typeof payload.balance === "number") setCredits(payload.balance);
      window.requestAnimationFrame(() => {
        document.getElementById("tool-result")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } catch {
      setError("Network error — the request did not reach the server.");
    } finally {
      setPending(false);
    }
  }

  const groups = new Map<string, typeof tool.fields>();
  for (const field of tool.fields) {
    const key = field.group ?? "Details";
    const list = groups.get(key) ?? [];
    list.push(field);
    groups.set(key, list);
  }

  return (
    <div className="space-y-8">
      <form onSubmit={submit} className="panel p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-3">
          <div>
            <p className="eyebrow">{tool.name}</p>
            <p className="text-sm text-[var(--ink-soft)]">{tool.tagline}</p>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="chip">{tool.cost === 0 ? "Free" : `${tool.cost} credit${tool.cost === 1 ? "" : "s"}`}</span>
            <span className="chip chip-gold">Balance {credits}</span>
          </div>
        </div>

        {[...groups.entries()].map(([groupName, fields]) => (
          <fieldset key={groupName} className="mt-5">
            {groups.size > 1 ? <legend className="eyebrow mb-2">{groupName}</legend> : null}
            <div className="grid gap-4 sm:grid-cols-2">
              {fields.map((field) => {
                const wide = field.type === "textarea" || field.type === "text" && (field.name === "question" || field.name === "task" || field.name === "events");
                return (
                  <div key={field.name} className={wide ? "sm:col-span-2" : undefined}>
                    <label className="label" htmlFor={field.name}>
                      {field.label}
                      {field.required ? <span className="text-[var(--destructive)]"> *</span> : null}
                    </label>
                    {field.type === "select" ? (
                      <select id={field.name} className="field" value={values[field.name] ?? ""} onChange={setField(field.name)}>
                        {(field.options ?? []).map((option) => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    ) : field.type === "textarea" ? (
                      <textarea
                        id={field.name}
                        className="field min-h-[110px]"
                        value={values[field.name] ?? ""}
                        onChange={setField(field.name)}
                        placeholder={field.placeholder}
                        required={field.required}
                      />
                    ) : (
                      <input
                        id={field.name}
                        className="field"
                        type={field.type}
                        value={values[field.name] ?? ""}
                        onChange={setField(field.name)}
                        placeholder={field.placeholder}
                        required={field.required}
                      />
                    )}
                    {field.help ? <p className="mt-1 text-xs text-[var(--ink-soft)]">{field.help}</p> : null}
                  </div>
                );
              })}
            </div>
          </fieldset>
        ))}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="submit" className="btn-gold" disabled={pending}>
            {pending ? "Calculating…" : tool.cost === 0 ? "Calculate" : `Calculate · ${tool.cost} credit${tool.cost === 1 ? "" : "s"}`}
          </button>
          {!signedIn ? <span className="text-sm text-[var(--ink-soft)]">Sign in to run this — results are saved to your history.</span> : null}
          {error ? <span className="text-sm text-[var(--destructive)]">{error}</span> : null}
        </div>
        <p className="mt-3 text-xs text-[var(--ink-soft)]">Rule set: {tool.source}</p>
      </form>

      <div id="tool-result" className="scroll-mt-24">
        {result ? <ResultView result={result} /> : (
          <div className="panel p-6 text-sm text-[var(--ink-soft)]">
            Results appear here. Every calculation runs on this server from the positions of the moment and the rules printed above — nothing is fetched from another astrology service.
          </div>
        )}
      </div>
    </div>
  );
}
