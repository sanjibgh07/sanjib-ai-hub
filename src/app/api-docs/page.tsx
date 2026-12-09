import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { TOOLS } from "@/lib/tools/defs";

export const metadata = {
  title: "API",
  description: "JSON endpoints for chart, panchang, muhurat, dasha, KP and numerology calculations.",
};

const ENDPOINTS: {
  path: string;
  title: string;
  body: string;
  returns: string;
  note: string;
}[] = [
  {
    path: "/api/chart",
    title: "Birth chart",
    body: `{
  "profile": {
    "id": "p1",
    "name": "Demo",
    "dateOfBirth": "1990-01-01",
    "timeOfBirth": "12:00:00",
    "place": {
      "name": "Mumbai, India",
      "latitude": 19.076,
      "longitude": 72.8777,
      "timeZone": "Asia/Kolkata"
    }
  },
  "ayanamsa": "lahiri"
}`,
    returns: "{ chart, methodology } — positions, ascendant, houses, navamsa lagna, panchang-at-birth",
    note: "ayanamsa is one of lahiri, kp, raman.",
  },
  {
    path: "/api/panchang",
    title: "Panchang",
    body: `{
  "date": "2026-12-09",
  "place": {
    "name": "Mumbai, India",
    "latitude": 19.076,
    "longitude": 72.8777,
    "timeZone": "Asia/Kolkata"
  },
  "ayanamsa": "lahiri"
}`,
    returns: "{ panchang, methodology } — tithi, nakshatra, yoga, karana with end times, sunrise, sunset, choghadiya, hora, Rahu/Gulika/Yamaganda, Abhijit",
    note: "Windows are computed from sunrise for that place and date, not from a fixed table.",
  },
  {
    path: "/api/dasha",
    title: "Vimshottari dasha",
    body: `{ "profile": { ... }, "ayanamsa": "lahiri" }`,
    returns: "{ chart, mahadashas, antardashas, sookshmas, methodology }",
    note: "Balance of the first period is carried from the Moon's position at birth.",
  },
  {
    path: "/api/kp",
    title: "KP sub-lords",
    body: `{ "profile": { ... }, "ayanamsa": "kp" }`,
    returns: "{ chart, kp, methodology } — star lord, sub lord, sub-sub lord and position inside the nakshatra for each planet",
    note: "KP practice expects the Krishnamurti ayanamsa; passing lahiri will give different sub-lords.",
  },
  {
    path: "/api/houses",
    title: "Houses",
    body: `{ "profile": { ... }, "ayanamsa": "lahiri" }`,
    returns: "{ chart, houses, methodology } — whole-sign houses with cusps and lord placements",
    note: "Whole-sign by ascendant; no Placidus or Koch cusps are produced.",
  },
  {
    path: "/api/muhurat",
    title: "Muhurat scan",
    body: `{
  "type": "marriage",
  "place": { ... },
  "fromDate": "2026-12-09",
  "days": 60
}`,
    returns: "{ days | candidates, ruleSet, methodology } — scored days with favourable windows",
    note: "Sixteen event types are supported: marriage, engagement, naming, thread-ceremony, mundan, annaprashan, griha-pravesh, property, vehicle, business-opening, job-joining, investment, education, foreign-travel, surgery, court.",
  },
  {
    path: "/api/numerology",
    title: "Numerology",
    body: `{ "dateOfBirth": "1990-01-01", "fullName": "Demo Seeker" }`,
    returns: "{ result, methodology } — moolank, bhagyank, Chaldean name number, Lo Shu grid, arrows, Kua",
    note: "Pythagorean digit reduction with a Chaldean name table, as printed in the library.",
  },
  {
    path: "/api/prashna",
    title: "Prashna",
    body: `{ "question": "Should I accept the offer?", "instant": "2026-12-09T10:30:00Z", "place": { ... } }`,
    returns: "{ question, instant, chart, methodology } — the chart cast for the moment of asking",
    note: "Instant is treated as UTC. Cast once per question; re-asking the same day does not produce a second chart.",
  },
  {
    path: "/api/rectification",
    title: "Birth-time candidates",
    body: `{ "profile": { ... }, "events": [ { "date": "2019-06-01", "type": "career", "confidence": "approximate" } ], "windowMinutes": 30, "stepMinutes": 2 }`,
    returns: "{ candidates, methodology } — candidate times with the chart each produces",
    note: "Returns candidates only. Scoring against event dashas is done in the app's rectification tool.",
  },
  {
    path: "/api/tool/[key]",
    title: "Tool runner",
    body: `POST /api/tool/chart  (cookie session required)\n{ "name": "Demo", "dob": "1990-01-01", "tob": "12:00", "place": "Mumbai, India" }`,
    returns: "{ ok, result: { title, subtitle, meta, blocks }, balance }",
    note: "This is the endpoint the app's own tool forms use. It charges the credit ledger, records history, and refunds on engine failure.",
  },
];

const CURL = `curl -X POST http://localhost:3000/api/panchang \\
  -H "content-type: application/json" \\
  -d '{"date":"2026-12-09","place":{"name":"Mumbai, India","latitude":19.076,"longitude":72.8777,"timeZone":"Asia/Kolkata"},"ayanamsa":"lahiri"}'`;

export default function ApiDocsPage() {
  return (
    <>
      <SiteHeader />
      <main className="wrap py-12">
        <header className="max-w-2xl">
          <p className="eyebrow">API</p>
          <h1 className="serif mt-2 text-4xl leading-tight">The engines, over HTTP</h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-soft)]">
            Every calculator in the app is also a JSON endpoint. No key is required for the calculation routes, because
            they run on this machine — rate limiting is left to the host. The tool runner
            (<code>/api/tool/[key]</code>) is different: it needs a session, because it charges the credit ledger.
          </p>
        </header>

        <section className="mt-8 panel p-5">
          <p className="eyebrow mb-2">Base URL</p>
          <p className="text-sm"><code>http://localhost:3000</code> in development. All routes are POST and accept JSON.</p>
        </section>

        <div className="mt-8 space-y-8">
          {ENDPOINTS.map((endpoint) => (
            <section key={endpoint.path} className="panel p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="serif text-xl">{endpoint.title}</h2>
                <code className="rounded bg-[var(--muted)] px-2 py-1 text-xs">{endpoint.path}</code>
              </div>
              <div className="mt-3 grid gap-4 lg:grid-cols-2">
                <div>
                  <p className="eyebrow mb-1">Request</p>
                  <pre className="overflow-x-auto rounded-lg border border-[var(--line)] bg-[var(--muted)]/50 p-3 text-xs leading-relaxed">
                    <code>{endpoint.body}</code>
                  </pre>
                </div>
                <div>
                  <p className="eyebrow mb-1">Response</p>
                  <p className="text-sm leading-relaxed">{endpoint.returns}</p>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--ink-soft)]">{endpoint.note}</p>
                </div>
              </div>
            </section>
          ))}
        </div>

        <section className="mt-10">
          <h2 className="serif text-2xl">Example</h2>
          <pre className="mt-3 overflow-x-auto rounded-lg border border-[var(--line)] bg-[var(--muted)]/50 p-4 text-xs leading-relaxed">
            <code>{CURL}</code>
          </pre>
          <p className="mt-2 text-xs text-[var(--ink-soft)]">
            Errors return <code>{`{ "error": "..." }`}</code> with a 400 for invalid input and a 500 for an engine failure.
            Response bodies include a <code>methodology</code> string so a stored result can be traced to the rule version
            that produced it.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="serif text-2xl">Tool keys for /api/tool/[key]</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {TOOLS.map((tool) => (
              <Link key={tool.key} href={`/app/tools/${tool.key}`} className="chip">
                {tool.key} · {tool.cost === 0 ? "free" : `${tool.cost} cr`}
              </Link>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-[var(--ink-soft)]">
            The field list for each key is the same one the app renders — see{" "}
            <code>src/lib/tools/defs.ts</code>, which is the single source of truth for the form and the endpoint.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
