import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { balanceOf, historyOf, profilesOf } from "@/lib/store";
import { cards, reportsLive, sections } from "@/lib/catalog";
import { calculateChart } from "@/lib/astrology/chart-engine";
import { calculateMahadashas } from "@/lib/astrology/dasha";
import { dayCast } from "@/lib/forecast";
import { fmtDate, fmtTime, isoDate } from "@/lib/format";
import { nakshatra } from "@/lib/astrology/nakshatra";
import { signName } from "@/lib/interpretation";

export const metadata = { title: "Overview" };

export default async function AppOverview() {
  const user = await requireUser();
  const profiles = profilesOf(user.id);
  const active = profiles.find((profile) => profile.isDefault) ?? profiles[0];
  const balance = balanceOf(user.id);
  const history = historyOf(user.id, 8);

  const chart = active
    ? calculateChart({
        profile: {
          id: active.id,
          name: active.name,
          dateOfBirth: active.dateOfBirth,
          timeOfBirth: active.timeOfBirth,
          place: active.place,
          gender: active.gender,
        },
        ayanamsa: "lahiri",
      })
    : null;

  const dasha = chart && active ? calculateMahadashas({ ...active }, chart, 3) : null;
  const cast = active ? dayCast({ ...active }, isoDate()) : null;

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Overview</p>
          <h1 className="serif mt-1 text-3xl">Good to see you, {user.name.split(" ")[0]}.</h1>
          <p className="mt-1 text-sm text-[var(--ink-soft)]">
            {active ? `Reading for ${active.name} · ${fmtDate(active.dateOfBirth)} · ${active.place.name}` : "Add a birth profile to unlock chart tools."}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/app/profiles/new" className="btn-ghost">Add profile</Link>
          <Link href="/app/tools/chart" className="btn-gold">Open kundli</Link>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="panel p-5">
          <p className="eyebrow">Credits</p>
          <p className="serif mt-1 text-4xl">{balance}</p>
          <p className="mt-1 text-sm text-[var(--ink-soft)]">Local ledger · no payment gateway is wired</p>
          <Link href="/app/credits" className="mt-3 inline-block text-sm text-[var(--gold-deep)] underline">Ledger and packs →</Link>
        </div>

        <div className="panel p-5">
          <p className="eyebrow">Today</p>
          {cast ? (
            <>
              <p className="serif mt-1 text-xl">{cast.tithi}</p>
              <p className="text-sm text-[var(--ink-soft)]">{cast.nakshatra.name} · tārā {cast.tara?.name ?? "—"}</p>
              <p className="mt-2 text-sm">{cast.tone}</p>
              <Link href="/app/tools/daycast" className="mt-3 inline-block text-sm text-[var(--gold-deep)] underline">Full day cast →</Link>
            </>
          ) : (
            <p className="mt-2 text-sm text-[var(--ink-soft)]">Add a profile to see the day against your birth star.</p>
          )}
        </div>

        <div className="panel p-5">
          <p className="eyebrow">Running period</p>
          {chart && dasha ? (
            <>
              <p className="serif mt-1 text-xl">{dasha[0].lord}</p>
              <p className="text-sm text-[var(--ink-soft)]">{fmtDate(dasha[0].start)} – {fmtDate(dasha[0].end)}</p>
              <p className="mt-2 text-sm">
                Ascendant {signName(chart.ascendantSign)} · Moon {nakshatra(chart.positions.find((position) => position.planet === "Moon")?.nakshatra ?? 1).name}
              </p>
              <Link href="/app/tools/dasha" className="mt-3 inline-block text-sm text-[var(--gold-deep)] underline">Dasha tree →</Link>
            </>
          ) : (
            <p className="mt-2 text-sm text-[var(--ink-soft)]">No chart computed yet.</p>
          )}
        </div>
      </div>

      <section>
        <div className="flex items-end justify-between">
          <h2 className="serif text-2xl">The {sections.length} workspaces</h2>
          <Link href="/app/tools" className="text-sm text-[var(--gold-deep)] underline">All {cards.length} cards →</Link>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {sections.map((section) => (
            <div key={section.key} className="panel p-4">
              <p className="eyebrow">{section.label}</p>
              <ul className="mt-2 space-y-1 text-sm">
                {section.cards.slice(0, 5).map((card) => (
                  <li key={card.key} className="flex items-center justify-between gap-2">
                    <Link href={`/app/tools/${cardToolKey(card.key)}`} className="truncate hover:text-[var(--gold-deep)]">{card.name}</Link>
                    <span className="shrink-0 text-[0.68rem] text-[var(--ink-soft)]">{card.credits === 0 ? "free" : card.credits}</span>
                  </li>
                ))}
              </ul>
              {section.soon.length ? (
                <p className="mt-2 text-[0.66rem] text-[var(--ink-soft)]">{section.soon.map((card) => card.name).join(" · ")} — announced</p>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <div className="flex items-end justify-between">
            <h2 className="serif text-2xl">Reports</h2>
            <Link href="/app/reports" className="text-sm text-[var(--gold-deep)] underline">All →</Link>
          </div>
          <ul className="mt-3 space-y-2">
            {reportsLive.slice(0, 5).map((report) => (
              <li key={report.slug}>
                <Link href={`/app/reports/${report.slug}`} className="panel flex items-center justify-between gap-3 p-3 text-sm hover:border-[var(--gold)]">
                  <span className="truncate">{report.name}</span>
                  <span className="chip chip-gold shrink-0">{report.credits}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <div className="flex items-end justify-between">
            <h2 className="serif text-2xl">Recent activity</h2>
            <Link href="/app/history" className="text-sm text-[var(--gold-deep)] underline">History →</Link>
          </div>
          {history.length ? (
            <ul className="mt-3 space-y-2 text-sm">
              {history.map((entry) => (
                <li key={entry.id} className="flex items-baseline justify-between gap-3 border-b border-[var(--line)] pb-2">
                  <div className="min-w-0">
                    <p className="truncate">{entry.title}</p>
                    <p className="text-xs text-[var(--ink-soft)]">{entry.detail}</p>
                  </div>
                  <div className="shrink-0 text-right text-xs text-[var(--ink-soft)]">
                    <p>{entry.credits > 0 ? `−${entry.credits}` : "free"}</p>
                    <p>{fmtDate(entry.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-[var(--ink-soft)]">Nothing yet. Run a tool and it lands here.</p>
          )}
        </section>
      </div>

      {cast ? (
        <p className="border-t border-[var(--line)] pt-4 text-xs text-[var(--ink-soft)]">
          Sunrise {cast.sunrise ? fmtTime(cast.sunrise, active?.place.timeZone) : "—"} · Sunset{" "}
          {cast.sunset ? fmtTime(cast.sunset, active?.place.timeZone) : "—"} · Rahu Kaal{" "}
          {cast.rahuKaal ? `${fmtTime(cast.rahuKaal.start, active?.place.timeZone)} – ${fmtTime(cast.rahuKaal.end, active?.place.timeZone)}` : "—"}
        </p>
      ) : null}
    </div>
  );
}

function cardToolKey(cardKey: string): string {
  const map: Record<string, string> = {
    vedicoracle: "oracle",
    karmicank: "karmic",
    "karmicank-lo-sho": "loshu",
    hasta: "hasta",
    "waqt-ask": "waqt",
    "lal-kitab": "lal-kitab",
    "vastu-vidya": "vastu",
    "vastu-analyser": "vastu-analyser",
    sutra: "sutra",
    btr_b: "btr",
    _vrask_vedic: "vrask",
    _vrask_numero: "vrask-number",
    _vrask_now: "vrask-now",
    page_vr_nakshatra: "nakshatra",
    page_kundli_milan: "milan",
    page_vrpast: "past",
    _vrprashna_vedic: "prashna",
    vr_day: "daycast",
    vedic_cards: "cards",
    vn_grid: "grid",
    page_remedies: "remedies",
  };
  return map[cardKey] ?? "chart";
}
