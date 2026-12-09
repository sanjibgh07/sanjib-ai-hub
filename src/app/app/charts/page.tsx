import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { chartsOf, profilesOf } from "@/lib/store";
import { saveChartAction } from "@/lib/actions";
import { fmtDate } from "@/lib/format";
import { calculateChart } from "@/lib/astrology/chart-engine";
import { ChartGrid } from "@/components/chart-grid";
import { signName } from "@/lib/interpretation";

export const metadata = { title: "Saved charts" };

export default async function ChartsPage() {
  const user = await requireUser();
  const profiles = profilesOf(user.id);
  const charts = chartsOf(user.id);

  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow">Charts</p>
        <h1 className="serif mt-1 text-3xl">Named versions</h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--ink-soft)]">
          A saved chart is a profile plus a presentation choice: style, division and ayanamsa. Saving several versions of
          the same birth is how you compare a north and south grid, or Lahiri against KP, without retyping dates.
        </p>
      </header>

      {profiles.length ? (
        <form action={saveChartAction} className="panel grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6 lg:items-end">
          <div className="lg:col-span-2">
            <label className="label" htmlFor="profileId">Profile</label>
            <select id="profileId" name="profileId" className="field">
              {profiles.map((profile) => (
                <option key={profile.id} value={profile.id}>{profile.name} · {profile.dateOfBirth}</option>
              ))}
            </select>
          </div>
          <div className="lg:col-span-2">
            <label className="label" htmlFor="label">Label</label>
            <input id="label" name="label" className="field" placeholder="e.g. Navamsa comparison" />
          </div>
          <div>
            <label className="label" htmlFor="style">Style</label>
            <select id="style" name="style" className="field" defaultValue={user.settings.chartStyle}>
              <option value="north">North</option>
              <option value="south">South</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="division">Division</label>
            <select id="division" name="division" className="field" defaultValue={user.settings.chartDivision}>
              <option value="d1">D1</option>
              <option value="d9">D9</option>
            </select>
          </div>
          <input type="hidden" name="ayanamsa" value={user.settings.ayanamsa} />
          <button type="submit" className="btn-gold lg:col-span-6 lg:w-fit">Save chart</button>
        </form>
      ) : (
        <p className="text-sm text-[var(--ink-soft)]">
          <Link href="/app/profiles/new" className="underline">Add a birth profile</Link> before saving a chart.
        </p>
      )}

      {charts.length ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {charts.map((chart) => {
            const profile = profiles.find((item) => item.id === chart.profileId);
            if (!profile) return null;
            const snapshot = calculateChart({
              profile: {
                id: profile.id,
                name: profile.name,
                dateOfBirth: profile.dateOfBirth,
                timeOfBirth: profile.timeOfBirth,
                place: profile.place,
                gender: profile.gender,
              },
              ayanamsa: chart.ayanamsa,
            });
            const cells = Array.from({ length: 12 }, (_, index) => {
              const house = index + 1;
              const sign = snapshot.houses[index];
              return {
                house,
                sign: signName(sign),
                signIndex: sign,
                planets: snapshot.positions.filter((position) => position.house === house).map((position) => position.planet),
              };
            });
            return (
              <div key={chart.id} className="space-y-2">
                <ChartGrid cells={cells} style={chart.style} label={`${chart.label} · ${chart.division.toUpperCase()}`} />
                <p className="text-xs text-[var(--ink-soft)]">
                  {profile.name} · {fmtDate(chart.createdAt)} · {chart.ayanamsa} ayanamsa
                </p>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-[var(--ink-soft)]">No saved charts yet. The form above writes the first one.</p>
      )}
    </div>
  );
}
