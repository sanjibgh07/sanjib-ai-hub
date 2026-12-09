import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { loadStoredReport } from "@/lib/reports/store";
import { fmtDateTime } from "@/lib/format";

type Props = { params: Promise<{ slug: string; id: string }> };

export const metadata = { title: "Generated report" };

export default async function GeneratedReportPage({ params }: Props) {
  const { slug, id } = await params;
  const user = await requireUser();
  const record = loadStoredReport(id);
  if (!record || record.userId !== user.id || record.slug !== slug) notFound();
  const report = record.report;

  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <header className="border-b border-[var(--line)] pb-4">
        <nav className="text-xs text-[var(--ink-soft)]">
          <Link href="/app/reports">Reports</Link> <span>/</span> <span>{record.title}</span>
        </nav>
        <h1 className="serif mt-2 text-3xl leading-tight">{report.title}</h1>
        <p className="mt-1 text-sm text-[var(--ink-soft)]">{report.subtitle}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {report.meta.map((item) => <span key={item} className="chip">{item}</span>)}
        </div>
        <p className="mt-3 text-xs text-[var(--ink-soft)]">
          Generated {fmtDateTime(record.createdAt)}{record.partnerName ? ` · with ${record.partnerName}` : ""}
        </p>
      </header>

      {report.sections.map((section, index) => (
        <section key={`${section.heading}-${index}`} className="space-y-3">
          <h2 className="serif text-2xl">{section.heading}</h2>
          {section.paragraphs.map((paragraph, paragraphIndex) => (
            <p key={paragraphIndex} className="text-[0.98rem] leading-relaxed">{paragraph}</p>
          ))}
          {section.table ? (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>{section.table.columns.map((column) => <th key={column}>{column}</th>)}</tr>
                </thead>
                <tbody>
                  {section.table.rows.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {row.map((value, columnIndex) => (
                        <td key={columnIndex} className={columnIndex === 0 ? "font-medium" : undefined}>{value}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </section>
      ))}

      <footer className="border-t border-[var(--line)] pt-4 text-xs leading-relaxed text-[var(--ink-soft)]">
        <p>
          Structural reading, not a forecast of events. Not medical, legal, financial or relationship advice. The chart
          describes tendencies; the decisions remain yours.
        </p>
        <div className="mt-3 flex gap-3">
          <Link href="/app/reports" className="btn-ghost">All reports</Link>
          <Link href={`/app/reports/${slug}`} className="btn-ghost">Generate another</Link>
        </div>
      </footer>
    </article>
  );
}
