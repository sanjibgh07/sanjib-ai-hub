import Link from "next/link";
import { learnTotals, programs } from "@/lib/catalog";

export const metadata = { title: "Learn" };

export default function LearnPage() {
  const totals = learnTotals;
  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow">Learn</p>
        <h1 className="serif mt-1 text-3xl">Six programs, one method</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--ink-soft)]">
          {totals.programs ?? programs.length} programs · {totals.courses ?? 0} courses · {totals.lessons ?? 0} lessons ·{" "}
          {totals.quizzes ?? 0} quizzes · {totals.certifications ?? 0} certifications. The syllabus is the product&apos;s
          own published structure; the lesson text here is this project&apos;s own writing, drawn from the study library.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {programs.map((program) => (
          <Link key={program.slug} href={`/app/learn/${program.slug}`} className="panel flex flex-col justify-between gap-4 p-5 transition-colors hover:border-[var(--gold)]">
            <div>
              <p className="serif text-xl leading-tight">{program.title}</p>
              <p className="mt-2 line-clamp-3 text-sm text-[var(--ink-soft)]">{program.description}</p>
            </div>
            <div>
              <div className="flex flex-wrap gap-1.5 text-[0.68rem]">
                <span className="chip">{program.courses} courses</span>
                <span className="chip">{program.lessons} lessons</span>
                <span className="chip">{program.quizzes} quizzes</span>
                {program.freeCourses ? <span className="chip chip-gold">{program.freeCourses} free</span> : null}
              </div>
              {program.tiers.length ? (
                <p className="mt-2 text-xs text-[var(--ink-soft)]">{program.tiers.join(" · ")}</p>
              ) : null}
            </div>
          </Link>
        ))}
      </div>

      <section className="panel p-5">
        <p className="eyebrow mb-2">How this differs from a video course</p>
        <p className="text-sm leading-relaxed text-[var(--ink-soft)]">
          Every lesson is paired with a working calculator. Studying the nakshatra padas without being able to compute
          one is memorisation; here the lesson links straight to the tool that produces the number, so the reading and
          the arithmetic stay in the same place.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href="/app/tools" className="btn-ghost">Open the tools</Link>
          <Link href="/index" className="btn-ghost">Library index</Link>
        </div>
      </section>
    </div>
  );
}
