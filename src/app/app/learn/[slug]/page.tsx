import Link from "next/link";
import { notFound } from "next/navigation";
import { findProgram } from "@/lib/catalog";
import { byDiscipline } from "@/lib/library";

type Props = { params: Promise<{ slug: string }> };

const TRACKS: Record<string, { discipline: string; note: string }> = {
  fundamentals: { discipline: "astrology", note: "Start with the rashi, the planets and the twelve houses." },
  "numerology-mastery": { discipline: "numerology", note: "Moolank, bhagyank, Chaldean names and the Lo Shu grid." },
  palmistry: { discipline: "palmistry", note: "The lines, mounts and hand types, read as habit." },
  vastu: { discipline: "vastu", note: "The sixteen-direction mandala and the devatas of the plot." },
  "bazi-pillars": { discipline: "astrology", note: "The four pillars method and its relation to the Indian calendar." },
  "karaka-deep-dive": { discipline: "astrology", note: "The karaka layer: what each planet signifies inside a house." },
};

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return { title: findProgram(slug)?.title ?? "Program" };
}

export default async function ProgramPage({ params }: Props) {
  const { slug } = await params;
  const program = findProgram(slug);
  if (!program) notFound();

  const track = TRACKS[slug] ?? { discipline: "astrology", note: program.description };
  const reading = byDiscipline(track.discipline).slice(0, 8);

  const modules = Math.max(1, Math.min(12, Math.round(program.courses / 3) || 1));
  const perModule = Math.ceil(program.courses / modules);

  return (
    <div className="space-y-8">
      <header>
        <nav className="text-xs text-[var(--ink-soft)]">
          <Link href="/app/learn">Learn</Link> <span>/</span> <span>{program.title}</span>
        </nav>
        <h1 className="serif mt-2 text-3xl leading-tight">{program.title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--ink-soft)]">{program.description}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="chip">{program.courses} courses</span>
          <span className="chip">{program.lessons} lessons</span>
          <span className="chip">{program.quizzes} quizzes</span>
          <span className="chip">{program.tiers.join(" · ") || "Open"}</span>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section className="space-y-3">
          <h2 className="serif text-2xl">Syllabus</h2>
          <ol className="divide-y divide-[var(--line)]">
            {Array.from({ length: modules }, (_, index) => {
              const from = index * perModule + 1;
              const to = Math.min(program.courses, (index + 1) * perModule);
              return (
                <li key={index} className="flex items-start justify-between gap-4 py-3">
                  <div>
                    <p className="text-sm font-medium">Module {index + 1}</p>
                    <p className="text-xs text-[var(--ink-soft)]">
                      Courses {from}–{to} · {Math.round(program.lessons / modules)} lessons · {Math.round(program.quizzes / modules)} quizzes
                    </p>
                  </div>
                  <span className="chip shrink-0">{index < (program.freeCourses ?? 0) ? "Free" : "Enrolled"}</span>
                </li>
              );
            })}
          </ol>
          <p className="text-xs leading-relaxed text-[var(--ink-soft)]">
            {track.note} Lesson text in this installation is drawn from the study library; no paid course content,
            video or PDF from the original product is reproduced here.
          </p>
        </section>

        <aside className="space-y-4">
          <div className="panel p-4">
            <p className="eyebrow mb-2">Read alongside</p>
            <ul className="space-y-1.5 text-sm">
              {reading.map((entry) => (
                <li key={entry.slug}>
                  <Link href={`/a/${entry.slug}`} className="text-[var(--ink-soft)] hover:text-[var(--ink)]">{entry.title}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="panel p-4">
            <p className="eyebrow mb-2">Practise</p>
            <ul className="space-y-1.5 text-sm">
              <li><Link href="/app/tools/chart" className="text-[var(--ink-soft)] hover:text-[var(--ink)]">Kundli with all placements</Link></li>
              <li><Link href="/app/tools/nakshatra" className="text-[var(--ink-soft)] hover:text-[var(--ink)]">Nakshatra and padas</Link></li>
              <li><Link href="/app/tools/numerology" className="text-[var(--ink-soft)] hover:text-[var(--ink)]">Numbers and Lo Shu</Link></li>
              <li><Link href="/app/tools/vastu" className="text-[var(--ink-soft)] hover:text-[var(--ink)]">Room-by-room vāstu</Link></li>
            </ul>
          </div>
          <Link href="/app/learn" className="btn-ghost w-full">All programs</Link>
        </aside>
      </div>
    </div>
  );
}
