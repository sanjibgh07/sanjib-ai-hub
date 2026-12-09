import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { articles, collections, disciplines, libraryStats } from "@/lib/library";
import { fmtDate } from "@/lib/format";

export const metadata = {
  title: "Library index",
  description: "Every article, collection and tag in the Vedic Samay study library.",
};

export const dynamicParams = true;
export const dynamic = "force-dynamic";
export const revalidate = 0;

const PAGE_SIZE = 30;

export async function generateStaticParams() {
  return [];
}

export default async function IndexPage({ searchParams }: { searchParams: Promise<{ page?: string; sort?: string }> }) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const sort = params.sort === "oldest" ? "oldest" : "newest";
  const all = [...articles()].sort((a, b) => (sort === "oldest" ? (a.date > b.date ? 1 : -1) : a.date < b.date ? 1 : -1));
  const totalPages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
  const entries = all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const stats = libraryStats();

  return (
    <>
      <SiteHeader />
      <main className="wrap py-12">
        <header className="max-w-2xl">
          <p className="eyebrow">Library</p>
          <h1 className="serif mt-2 text-4xl">{stats.entries} entries on jyotiṣa, palmistry, numbers and vāstu</h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-soft)]">
            A study library, not a blog feed. Every entry is a standalone piece on one classical principle, written to be
            read beside a chart. {stats.words.toLocaleString()} words in total.
          </p>
          <form action="/search" className="mt-5 flex gap-2">
            <input name="q" className="field" placeholder="Search the library — e.g. Saturn, nakshatra pada, Lo Shu" />
            <button type="submit" className="btn-gold shrink-0">Search</button>
          </form>
        </header>

        <section className="mt-10">
          <div className="flex flex-wrap gap-2">
            {disciplines().map((discipline) => (
              <Link key={discipline.key} href={`/discipline/${discipline.key}`} className="chip hover:border-[var(--gold)]">
                {discipline.label} · {discipline.count}
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <div className="flex items-end justify-between">
            <h2 className="serif text-2xl">Collections</h2>
            <p className="text-xs text-[var(--ink-soft)]">{collections().length} collections</p>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {collections().slice(0, 12).map((collection) => (
              <Link key={collection.slug} href={`/c/${collection.slug}`} className="panel p-4 transition-colors hover:border-[var(--gold)]">
                <p className="serif text-base leading-snug">{collection.title}</p>
                <p className="mt-1 line-clamp-2 text-xs text-[var(--ink-soft)]">{collection.description}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--line)] pb-3">
            <h2 className="serif text-2xl">All entries</h2>
            <div className="flex gap-3 text-xs">
              <Link href="/index?sort=newest" className={sort === "newest" ? "text-[var(--ink)]" : "text-[var(--ink-soft)]"}>Newest</Link>
              <Link href="/index?sort=oldest" className={sort === "oldest" ? "text-[var(--ink)]" : "text-[var(--ink-soft)]"}>Oldest</Link>
            </div>
          </div>
          <ul className="divide-y divide-[var(--line)]">
            {entries.map((entry) => (
              <li key={entry.slug} className="py-4">
                <Link href={`/a/${entry.slug}`} className="group grid gap-1 sm:grid-cols-[1fr_auto] sm:items-baseline">
                  <div>
                    <p className="serif text-lg leading-snug group-hover:text-[var(--gold-deep)]">{entry.title}</p>
                    <p className="mt-1 line-clamp-2 text-sm text-[var(--ink-soft)]">{entry.excerpt}</p>
                  </div>
                  <p className="text-xs text-[var(--ink-soft)] sm:text-right">
                    {fmtDate(entry.date)} · {entry.minutes} min
                  </p>
                </Link>
              </li>
            ))}
          </ul>
          <nav className="mt-6 flex items-center justify-between text-sm">
            {page > 1 ? <Link href={`/index?page=${page - 1}&sort=${sort}`} className="btn-ghost">← Previous</Link> : <span />}
            <span className="text-xs text-[var(--ink-soft)]">Page {page} of {totalPages}</span>
            {page < totalPages ? <Link href={`/index?page=${page + 1}&sort=${sort}`} className="btn-ghost">Next →</Link> : <span />}
          </nav>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
