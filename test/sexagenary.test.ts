import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { dayGanzhi, fourPillars, ganzhi, ganzhiOf, toJdn, yearGanzhi, zodiacOf, type Ganzhi } from "../src/index.ts";

const text = (g: Ganzhi) => g.names.stem.hanja + g.names.branch.hanja;

test("sexagenary cycle — 甲子 (0), 癸亥 (59), index ↔ stem and branch", () => {
  assert.equal(text(ganzhi(0)), "甲子");
  assert.equal(text(ganzhi(59)), "癸亥");
  assert.equal(text(ganzhi(60)), "甲子");
  for (let i = 0; i < 60; i++) {
    const g = ganzhi(i);
    assert.equal(ganzhiOf(g.stem, g.branch).index, i);
  }
  assert.throws(() => ganzhiOf(0, 1), RangeError);
});

test("day pillar — 1946-02-02 = 丁未 (KASI reference), 2000-01-01 = 戊午", () => {
  assert.equal(text(dayGanzhi(toJdn(1946, 2, 2))), "丁未");
  assert.equal(text(dayGanzhi(toJdn(2000, 1, 1))), "戊午");
});

test("year stem-branch and zodiac — 1984 甲子 rat, 2024 甲辰 dragon", () => {
  assert.equal(text(yearGanzhi(1984)), "甲子");
  assert.equal(text(yearGanzhi(2024)), "甲辰");
  assert.equal(zodiacOf(2024).ko, "용");
  assert.equal(zodiacOf(2023).vi, "Mèo");
});

test("four pillars — the year changes at the instant of 立春 (2024: 17:27 KST)", () => {
  const before = fourPillars({ year: 2024, month: 2, day: 4, hour: 17, minute: 26 }, "KR");
  const after = fourPillars({ year: 2024, month: 2, day: 4, hour: 17, minute: 28 }, "KR");
  assert.equal(text(before.year), "癸卯");
  assert.equal(text(before.month), "乙丑");
  assert.equal(text(after.year), "甲辰");
  assert.equal(text(after.month), "丙寅");
});

test("four pillars — 23:00–24:00: by default the day stays and the hour is the next day's 子 hour; \"zi\" also advances the day", () => {
  const night = fourPillars({ year: 2024, month: 2, day: 4, hour: 23, minute: 30 }, "KR");
  const zi = fourPillars({ year: 2024, month: 2, day: 4, hour: 23, minute: 30 }, "KR", { dayBoundary: "zi" });
  assert.equal(text(night.day), "戊戌");
  assert.equal(text(night.hour), "甲子"); // 子 hour of 己亥 day — 甲/己 days start with 甲子
  assert.equal(text(zi.day), "己亥");
  assert.equal(text(zi.hour), "甲子");
});

/**
 * Compared with the eight characters of 6tail/lunar-javascript (MIT) — 3000 random times in 1901–2099 (UTC+8),
 * excluding ±10 minutes around sectional terms. Data: data/pillars-cn-sample.json.
 */
test("four pillars equal lunar-javascript for 3000 sample times", () => {
  const rows = JSON.parse(readFileSync(new URL("../data/pillars-cn-sample.json", import.meta.url), "utf8")) as [
    number, number, number, number, number, string, string, string, string,
  ][];
  for (const [year, month, day, hour, minute, y, m, d, h] of rows) {
    const p = fourPillars({ year, month, day, hour, minute }, "CN", { utcOffsetMinutes: 480 });
    assert.deepEqual([text(p.year), text(p.month), text(p.day), text(p.hour)], [y, m, d, h], `${year}-${month}-${day} ${hour}:${minute}`);
  }
});
