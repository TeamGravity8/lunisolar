import { OFFICIAL_CN, OFFICIAL_KR } from "../data/official.ts";
import { fromJdn, isValidSolarDate, toJdn, type SolarDate } from "../julian.ts";
import { computeLunarYear } from "./compute.ts";
import type { Country } from "./countries.ts";
import { unpackYear, type LunarMonthInfo, type LunarYearInfo } from "./year.ts";

/** A lunar date. */
export interface LunarDate {
  readonly year: number;
  readonly month: number;
  readonly day: number;
  /** Whether the month is a leap month */
  readonly leap: boolean;
}

/** Supported lunar years. The astronomy works beyond this range, but it is not tested there (README, "Accuracy"). */
export const MIN_LUNAR_YEAR = 1000;
export const MAX_LUNAR_YEAR = 2200;

/** Last lunar year in which Vietnam followed the Chinese calendar; from 1967-08-08 it was computed for UTC+7. */
const VN_FOLLOWS_CN_UNTIL = 1966;

const cache = new Map<string, LunarYearInfo>();

function assertCountry(country: Country): void {
  if (country !== "KR" && country !== "CN" && country !== "VN") {
    throw new TypeError(`country must be "KR", "CN" or "VN": ${String(country)}`);
  }
}

function assertYear(year: number): void {
  if (!Number.isInteger(year) || year < MIN_LUNAR_YEAR || year > MAX_LUNAR_YEAR) {
    throw new RangeError(`lunar year must be an integer in ${MIN_LUNAR_YEAR}–${MAX_LUNAR_YEAR}: ${year}`);
  }
}

function loadYear(country: Country, year: number): LunarYearInfo {
  if (country === "KR") {
    const packed = OFFICIAL_KR[year];
    return packed ? unpackYear(year, packed) : computeLunarYear("KR", year);
  }
  if (country === "VN" && year <= VN_FOLLOWS_CN_UNTIL) return lunarYear(year, "CN");
  if (country === "CN") {
    const packed = OFFICIAL_CN[year];
    if (packed) return unpackYear(year, packed);
  }
  return computeLunarYear(country, year);
}

/**
 * The months of a lunar year in a country, in order (a leap month follows the regular month of the same number).
 * Years with an official almanac that differs from the astronomy use the almanac; other years are computed.
 */
export function lunarYear(year: number, country: Country): LunarYearInfo {
  assertCountry(country);
  assertYear(year);
  const key = `${country}:${year}`;
  let info = cache.get(key);
  if (!info) {
    info = loadYear(country, year);
    cache.set(key, info);
  }
  return info;
}

function monthContaining(jdn: number, country: Country, yearGuess: number): LunarMonthInfo {
  // The Gregorian year can be one past the lunar year (January of the year after), so keep the guess within range.
  let year = Math.min(Math.max(yearGuess, MIN_LUNAR_YEAR), MAX_LUNAR_YEAR);
  for (let tries = 0; tries < 3; tries++) {
    const months = lunarYear(year, country).months;
    const first = months[0];
    const last = months[months.length - 1];
    if (!first || !last) break;
    if (jdn < first.startJdn) {
      year -= 1;
      continue;
    }
    if (jdn >= last.startJdn + last.days) {
      year += 1;
      continue;
    }
    for (let i = months.length - 1; i >= 0; i--) {
      const m = months[i];
      if (m && jdn >= m.startJdn) return m;
    }
  }
  throw new RangeError("date out of range");
}

function solarJdn(date: SolarDate): number {
  if (!isValidSolarDate(date)) {
    throw new RangeError(`not a valid solar date: ${date.year}-${date.month}-${date.day}`);
  }
  return toJdn(date.year, date.month, date.day);
}

function checkSolarRange(jdn: number, country: Country): void {
  const first = lunarYear(MIN_LUNAR_YEAR, country).months[0];
  const lastMonths = lunarYear(MAX_LUNAR_YEAR, country).months;
  const last = lastMonths[lastMonths.length - 1];
  if (!first || !last || jdn < first.startJdn || jdn >= last.startJdn + last.days) {
    throw new RangeError(`only solar dates within lunar years ${MIN_LUNAR_YEAR}–${MAX_LUNAR_YEAR} are supported`);
  }
}

/** Julian Day Number → lunar date. */
export function jdnToLunar(jdn: number, country: Country): LunarDate {
  assertCountry(country);
  checkSolarRange(jdn, country);
  const month = monthContaining(jdn, country, fromJdn(jdn).year);
  return { year: month.year, month: month.month, day: jdn - month.startJdn + 1, leap: month.leap };
}

/** Solar → lunar. */
export function solarToLunar(date: SolarDate, country: Country): LunarDate {
  return jdnToLunar(solarJdn(date), country);
}

function findMonth(date: LunarDate, country: Country): LunarMonthInfo | undefined {
  return lunarYear(date.year, country).months.find((m) => m.month === date.month && m.leap === date.leap);
}

/** Whether a lunar date exists in the country's calendar — including whether that leap month exists and has a 30th day. */
export function isValidLunarDate(date: LunarDate, country: Country): boolean {
  if (!Number.isInteger(date.year) || date.year < MIN_LUNAR_YEAR || date.year > MAX_LUNAR_YEAR) return false;
  if (!Number.isInteger(date.month) || !Number.isInteger(date.day) || date.day < 1) return false;
  const month = findMonth(date, country);
  return month !== undefined && date.day <= month.days;
}

/** Lunar date → Julian Day Number. */
export function lunarToJdn(date: LunarDate, country: Country): number {
  assertCountry(country);
  assertYear(date.year);
  const month = findMonth(date, country);
  if (!month) {
    throw new RangeError(
      `${date.year} has no ${date.leap ? "leap " : ""}month ${date.month}`,
    );
  }
  if (!Number.isInteger(date.day) || date.day < 1 || date.day > month.days) {
    throw new RangeError(`${date.leap ? "leap " : ""}month ${date.month} of ${date.year} has ${month.days} days: ${date.day}`);
  }
  return month.startJdn + date.day - 1;
}

/** Lunar → solar. */
export function lunarToSolar(date: LunarDate, country: Country): SolarDate {
  return fromJdn(lunarToJdn(date, country));
}

/** The leap month number of a year (0 if none). */
export function leapMonthOf(year: number, country: Country): number {
  return lunarYear(year, country).months.find((m) => m.leap)?.month ?? 0;
}
