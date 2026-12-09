import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { findReport, reportsLive } from "@/lib/catalog";
import { balanceOf, profilesOf } from "@/lib/store";
import { generateReportAction } from "@/lib/actions";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ error?: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return { title: findReport(slug)?.name ?? "Report" };
}

export default async function AppReportPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { error } = await searchParams;
  const report = findReport(slug);
  if (!report) notFound();
  if (report.soon) {
    return (
      <div className="space-y-4">
        <p className="eyebrow">Announced</p>
        <h1 className="serif text-3xl">{report.name}</h1>
        <p className="max-w-xl text-sm text-[var(--ink-soft)]">{report.description}</p>
        <Link href="/app/reports" className="btn-ghost">Back to reports</Link>
      </div>
    );
  }

  const user = await requireUser();
  const profiles = profilesOf(user.id);
  const balance = balanceOf(user.id);
  const affordable = balance >= report.credits;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <nav className="text-xs text-[var(--ink-soft)]">
          <Link href="/app/reports">Reports</Link> <span>/</span> <span>{report.category}</span>
        </nav>
        <h1 className="serif mt-2 text-3xl leading-tight">{report.name}</h1>
        <p className="mt-2 text-sm text-[var(--ink-soft)]">{report.tagline}</p>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed">{report.description}</p>

        <div className="panel mt-6 p-5">
          <p className="eyebrow">What is inside</p>
          <ul className="mt-2 space-y-1.5 text-sm">
            <li>Chart basis: ascendant, planets, nakshatras, dignity and navamsa.</li>
            <li>The houses that carry this report&apos;s subject, with their lords and occupants.</li>
            <li>The running Mahadasha / Antardasha and where they point.</li>
            <li>Current transits against the natal Moon, including Sade Sati status.</li>
            {report.credits >= 20 ? <li>Yoga detection with the combinations that actually form.</li> : null}
            {report.credits >= 50 ? <li>All twelve houses, KP star and sub lords, and the remedial direction.</li> : null}
          </ul>
          <p className="mt-3 text-xs text-[var(--ink-soft)]">
            Generated deterministically from the engines on this server. You can regenerate the same report later; the
            chart facts will be identical and the transit statements will reflect that day.
          </p>
        </div>
      </div>

      <aside className="space-y-3">
        <form action={generateReportAction} className="panel space-y-3 p-5">
          <input type="hidden" name="slug" value={slug} />
          <div>
            <label className="label" htmlFor="profileId">Chart</label>
            {profiles.length ? (
              <select id="profileId" name="profileId" className="field">
                {profiles.map((profile) => (
                  <option key={profile.id} value={profile.id}>
                    {profile.name} · {profile.dateOfBirth}
                  </option>
                ))}
              </select>
            ) : (
              <p className="text-sm text-[var(--ink-soft)]">
                <Link href="/app/profiles/new" className="underline">Add a birth profile</Link> first.
              </p>
            )}
          </div>
          {report.category === "compatibility" || /milan|relationship|marriage|love|intimacy|family|friendship/i.test(report.slug) ? (
            <div>
              <label className="label" htmlFor="partnerId">Partner (for compatibility sections)</label>
              <select id="partnerId" name="partnerId" className="field">
                <option value="">None</option>
                {profiles.map((profile) => (
                  <option key={profile.id} value={profile.id}>{profile.name}</option>
                ))}
              </select>
            </div>
          ) : null}

          <div className="flex items-center justify-between text-sm">
            <span className="chip chip-gold">{report.credits} credits</span>
            <span className="text-xs text-[var(--ink-soft)]">Balance {balance}</span>
          </div>

          {error === "credits" ? <p className="text-sm text-[var(--destructive)]">Not enough credits. Top up the ledger first.</p> : null}
          {error === "engine" ? <p className="text-sm text-[var(--destructive)]">The engine failed and your credits were refunded.</p> : null}
          {error === "unknown" ? <p className="text-sm text-[var(--destructive)]">That report is not available.</p> : null}

          <button type="submit" className="btn-gold w-full" disabled={!profiles.length || !affordable}>
            {affordable ? `Generate · ${report.credits} credits` : "Not enough credits"}
          </button>
          {!affordable ? <Link href="/app/credits" className="block text-center text-xs text-[var(--gold-deep)] underline">Add credits</Link> : null}
        </form>

        <div className="panel p-4 text-xs leading-relaxed text-[var(--ink-soft)]">
          <p className="eyebrow mb-2">Honest note</p>
          Predictions describe structural tendencies in the chart, not certainties. Nothing here is medical, legal or
          financial advice, and no remedy is a substitute for a decision.
        </div>

        <div className="panel p-4">
          <p className="eyebrow mb-2">Other reports</p>
          <ul className="space-y-1 text-sm">
            {reportsLive.filter((item) => item.slug !== slug).slice(0, 6).map((item) => (
              <li key={item.slug}>
                <Link href={`/app/reports/${item.slug}`} className="text-[var(--ink-soft)] hover:text-[var(--ink)]">{item.name}</Link>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
