import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { fmtDate, fmtTime, titleCase } from "@/lib/format";
import { WEATHER_CITIES, cityBySlug, spiritualWeather } from "@/lib/weather";
import { nakshatra } from "@/lib/astrology/nakshatra";
import { placeByName } from "@/lib/forecast";

type Props = { params: Promise<{ city: string }> };

export const dynamicParams = true;
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props) {
  const { city } = await params;
  const name = cityBySlug(city);
  return { title: name ? `Spiritual weather · ${name.split(",")[0]}` : "Spiritual weather" };
}

export default async function CityWeatherPage({ params }: Props) {
  const { city } = await params;
  const name = cityBySlug(city);
  if (!name) notFound();

  const weather = spiritualWeather(name);
  const tz = placeByName(name).timeZone;
  const star = nakshatra(weather.nakshatraNumber);

  return (
    <>
      <SiteHeader />
      <main className="wrap py-12">
        <nav className="text-xs text-[var(--ink-soft)]">
          <Link href="/spiritual-weather">Spiritual weather</Link> <span>/</span> <span>{name.split(",")[0]}</span>
        </nav>

        <header className="mt-3 max-w-2xl">
          <p className="eyebrow">{fmtDate(weather.date)} · {weather.weekday}</p>
          <h1 className="serif mt-2 text-4xl leading-tight">{name}</h1>
          <p className="mt-2 text-base text-[var(--ink-soft)]">{weather.tone}</p>
        </header>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-8">
            <section className="grid gap-3 sm:grid-cols-2">
              <div className="panel p-4">
                <p className="eyebrow">Tithi</p>
                <p className="serif mt-1 text-lg">{weather.tithi}</p>
                <p className="text-xs text-[var(--ink-soft)]">{weather.paksha} paksha</p>
              </div>
              <div className="panel p-4">
                <p className="eyebrow">Nakshatra</p>
                <p className="serif mt-1 text-lg">{weather.nakshatra}</p>
                <p className="text-xs text-[var(--ink-soft)]">{star.deity} · {star.lord}</p>
              </div>
              <div className="panel p-4">
                <p className="eyebrow">Yoga · Karana</p>
                <p className="serif mt-1 text-lg">{weather.yoga}</p>
                <p className="text-xs text-[var(--ink-soft)]">{weather.karana}</p>
              </div>
              <div className="panel p-4">
                <p className="eyebrow">Moon sign</p>
                <p className="serif mt-1 text-lg">{weather.moonSign}</p>
                <p className="text-xs text-[var(--ink-soft)]">Sunrise {weather.sunrise ? fmtTime(weather.sunrise, tz) : "—"} · Sunset {weather.sunset ? fmtTime(weather.sunset, tz) : "—"}</p>
              </div>
            </section>

            <section>
              <h2 className="serif text-2xl">Windows</h2>
              <div className="mt-3 overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr><th>Quality</th><th>Segment</th><th>From</th><th>To</th></tr>
                  </thead>
                  <tbody>
                    {weather.goodWindows.map((window) => (
                      <tr key={`g-${window.name}-${window.start}`}>
                        <td className="text-[var(--gold-deep)]">Good</td>
                        <td className="font-medium">{window.name}</td>
                        <td className="whitespace-nowrap">{fmtTime(window.start, tz)}</td>
                        <td className="whitespace-nowrap">{fmtTime(window.end, tz)}</td>
                      </tr>
                    ))}
                    {weather.avoidWindows.map((window) => (
                      <tr key={`a-${window.name}-${window.start}`}>
                        <td className="text-[var(--destructive)]">Avoid</td>
                        <td className="font-medium">{window.name}</td>
                        <td className="whitespace-nowrap">{fmtTime(window.start, tz)}</td>
                        <td className="whitespace-nowrap">{fmtTime(window.end, tz)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h2 className="serif text-2xl">Hora · planetary hours</h2>
              <div className="mt-3 overflow-x-auto">
                <table className="data-table">
                  <thead><tr><th>Part</th><th>Lord</th><th>From</th><th>To</th></tr></thead>
                  <tbody>
                    {weather.hora.map((part) => (
                      <tr key={`${part.part}-${part.start}`}>
                        <td className="font-medium">{part.part}</td>
                        <td>{part.lord}</td>
                        <td className="whitespace-nowrap">{fmtTime(part.start, tz)}</td>
                        <td className="whitespace-nowrap">{fmtTime(part.end, tz)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h2 className="serif text-2xl">Reading the day</h2>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed">
                {weather.guidance.map((line) => <li key={line}>· {line}</li>)}
              </ul>
            </section>
          </div>

          <aside className="space-y-4">
            <div className="panel p-5">
              <p className="eyebrow">Rahu Kaal</p>
              <p className="serif mt-1 text-xl">
                {weather.rahuKaal ? `${fmtTime(weather.rahuKaal.start, tz)} – ${fmtTime(weather.rahuKaal.end, tz)}` : "—"}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[var(--ink-soft)]">
                One-eighth of the daylight, assigned by weekday. Used for maintenance, avoided for beginnings.
              </p>
            </div>
            <div className="panel p-5">
              <p className="eyebrow">Abhijit</p>
              <p className="serif mt-1 text-xl">
                {weather.abhijit ? `${fmtTime(weather.abhijit.start, tz)} – ${fmtTime(weather.abhijit.end, tz)}` : "Outside daylight"}
              </p>
              <p className="mt-2 text-xs text-[var(--ink-soft)]">The eighth muhurta, traditionally free of dosha.</p>
            </div>
            <div className="panel p-4">
              <p className="eyebrow mb-2">Other cities</p>
              <ul className="space-y-1.5 text-sm">
                {WEATHER_CITIES.filter((item) => item.slug !== city).slice(0, 8).map((item) => (
                  <li key={item.slug}>
                    <Link href={`/spiritual-weather/${item.slug}`} className="text-[var(--ink-soft)] hover:text-[var(--ink)]">
                      {titleCase(item.slug.replace(/-/g, " "))}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <Link href="/app/tools/daycast" className="btn-gold w-full">Your own day cast</Link>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
