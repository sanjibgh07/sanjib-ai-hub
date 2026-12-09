import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { packs, reportsLive, sections } from "@/lib/catalog";
import { TOOLS } from "@/lib/tools/defs";

export const metadata = {
  title: "Products",
  description: "Reading cards, written reports, credit packs and the tools included in the workspace.",
};

export default function ProductsPage() {
  const freeTools = TOOLS.filter((tool) => tool.cost === 0);
  const paidTools = TOOLS.filter((tool) => tool.cost > 0);
  const topReports = [...reportsLive].sort((a, b) => b.credits - a.credits).slice(0, 6);

  return (
    <>
      <SiteHeader />
      <main className="wrap py-12">
        <header className="max-w-2xl">
          <p className="eyebrow">Products</p>
          <h1 className="serif mt-2 text-4xl leading-tight">What you can buy, and what is free</h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-soft)]">
            Credits are a local bookkeeping unit on this installation. No payment gateway is connected and no card is
            charged: the packs below credit the ledger so the paid surfaces can be exercised honestly.
          </p>
        </header>

        <section className="mt-10">
          <h2 className="serif text-2xl">Credit packs</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {packs.map((pack) => (
              <div key={pack.credits} className="panel p-5">
                <p className="eyebrow">{pack.label}</p>
                <p className="serif mt-1 text-4xl">{pack.credits}</p>
                <p className="text-xs text-[var(--ink-soft)]">credits</p>
                <p className="mt-3 text-sm">
                  {pack.price !== null ? `₹${pack.price}` : "Price not configured"}
                </p>
                <Link href="/app/credits" className="btn-ghost mt-4 w-full">Add to ledger</Link>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-12">
          <div className="flex items-baseline justify-between border-b border-[var(--line)] pb-2">
            <h2 className="serif text-2xl">Reading cards</h2>
            <span className="text-xs text-[var(--ink-soft)]">{sections.length} workspaces</span>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {sections.map((section) => (
              <div key={section.key} className="panel p-4">
                <p className="eyebrow">{section.label}</p>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {section.cards.map((card) => (
                    <li key={card.key} className="flex items-baseline justify-between gap-3">
                      <span className="truncate">{card.name}</span>
                      <span className="shrink-0 text-xs text-[var(--ink-soft)]">
                        {card.credits === 0 ? "free" : `${card.credits} cr`}
                      </span>
                    </li>
                  ))}
                </ul>
                {section.soon.length ? (
                  <p className="mt-2 text-[0.68rem] text-[var(--ink-soft)]">
                    Announced: {section.soon.map((card) => card.name).join(" · ")}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </section>

        <section className="mt-12 grid gap-6 lg:grid-cols-2">
          <div>
            <h2 className="serif text-2xl">Free tools</h2>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">{freeTools.length} calculators cost nothing, ever.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {freeTools.map((tool) => (
                <Link key={tool.key} href={`/app/tools/${tool.key}`} className="chip">{tool.name}</Link>
              ))}
            </div>
          </div>
          <div>
            <h2 className="serif text-2xl">Paid tools</h2>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">{paidTools.length} calculators draw from the ledger.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {paidTools.map((tool) => (
                <Link key={tool.key} href={`/app/tools/${tool.key}`} className="chip chip-gold">
                  {tool.name} · {tool.cost}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-12">
          <div className="flex items-baseline justify-between border-b border-[var(--line)] pb-2">
            <h2 className="serif text-2xl">Large reports</h2>
            <Link href="/reports" className="text-sm text-[var(--gold-deep)] underline">All 34 →</Link>
          </div>
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {topReports.map((report) => (
              <li key={report.slug}>
                <Link href={`/reports/${report.slug}`} className="panel flex items-center justify-between gap-3 p-4 text-sm hover:border-[var(--gold)]">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{report.name}</p>
                    <p className="truncate text-xs text-[var(--ink-soft)]">{report.tagline}</p>
                  </div>
                  <span className="chip chip-gold shrink-0">{report.credits}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12 panel p-6">
          <p className="eyebrow">What is not for sale here</p>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--ink-soft)]">
            No gemstone, yantra, puja package or personal consultation is sold through this app. The remedy output is
            conduct, discipline and charity, in that order, and each of those costs nothing. If a reading needs a human,
            use the consultation page to prepare the brief rather than to buy a call.
          </p>
          <div className="mt-4 flex gap-2">
            <Link href="/consultation" className="btn-ghost">Consultation brief</Link>
            <Link href="/app" className="btn-gold">Open the app</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
