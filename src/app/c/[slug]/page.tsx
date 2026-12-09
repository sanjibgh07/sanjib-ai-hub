import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { byTag, collections, getBody, getEntry } from "@/lib/library";
import { fmtDate } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";
export const dynamicParams = true;
export const revalidate = 0;

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const collection = collections().find((item) => item.slug === slug);
  return { title: collection?.title ?? getEntry(slug)?.title ?? "Collection" };
}

export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const collection = collections().find((item) => item.slug === slug);
  const entry = getEntry(slug);
  if (!collection && !entry) notFound();

  const entries = byTag(slug).slice(0, 60);
  const title = collection?.title ?? entry?.title ?? slug;
  const description = collection?.description ?? entry?.description ?? "";
  const body = !collection && entry ? getBody(entry.slug) : "";

  return (
    <>
      <SiteHeader />
      <main className="wrap py-10">
        <nav className="text-xs text-[var(--ink-soft)]">
          <Link href="/index">Library</Link> <span>/</span> <span>Collection</span>
        </nav>
        <header className="mt-3 max-w-3xl">
          <p className="eyebrow">Collection</p>
          <h1 className="serif mt-2 text-3xl leading-tight sm:text-4xl">{title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-soft)]">{description}</p>
          <p className="mt-2 text-xs text-[var(--ink-soft)]">{entries.length} entries listed</p>
        </header>

        {body ? <div className="prose-v mt-8 max-w-3xl" dangerouslySetInnerHTML={{ __html: body }} /> : null}

        <ul className="mt-10 divide-y divide-[var(--line)]">
          {entries.map((item) => (
            <li key={item.slug} className="py-4">
              <Link href={`/a/${item.slug}`} className="grid gap-1 sm:grid-cols-[1fr_auto] sm:items-baseline">
                <div>
                  <p className="serif text-lg leading-snug">{item.title}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-[var(--ink-soft)]">{item.excerpt}</p>
                </div>
                <p className="text-xs text-[var(--ink-soft)]">{fmtDate(item.date)}</p>
              </Link>
            </li>
          ))}
        </ul>
        {!entries.length ? <p className="mt-6 text-sm text-[var(--ink-soft)]">No entries are indexed under this collection yet.</p> : null}
      </main>
      <SiteFooter />
    </>
  );
}
