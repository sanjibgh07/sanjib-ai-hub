import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getBody, getEntry } from "@/lib/library";

export const metadata = {
  title: "Consultation",
  description: "What a chart-grounded consultation covers, and how to prepare a brief from your own chart.",
};

export default function ConsultationPage() {
  const entry = getEntry("consultation");
  const body = getBody("consultation");

  return (
    <>
      <SiteHeader />
      <main className="wrap py-12">
        <header className="max-w-2xl">
          <p className="eyebrow">Consultation</p>
          <h1 className="serif mt-2 text-4xl leading-tight">A reading is a conversation, not a product</h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-soft)]">
            The app answers closed questions well: when is this dasha, which house carries the matter, what does the
            transit do. A consultation is for the open question — the one where the chart is only half the evidence and
            your situation is the other half.
          </p>
        </header>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div>
            <h2 className="serif text-2xl">How to prepare a brief</h2>
            <ol className="mt-3 space-y-3 text-sm leading-relaxed">
              <li>
                <strong>1. Fix the birth data first.</strong> If the recorded time is rounded to the half hour, say so.
                The rectification tool can rank candidates from dated events.
              </li>
              <li>
                <strong>2. Write the question in one sentence.</strong> &ldquo;Should I take this job?&rdquo; is a question.
                &ldquo;Tell me about my career&rdquo; is a topic, and produces a general reading rather than an answer.
              </li>
              <li>
                <strong>3. Bring the timeline.</strong> What actually happened, and when. Dashas are tested against lived
                events, not against how the chart feels.
              </li>
              <li>
                <strong>4. Run the chart yourself first.</strong> The kundli, dasha and transit tools are free. Arriving
                with the chart in hand turns the session into analysis instead of data entry.
              </li>
            </ol>

            <h2 className="serif mt-8 text-2xl">What is included</h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed">
              <li>· Chart verification: ascendant, Moon nakshatra, dasha balance, and anything that looks inconsistent.</li>
              <li>· The houses that carry your question, read with their lords rather than by sign alone.</li>
              <li>· The running and next Mahadasha / Antardasha, with the window named in months, not vague seasons.</li>
              <li>· The remedial direction from the chart: conduct, discipline, charity — never a purchase.</li>
              <li>· A written summary you can keep, because a verbal reading is forgotten within a week.</li>
            </ul>

            <div className="panel mt-8 p-5">
              <p className="eyebrow">This installation</p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
                No booking calendar, payment or video call is wired into this build. The form below prepares your brief
                locally so you can hand it to whoever reads the chart — including a practitioner you already work with.
                Nothing is submitted anywhere.
              </p>
            </div>

            {body ? (
              <details className="mt-6">
                <summary className="cursor-pointer text-sm text-[var(--gold-deep)] underline">
                  Original service description ({entry?.words ?? 0} words)
                </summary>
                <div className="prose-v mt-4" dangerouslySetInnerHTML={{ __html: body }} />
              </details>
            ) : null}
          </div>

          <aside className="space-y-4">
            <form className="panel space-y-3 p-5" action="/app/tools/chart">
              <p className="eyebrow">Brief builder</p>
              <p className="text-xs text-[var(--ink-soft)]">
                This form does not submit. Use it to write the brief, then copy it.
              </p>
              <div>
                <label className="label" htmlFor="question">The question, in one sentence</label>
                <textarea id="question" name="question" className="field min-h-[70px]" placeholder="Should I move to Bengaluru this year?" />
              </div>
              <div>
                <label className="label" htmlFor="timeline">What happened, and when</label>
                <textarea id="timeline" name="timeline" className="field min-h-[100px]" placeholder="2019-06 changed jobs; 2021-11 moved city; 2023-02 marriage" />
              </div>
              <div>
                <label className="label" htmlFor="uncertainty">What you are unsure about</label>
                <textarea id="uncertainty" name="uncertainty" className="field min-h-[70px]" placeholder="Whether the offer is real, or whether I am rationalising" />
              </div>
              <p className="text-xs text-[var(--ink-soft)]">
                Keep it to what you know. A brief with invented dates produces a reading built on invented dates.
              </p>
            </form>

            <div className="panel p-4">
              <p className="eyebrow mb-2">Do this first</p>
              <ul className="space-y-1.5 text-sm">
                <li><Link href="/app/tools/chart" className="text-[var(--ink-soft)] hover:text-[var(--ink)]">Run the kundli</Link></li>
                <li><Link href="/app/tools/dasha" className="text-[var(--ink-soft)] hover:text-[var(--ink)]">Check the dasha</Link></li>
                <li><Link href="/app/tools/btr" className="text-[var(--ink-soft)] hover:text-[var(--ink)]">Rectify the birth time</Link></li>
                <li><Link href="/app/reports" className="text-[var(--ink-soft)] hover:text-[var(--ink)]">Generate a written report</Link></li>
              </ul>
            </div>

            <Link href="/contact-us" className="btn-ghost w-full">Contact</Link>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
