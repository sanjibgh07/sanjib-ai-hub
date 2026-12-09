// Golden-vector check against the public worked example:
// Friday 17 August 2007, Mumbai, Crow native, waxing half.
// Published strengths for the ten personal windows, sunrise to sunrise.
import assert from "node:assert/strict";
import { calculateMuhuratDay, scanMuhurat } from "../src/lib/astrology/muhurat.ts";

const place = { name: "Mumbai", latitude: 19.076, longitude: 72.8777, timeZone: "Asia/Kolkata" };
const expected = [0.045, 0.72, 0.405, 1.125, 0.18, 0.315, 0.14, 0.56, 0.875, 0.035];

const day = calculateMuhuratDay("2007-08-17", place, { birthNakshatra: 14 });
assert.equal(day.paksha, "waxing");
assert.equal(day.dyingBird, "Owl");
assert.equal(day.rulingBird, "Cock");
assert.equal(day.nightRulingBird, "Vulture");
assert.deepEqual(day.pakshi.map((w) => w.strength), expected);
assert.equal(day.pakshi.length, 10);
assert.equal(day.windows.length, 15);
assert.equal(day.inauspicious.length, 3);
assert.ok(day.hora.length === 12);

const scan = scanMuhurat("marriage", place, "2026-12-09", undefined, 30);
assert.ok(Array.isArray(scan.candidates));
assert.ok(scan.daysScanned === 30 || scan.daysScanned === 365);

console.log("PASS: Pancha Pakshi golden vector and Muhurat scan shape");
