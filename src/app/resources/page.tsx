import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getBody, articles } from "@/lib/library";
import { fmtDate } from "@/lib/format";

export const metadata = { title: "Resources" };

export default function ResourcesPage() {
  const entry = getBody("resources");
  const allArticles = [...articles()].sort((a, b) => (a.date < b.date ? 1 : -1));
  
  const byYear = new Map<string, typeof allArticles>();
  for (const article of allArticles) {
    const year = new Date(article.date).getFullYear();
    const existing = byYear.get(String(year)) ?? [];
    existing.push(article);
    byYear.set(String(year), existing);
  }

  return (
    <>
      <SiteHeader />
      <main className="wrap py-12">
        <header className="max-w-2xl">
          <p className="eyebrow">Resources</p>
          <h1 className="serif mt-2 text-4xl">Library essays and courses</h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-soft)]">
            Articles on jyotiṣa, palmistry, numerology and vastu. Everything is local — no external site is hit when reading.
          </p>
        </header>

        <div className="mt-8">
          {Array.from(byYear.entries())
            .sort(([a], [b]) => (a < b ? 1 : -1))
            .map(([year, articles]) => (
              <section key={year} className="mb-12">
                <h2 className="serif text-2xl mb-4 border-b border-[var(--line)] pb-2">
                  {year}
                </h2>
                <ul className="space-y-3">
                  {articles.map((article) => (
                    <li key={article.slug}>
                      <Link href={`/a/${article.slug}`} className="group">
                        <div className="flex items-baseline justify-between gap-2 rounded-lg border border-[var(--line)] p-4 hover:border-[var(--gold)]">
                          <div>
                            <p className="serif text-base leading-tight text-[var(--ink)] group-hover:text-[var(--gold-deep)]">
                              {article.title}
                            </p>
                            <p className="text-xs text-[var(--ink-soft)]">
                              {fmtDate(article.date)} • {article.discipline} • {article.minutes} min
                            </p>
                          </div>
                          <span className="text-xs text-[var(--ink-soft)]">{article.excerpt.split(".").slice(0, 2).join(".")}...</span>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
        </div>

        <div className="panel p-5">
          <p className="eyebrow">Want to learn more?</p>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
            The <Link href="/learn" className="underline">Learn</Link> section has 6 programs, 124 courses and 1191 lessons on
            Vedic astrology, numerology and practical spirituality. Join any program locally — there is no video host
            connected, and all quiz results stay on this machine.
          </p>
        </div>

        <div className="mt-8 space-y-4">
          <div className="panel p-4">
            <p className="eyebrow">Search</p>
            <Link href="/search" className="text-sm text-[var(--ink-soft)] underline hover:text-[var(--ink)]">
              Search the library
            </Link>
          </div>
          {entry ? (
            <details className="panel p-4">
              <summary className="cursor-pointer text-sm text-[var(--gold-deep)] underline">
                Full original resources text
              </summary>
              <div className="prose-v mt-4" dangerouslySetInnerHTML={{ __html: entry }} />
            </details>
          ) : null}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}