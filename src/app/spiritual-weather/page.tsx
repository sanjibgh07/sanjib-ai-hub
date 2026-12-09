import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { fmtDate, fmtTime } from "@/lib/format";
import { WEATHER_CITIES, spiritualWeather } from "@/lib/weather";

export const metadata = {
  title: "Spiritual weather",
  description: "Today's panchang, auspicious windows and Rahu Kaal for fifteen cities, computed locally.",
};

export default function SpiritualWeatherPage() {
  const rows = WEATHER_CITIES.map((city) => ({ city, weather: spiritualWeather(city.name) }));

  return (
    <>
      <SiteHeader />
      <main className="wrap py-12">
        <header className="max-w-2xl">
          <p className="eyebrow">Spiritual weather</p>
          <h1 className="serif mt-2 text-4xl leading-tight">The day, city by city</h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-soft)]">
            Panchang is location-specific: sunrise shifts, and with it every window measured from sunrise. These are
            computed for each city on this server, for {fmtDate(rows[0]?.weather.date)}. Open a city for the full
            choghadiya, hora and Rahu Kaal table.
          </p>
        </header>

        <div className="mt-8 overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>City</th>
                <th>Sunrise</th>
                <th>Tithi</th>
                <th>Nakshatra</th>
                <th>Moon</th>
                <th>Rahu Kaal</th>
                <th>Bandwidth</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ city, weather }) => (
                <tr key={city.slug}>
                  <td className="font-medium">
                    <Link href={`/spiritual-weather/${city.slug}`} className="hover:text-[var(--gold-deep)]">{city.name}</Link>
                  </td>
                  <td className="whitespace-nowrap">{weather.sunrise ? fmtTime(weather.sunrise, "Asia/Kolkata") : "—"}</td>
                  <td>{weather.tithi}</td>
                  <td>{weather.nakshatra}</td>
                  <td>{weather.moonSign}</td>
                  <td className="whitespace-nowrap">
                    {weather.rahuKaal ? `${fmtTime(weather.rahuKaal.start, "Asia/Kolkata")} – ${fmtTime(weather.rahuKaal.end, "Asia/Kolkata")}` : "—"}
                  </td>
                  <td className="whitespace-nowrap">{weather.score}/10</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <section className="mt-10 grid gap-4 md:grid-cols-3">
          <div className="panel p-5">
            <p className="eyebrow">What this is</p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
              Five limbs of the day — tithi, nakshatra, yoga, karana and weekday — plus the derived windows. The point of
              the panchang is not to grade the day but to know what kind of work it carries.
            </p>
          </div>
          <div className="panel p-5">
            <p className="eyebrow">What it is not</p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
              Not a horoscope column. There is no sun-sign text and no generic advice; every line is derived from the
              computed positions for that city and date.
            </p>
          </div>
          <div className="panel p-5">
            <p className="eyebrow">Personally</p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
              A city-day reading ignores your own Moon. For tārā bala against your birth star, run the day cast in the app.
            </p>
            <Link href="/app/tools/daycast" className="btn-gold mt-3 w-full">Personal day cast</Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
