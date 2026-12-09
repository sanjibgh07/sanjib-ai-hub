import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getBody } from "@/lib/library";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  const body = getBody("terms");

  return (
    <>
      <SiteHeader />
      <main className="wrap py-12">
        <header className="max-w-2xl">
          <p className="eyebrow">Terms</p>
          <h1 className="serif mt-2 text-4xl">The terms of this build</h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-soft)]">
            Short version: this is an independent implementation of classical jyotiṣa rules, it is not a medical, legal
            or financial adviser, and the credit ledger is bookkeeping rather than money.
          </p>
        </header>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="prose-v max-w-none">
            <h2>What this software is</h2>
            <p>
              A calculator and a study library. It applies published classical rules — house rulership, nakshatra
              padas, Vimshottari periods, aṣṭakūṭa matching, the sixteen-direction vāstu maṇḍala — to the birth data you
              provide, and writes the result in plain language.
            </p>

            <h2>What it is not</h2>
            <p>
              Not a prediction of events. A chart describes conditions and tendencies; the report says which part of
              life a decision lands on, not what will happen. Not medical advice: a health-related reading is a
              structural observation, not a diagnosis, and no remedy here replaces a doctor. Not legal or financial
              advice: a dasha does not constitute a reason to sign, refuse or break a contract.
            </p>

            <h2>Accuracy and birth data</h2>
            <p>
              The output is only as good as the birth time. Rounded times, guessed places and daylight-saving mistakes
              produce confident-looking wrong answers. The rectification tool ranks candidate times from dated events but
              cannot invent a time you never recorded; a written record outranks it every time.
            </p>

            <h2>Credits</h2>
            <p>
              Credits are a local unit stored in <code>data/store/db.json</code>. No payment gateway is connected and no
              currency changes hands in this build. Packs credit the ledger directly. Credits have no cash value, cannot
              be transferred, and disappear when the store file is deleted.
            </p>

            <h2>Content provenance</h2>
            <p>
              The calculation engines, report templates, tool definitions and interface text are original to this project.
              Library article bodies are mirrors of a publicly readable library, kept for study convenience and attributed
              on every page. No private prompt, weight, proprietary dataset or paid report text from any commercial
              product is reproduced here.
            </p>

            <h2>No warranty</h2>
            <p>
              Provided as is. There is no service level, no uptime guarantee and no support inbox. Back up the store
              directory if the data matters to you.
            </p>

            <h2>Acceptable use</h2>
            <p>
              Use it to study astrology, to read your own chart, and to prepare briefs for people who have asked you to.
              Do not use it to make decisions for someone who has not consented, and do not present a generated report as
              a professional certification.
            </p>
          </div>

          <aside className="space-y-4">
            <div className="panel p-4 text-xs leading-relaxed text-[var(--ink-soft)]">
              <p className="eyebrow mb-2">At a glance</p>
              <ul className="space-y-1.5">
                <li>· Study and calculation tool</li>
                <li>· Not advice of any regulated kind</li>
                <li>· Credits have no cash value</li>
                <li>· Original engines; mirrored public library</li>
                <li>· No warranty, no support contract</li>
              </ul>
            </div>
            <div className="panel p-4">
              <p className="eyebrow mb-2">Related</p>
              <ul className="space-y-1.5 text-sm">
                <li><Link href="/privacy" className="text-[var(--ink-soft)] hover:text-[var(--ink)]">Privacy</Link></li>
                <li><Link href="/api-docs" className="text-[var(--ink-soft)] hover:text-[var(--ink)]">API docs</Link></li>
                <li><Link href="/contact-us" className="text-[var(--ink-soft)] hover:text-[var(--ink)]">Contact</Link></li>
              </ul>
            </div>
          </aside>
        </div>

        {body ? (
          <details className="mt-10">
            <summary className="cursor-pointer text-sm text-[var(--gold-deep)] underline">
              Original product terms (reference only)
            </summary>
            <div className="prose-v mt-4 max-w-3xl" dangerouslySetInnerHTML={{ __html: body }} />
          </details>
        ) : null}
      </main>
      <SiteFooter />
    </>
  );
}
