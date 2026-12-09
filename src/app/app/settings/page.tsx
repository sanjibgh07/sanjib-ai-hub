import { requireUser } from "@/lib/auth";
import { saveSettingsAction } from "@/lib/actions";
import { ThemeToggle } from "@/components/theme-toggle";

export const metadata = { title: "Settings" };

type Option = { value: string; label: string };

const selects: { name: string; label: string; help: string; options: Option[] }[] = [
  {
    name: "language",
    label: "Language",
    help: "Interface language. Bengali and Hindi are next on the list; the engine output stays in English for now.",
    options: [
      { value: "en", label: "English" },
      { value: "hi", label: "हिन्दी (Hindi)" },
    ],
  },
  {
    name: "chartStyle",
    label: "Chart style",
    help: "North Indian diamond or South Indian fixed-sign grid.",
    options: [
      { value: "north", label: "North Indian" },
      { value: "south", label: "South Indian" },
    ],
  },
  {
    name: "chartDivision",
    label: "Default division",
    help: "D1 for the rashi chart, D9 for the navamsa.",
    options: [
      { value: "d1", label: "D1 · Rashi" },
      { value: "d9", label: "D9 · Navamsa" },
    ],
  },
  {
    name: "ayanamsa",
    label: "Ayanamsa",
    help: "The precession offset subtracted from tropical longitudes. Lahiri is the default for most Indian software.",
    options: [
      { value: "lahiri", label: "Lahiri (Chitrapaksha)" },
      { value: "kp", label: "KP (Krishnamurti)" },
      { value: "raman", label: "Raman" },
    ],
  },
  {
    name: "textSize",
    label: "Text size",
    help: "Applies to report and library body text.",
    options: [
      { value: "sm", label: "Small" },
      { value: "md", label: "Medium" },
      { value: "lg", label: "Large" },
    ],
  },
];

const toggles: { name: string; label: string; help: string }[] = [
  { name: "notifyOnAnswer", label: "Notify when a report finishes", help: "Records the preference. Browser notifications need permission and are not requested automatically." },
  { name: "appLock", label: "App lock", help: "Stores the flag. Biometric unlock is not available in a browser, so this does not lock the app yet." },
  { name: "widgets", label: "Widgets on the overview", help: "Show the panchang and dasha cards on the dashboard." },
  { name: "emailDigest", label: "Weekly digest", help: "No mail server is configured on this installation; the flag is stored for when one is." },
];

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const { saved } = await searchParams;
  const user = await requireUser();
  const settings = user.settings;

  return (
    <div className="max-w-3xl space-y-8">
      <header>
        <p className="eyebrow">Settings</p>
        <h1 className="serif mt-1 text-3xl">How the app reads</h1>
        <p className="mt-2 text-sm text-[var(--ink-soft)]">
          Calculation settings change what the engines produce. Display settings only change presentation.
        </p>
      </header>

      {saved ? <p className="text-sm text-[var(--gold-deep)]">Settings saved.</p> : null}

      <form action={saveSettingsAction} className="space-y-6">
        <div className="panel flex flex-wrap items-center justify-between gap-3 p-4">
          <div>
            <p className="eyebrow">Theme</p>
            <p className="text-sm text-[var(--ink-soft)]">Stored in the browser and in your profile.</p>
          </div>
          <ThemeToggle initial={settings.theme} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {selects.map((field) => (
            <div key={field.name}>
              <label className="label" htmlFor={field.name}>{field.label}</label>
              <select id={field.name} name={field.name} defaultValue={settings[field.name as keyof typeof settings] as string} className="field">
                {field.options.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
              <p className="mt-1 text-xs text-[var(--ink-soft)]">{field.help}</p>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          {toggles.map((toggle) => (
            <label key={toggle.name} className="flex items-start gap-3 rounded-lg border border-[var(--line)] p-3">
              <input
                type="checkbox"
                name={toggle.name}
                defaultChecked={Boolean(settings[toggle.name as keyof typeof settings])}
                className="mt-1 h-4 w-4 accent-[var(--gold)]"
              />
              <span>
                <span className="block text-sm font-medium">{toggle.label}</span>
                <span className="block text-xs text-[var(--ink-soft)]">{toggle.help}</span>
              </span>
            </label>
          ))}
        </div>

        <button type="submit" className="btn-gold">Save settings</button>
      </form>

      <section className="panel p-4 text-xs leading-relaxed text-[var(--ink-soft)]">
        <p className="eyebrow mb-2">Account</p>
        <p>{user.email} · role {user.role} · joined {new Date(user.createdAt).toDateString()}</p>
        <p className="mt-2">All data lives in <code>data/store/db.json</code> on this machine. Delete that file to reset.</p>
      </section>
    </div>
  );
}
