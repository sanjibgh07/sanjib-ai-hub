import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { addProfileAction } from "@/lib/actions";
import { PLACE_CITIES } from "@/lib/forecast";

export const metadata = { title: "Add profile" };

export default async function NewProfilePage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  await requireUser();

  return (
    <div className="max-w-2xl space-y-6">
      <header>
        <nav className="text-xs text-[var(--ink-soft)]">
          <Link href="/app/profiles">Profiles</Link> <span>/</span> <span>New</span>
        </nav>
        <h1 className="serif mt-2 text-3xl">Birth details</h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
          Enter the data exactly as it was recorded. Ten minutes of error in the birth time moves the ascendant by
          roughly two and a half degrees, which changes the navamsa and every house-based statement.
        </p>
      </header>

      {error === "missing" ? <p className="text-sm text-[var(--destructive)]">A name and a date of birth are required.</p> : null}

      <form action={addProfileAction} className="panel grid gap-4 p-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="name">Name</label>
          <input id="name" name="name" className="field" required placeholder="As you would address them" />
        </div>
        <div>
          <label className="label" htmlFor="dateOfBirth">Date of birth</label>
          <input id="dateOfBirth" name="dateOfBirth" type="date" className="field" required />
        </div>
        <div>
          <label className="label" htmlFor="timeOfBirth">Time of birth</label>
          <input id="timeOfBirth" name="timeOfBirth" type="time" step="60" className="field" required defaultValue="12:00" />
          <p className="mt-1 text-xs text-[var(--ink-soft)]">Use a 24-hour clock. If the time is unknown, 12:00 is a neutral default — say so before trusting house readings.</p>
        </div>
        <div>
          <label className="label" htmlFor="place">Birth place</label>
          <select id="place" name="place" className="field" defaultValue="Mumbai, India">
            {PLACE_CITIES.map((city) => (
              <option key={city.name} value={city.name}>{city.name}</option>
            ))}
          </select>
          <p className="mt-1 text-xs text-[var(--ink-soft)]">Coordinates and time zone come from this choice. Override them below only if you have exact values.</p>
        </div>
        <div>
          <label className="label" htmlFor="gender">Gender</label>
          <select id="gender" name="gender" className="field" defaultValue="unspecified">
            <option value="unspecified">Prefer not to say</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="other">Other</option>
          </select>
          <p className="mt-1 text-xs text-[var(--ink-soft)]">Used only for the Kua number in the Lo Shu grid.</p>
        </div>
        <div>
          <label className="label" htmlFor="latitude">Latitude (optional)</label>
          <input id="latitude" name="latitude" type="number" step="any" className="field" placeholder="from the place above" />
        </div>
        <div>
          <label className="label" htmlFor="longitude">Longitude (optional)</label>
          <input id="longitude" name="longitude" type="number" step="any" className="field" placeholder="from the place above" />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="timeZone">Time zone (optional)</label>
          <input id="timeZone" name="timeZone" className="field" placeholder="Asia/Kolkata" />
          <p className="mt-1 text-xs text-[var(--ink-soft)]">
            The first profile you add becomes the default. Every tool pre-fills from the default profile.
          </p>
        </div>
        <div className="sm:col-span-2 flex gap-2">
          <button type="submit" className="btn-gold">Save profile</button>
          <Link href="/app/profiles" className="btn-ghost">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
