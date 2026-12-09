import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getBody } from "@/lib/library";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  const body = getBody("privacy");

  return (
    <>
      <SiteHeader />
      <main className="wrap py-12">
        <header className="max-w-2xl">
          <p className="eyebrow">Privacy</p>
          <h1 className="serif mt-2 text-4xl">What this installation stores</h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-soft)]">
            This document describes the behaviour of this build specifically. The original product&apos;s policy is
            included at the bottom for reference, but it does not govern this installation.
          </p>
        </header>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="prose-v max-w-none">
            <h2>Where the data lives</h2>
            <p>
              Everything is written to a single JSON file on this machine: <code>data/store/db.json</code>. It holds
              accounts (email, name, scrypt password hash and salt), birth profiles, saved chart preferences, the credit
              ledger, calculation history, and your library notes. Generated reports are written as individual JSON files
              under <code>data/store/reports/</code>.
            </p>

            <h2>What leaves the machine</h2>
            <p>
              Nothing. Charts, panchang, dashas, muhurat scans, numerology and vāstu are all computed locally with the
              bundled ephemeris library. There is no analytics script, no advertising pixel, no error-reporting service
              and no third-party astrology API. There is no LLM call in the report pipeline.
            </p>
            <p>
              One exception you should know about: library article pages and their images were captured from the public
              site of the original product and are served from local files. Browsing the app therefore does not contact
              that site.
            </p>

            <h2>Cookies</h2>
            <p>
              One cookie, <code>vs_session</code>, holds an opaque session token. It is HTTP-only, same-site lax, and
              expires after thirty days. No tracking cookie is set. A second value, <code>vs-theme</code>, is kept in
              browser local storage to remember light or dark mode.
            </p>

            <h2>Credentials</h2>
            <p>
              Passwords are hashed with scrypt and a per-user random salt before storage. They are never logged and never
              written in plain text. There is no password reset flow in this build, because there is no mail server — if
              you lose the password, edit or delete the user record in the JSON file.
            </p>

            <h2>Deleting your data</h2>
            <p>
              Delete <code>data/store/db.json</code> and the <code>data/store/reports/</code> folder to remove everything.
              The demo account is re-seeded on the next request; delete it again afterwards if you want an empty install.
            </p>

            <h2>Sensitive input</h2>
            <p>
              Birth date, time and place are personal data. This build keeps them local, but the file is plain JSON — if
              the machine is shared or backed up to a cloud folder, the data goes with it. Treat the store directory as
              you would a notebook of client charts.
            </p>
          </div>

          <aside className="space-y-4">
            <div className="panel p-4 text-xs leading-relaxed text-[var(--ink-soft)]">
              <p className="eyebrow mb-2">Summary</p>
              <ul className="space-y-1.5">
                <li>· Local JSON store, no database server</li>
                <li>· No outbound requests from calculations</li>
                <li>· No analytics or tracking</li>
                <li>· One session cookie, scrypt password hashes</li>
                <li>· Delete one file to wipe everything</li>
              </ul>
            </div>
            <div className="panel p-4">
              <p className="eyebrow mb-2">Related</p>
              <ul className="space-y-1.5 text-sm">
                <li><Link href="/terms" className="text-[var(--ink-soft)] hover:text-[var(--ink)]">Terms of use</Link></li>
                <li><Link href="/contact-us" className="text-[var(--ink-soft)] hover:text-[var(--ink)]">Contact</Link></li>
                <li><Link href="/api-docs" className="text-[var(--ink-soft)] hover:text-[var(--ink)]">API</Link></li>
              </ul>
            </div>
          </aside>
        </div>

        {body ? (
          <details className="mt-10">
            <summary className="cursor-pointer text-sm text-[var(--gold-deep)] underline">
              Original product privacy policy (reference only)
            </summary>
            <div className="prose-v mt-4 max-w-3xl" dangerouslySetInnerHTML={{ __html: body }} />
          </details>
        ) : null}
      </main>
      <SiteFooter />
    </>
  );
}
