import Link from "next/link";
import { apps } from "@/lib/catalog";

export const metadata = { title: "Apps" };

export default function AppsPage() {
  const live = apps.filter((app) => !app.soon);
  const soon = apps.filter((app) => app.soon);

  return (
    <div className="space-y-8">
      <header>
        <p className="eyebrow">Apps</p>
        <h1 className="serif mt-1 text-3xl">Where the engines run</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--ink-soft)]">
          This installation is the web app. The mobile builds are listed for completeness: nothing here links to a
          third-party APK mirror, and no store listing is claimed that does not exist.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="panel p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="serif text-xl">Web app</p>
              <p className="mt-1 text-sm text-[var(--ink-soft)]">Full workspace: all tools, reports, library and ledger.</p>
            </div>
            <span className="chip chip-gold">You are here</span>
          </div>
          <ul className="mt-4 space-y-1 text-sm text-[var(--ink-soft)]">
            <li>· 27 calculator tools with printed rule sets</li>
            <li>· 34 written reports generated from the chart</li>
            <li>· 800-entry library with personal notes</li>
          </ul>
          <div className="mt-4 flex gap-2">
            <Link href="/app/tools" className="btn-gold">Open tools</Link>
            <Link href="/app/reports" className="btn-ghost">Reports</Link>
          </div>
        </div>

        {live
          .filter((app) => app.name.toLowerCase() !== "web app")
          .map((app, index) => (
            <div key={`${app.name}-${index}`} className="panel p-5">
              <p className="serif text-xl">{app.name}</p>
              <p className="mt-1 text-sm text-[var(--ink-soft)]">{app.tagline ?? app.description ?? "Listed in the product catalogue."}</p>
              <p className="mt-3 text-xs text-[var(--ink-soft)]">
                No installable build is served from this machine. Use the web app, which runs the same engines.
              </p>
            </div>
          ))}
      </div>

      {soon.length ? (
        <section>
          <h2 className="serif text-xl">Announced</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {soon.map((app, index) => (
              <div key={`${app.name}-${index}`} className="panel p-4">
                <p className="text-sm font-medium">{app.name}</p>
                <p className="mt-1 text-xs text-[var(--ink-soft)]">{app.tagline ?? app.description ?? "Not released."}</p>
                <span className="chip mt-2">Soon</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="panel p-5">
        <p className="eyebrow mb-2">Honest note</p>
        <p className="text-sm leading-relaxed text-[var(--ink-soft)]">
          An Android or iOS build would need a separate release pipeline and a signed package. Rather than link to an
          unofficial mirror, this project keeps the web app as the single supported client — the tool forms work on a
          phone browser, and the markup is responsive rather than a wrapped WebView claim.
        </p>
      </section>
    </div>
  );
}
