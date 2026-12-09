import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { reportsLive, reportsSoon, reportCategories } from "@/lib/catalog";
import { storedReportsFor } from "@/lib/reports/store";
import { fmtDate, titleCase } from "@/lib/format";

export const metadata = { title: "Reports" };

export default async function AppReportsPage() {
  const user = await requireUser();
  const stored = storedReportsFor(user.id);
  const grouped = new Map<string, typeof reportsLive>();
  for (const report of reportsLive) {
    const list = grouped.get(report.category) ?? [];
    list.push(report);
    grouped.set(report.category, list);
  }

  return (
    <div className="space-y-10">
      <header>
        <p className="eyebrow">Reports</p>
        <h1 className="serif mt-1 text-3xl">Written readings, generated from your chart</h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--ink-soft)]">
          {reportsLive.length} live reports assembled from the house that carries the question, its lord, the running
          dasha and the transit picture. {reportsSoon.length} more are announced.
        </p>
      </header>

      {stored.length ? (
        <section>
          <h2 className="serif text-2xl">Your generated reports</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {stored.map((record) => (
              <li key={record.id}>
                <Link href={`/app/reports/${record.slug}/${record.id}`} className="panel flex items-center justify-between gap-3 p-3 text-sm hover:border-[var(--gold)]">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{record.title}</p>
                    <p className="truncate text-xs text-[var(--ink-soft)]">{record.profileName} · {fmtDate(record.createdAt)}</p>
                  </div>
                  <span className="chip">Open</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {reportCategories.map((category) => {
        const list = grouped.get(category) ?? [];
        return (
          <section key={category}>
            <div className="flex items-baseline justify-between border-b border-[var(--line)] pb-2">
              <h2 className="serif text-xl">{titleCase(category)}</h2>
              <span className="text-xs text-[var(--ink-soft)]">{list.length} reports</span>
            </div>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {list.map((report) => (
                <li key={report.slug}>
                  <Link href={`/app/reports/${report.slug}`} className="panel flex h-full items-start justify-between gap-3 p-3 text-sm hover:border-[var(--gold)]">
                    <div className="min-w-0">
                      <p className="font-medium leading-snug">{report.name}</p>
                      <p className="mt-1 line-clamp-2 text-xs text-[var(--ink-soft)]">{report.tagline}</p>
                    </div>
                    <span className="chip chip-gold shrink-0">{report.credits} cr</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <section>
        <h2 className="serif text-xl">Announced</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {reportsSoon.map((report, index) => (
            <span key={`${report.name}-${index}`} className="chip">{report.name} · {report.credits} cr</span>
          ))}
        </div>
      </section>
    </div>
  );
}
