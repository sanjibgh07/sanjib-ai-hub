import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getEntry, getBody } from "@/lib/library";

export const metadata = { title: "Services" };

export default function OurServicesPage() {
  const entry = getEntry("our-services");
  const body = getBody("our-services");

  return (
    <>
      <SiteHeader />
      <main className="wrap py-12">
        <header className="max-w-2xl">
          <p className="eyebrow">Services</p>
          <h1 className="serif mt-2 text-4xl leading-tight">Astrology, Numerology & Spiritual Guidance</h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-soft)]">
            This installation provides calculation tools and a study library. It does not broker, diagnose or give direct
            answers about external decisions.
          </p>
        </header>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="space-y-8">
            <section className="panel p-5">
              <h2 className="serif text-2xl mb-3">Astrology tools</h2>
              <p className="mb-3 text-sm text-[var(--ink-soft)]">
                Birth charts, dashas, transits, KP sub-lords, houses and lunar nodes.
              </p>
              <ul className="space-y-1.5 text-sm">
                <li><Link href="/app/tools/chart" className="hover:text-[var(--gold-deep)]">Kundli (Birth chart)</Link></li>
                <li><Link href="/app/tools/dasha" className="hover:text-[var(--gold-deep)]">Vimshottari dashas</Link></li>
                <li><Link href="/app/tools/transit" className="hover:text-[var(--gold-deep)]">Transit scanner</Link></li>
                <li><Link href="/app/tools/kp" className="hover:text-[var(--gold-deep)]">KP sub-lords</Link></li>
                <li><Link href="/app/tools/houses" className="hover:text-[var(--gold-deep)]">Whole-sign houses</Link></li>
              </ul>
            </section>

            <section className="panel p-5">
              <h2 className="serif text-2xl mb-3">Numerology</h2>
              <p className="mb-3 text-sm text-[var(--ink-soft)]">
                Moolank, Bhagyank, Chaldean name numbers, Lo Shu grid, Kua numbers.
              </p>
              <Link href="/app/tools/numerology" className="btn-ghost">Open numerology tool</Link>
            </section>

            <section className="panel p-5">
              <h2 className="serif text-2xl mb-3">Vastu</h2>
              <p className="mb-3 text-sm text-[var(--ink-soft)]">
                Directional analysis, remedy directions, vastu analyzer with detailed recommendations.
              </p>
              <ul className="space-y-1.5 text-sm">
                <li><Link href="/app/tools/vastu-vidya" className="hover:text-[var(--gold-deep)]">Vastu Vidya (directional check)</Link></li>
                <li><Link href="/app/tools/vastu-analyser" className="hover:text-[var(--gold-deep)]">Vastu Analyser (remedy guidance)</Link></li>
              </ul>
            </section>

            <section className="panel p-5">
              <h2 className="serif text-2xl mb-3">Prashna (Question analysis)</h2>
              <p className="mb-3 text-sm text-[var(--ink-soft)]">
                The chart cast for the moment of asking, with positional analysis for the question.
              </p>
              <Link href="/app/tools/prashna" className="btn-ghost">Open prashna tool</Link>
            </section>

            <section className="panel p-5">
              <h2 className="serif text-2xl mb-3">Muhurat (electional astrology)</h2>
              <p className="mb-3 text-sm text-[var(--ink-soft)]">
                Scan for auspicious windows to begin an event. Sixteen event types supported.
              </p>
              <Link href="/app/tools/muhurat" className="btn-ghost">Find muhurat</Link>
            </section>
          </div>

          <aside className="space-y-4">
            <div className="panel p-4">
              <p className="eyebrow mb-2">How it works</p>
              <p className="text-xs text-[var(--ink-soft)]">
                All calculations run locally. No external API calls. Birth data stays on this machine.
                Results are deterministic: the same input produces the same output.
              </p>
            </div>
            <div className="panel p-4">
              <p className="eyebrow mb-2">Credits</p>
              <ul className="text-xs space-y-1.5 text-[var(--ink-soft)]">
                <li>· Free tools cost nothing</li>
                <li>· Paid tools draw from your local ledger</li>
                <li>· No payment gateway is wired</li>
                <li>· Purchase credit packs to unlock paid surface</li>
              </ul>
            </div>
            <div className="panel p-4">
              <p className="eyebrow mb-2">Related</p>
              <ul className="text-sm space-y-1.5">
                <li><Link href="/consultation" className="text-[var(--ink-soft)] hover:text-[var(--ink)]">Prepare a brief</Link></li>
                <li><Link href="/app/tools" className="text-[var(--ink-soft)] hover:text-[var(--ink)]">All tools</Link></li>
                <li><Link href="/app/reports" className="text-[var(--ink-soft)] hover:text-[var(--ink)]">View reports</Link></li>
              </ul>
            </div>
          </aside>
        </div>

        <section className="mt-12 panel p-5">
          <h2 className="serif text-2xl mb-3">Preparation & guidance</h2>
          <p className="mb-3 text-sm">
            Before consulting a practitioner, run your own chart and save the PDF. That gives them your data
            in the format they recognize, and lets you spot inconsistencies upfront.
          </p>
          <ul className="space-y-1.5 text-sm">
            <li>Check birth time accuracy: the rectification tool uses dated events you provide.</li>
            <li>Run the dasha calculator to know where Mahadasha Antardasha stand.</li>
            <li>Use the transit scanner to see current influences on each house.</li>
            <li>Prepare a question list — closed questions get specific answers; open questions get general patterns.</li>
          </ul>
        </section>

        {entry?.words ? (
          <details className="mt-10 panel p-4">
            <summary className="cursor-pointer text-sm text-[var(--gold-deep)] underline">
              Original ({entry.words} words)
            </summary>
            {body && <div className="prose-v mt-4" dangerouslySetInnerHTML={{ __html: body }} />}
          </details>
        ) : null}
      </main>
      <SiteFooter />
    </>
  );
}