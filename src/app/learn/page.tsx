import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { learnTotals, programs } from "@/lib/catalog";

export const metadata = {
  title: "Learn",
  description: "Six structured Vedic astrology programs: cards, numbers, charts, bazi, karakas and vastu.",
};

export default function PublicLearnPage() {
  return (
    <>
      <SiteHeader />
      <main className="wrap py-12">
        <header className="max-w-2xl">
          <p className="eyebrow">Learn</p>
          <h1 className="serif mt-2 text-4xl leading-tight">Study beside a working calculator</h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-soft)]">
            {learnTotals.programs ?? programs.length} programs, {learnTotals.courses ?? 0} courses and{" "}
            {learnTotals.lessons ?? 0} lessons. Each one is written for someone holding a chart: the lesson names the
            principle, and the tool computes it so you can see the number move when the birth time changes.
          </p>
        </header>

        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {programs.map((program) => (
            <Link key={program.slug} href={`/learn/${program.slug}`} className="panel flex flex-col justify-between gap-4 p-5 transition-colors hover:border-[var(--gold)]">
              <div>
                <p className="serif text-xl leading-tight">{program.title}</p>
                <p className="mt-2 line-clamp-3 text-sm text-[var(--ink-soft)]">{program.description}</p>
              </div>
              <div className="flex flex-wrap gap-1.5 text-[0.68rem]">
                <span className="chip">{program.courses} courses</span>
                <span className="chip">{program.lessons} lessons</span>
                {program.freeCourses ? <span className="chip chip-gold">{program.freeCourses} free</span> : null}
              </div>
            </Link>
          ))}
        </div>

        <section className="mt-12 grid gap-6 lg:grid-cols-3">
          <div className="panel p-5">
            <p className="eyebrow">Method</p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
              Read the principle, compute it on a chart you know, then read the same principle again. The library holds
              the reference text; the app holds the calculator.
            </p>
          </div>
          <div className="panel p-5">
            <p className="eyebrow">Assessment</p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
              Quizzes sit at the end of each course and are scored on the rules, not on opinions. A certificate records
              that you completed the syllabus; it is not a licence to practise.
            </p>
          </div>
          <div className="panel p-5">
            <p className="eyebrow">Access</p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
              The catalogue lists which courses are free and which tiers unlock the rest. In this installation no payment
              gateway is connected, so all course text that exists here is readable.
            </p>
          </div>
        </section>

        <div className="mt-8 flex gap-2">
          <Link href="/login?mode=signup" className="btn-gold">Create an account</Link>
          <Link href="/index" className="btn-ghost">Read the library</Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
