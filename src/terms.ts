import { sunAtLongitude } from "./astro/events.ts";
import { jdeToUt } from "./calendar/compute.ts";
import { calendarOffsetHours, type Country } from "./calendar/countries.ts";
import { fromJdn, jdToMs, toJdn, type SolarDate } from "./julian.ts";
import { SOLAR_TERMS, type Names } from "./names.ts";

/** One of the 24 solar terms. */
export interface SolarTerm {
  /** Position 0–23; solar longitude = index × 15° (0 = vernal equinox, 春分) */
  readonly index: number;
  /** Solar longitude in degrees */
  readonly longitude: number;
  /** Principal term (中氣, multiple of 30°; decides leap months) or sectional term (節, month boundary) */
  readonly kind: "principal" | "sectional";
  readonly names: Names;
  /** The instant, in milliseconds since the Unix epoch (UTC) */
  readonly time: number;
  /** The date on which the instant falls, in the country's calendar time */
  readonly date: SolarDate;
  /** Hour and minute in the country's calendar time */
  readonly hour: number;
  readonly minute: number;
}

const D2R = Math.PI / 180;

/** The instant (UTC milliseconds) of the term with this index that falls in Gregorian `year`. */
export function solarTermTime(year: number, index: number): number {
  if (!Number.isInteger(index) || index < 0 || index > 23) throw new RangeError(`solar term index must be 0–23: ${index}`);
  // 15.22 days apart from the vernal equinox (about 20 March); indexes 19–23 (小寒 … 驚蟄) fall early in the year.
  const offset = index >= 19 ? (index - 24) * 15.2184 : index * 15.2184;
  const guess = toJdn(year, 3, 20) + offset;
  return jdToMs(jdeToUt(sunAtLongitude(index * 15 * D2R, guess)));
}

function describe(index: number, time: number, country: Country): SolarTerm {
  const jdUt = time / 86400000 + 2440587.5;
  const local = jdUt + calendarOffsetHours(country, jdUt) / 24 + 0.5;
  const jdn = Math.floor(local);
  const minutes = Math.floor((local - jdn) * 1440 + 1e-6);
  return {
    index,
    longitude: index * 15,
    kind: index % 2 === 0 ? "principal" : "sectional",
    names: SOLAR_TERMS[index] as Names,
    time,
    date: fromJdn(jdn),
    hour: Math.floor(minutes / 60),
    minute: minutes % 60,
  };
}

/** The 24 solar terms of a Gregorian year, in order from 小寒 (early January) to 冬至 (late December). Minutes are truncated. */
export function solarTerms(year: number, country: Country): SolarTerm[] {
  const order = [19, 20, 21, 22, 23, ...Array.from({ length: 19 }, (_, i) => i)];
  return order.map((index) => describe(index, solarTermTime(year, index), country));
}
