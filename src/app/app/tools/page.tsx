import Link from "next/link";
import { TOOLS } from "@/lib/tools/defs";

export const metadata = { title: "All tools" };

export default function ToolsPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="eyebrow">Engine room</p>
        <h1 className="serif text-3xl">All {TOOLS.length} tools</h1>
        <p className="max-w-2xl text-sm text-[var(--ink-soft)]">
          Every tool here runs on this server from its own rule set. Free tools cost nothing; paid tools draw from the
          credit ledger, and every charge is written to your history.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {TOOLS.map((tool) => (
          <Link key={tool.key} href={`/app/tools/${tool.key}`} className="panel group flex flex-col justify-between gap-3 p-4 transition-colors hover:border-[var(--gold)]">
            <div>
              <div className="flex items-start justify-between gap-2">
                <p className="serif text-lg leading-tight">{tool.name}</p>
                <span className={`chip ${tool.cost === 0 ? "" : "chip-gold"}`}>{tool.cost === 0 ? "Free" : tool.cost}</span>
              </div>
              <p className="mt-1 text-sm text-[var(--ink-soft)]">{tool.tagline}</p>
            </div>
            <div className="flex items-center justify-between text-xs text-[var(--ink-soft)]">
              <span className="uppercase tracking-[0.14em]">{tool.category}</span>
              <span className="text-[var(--gold-deep)] group-hover:underline">Open →</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
