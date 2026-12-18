/** A solar date in the Gregorian calendar (proleptic before 1582). */
export interface SolarDate {
  readonly year: number;
  readonly month: number;
  readonly day: number;
}

/** Julian Day Number — the Julian date at noon of that day. Differences are day counts. */
export function toJdn(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

export function fromJdn(jdn: number): SolarDate {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  return {
    year: 100 * b + d - 4800 + Math.floor(m / 10),
    month: m + 3 - 12 * Math.floor(m / 10),
    day: e - Math.floor((153 * m + 2) / 5) + 1,
  };
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month: number): number {
  return [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1] ?? 0;
}

/** Whether the fields are integers and the day exists in that month. */
export function isValidSolarDate(date: SolarDate): boolean {
  const { year, month, day } = date;
  return (
    Number.isInteger(year) &&
    Number.isInteger(month) &&
    Number.isInteger(day) &&
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= daysInMonth(year, month)
  );
}

/** Julian date of 1970-01-01T00:00Z. */
export const UNIX_EPOCH_JD = 2440587.5;

/** Milliseconds since the Unix epoch (UTC) → Julian date (UT). */
export function msToJd(ms: number): number {
  return ms / 86400000 + UNIX_EPOCH_JD;
}

/** Julian date (UT) → milliseconds since the Unix epoch (UTC). */
export function jdToMs(jd: number): number {
  return Math.round((jd - UNIX_EPOCH_JD) * 86400000);
}
