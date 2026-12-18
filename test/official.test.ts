/**
 * Day-by-day comparison with official almanacs — Korea (KASI) 1000–2050, China (6tail 1000–1900, Hong Kong Observatory 1901–2099).
 * Sources: data/README.md.
 */
import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { jdnToLunar, lunarToJdn, type Country } from "../src/index.ts";
import { unpackYear, type PackedYear } from "../src/calendar/year.ts";

const load = (name: string): Record<string, PackedYear> =>
  JSON.parse(readFileSync(new URL(`../data/${name}`, import.meta.url), "utf8")) as Record<string, PackedYear>;

function compareEveryDay(country: Country, data: Record<string, PackedYear>): number {
  let days = 0;
  for (const [yearText, packed] of Object.entries(data)) {
    const year = Number(yearText);
    for (const m of unpackYear(year, packed).months) {
      for (let day = 1; day <= m.days; day++) {
        const jdn = m.startJdn + day - 1;
        const expected = { year, month: m.month, day, leap: m.leap };
        assert.deepEqual(jdnToLunar(jdn, country), expected, `${country} JDN ${jdn}`);
        assert.equal(lunarToJdn(expected, country), jdn);
        days++;
      }
    }
  }
  return days;
}

test("Korea — every day of 1000–2050 equals the KASI table", () => {
  const days = compareEveryDay("KR", load("official-kr.json"));
  assert.ok(days > 380_000);
});

test("China — every day of 1000–2099 equals 6tail (to 1900) and the Hong Kong Observatory (from 1901)", () => {
  const days = compareEveryDay("CN", load("official-cn.json"));
  assert.ok(days > 400_000);
});
