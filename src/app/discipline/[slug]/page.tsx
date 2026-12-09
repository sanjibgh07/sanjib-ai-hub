import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { byDiscipline, disciplines } from "@/lib/library";
import { fmtDate, titleCase } from "@/lib/format";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> };

export const dynamicParams = true;
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateStaticParams() {
  return [];
}

const PAGE_SIZE = 30;

const BLURB: Record<string, string> = {
  astrology: "Birth charts, nakshatras, planetary dignity, dashas and the stellar method — the largest section of the library.",
  palmistry: "The lines, mounts and shape of the hand, read as a map of habit rather than a fixed fate.",
  numerology: "Moolank, bhagyank, Chaldean name numbers and the Lo Shu grid, with the classical number–planet correspondences.",
  vastu: "The sixteen-direction maṇḍala, devatās of the plot, and the practical corrections that do not require demolition.",
  devotional: "Stotras, mantras and the devotional frame the calculations sit inside.",
  pooja: "Ritual procedure and the remedial practices attached to each planet and direction.",
  writings: "Essays on method, myth and the limits of prediction.",
};

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const discipline = disciplines().find((item) => item.key === slug);
  return { title: discipline ? discipline.label : titleCase(slug) };
}

export default async function DisciplinePage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const discipline = disciplines().find((item) => item.key === slug);
  if (!discipline) notFound();

  const page = Math.max(1, Number(pageParam ?? "1") || 1);
  const all = byDiscipline(slug);
  const totalPages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
  const entries = all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <SiteHeader />
      <main className="wrap py-10">
        <nav className="text-xs text-[var(--ink-soft)]">
          <Link href="/index">Library</Link> <span>/</span> <span>{discipline.label}</span>
        </nav>
        <header className="mt-3 max-w-2xl">
          <p className="eyebrow">Discipline</p>
          <h1 className="serif mt-2 text-4xl">{discipline.label}</h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-soft)]">{BLURB[slug]}</p>
          <p className="mt-2 text-xs text-[var(--ink-soft)]">{all.length} entries</p>
        </header>

        <ul className="mt-10 divide-y divide-[var(--line)]">
          {entries.map((entry) => (
            <li key={entry.slug} className="py-4">
              <Link href={`/a/${entry.slug}`} className="grid gap-1 sm:grid-cols-[1fr_auto] sm:items-baseline">
                <div>
                  <p className="serif text-lg leading-snug">{entry.title}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-[var(--ink-soft)]">{entry.excerpt}</p>
                </div>
                <p className="text-xs text-[var(--ink-soft)]">{fmtDate(entry.date)} · {entry.minutes} min</p>
              </Link>
            </li>
          ))}
        </ul>

        <nav className="mt-6 flex items-center justify-between text-sm">
          {page > 1 ? <Link href={`/discipline/${slug}?page=${page - 1}`} className="btn-ghost">← Previous</Link> : <span />}
          <span className="text-xs text-[var(--ink-soft)]">Page {page} of {totalPages}</span>
          {page < totalPages ? <Link href={`/discipline/${slug}?page=${page + 1}`} className="btn-ghost">Next →</Link> : <span />}
        </nav>
      </main>
      <SiteFooter />
    </>
  );
}
