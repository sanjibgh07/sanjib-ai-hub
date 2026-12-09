import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { findProgram } from "@/lib/catalog";
import { byDiscipline } from "@/lib/library";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = true;
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateStaticParams() {
  return [];
}

const TRACKS: Record<string, { discipline: string; note: string }> = {
  fundamentals: { discipline: "astrology", note: "The rashi, the nine grahas and the twelve bhavas, in that order." },
  "numerology-mastery": { discipline: "numerology", note: "Chaldean and Vedic number systems, compared rather than blurred." },
  palmistry: { discipline: "palmistry", note: "Lines are habits, not verdicts; the passive hand shows inheritance." },
  vastu: { discipline: "vastu", note: "The mandala first, then the rooms, then the corrections that do not need demolition." },
  "bazi-pillars": { discipline: "astrology", note: "Four pillars read beside the Indian calendar, with the differences stated." },
  "karaka-deep-dive": { discipline: "astrology", note: "Why the same planet behaves differently as karaka and as house occupant." },
};

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const program = findProgram(slug);
  if (!program) return { title: "Program" };
  return { title: program.title, description: program.description };
}

export default async function PublicProgramPage({ params }: Props) {
  const { slug } = await params;
  const program = findProgram(slug);
  if (!program) notFound();

  const track = TRACKS[slug] ?? { discipline: "astrology", note: program.description };
  const reading = byDiscipline(track.discipline).slice(0, 10);
  const modules = Math.max(1, Math.min(12, Math.round(program.courses / 3) || 1));
  const perModule = Math.ceil(program.courses / modules);

  return (
    <>
      <SiteHeader />
      <main className="wrap py-12">
        <nav className="text-xs text-[var(--ink-soft)]">
          <Link href="/learn">Learn</Link> <span>/</span> <span>{program.title}</span>
        </nav>

        <header className="mt-3 max-w-3xl">
          <p className="eyebrow">Program</p>
          <h1 className="serif mt-2 text-4xl leading-tight">{program.title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-soft)]">{program.description}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="chip">{program.courses} courses</span>
            <span className="chip">{program.lessons} lessons</span>
            <span className="chip">{program.quizzes} quizzes</span>
            {program.unlockMin ? (
              <span className="chip chip-gold">Unlocks at {program.unlockMin}–{program.unlockMax} credits</span>
            ) : (
              <span className="chip chip-gold">Open</span>
            )}
          </div>
        </header>

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section>
            <h2 className="serif text-2xl">Structure</h2>
            <ol className="mt-3 divide-y divide-[var(--line)]">
              {Array.from({ length: modules }, (_, index) => {
                const from = index * perModule + 1;
                const to = Math.min(program.courses, (index + 1) * perModule);
                return (
                  <li key={index} className="flex items-baseline justify-between gap-4 py-3 text-sm">
                    <span>Module {index + 1} · courses {from}–{to}</span>
                    <span className="text-xs text-[var(--ink-soft)]">
                      {Math.round(program.lessons / modules)} lessons · {Math.round(program.quizzes / modules)} quizzes
                    </span>
                  </li>
                );
              })}
            </ol>
            <p className="mt-3 text-xs leading-relaxed text-[var(--ink-soft)]">
              {track.note} Course text in this installation is original to this project and drawn from the study
              library. No third-party course content, video or PDF is mirrored.
            </p>

            <h2 className="serif mt-8 text-2xl">Reference reading</h2>
            <ul className="mt-3 divide-y divide-[var(--line)]">
              {reading.map((entry) => (
                <li key={entry.slug} className="py-2.5">
                  <Link href={`/a/${entry.slug}`} className="flex items-baseline justify-between gap-4 text-sm">
                    <span className="pr-4">{entry.title}</span>
                    <span className="shrink-0 text-xs text-[var(--ink-soft)]">{entry.minutes} min</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <aside className="space-y-4">
            <div className="panel p-5">
              <p className="eyebrow">Start</p>
              <p className="mt-2 text-sm text-[var(--ink-soft)]">
                Create an account to keep progress, notes and certificates against your profile.
              </p>
              <Link href="/login?mode=signup" className="btn-gold mt-4 w-full">Create account</Link>
              <Link href="/app/learn" className="btn-ghost mt-2 w-full">Open in the app</Link>
            </div>
            <div className="panel p-4">
              <p className="eyebrow mb-2">Practise</p>
              <ul className="space-y-1.5 text-sm">
                <li><Link href="/app/tools/chart" className="text-[var(--ink-soft)] hover:text-[var(--ink)]">Kundli</Link></li>
                <li><Link href="/app/tools/dasha" className="text-[var(--ink-soft)] hover:text-[var(--ink)]">Vimshottari dasha</Link></li>
                <li><Link href="/app/tools/numerology" className="text-[var(--ink-soft)] hover:text-[var(--ink)]">Numerology</Link></li>
                <li><Link href="/app/tools/vastu" className="text-[var(--ink-soft)] hover:text-[var(--ink)]">Vāstu</Link></li>
              </ul>
            </div>
            <Link href="/learn" className="btn-ghost w-full">All programs</Link>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
