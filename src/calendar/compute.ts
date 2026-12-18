import { decimalYear, deltaTSeconds } from "../astro/deltat.ts";
import { lunationNear, newMoon, sunAtLongitude } from "../astro/events.ts";
import { toJdn } from "../julian.ts";
import { calendarOffsetHours, type Country } from "./countries.ts";
import type { LunarMonthInfo, LunarYearInfo } from "./year.ts";

const D2R = Math.PI / 180;

/** Instant (JDE, TT) → Julian date (UT). */
export function jdeToUt(jde: number): number {
  return jde - deltaTSeconds(decimalYear(jde)) / 86400;
}

/** JDN of the day on which an instant (JDE) falls in the country's calendar time. */
export function localJdn(country: Country, jde: number): number {
  const ut = jdeToUt(jde);
  return Math.floor(ut + calendarOffsetHours(country, ut) / 24 + 0.5);
}

const newMoonCache = new Map<number, number>();
function newMoonJde(k: number): number {
  let v = newMoonCache.get(k);
  if (v === undefined) {
    v = newMoon(k);
    newMoonCache.set(k, v);
  }
  return v;
}

/** Instant (JDE) of the December solstice (solar longitude 270°) of a Gregorian year. */
const solsticeCache = new Map<number, number>();
export function winterSolsticeJde(year: number): number {
  let v = solsticeCache.get(year);
  if (v === undefined) {
    v = sunAtLongitude(270 * D2R, toJdn(year, 12, 21));
    solsticeCache.set(year, v);
  }
  return v;
}

/** Lunation number of the month containing a day: the last new moon whose date is on or before it. */
function lunationContaining(country: Country, jdn: number): number {
  let k = lunationNear(jdn);
  while (localJdn(country, newMoonJde(k)) > jdn) k -= 1;
  while (localJdn(country, newMoonJde(k + 1)) <= jdn) k += 1;
  return k;
}

interface SpanMonth {
  readonly label: number;
  readonly leap: boolean;
  readonly startJdn: number;
  readonly days: number;
  /** Whether the month belongs to the previous lunar year (months 11 and 12) */
  readonly previousYear: boolean;
}

/**
 * The months of one 歲: from the month containing a December solstice (month 11) up to the month containing the next one.
 * If there are 13 new moons in between, the first month without a principal term (solar longitude a multiple of 30°)
 * is the leap month (the 無中置閏 rule used since the 1645 reform).
 */
function computeSpan(country: Country, endYear: number): SpanMonth[] {
  const s1 = localJdn(country, winterSolsticeJde(endYear - 1));
  const s2 = localJdn(country, winterSolsticeJde(endYear));
  const k1 = lunationContaining(country, s1);
  const k2 = lunationContaining(country, s2);
  const starts: number[] = [];
  for (let k = k1; k <= k2; k++) starts.push(localJdn(country, newMoonJde(k)));
  const count = k2 - k1;

  let leapIndex = -1;
  if (count === 13) {
    // Dates of the principal terms, from the one after the solstice (大寒, 300°) to the next solstice.
    const principal: number[] = [];
    let guess = winterSolsticeJde(endYear - 1);
    for (let j = 1; j <= 12; j++) {
      guess += 30.4;
      const jde = sunAtLongitude(((270 + 30 * j) % 360) * D2R, guess);
      guess = jde;
      principal.push(localJdn(country, jde));
    }
    for (let i = 1; i < count; i++) {
      const from = starts[i] ?? 0;
      const to = starts[i + 1] ?? 0;
      if (!principal.some((d) => d >= from && d < to)) {
        leapIndex = i;
        break;
      }
    }
  }

  const months: SpanMonth[] = [];
  let label = 11;
  let previousYear = true;
  for (let i = 0; i < count; i++) {
    const leap = i === leapIndex;
    if (i > 0 && !leap) label = label === 12 ? 1 : label + 1;
    if (label === 1 && !leap) previousYear = false;
    const startJdn = starts[i] ?? 0;
    months.push({ label, leap, startJdn, days: (starts[i + 1] ?? 0) - startJdn, previousYear });
  }
  return months;
}

const spanCache = new Map<string, SpanMonth[]>();
function span(country: Country, endYear: number): SpanMonth[] {
  const key = `${country}:${endYear}`;
  let v = spanCache.get(key);
  if (!v) {
    v = computeSpan(country, endYear);
    spanCache.set(key, v);
  }
  return v;
}

/** A country's lunar year from astronomy alone (before applying official almanacs). */
export function computeLunarYear(country: Country, year: number): LunarYearInfo {
  const months: LunarMonthInfo[] = [];
  for (const m of span(country, year)) {
    if (!m.previousYear) months.push({ year, month: m.label, leap: m.leap, startJdn: m.startJdn, days: m.days });
  }
  for (const m of span(country, year + 1)) {
    if (m.previousYear) months.push({ year, month: m.label, leap: m.leap, startJdn: m.startJdn, days: m.days });
  }
  return { year, months };
}
