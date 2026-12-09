// Golden-vector check against the published public sample report
// "VR Full Chart Report" (2 Oct 1980, 14:40, Mumbai). Their own printed values
// are used as the expected result for D1 positions, D1 ascendant, houses,
// nakshatra/pada and the D9 lagna.
import { calculateChart } from "../src/lib/astrology/chart-engine.ts";

const profile = {
  id: "golden",
  name: "VedaJyoti (Demo)",
  dateOfBirth: "1980-10-02",
  timeOfBirth: "14:40:00",
  place: {
    name: "Mumbai, India",
    latitude: 19.0959,
    longitude: 72.8403,
    timeZone: "Asia/Kolkata",
  },
};

const expected = {
  Sun: { sign: 6, degree: 15 + 45 / 60 + 1 / 3600, nakshatra: 13, pada: 2 },
  Moon: { sign: 4, degree: 0 + 43 / 60 + 5 / 3600, nakshatra: 7, pada: 4 },
  Mars: { sign: 7, degree: 29 + 27 / 60 + 22 / 3600, nakshatra: 16, pada: 3 },
  Mercury: { sign: 7, degree: 9 + 26 / 60 + 20 / 3600, nakshatra: 15, pada: 1 },
  Jupiter: { sign: 6, degree: 1 + 16 / 60 + 12 / 3600, nakshatra: 12, pada: 2 },
  Venus: { sign: 5, degree: 3 + 28 / 60 + 19 / 3600, nakshatra: 10, pada: 2 },
  Saturn: { sign: 6, degree: 7 + 46 / 60 + 48 / 3600, nakshatra: 12, pada: 4 },
  Rahu: { sign: 4, degree: 23 + 44 / 60 + 33 / 3600, nakshatra: 9, pada: 3 },
  Ketu: { sign: 10, degree: 23 + 44 / 60 + 33 / 3600, nakshatra: 23, pada: 1 },
};

const expectedAsc = { sign: 10, degree: 8 + 38 / 60 + 2 / 3600, nakshatra: 21 };
const expectedNavamsaLagna = 12; // Pisces

const chart = calculateChart({ profile, ayanamsa: "vikas" });
let failures = 0;
const near = (a, b, tolerance) => Math.abs(a - b) <= tolerance;

for (const [planet, want] of Object.entries(expected)) {
  const got = chart.positions.find((position) => position.planet === planet);
  const ok =
    got &&
    got.sign === want.sign &&
    near(got.degree, want.degree, 0.01) &&
    got.nakshatra === want.nakshatra &&
    got.pada === want.pada;
  if (!ok) failures += 1;
  console.log(
    `${ok ? "PASS" : "FAIL"} ${planet.padEnd(8)} sign ${got?.sign}/${want.sign} ` +
      `deg ${got?.degree.toFixed(4)}/${want.degree.toFixed(4)} ` +
      `nak ${got?.nakshatra}/${want.nakshatra} pada ${got?.pada}/${want.pada}`,
  );
}

const ascOk =
  chart.ascendantSign === expectedAsc.sign &&
  near(chart.ascendantDegree, expectedAsc.degree, 0.01) &&
  chart.ascendantNakshatra === expectedAsc.nakshatra;
if (!ascOk) failures += 1;
console.log(
  `${ascOk ? "PASS" : "FAIL"} Ascendant sign ${chart.ascendantSign}/${expectedAsc.sign} ` +
    `deg ${chart.ascendantDegree.toFixed(4)}/${expectedAsc.degree.toFixed(4)} ` +
    `nak ${chart.ascendantNakshatra}/${expectedAsc.nakshatra}`,
);

const navOk = chart.navamsaLagna === expectedNavamsaLagna;
if (!navOk) failures += 1;
console.log(`${navOk ? "PASS" : "FAIL"} Navamsa lagna ${chart.navamsaLagna}/${expectedNavamsaLagna}`);

// Sun in Virgo is the 9th whole-sign house from a Capricorn ascendant.
const sunHouseOk = chart.positions.find((p) => p.planet === "Sun")?.house === 9;
if (!sunHouseOk) failures += 1;
console.log(`${sunHouseOk ? "PASS" : "FAIL"} Sun whole-sign house`);

// Moon at Cancer 0°43' should be Punarvasu pada 4 and the 7th from Capricorn.
const moon = chart.positions.find((p) => p.planet === "Moon");
const moonOk = moon?.house === 7 && moon?.dignity === "Own sign";
if (!moonOk) failures += 1;
console.log(`${moonOk ? "PASS" : "FAIL"} Moon house ${moon?.house}/7 dignity ${moon?.dignity}`);

console.log(`\n${failures === 0 ? "ALL CHART GOLDEN VECTORS PASS" : failures + " FAILURES"}`);
process.exitCode = failures === 0 ? 0 : 1;
