import { test } from "node:test";
import assert from "node:assert/strict";
import { COUNTRIES, MAX_LUNAR_YEAR, MIN_LUNAR_YEAR, lunarYear } from "../src/index.ts";

test("every country and year — months are contiguous, 12 or 13 per year, at most one leap month, 29 or 30 days, numbered in order", () => {
  for (const country of COUNTRIES) {
    let previousEnd: number | null = null;
    for (let year = MIN_LUNAR_YEAR; year <= MAX_LUNAR_YEAR; year++) {
      const { months } = lunarYear(year, country);
      assert.ok(months.length === 12 || months.length === 13, `${country} ${year}: ${months.length} months`);
      assert.equal(months.filter((m) => m.leap).length, months.length - 12, `${country} ${year}: leap months`);
      let expected = 1;
      for (const [i, m] of months.entries()) {
        assert.ok(m.days === 29 || m.days === 30, `${country} ${year}/${m.month}: ${m.days} days`);
        if (m.leap) assert.equal(m.month, expected - 1, `${country} ${year}: leap month number`);
        else assert.equal(m.month, expected++, `${country} ${year}: month number`);
        const prev = months[i - 1];
        if (prev) assert.equal(m.startJdn, prev.startJdn + prev.days, `${country} ${year}: gap between months`);
      }
      const first = months[0];
      const last = months[months.length - 1];
      assert.ok(first && last);
      if (previousEnd !== null) assert.equal(first.startJdn, previousEnd, `${country} ${year}: gap between years`);
      previousEnd = last.startJdn + last.days;
    }
  }
});
