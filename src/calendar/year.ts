/** One lunar month. */
export interface LunarMonthInfo {
  /** Lunar year (numbered like the Gregorian year in which its first month begins) */
  readonly year: number;
  /** 1~12 */
  readonly month: number;
  readonly leap: boolean;
  /** JDN of the first day */
  readonly startJdn: number;
  /** 29 or 30 */
  readonly days: number;
}

/** One lunar year — its months in order, a leap month after the regular month of the same number. */
export interface LunarYearInfo {
  readonly year: number;
  readonly months: readonly LunarMonthInfo[];
}

/**
 * Compact form of a year — [JDN of New Year, position of the leap month (0 if none), month-length bits in order (1 = 30 days)].
 * The official-almanac tables are stored in this form.
 */
export type PackedYear = readonly [number, number, number];

export function unpackYear(year: number, packed: PackedYear): LunarYearInfo {
  const [newYearJdn, leapMonth, bits] = packed;
  const count = leapMonth > 0 ? 13 : 12;
  const months: LunarMonthInfo[] = [];
  let start = newYearJdn;
  let label = 1;
  for (let i = 0; i < count; i++) {
    const leap = leapMonth > 0 && i === leapMonth;
    if (leap) label -= 1;
    const days = (bits >> i) & 1 ? 30 : 29;
    months.push({ year, month: label, leap, startJdn: start, days });
    start += days;
    label += 1;
  }
  return { year, months };
}

export function packYear(info: LunarYearInfo): PackedYear {
  let bits = 0;
  let leapMonth = 0;
  info.months.forEach((m, i) => {
    if (m.days === 30) bits |= 1 << i;
    if (m.leap) leapMonth = i;
  });
  const first = info.months[0];
  return [first ? first.startJdn : 0, leapMonth, bits];
}
