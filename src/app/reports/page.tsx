import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { reportsLive, reportsSoon, reportCategories } from "@/lib/catalog";
import { titleCase } from "@/lib/format";

export const metadata = {
  title: "Reports",
  description: "Thirty-four written Vedic astrology reports, generated from your chart on this server.",
};

export default function ReportsPage() {
  const grouped = new Map<string, typeof reportsLive>();
  for (const report of reportsLive) {
    const list = grouped.get(report.category) ?? [];
    list.push(report);
    grouped.set(report.category, list);
  }

  return (
    <>
      <SiteHeader />
      <main className="wrap py-12">
        <header className="max-w-2xl">
          <p className="eyebrow">Reports</p>
          <h1 className="serif mt-2 text-4xl leading-tight">{reportsLive.length} written readings</h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-soft)]">
            Each report is assembled from the chart: the house that carries the question, its lord, the running dasha and
            the transit picture. Prices are the product&apos;s own credit prices, and every report is generated on this
            server — no request leaves the machine.
          </p>
          <div className="mt-5 flex gap-2">
            <Link href="/login?mode=signup" className="btn-gold">Start with 7 credits</Link>
            <Link href="/app/reports" className="btn-ghost">Open in the app</Link>
          </div>
        </header>

        <nav className="mt-8 flex flex-wrap gap-2">
          {reportCategories.map((category) => (
            <a key={category} href={`#${category}`} className="chip hover:border-[var(--gold)]">{titleCase(category)}</a>
          ))}
        </nav>

        {reportCategories.map((category) => (
          <section key={category} id={category} className="mt-10 scroll-mt-24">
            <div className="flex items-baseline justify-between border-b border-[var(--line)] pb-2">
              <h2 className="serif text-2xl">{titleCase(category)}</h2>
              <span className="text-xs text-[var(--ink-soft)]">{(grouped.get(category) ?? []).length} reports</span>
            </div>
            <ul className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {(grouped.get(category) ?? []).map((report) => (
                <li key={report.slug}>
                  <Link href={`/reports/${report.slug}`} className="panel flex h-full flex-col justify-between gap-3 p-4 transition-colors hover:border-[var(--gold)]">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <p className="serif text-base leading-snug">{report.name}</p>
                        <span className="chip chip-gold shrink-0">{report.credits}</span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-[var(--ink-soft)]">{report.tagline}</p>
                    </div>
                    <p className="text-[0.68rem] uppercase tracking-[0.14em] text-[var(--ink-soft)]">
                      {report.badge || "Report"} · {report.credits} credits
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section className="mt-12">
          <h2 className="serif text-2xl">Announced</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {reportsSoon.map((report, index) => (
              <span key={`${report.name}-${index}`} className="chip">{report.name} · {report.credits}</span>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
