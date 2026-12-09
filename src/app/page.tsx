import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { cards, learnTotals, programs, reportsLive, sections } from "@/lib/catalog";
import { latest, libraryStats } from "@/lib/library";
import { calculatePanchang } from "@/lib/astrology/panchang";
import { nakshatra } from "@/lib/astrology/nakshatra";
import { fmtDate, fmtTime, isoDate } from "@/lib/format";
import { placeByName } from "@/lib/forecast";

export default function HomePage() {
  const place = placeByName("Mumbai, India");
  const today = calculatePanchang(isoDate(), place, "lahiri");
  const tz = place.timeZone;
  const stats = libraryStats();
  const entries = latest(6);
  const featuredReports = reportsLive.slice(0, 6);

  return (
    <>
      <SiteHeader />
      <main>
        <section className="wrap grid gap-10 py-14 lg:grid-cols-[1.15fr_0.85fr] lg:py-20">
          <div>
            <p className="eyebrow">Classical jyotiṣa, computed here</p>
            <h1 className="serif mt-3 text-4xl leading-[1.08] sm:text-5xl">
              The chart is the argument.
              <br />
              Everything else is commentary.
            </h1>
            <p className="mt-5 max-w-xl text-[1.02rem] leading-relaxed text-[var(--ink-soft)]">
              A working Vedic astrology workspace: <strong className="text-[var(--ink)]">24 reading cards</strong>,{" "}
              <strong className="text-[var(--ink)]">34 full reports</strong>, panchang, muhurat, dasha, KP sub-lords,
              numerology, vāstu and a {stats.entries}-entry study library. Every number is calculated on this server from
              planetary positions — not recited from a lookup table.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/login?mode=signup" className="btn-gold">Start free · 7 credits</Link>
              <Link href="/index" className="btn-ghost">Read the library</Link>
            </div>
            <p className="mt-3 text-xs text-[var(--ink-soft)]">
              Demo account: <code className="rounded bg-[var(--muted)] px-1.5 py-0.5">demo@vedic.local</code> /{" "}
              <code className="rounded bg-[var(--muted)] px-1.5 py-0.5">demo1234</code>
            </p>
          </div>

          <div className="panel p-5">
            <div className="flex items-center justify-between">
              <p className="eyebrow">Today · {fmtDate(isoDate())}</p>
              <span className="chip chip-gold">{place.name}</span>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-x-5 gap-y-3 text-sm">
              <div>
                <dt className="text-[0.66rem] uppercase tracking-[0.14em] text-[var(--ink-soft)]">Tithi</dt>
                <dd className="font-medium">{today.tithi.name}</dd>
              </div>
              <div>
                <dt className="text-[0.66rem] uppercase tracking-[0.14em] text-[var(--ink-soft)]">Nakshatra</dt>
                <dd className="font-medium">{today.nakshatra.name}</dd>
              </div>
              <div>
                <dt className="text-[0.66rem] uppercase tracking-[0.14em] text-[var(--ink-soft)]">Sunrise</dt>
                <dd className="font-medium">{today.sunrise ? fmtTime(today.sunrise, tz) : "—"}</dd>
              </div>
              <div>
                <dt className="text-[0.66rem] uppercase tracking-[0.14em] text-[var(--ink-soft)]">Sunset</dt>
                <dd className="font-medium">{today.sunset ? fmtTime(today.sunset, tz) : "—"}</dd>
              </div>
              <div>
                <dt className="text-[0.66rem] uppercase tracking-[0.14em] text-[var(--ink-soft)]">Rahu Kaal</dt>
                <dd className="font-medium">
                  {today.rahuKaal ? `${fmtTime(today.rahuKaal.start, tz)} – ${fmtTime(today.rahuKaal.end, tz)}` : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[0.66rem] uppercase tracking-[0.14em] text-[var(--ink-soft)]">Moon sign</dt>
                <dd className="font-medium">{today.moonSign} of 12</dd>
              </div>
            </dl>
            <div className="mt-4 space-y-1.5 border-t border-[var(--line)] pt-3 text-sm text-[var(--ink-soft)]">
              {today.choghadiya
                .filter((part) => part.kind === "good")
                .slice(0, 3)
                .map((part) => (
                  <p key={part.start}>
                    <span className="text-[var(--ink)]">{part.name}</span> · {fmtTime(part.start, tz)} – {fmtTime(part.end, tz)}
                  </p>
                ))}
            </div>
            <Link href="/app/tools/panchang" className="mt-4 inline-block text-sm text-[var(--gold-deep)] underline">
              Full panchang →
            </Link>
          </div>
        </section>

        <section className="hairline py-12">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow">The workspaces</p>
                <h2 className="serif mt-1 text-3xl">Fourteen reading surfaces, one chart</h2>
              </div>
              <Link href="/app" className="text-sm text-[var(--gold-deep)] underline">Open the app →</Link>
            </div>
            <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {sections.map((section) => (
                <div key={section.key} className="panel p-4">
                  <p className="eyebrow">{section.label}</p>
                  <p className="mt-2 text-sm text-[var(--ink-soft)]">
                    {section.cards.length} live{section.soon.length ? ` · ${section.soon.length} coming` : ""}
                  </p>
                  <ul className="mt-3 space-y-1 text-sm">
                    {section.cards.slice(0, 4).map((card) => (
                      <li key={card.key} className="flex items-center justify-between gap-2">
                        <span className="truncate">{card.name}</span>
                        <span className="text-xs text-[var(--ink-soft)]">{card.credits === 0 ? "free" : card.credits}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-[var(--ink-soft)]">
              {cards.length} live cards · {sections.reduce((sum, section) => sum + section.soon.length, 0)} announced
            </p>
          </div>
        </section>

        <section className="hairline py-12">
          <div className="wrap grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="eyebrow">Reports</p>
              <h2 className="serif mt-1 text-3xl">Written reports, not chatbot paragraphs</h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-soft)]">
                Each report is assembled from your chart: the house that carries the question, its lord, the running
                dasha and the transit picture. Prices are the product&apos;s own credit prices.
              </p>
              <Link href="/reports" className="btn-ghost mt-5">All 34 reports →</Link>
            </div>
            <div className="space-y-2">
              {featuredReports.map((report) => (
                <Link key={report.slug} href={`/reports/${report.slug}`} className="panel flex items-center justify-between gap-4 p-3 transition-colors hover:border-[var(--gold)]">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{report.name}</p>
                    <p className="truncate text-xs text-[var(--ink-soft)]">{report.tagline}</p>
                  </div>
                  <span className="chip chip-gold shrink-0">{report.credits}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="hairline py-12">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow">Library</p>
                <h2 className="serif mt-1 text-3xl">{stats.entries} entries · {stats.collections} collections</h2>
              </div>
              <Link href="/index" className="text-sm text-[var(--gold-deep)] underline">Index →</Link>
            </div>
            <div className="mt-7 grid gap-4 md:grid-cols-3">
              {entries.map((entry) => (
                <Link key={entry.slug} href={`/a/${entry.slug}`} className="panel overflow-hidden transition-colors hover:border-[var(--gold)]">
                  {entry.hero ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={entry.hero} alt="" className="h-36 w-full object-cover" loading="lazy" />
                  ) : null}
                  <div className="p-4">
                    <p className="text-[0.62rem] uppercase tracking-[0.2em] text-[var(--gold-deep)]">{entry.discipline}</p>
                    <p className="serif mt-1 line-clamp-2 text-base leading-snug">{entry.title}</p>
                    <p className="mt-2 line-clamp-2 text-xs text-[var(--ink-soft)]">{entry.excerpt}</p>
                    <p className="mt-3 text-[0.68rem] text-[var(--ink-soft)]">{entry.minutes} min read</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="hairline py-12">
          <div className="wrap grid gap-8 lg:grid-cols-[1fr_0.9fr]">
            <div>
              <p className="eyebrow">Learn</p>
              <h2 className="serif mt-1 text-3xl">Six programs, {learnTotals.lessons ?? 0} lessons</h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-[var(--ink-soft)]">
                Structured study from the cards and the numbers through the chart, the bazi pillars, the karakas and the
                vāstu devatās. Quizzes and a certificate at the end of each program.
              </p>
              <Link href="/learn" className="btn-ghost mt-5">Browse programs →</Link>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {programs.map((program) => (
                <Link key={program.slug} href={`/learn/${program.slug}`} className="panel p-3 text-sm transition-colors hover:border-[var(--gold)]">
                  <p className="font-medium">{program.title}</p>
                  <p className="text-xs text-[var(--ink-soft)]">{program.courses} courses · {program.lessons} lessons</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="hairline py-12">
          <div className="wrap flex flex-wrap items-center justify-between gap-6">
            <div>
              <p className="eyebrow">Nakshatra of the day</p>
              <p className="serif mt-1 text-2xl">
                {today.nakshatra.name} · {nakshatra(today.nakshatra.number).deity}
              </p>
              <p className="mt-2 max-w-xl text-sm text-[var(--ink-soft)]">
                {nakshatra(today.nakshatra.number).nature}. Ruled by {nakshatra(today.nakshatra.number).lord}.{" "}
                {nakshatra(today.nakshatra.number).career} is its working signature.
              </p>
            </div>
            <div className="flex gap-3">
              <Link href="/spiritual-weather" className="btn-ghost">Spiritual weather</Link>
              <Link href="/api-docs" className="btn-ghost">API</Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
