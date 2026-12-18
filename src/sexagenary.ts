import { sunApparentLongitude } from "./astro/sun-moon.ts";
import { decimalYear, deltaTSeconds } from "./astro/deltat.ts";
import { calendarOffsetHours, type Country } from "./calendar/countries.ts";
import { isValidSolarDate, msToJd, toJdn, type SolarDate } from "./julian.ts";
import { BRANCHES, STEMS, ZODIAC, type Names } from "./names.ts";

/** One of the sixty stem-branch pairs — 0 = 甲子 … 59 = 癸亥. */
export interface Ganzhi {
  readonly index: number;
  /** Heavenly stem 0–9 */
  readonly stem: number;
  /** Earthly branch 0–11 */
  readonly branch: number;
  readonly names: { readonly stem: Names; readonly branch: Names };
}

const mod = (a: number, n: number) => ((a % n) + n) % n;

export function ganzhi(index: number): Ganzhi {
  const i = mod(Math.trunc(index), 60);
  const stem = i % 10;
  const branch = i % 12;
  return { index: i, stem, branch, names: { stem: STEMS[stem] as Names, branch: BRANCHES[branch] as Names } };
}

/** Stem and branch → the sexagenary pair. They must have the same parity. */
export function ganzhiOf(stem: number, branch: number): Ganzhi {
  if (mod(stem, 2) !== mod(branch, 2)) throw new RangeError("stem and branch must have the same parity");
  return ganzhi(mod(6 * stem - 5 * branch, 60));
}

/** Day pillar, directly from the JDN (1946-02-02 = 丁未, the reference used by KASI). */
export function dayGanzhi(jdn: number): Ganzhi {
  return ganzhi(mod(jdn + 49, 60));
}

/** Stem-branch of a year number, ignoring 立春 — AD 4 = 甲子. */
export function yearGanzhi(year: number): Ganzhi {
  return ganzhi(mod(year - 4, 60));
}

/** Zodiac animal of a year number. */
export function zodiacOf(year: number): Names {
  return ZODIAC[mod(year - 4, 12)] as Names;
}

/** A local date and time for the four pillars. */
export interface DateTime extends SolarDate {
  readonly hour: number;
  readonly minute?: number;
}

export interface PillarOptions {
  /** UTC offset of the input, in minutes. Default: the country's calendar time (no daylight saving) */
  readonly utcOffsetMinutes?: number;
  /**
   * Where a day begins.
   * - `"midnight"` (default): the day pillar changes at 00:00; 23:00–24:00 takes the next day's 子 hour pillar (夜子時)
   * - `"zi"`: the day changes at 23:00, the start of the 子 hour
   */
  readonly dayBoundary?: "midnight" | "zi";
}

/** The four pillars. The year changes at 立春 and the month at each sectional term (315° + 30°n). */
export interface FourPillars {
  readonly year: Ganzhi;
  readonly month: Ganzhi;
  readonly day: Ganzhi;
  readonly hour: Ganzhi;
}

/** The Sun's apparent longitude in degrees at an instant (UTC milliseconds). */
export function sunLongitudeAt(time: number): number {
  const jdUt = msToJd(time);
  const jde = jdUt + deltaTSeconds(decimalYear(jdUt)) / 86400;
  return (sunApparentLongitude(jde) * 180) / Math.PI;
}

/**
 * Year and month pillars from the Sun's longitude at an instant. `civilYear`/`civilMonth` are the local Gregorian year/month;
 * a date in January–June still before 立春 (子 or 丑 month) belongs to the previous year.
 */
export function yearMonthPillars(time: number, civilYear: number, civilMonth: number): { year: Ganzhi; month: Ganzhi } {
  const lon = sunLongitudeAt(time);
  const j = Math.floor(mod(lon - 315, 360) / 30); // 0 = 寅 month (立春 … 驚蟄)
  const y = civilMonth <= 6 && j >= 10 ? civilYear - 1 : civilYear;
  const year = yearGanzhi(y);
  const firstStem = mod((year.stem % 5) * 2 + 2, 10); // 五虎遁: 甲/己 years start with 丙寅
  return { year, month: ganzhiOf(mod(firstStem + j, 10), mod(2 + j, 12)) };
}

/** The four pillars (year, month, day, hour). */
export function fourPillars(input: DateTime, country: Country, options: PillarOptions = {}): FourPillars {
  const { year, month, day, hour } = input;
  const minute = input.minute ?? 0;
  if (!isValidSolarDate(input) || !Number.isInteger(hour) || hour < 0 || hour > 23 || minute < 0 || minute >= 60) {
    throw new RangeError("invalid date or time");
  }
  const jdn = toJdn(year, month, day);
  const localJd = jdn - 0.5 + (hour + minute / 60) / 24;
  const offsetMinutes =
    options.utcOffsetMinutes ?? Math.round(calendarOffsetHours(country, localJd - 8 / 24) * 60);
  const time = Math.round((localJd - offsetMinutes / 1440 - 2440587.5) * 86400000);

  const { year: yearPillar, month: monthPillar } = yearMonthPillars(time, year, month);
  const late = hour >= 23;
  const dayPillar = dayGanzhi(options.dayBoundary === "zi" && late ? jdn + 1 : jdn);
  const hourDay = dayGanzhi(late ? jdn + 1 : jdn);
  const branch = Math.floor((hour + 1) / 2) % 12;
  const hourPillar = ganzhiOf(mod((hourDay.stem % 5) * 2 + branch, 10), branch);
  return { year: yearPillar, month: monthPillar, day: dayPillar, hour: hourPillar };
}

