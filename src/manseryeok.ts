import { calendarOffsetHours, type Country } from "./calendar/countries.ts";
import { jdnToLunar, type LunarDate } from "./calendar/lunar.ts";
import { fromJdn, isValidSolarDate, toJdn, type SolarDate } from "./julian.ts";
import { dayGanzhi, yearMonthPillars, type Ganzhi } from "./sexagenary.ts";
import { solarTerms, type SolarTerm } from "./terms.ts";

/** One day of the manseryeok (perpetual calendar). */
export interface DayInfo {
  readonly solar: SolarDate;
  readonly jdn: number;
  /** 0 = Sunday … 6 = Saturday */
  readonly weekday: number;
  readonly lunar: LunarDate;
  /**
   * Pillars of the day. Year and month are those at the end of the day (just before 24:00 calendar time), so a day containing
   * a sectional term already shows the new month. Use `fourPillars` for a specific time.
   */
  readonly ganzhi: { readonly year: Ganzhi; readonly month: Ganzhi; readonly day: Ganzhi };
  /** The solar term falling on that day, or null */
  readonly solarTerm: SolarTerm | null;
}

const termsCache = new Map<string, SolarTerm[]>();
function termsOf(year: number, country: Country): SolarTerm[] {
  const key = `${country}:${year}`;
  let v = termsCache.get(key);
  if (!v) {
    v = solarTerms(year, country);
    termsCache.set(key, v);
  }
  return v;
}

/** Manseryeok view of one solar day. */
export function dayInfo(date: SolarDate, country: Country): DayInfo {
  if (!isValidSolarDate(date)) throw new RangeError(`not a valid solar date: ${date.year}-${date.month}-${date.day}`);
  const jdn = toJdn(date.year, date.month, date.day);
  const lunar = jdnToLunar(jdn, country);
  const endJdUt = jdn + 0.5 - 1 / 86400 - calendarOffsetHours(country, jdn) / 24;
  const end = Math.round((endJdUt - 2440587.5) * 86400000);
  const { year, month } = yearMonthPillars(end, date.year, date.month);
  const term =
    termsOf(date.year, country).find(
      (t) => t.date.year === date.year && t.date.month === date.month && t.date.day === date.day,
    ) ?? null;
  return {
    solar: fromJdn(jdn),
    jdn,
    weekday: (jdn + 1) % 7,
    lunar,
    ganzhi: { year, month, day: dayGanzhi(jdn) },
    solarTerm: term,
  };
}

/** Manseryeok view of every day of a solar month. */
export function monthInfo(year: number, month: number, country: Country): DayInfo[] {
  const days: DayInfo[] = [];
  for (let day = 1; isValidSolarDate({ year, month, day }); day++) days.push(dayInfo({ year, month, day }, country));
  return days;
}
