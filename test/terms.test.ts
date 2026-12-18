import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { solarTerms, SOLAR_TERMS, toJdn, fromJdn } from "../src/index.ts";

const hko = JSON.parse(readFileSync(new URL("../data/hko-solar-terms.json", import.meta.url), "utf8")) as Record<
  string,
  [string, number][]
>;

/**
 * The 8 solar-term dates that differ from the Hong Kong Observatory table; each instant is within 30 minutes of midnight (docs/differences.md).
 * - 1909–1913: this library uses the Beijing meridian (116°25′ E) of the pre-1929 Chinese calendar. The HKO table gives some of these
 *   terms in UTC+8 (1909, 1911, 1912 小寒 and 寒露) and two that UTC+8 does not explain either (1912 小雪, 1913 秋分).
 * - 1979 大寒: 4 seconds before midnight (computed); the table has the next day.
 * - 2084 春分: 32 seconds after midnight (computed); HKO lists it as a near-midnight case.
 */
const KNOWN_EDGE = new Set<string>([
  "1909-1-21 大寒",
  "1911-5-7 立夏",
  "1912-1-7 小寒",
  "1912-10-9 寒露",
  "1912-11-23 小雪",
  "1913-9-24 秋分",
  "1979-1-21 大寒",
  "2084-3-19 春分",
]);

test("solar term dates equal the Hong Kong Observatory table 1901–2100, except the known near-midnight cases", () => {
  const mismatches: string[] = [];
  let count = 0;
  for (const [yearText, rows] of Object.entries(hko)) {
    const year = Number(yearText);
    const ours = new Map(solarTerms(year, "CN").map((t) => [t.names.zh, toJdn(t.date.year, t.date.month, t.date.day)]));
    for (const [name, jdn] of rows) {
      const zh = SOLAR_TERMS.find((n) => n.hanja === name || n.zh === name)?.zh ?? name;
      const got = ours.get(zh);
      count++;
      if (got !== jdn) {
        const d = fromJdn(jdn);
        mismatches.push(`${d.year}-${d.month}-${d.day} ${name}`);
      }
    }
  }
  assert.ok(count >= 4800, String(count));
  assert.deepEqual(mismatches.filter((m) => !KNOWN_EDGE.has(m)), []);
});
