import { toJdn } from "../julian.ts";

/** A country whose lunisolar calendar is followed. They share the astronomy but not the base time (and its history). */
export type Country = "KR" | "CN" | "VN";

export const COUNTRIES: readonly Country[] = ["KR", "CN", "VN"];

/** A period of calendar time, from a date onward: a fixed UTC offset, or (no offset) China's calendar time. */
interface Era {
  /** JDN of the first day of the period (approximately 00:00 UT) */
  readonly fromJdn: number;
  readonly offsetHours?: number;
}

/** Beijing local mean time (116°25′ E) — the meridian of the Chinese calendar until 1928. */
const BEIJING_LOCAL_MEAN = (116 + 25 / 60) / 15;

const ERAS: Record<Country, readonly Era[]> = {
  // UTC+8 (120° E) from 1929; earlier almanacs were computed for the Beijing meridian.
  CN: [
    { fromJdn: -Infinity, offsetHours: BEIJING_LOCAL_MEAN },
    { fromJdn: toJdn(1929, 1, 1), offsetHours: 8 },
  ],
  // Before 1912 the Korean almanac in force matched China's (KASI). Then legal time — UTC+8:30 only on 1954-03-21 … 1961-08-09.
  KR: [
    { fromJdn: -Infinity },
    { fromJdn: toJdn(1912, 1, 1), offsetHours: 9 },
    { fromJdn: toJdn(1954, 3, 21), offsetHours: 8.5 },
    { fromJdn: toJdn(1961, 8, 10), offsetHours: 9 },
  ],
  // North Vietnam computed its calendar for UTC+7 from 1967-08-08; before that it followed China. Pre-1976 South Vietnam is not modelled.
  VN: [
    { fromJdn: -Infinity },
    { fromJdn: toJdn(1967, 8, 8), offsetHours: 7 },
  ],
};

/** The UTC offset (hours) a country's calendar used at an instant (Julian date, UT). */
export function calendarOffsetHours(country: Country, jdUt: number): number {
  const eras = ERAS[country];
  const dayNumber = Math.floor(jdUt + 0.5);
  for (let i = eras.length - 1; i >= 0; i--) {
    const era = eras[i];
    if (era && dayNumber >= era.fromJdn) {
      return era.offsetHours ?? calendarOffsetHours("CN", jdUt);
    }
  }
  return BEIJING_LOCAL_MEAN;
}
