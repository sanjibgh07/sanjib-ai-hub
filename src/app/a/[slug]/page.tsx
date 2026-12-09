import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getBody, getEntry, related } from "@/lib/library";
import { currentUser } from "@/lib/auth";
import { notesOf } from "@/lib/store";
import { saveNoteAction } from "@/lib/actions";
import { fmtDate } from "@/lib/format";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ noted?: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const entry = getEntry(slug);
  if (!entry) return { title: "Not found" };
  return { title: entry.title, description: entry.description };
}

export default async function ArticlePage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { noted } = await searchParams;
  const entry = getEntry(slug);
  if (!entry) notFound();
  const html = getBody(slug);
  const user = await currentUser();
  const myNotes = user ? notesOf(user.id).filter((note) => note.slug === slug) : [];
  const more = related(entry, 4);

  return (
    <>
      <SiteHeader />
      <main className="wrap py-10">
        <nav className="text-xs text-[var(--ink-soft)]">
          <Link href="/index">Library</Link>
          <span> / </span>
          <Link href={`/discipline/${entry.discipline}`} className="capitalize">{entry.discipline}</Link>
        </nav>

        <article className="mt-4 grid gap-10 lg:grid-cols-[minmax(0,1fr)_260px]">
          <div className="min-w-0">
            <header>
              <p className="eyebrow">{entry.kind === "collection" ? "Collection" : "Entry"}</p>
              <h1 className="serif mt-2 text-3xl leading-tight sm:text-4xl">{entry.title}</h1>
              <p className="mt-3 text-sm text-[var(--ink-soft)]">
                {fmtDate(entry.date)} · {entry.minutes} min read · {entry.words.toLocaleString()} words
              </p>
              {entry.hero ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={entry.hero} alt="" className="mt-6 w-full rounded-xl border border-[var(--line)] object-cover" />
              ) : null}
            </header>

            <div className="prose-v mt-7" dangerouslySetInnerHTML={{ __html: html }} />

            {entry.tags.length ? (
              <div className="mt-8 flex flex-wrap gap-2 border-t border-[var(--line)] pt-4">
                {entry.tags.map((tag) => (
                  <Link key={tag} href={`/a/tag-${tag}`} className="chip hover:border-[var(--gold)]">#{tag}</Link>
                ))}
              </div>
            ) : null}

            <section className="mt-10 border-t border-[var(--line)] pt-6">
              <h2 className="serif text-xl">Your notes on this entry</h2>
              {user ? (
                <>
                  {noted ? <p className="mt-2 text-sm text-[var(--gold-deep)]">Note saved.</p> : null}
                  <form action={saveNoteAction} className="mt-3 space-y-2">
                    <input type="hidden" name="slug" value={slug} />
                    <textarea name="body" className="field min-h-[90px]" placeholder="What you want to remember, or how it applies to a chart you are reading." required />
                    <button type="submit" className="btn-ghost">Save note</button>
                  </form>
                  {myNotes.length ? (
                    <ul className="mt-4 space-y-2">
                      {myNotes.map((note) => (
                        <li key={note.id} className="panel p-3 text-sm">
                          <p className="whitespace-pre-wrap">{note.body}</p>
                          <p className="mt-1 text-xs text-[var(--ink-soft)]">{fmtDate(note.createdAt)}</p>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </>
              ) : (
                <p className="mt-2 text-sm text-[var(--ink-soft)]">
                  <Link href="/login" className="underline">Sign in</Link> to keep notes against library entries.
                </p>
              )}
            </section>
          </div>

          <aside className="space-y-6">
            <div className="panel p-4">
              <p className="eyebrow mb-2">Read with a chart</p>
              <p className="text-sm text-[var(--ink-soft)]">
                This entry describes a principle. See it applied to a real chart with the running dasha and transits.
              </p>
              <Link href="/app/tools/chart" className="btn-gold mt-3 w-full">Open kundli</Link>
            </div>
            {more.length ? (
              <div>
                <p className="eyebrow mb-2">Related</p>
                <ul className="space-y-2 text-sm">
                  {more.map((item) => (
                    <li key={item.slug}>
                      <Link href={`/a/${item.slug}`} className="text-[var(--ink-soft)] hover:text-[var(--ink)]">{item.title}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            <div className="panel p-4">
              <p className="eyebrow mb-2">Source note</p>
              <p className="text-xs leading-relaxed text-[var(--ink-soft)]">
                Study text mirrored from the public library of vedajyoti.org for reading convenience. Calculations and
                reports on this site are this project&apos;s own engines, not theirs.
              </p>
            </div>
          </aside>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
