import { DELTA_T_FIRST_YEAR, DELTA_T_TABLE } from "./data.ts";

/** Julian date → approximate decimal year. Only used to evaluate ΔT. */
export function decimalYear(jd: number): number {
  return 2000 + (jd - 2451545) / 365.25;
}

function longTerm(year: number): number {
  const u = (year - 1820) / 100;
  return -20 + 32 * u * u;
}

const LAST_TABLE_YEAR = DELTA_T_FIRST_YEAR + DELTA_T_TABLE.length - 1;
/** ΔT has been nearly flat since 2017 (no leap seconds); extrapolate from there with tidal acceleration (~32 s/century²). */
const NEAR_FUTURE_BASE = 69.2;
const NEAR_FUTURE_START = 2026;
const NEAR_FUTURE_END = 2150;
const nearFuture = (year: number) => NEAR_FUTURE_BASE + 0.0032 * (year - NEAR_FUTURE_START) ** 2;

/**
 * ΔT = TT − UT1 in seconds.
 *
 * - 1657–2023: USNO/IERS observations (yearly, linear interpolation)
 * - earlier: Espenak–Meeus (2006) polynomials
 * - 2024–2025: from the last observation towards 69.2 s
 * - 2026–2150: 69.2 s plus tidal acceleration — the future is only a prediction (README, "Accuracy")
 * - later: the long-term parabola (−20 + 32u²), joined continuously at 2150
 */
export function deltaTSeconds(year: number): number {
  if (year < -500) return longTerm(year);
  if (year < 500) {
    const u = year / 100;
    return (
      10583.6 -
      1014.41 * u +
      33.78311 * u ** 2 -
      5.952053 * u ** 3 -
      0.1798452 * u ** 4 +
      0.022174192 * u ** 5 +
      0.0090316521 * u ** 6
    );
  }
  if (year < 1600) {
    const u = (year - 1000) / 100;
    return (
      1574.2 -
      556.01 * u +
      71.23472 * u ** 2 +
      0.319781 * u ** 3 -
      0.8503463 * u ** 4 -
      0.005050998 * u ** 5 +
      0.0083572073 * u ** 6
    );
  }
  if (year < DELTA_T_FIRST_YEAR) {
    const t = year - 1600;
    return 120 - 0.9808 * t - 0.01532 * t ** 2 + t ** 3 / 7129;
  }
  if (year <= LAST_TABLE_YEAR) {
    const i = Math.min(Math.floor(year - DELTA_T_FIRST_YEAR), DELTA_T_TABLE.length - 2);
    const f = year - DELTA_T_FIRST_YEAR - i;
    const a = DELTA_T_TABLE[i] ?? 0;
    const b = DELTA_T_TABLE[i + 1] ?? a;
    return a + (b - a) * f;
  }
  if (year < NEAR_FUTURE_START) {
    const last = DELTA_T_TABLE[DELTA_T_TABLE.length - 1] ?? NEAR_FUTURE_BASE;
    const f = (year - LAST_TABLE_YEAR) / (NEAR_FUTURE_START - LAST_TABLE_YEAR);
    return last + (NEAR_FUTURE_BASE - last) * f;
  }
  if (year < NEAR_FUTURE_END) return nearFuture(year);
  return longTerm(year) - (longTerm(NEAR_FUTURE_END) - nearFuture(NEAR_FUTURE_END));
}
