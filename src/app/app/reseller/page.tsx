import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { ledgerOf, profilesOf, historyOf } from "@/lib/store";
import { reportsLive } from "@/lib/catalog";

export const metadata = { title: "Reseller" };

export default async function ResellerPage() {
  const user = await requireUser();
  const profiles = profilesOf(user.id);
  const ledger = ledgerOf(user.id);
  const history = historyOf(user.id, 5);
  const spent = ledger.filter((entry) => entry.units < 0).reduce((sum, entry) => sum + Math.abs(entry.units), 0);

  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow">Reseller</p>
        <h1 className="serif mt-1 text-3xl">Run readings for other people</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--ink-soft)]">
          A practitioner workspace: store client birth data as profiles, run reports against any of them, and generate a
          shareable reading link. There is no commission scheme and no downline — the reseller surface here is the
          working tool, not a marketing layer.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="panel p-5">
          <p className="eyebrow">Client profiles</p>
          <p className="serif mt-1 text-4xl">{profiles.length}</p>
          <Link href="/app/profiles/new" className="mt-2 inline-block text-sm text-[var(--gold-deep)] underline">Add one →</Link>
        </div>
        <div className="panel p-5">
          <p className="eyebrow">Credits spent</p>
          <p className="serif mt-1 text-4xl">{spent}</p>
          <p className="mt-1 text-xs text-[var(--ink-soft)]">Local bookkeeping only</p>
        </div>
        <div className="panel p-5">
          <p className="eyebrow">Readings generated</p>
          <p className="serif mt-1 text-4xl">{history.filter((entry) => entry.kind === "report").length}</p>
          <Link href="/app/reports" className="mt-2 inline-block text-sm text-[var(--gold-deep)] underline">Reports →</Link>
        </div>
      </div>

      <section>
        <h2 className="serif text-xl">A working consultation flow</h2>
        <ol className="mt-3 space-y-2 text-sm leading-relaxed">
          <li><strong>1.</strong> Add the client as a profile with their exact birth time and place.</li>
          <li><strong>2.</strong> Run the chart and read the ascendant, the Moon nakshatra and the running dasha yourself before generating anything.</li>
          <li><strong>3.</strong> Generate the report that matches the question, not the most expensive one. The report prices are printed on each card.</li>
          <li><strong>4.</strong> Open the generated report and share the URL with the client. The link only resolves for your account, so export or print it for them.</li>
          <li><strong>5.</strong> Record what you told them. A year later, the chart has not changed but the dasha has — being able to re-read your own note is the actual professional tool.</li>
        </ol>
      </section>

      <section>
        <div className="flex items-baseline justify-between border-b border-[var(--line)] pb-2">
          <h2 className="serif text-xl">Reports worth having ready</h2>
          <Link href="/app/reports" className="text-sm text-[var(--gold-deep)] underline">All {reportsLive.length}</Link>
        </div>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {reportsLive.slice(0, 8).map((report) => (
            <li key={report.slug}>
              <Link href={`/app/reports/${report.slug}`} className="panel flex items-center justify-between gap-3 p-3 text-sm hover:border-[var(--gold)]">
                <span className="truncate">{report.name}</span>
                <span className="chip chip-gold shrink-0">{report.credits}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel p-5 text-sm leading-relaxed text-[var(--ink-soft)]">
        <p className="eyebrow mb-2">What this page is not</p>
        <p>
          Not a white-label programme: there is no subdomain, no branding override and no per-sale payout, because none of
          that can be honoured by a file-backed local app. If you need to present readings under your own name, print the
          report — the engines are deterministic, so the numbers will match whatever you hand over.
        </p>
      </section>
    </div>
  );
}
