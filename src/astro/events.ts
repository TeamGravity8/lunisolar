import { moonApparentLongitude, sunApparentLongitude, TWO_PI, wrap } from "./sun-moon.ts";

const SYNODIC_MONTH = 29.530588861;
const TROPICAL_YEAR = 365.242189;
/** Mean new moon near 2000-01-06 (Meeus 49.1, k = 0). */
const NEW_MOON_EPOCH = 2451550.09766;
const EPSILON_DAYS = 1e-7;

/** Instant (JDE, TT) of new moon number k (0 = the one near 2000-01-06). */
export function newMoon(k: number): number {
  const t = k / 1236.85;
  let jde =
    NEW_MOON_EPOCH + SYNODIC_MONTH * k + 0.00015437 * t * t - 0.00000015 * t ** 3 + 0.00000000073 * t ** 4;
  // Newton iteration on (Moon − Sun) apparent longitude; the mean value is within about half a day.
  for (let i = 0; i < 20; i++) {
    const f = wrap(moonApparentLongitude(jde) - sunApparentLongitude(jde));
    const h = 0.01;
    const g = wrap(moonApparentLongitude(jde + h) - sunApparentLongitude(jde + h));
    const rate = wrap(g - f) / h;
    const step = f / rate;
    jde -= step;
    if (Math.abs(step) < EPSILON_DAYS) break;
  }
  return jde;
}

/** Lunation number nearest to an instant (JDE). */
export function lunationNear(jde: number): number {
  return Math.round((jde - NEW_MOON_EPOCH) / SYNODIC_MONTH);
}

/** The instant (JDE) nearest to `guess` at which the Sun's apparent longitude equals `longitude` (radians). */
export function sunAtLongitude(longitude: number, guess: number): number {
  let jde = guess;
  for (let i = 0; i < 20; i++) {
    const f = wrap(sunApparentLongitude(jde) - longitude);
    const step = (f / TWO_PI) * TROPICAL_YEAR;
    jde -= step;
    if (Math.abs(step) < EPSILON_DAYS) break;
  }
  return jde;
}
