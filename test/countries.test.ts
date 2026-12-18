/**
 * Days that differ between countries — with different base times (and histories), the same new moon or term falls on different dates.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { leapMonthOf, lunarToSolar, lunarYear, solarToLunar } from "../src/index.ts";

const seol = (year: number, country: "KR" | "CN" | "VN") => lunarToSolar({ year, month: 1, day: 1, leap: false }, country);

test("years in which Korean (UTC+9) and Chinese (UTC+8) New Year differ — KASI's seven past and two future cases (1916: Beijing meridian)", () => {
  const cases: [number, string, string][] = [
    [1916, "1916-02-04", "1916-02-03"],
    [1944, "1944-01-26", "1944-01-25"],
    [1954, "1954-02-04", "1954-02-03"],
    [1958, "1958-02-19", "1958-02-18"],
    [1966, "1966-01-22", "1966-01-21"],
    [1988, "1988-02-18", "1988-02-17"],
    [1997, "1997-02-08", "1997-02-07"],
    [2027, "2027-02-07", "2027-02-06"],
    [2028, "2028-01-27", "2028-01-26"],
  ];
  const iso = (d: { year: number; month: number; day: number }) =>
    `${d.year}-${String(d.month).padStart(2, "0")}-${String(d.day).padStart(2, "0")}`;
  for (const [year, kr, cn] of cases) {
    assert.equal(iso(seol(year, "KR")), kr, `KR ${year}`);
    assert.equal(iso(seol(year, "CN")), cn, `CN ${year}`);
  }
});

test("different leap months — 2012 KR leap 3 / CN leap 4, 2017 KR leap 5 / CN leap 6", () => {
  assert.equal(leapMonthOf(2012, "KR"), 3);
  assert.equal(leapMonthOf(2012, "CN"), 4);
  assert.equal(leapMonthOf(2017, "KR"), 5);
  assert.equal(leapMonthOf(2017, "CN"), 6);
});

test("2033 — leap 11th month in all three countries (the \"2033 problem\")", () => {
  for (const c of ["KR", "CN", "VN"] as const) assert.equal(leapMonthOf(2033, c), 11, c);
});

test("Vietnam — Tết 1968 on 29 January (UTC+7; China 30 January)", () => {
  assert.deepEqual(seol(1968, "VN"), { year: 1968, month: 1, day: 29 });
  assert.deepEqual(seol(1968, "CN"), { year: 1968, month: 1, day: 30 });
});

test("Vietnam — Tết 1985 on 21 January (China 20 February); VN leap 2nd month, CN leap 10th month in 1984", () => {
  assert.deepEqual(seol(1985, "VN"), { year: 1985, month: 1, day: 21 });
  assert.deepEqual(seol(1985, "CN"), { year: 1985, month: 2, day: 20 });
  assert.equal(leapMonthOf(1985, "VN"), 2);
  assert.equal(leapMonthOf(1984, "CN"), 10);
});

test("Vietnam — 21st-century New Years that differ from China (2007, 2030, 2053)", () => {
  assert.deepEqual(seol(2007, "VN"), { year: 2007, month: 2, day: 17 });
  assert.deepEqual(seol(2007, "CN"), { year: 2007, month: 2, day: 18 });
  assert.deepEqual(seol(2030, "VN"), { year: 2030, month: 2, day: 2 });
  assert.deepEqual(seol(2030, "CN"), { year: 2030, month: 2, day: 3 });
  assert.deepEqual(seol(2053, "VN"), { year: 2053, month: 2, day: 18 });
  assert.deepEqual(seol(2053, "CN"), { year: 2053, month: 2, day: 19 });
});

test("Vietnam follows the Chinese calendar up to 1966", () => {
  for (let year = 1000; year <= 1966; year++) {
    assert.deepEqual(lunarYear(year, "VN").months, lunarYear(year, "CN").months, String(year));
  }
});

test("solar ↔ lunar round trips", () => {
  assert.deepEqual(solarToLunar({ year: 2024, month: 2, day: 10 }, "KR"), { year: 2024, month: 1, day: 1, leap: false });
  assert.deepEqual(solarToLunar({ year: 2023, month: 4, day: 20 }, "KR"), { year: 2023, month: 3, day: 1, leap: false });
  assert.deepEqual(lunarToSolar({ year: 2023, month: 2, day: 1, leap: true }, "KR"), { year: 2023, month: 3, day: 22 });
});
