import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MAX_LUNAR_YEAR,
  MIN_LUNAR_YEAR,
  dayInfo,
  lunarYear,
  isValidLunarDate,
  lunarToSolar,
  monthInfo,
  solarTerms,
  solarToLunar,
  type Country,
} from "../src/index.ts";

test("nonexistent lunar dates throw RangeError — a leap month not in that year, day 30 of a 29-day month", () => {
  assert.throws(() => lunarToSolar({ year: 2024, month: 3, day: 1, leap: true }, "KR"), RangeError);
  assert.throws(() => lunarToSolar({ year: 2024, month: 1, day: 30, leap: false }, "KR"), RangeError);
  assert.equal(isValidLunarDate({ year: 2023, month: 2, day: 29, leap: true }, "KR"), true);
  assert.equal(isValidLunarDate({ year: 2023, month: 2, day: 30, leap: true }, "KR"), false);
});

test("the first and last supported days convert both ways in every country", () => {
  for (const country of ["KR", "CN", "VN"] as const) {
    const first = { year: MIN_LUNAR_YEAR, month: 1, day: 1, leap: false };
    assert.deepEqual(solarToLunar(lunarToSolar(first, country), country), first, country);
    const lastMonth = lunarYear(MAX_LUNAR_YEAR, country).months.at(-1);
    assert.ok(lastMonth);
    const last = { year: MAX_LUNAR_YEAR, month: lastMonth.month, day: lastMonth.days, leap: lastMonth.leap };
    const solar = lunarToSolar(last, country);
    assert.equal(solar.year, MAX_LUNAR_YEAR + 1, country);
    assert.deepEqual(solarToLunar(solar, country), last, country);
    assert.ok(dayInfo(solar, country).lunar.year === MAX_LUNAR_YEAR);
  }
});

test("range and input checks", () => {
  assert.throws(() => solarToLunar({ year: 999, month: 6, day: 1 }, "KR"), RangeError);
  assert.throws(() => solarToLunar({ year: 2024, month: 2, day: 30 }, "KR"), RangeError);
  assert.throws(() => solarToLunar({ year: 2024, month: 2, day: 1 }, "JP" as Country), TypeError);
});

test("manseryeok day — 2024-02-10 is New Year, 甲辰 year, 丙寅 month, 甲辰 day, Saturday", () => {
  const d = dayInfo({ year: 2024, month: 2, day: 10 }, "KR");
  assert.deepEqual(d.lunar, { year: 2024, month: 1, day: 1, leap: false });
  assert.equal(d.weekday, 6);
  assert.equal(d.ganzhi.year.names.stem.ko + d.ganzhi.year.names.branch.ko, "갑진");
  assert.equal(d.ganzhi.month.names.stem.ko + d.ganzhi.month.names.branch.ko, "병인");
  assert.equal(d.ganzhi.day.names.stem.ko + d.ganzhi.day.names.branch.ko, "갑진");
  assert.equal(d.solarTerm, null);
});

test("manseryeok — a day with a sectional term carries it and already shows the new month", () => {
  const d = dayInfo({ year: 2024, month: 2, day: 4 }, "KR");
  assert.equal(d.solarTerm?.names.ko, "입춘");
  assert.equal(d.solarTerm?.hour, 17);
  assert.equal(d.ganzhi.year.names.stem.hanja + d.ganzhi.year.names.branch.hanja, "甲辰");
  assert.equal(d.ganzhi.month.names.stem.hanja + d.ganzhi.month.names.branch.hanja, "丙寅");
  assert.equal(monthInfo(2024, 2, "KR").length, 29);
});

test("solar terms — 24 per year, in order from 小寒 to 冬至", () => {
  const terms = solarTerms(2025, "VN");
  assert.equal(terms.length, 24);
  assert.equal(terms[0]?.names.vi, "Tiểu hàn");
  assert.equal(terms[23]?.names.vi, "Đông chí");
  for (let i = 1; i < terms.length; i++) assert.ok((terms[i]?.time ?? 0) > (terms[i - 1]?.time ?? 0));
});
