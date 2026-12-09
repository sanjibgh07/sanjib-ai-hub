import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { search } from "@/lib/library";
import { fmtDate } from "@/lib/format";

export const metadata = { title: "Search" };
export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const query = q.trim();
  const hits = query ? search(query, 40) : [];

  return (
    <>
      <SiteHeader />
      <main className="wrap py-10">
        <header className="max-w-2xl">
          <p className="eyebrow">Search</p>
          <h1 className="serif mt-2 text-3xl">Find an entry</h1>
          <form action="/search" className="mt-5 flex gap-2">
            <input name="q" defaultValue={query} className="field" placeholder="Saturn, nakshatra pada, Lo Shu, kitchen direction" />
            <button type="submit" className="btn-gold shrink-0">Search</button>
          </form>
          {query ? <p className="mt-3 text-sm text-[var(--ink-soft)]">{hits.length} results for “{query}”</p> : null}
        </header>

        <ul className="mt-8 divide-y divide-[var(--line)]">
          {hits.map((hit) => (
            <li key={hit.entry.slug} className="py-4">
              <Link href={`/a/${hit.entry.slug}`} className="group block">
                <div className="flex items-baseline justify-between gap-4">
                  <p className="serif text-lg leading-snug group-hover:text-[var(--gold-deep)]">{hit.entry.title}</p>
                  <span className="shrink-0 text-xs text-[var(--ink-soft)]">{hit.entry.minutes} min</span>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-[var(--ink-soft)]">
                  {hit.snippet.replace(/<[^>]+>/g, "").slice(0, 260)}
                </p>
                <p className="mt-1 text-xs text-[var(--ink-soft)]">{hit.entry.discipline} · {fmtDate(hit.entry.date)}</p>
              </Link>
            </li>
          ))}
        </ul>
        {query && !hits.length ? (
          <p className="mt-6 text-sm text-[var(--ink-soft)]">
            Nothing matched. Try a single term: a planet, a nakshatra, a house, or a technique.
          </p>
        ) : null}
      </main>
      <SiteFooter />
    </>
  );
}
