import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { chartsOf, profilesOf } from "@/lib/store";
import { deleteProfileAction, updateProfileAction } from "@/lib/actions";
import { fmtDate } from "@/lib/format";
import { calculateChart } from "@/lib/astrology/chart-engine";
import { signName } from "@/lib/interpretation";

export const metadata = { title: "Profiles" };

export default async function ProfilesPage() {
  const user = await requireUser();
  const profiles = profilesOf(user.id);
  const charts = chartsOf(user.id);

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Profiles</p>
          <h1 className="serif mt-1 text-3xl">Birth data</h1>
          <p className="mt-2 text-sm text-[var(--ink-soft)]">
            Every tool reads from one of these. Add family members to run compatibility reports without retyping dates.
          </p>
        </div>
        <Link href="/app/profiles/new" className="btn-gold">Add profile</Link>
      </header>

      {profiles.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {profiles.map((profile) => {
            const chart = calculateChart({
              profile: {
                id: profile.id,
                name: profile.name,
                dateOfBirth: profile.dateOfBirth,
                timeOfBirth: profile.timeOfBirth,
                place: profile.place,
                gender: profile.gender,
              },
              ayanamsa: user.settings.ayanamsa === "raman" ? "raman" : user.settings.ayanamsa === "kp" ? "kp" : "lahiri",
            });
            const moon = chart.positions.find((position) => position.planet === "Moon")!;
            return (
              <div key={profile.id} className="panel p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="serif text-lg">{profile.name}</p>
                    <p className="text-xs text-[var(--ink-soft)]">{fmtDate(profile.dateOfBirth)} · {profile.timeOfBirth.slice(0, 5)} · {profile.place.name}</p>
                  </div>
                  {profile.isDefault ? <span className="chip chip-gold">Default</span> : null}
                </div>
                <p className="mt-3 text-sm">
                  Lagna {signName(chart.ascendantSign)} {Math.floor(chart.ascendantDegree)}° · Moon {signName(moon.sign)} · Sun {signName(chart.sunSign)}
                </p>
                <form action={updateProfileAction} className="mt-3 flex flex-wrap items-end gap-2">
                  <input type="hidden" name="id" value={profile.id} />
                  <div className="flex-1">
                    <label className="label" htmlFor={`name-${profile.id}`}>Rename</label>
                    <input id={`name-${profile.id}`} name="name" defaultValue={profile.name} className="field" />
                  </div>
                  <label className="flex items-center gap-1 text-xs text-[var(--ink-soft)]">
                    <input type="checkbox" name="isDefault" defaultChecked={profile.isDefault} className="h-4 w-4 accent-[var(--gold)]" />
                    Default
                  </label>
                  <button type="submit" className="btn-ghost">Save</button>
                </form>
                <form action={deleteProfileAction} className="mt-2">
                  <input type="hidden" name="id" value={profile.id} />
                  <button type="submit" className="text-xs text-[var(--destructive)] underline">Delete profile</button>
                </form>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-[var(--ink-soft)]">No profiles yet. <Link href="/app/profiles/new" className="underline">Add one</Link>.</p>
      )}

      <section>
        <h2 className="serif text-xl">Saved charts</h2>
        {charts.length ? (
          <ul className="mt-3 space-y-2 text-sm">
            {charts.map((chart) => (
              <li key={chart.id} className="flex items-center justify-between border-b border-[var(--line)] pb-2">
                <span>{chart.label}</span>
                <span className="text-xs text-[var(--ink-soft)]">{chart.style} · {chart.division} · {chart.ayanamsa} · {fmtDate(chart.createdAt)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-[var(--ink-soft)]">Save a chart from any profile to keep a named version with its own style settings.</p>
        )}
      </section>
    </div>
  );
}
