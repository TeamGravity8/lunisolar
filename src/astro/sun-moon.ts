import { MOON_LON, NUTATION_PSI, VSOP_L, VSOP_R } from "./data.ts";

const D2R = Math.PI / 180;
const ARCSEC = D2R / 3600;
export const TWO_PI = 2 * Math.PI;

/** Julian centuries (TT) since J2000.0. */
export function centuries(jde: number): number {
  return (jde - 2451545) / 36525;
}

export function normalize(rad: number): number {
  const r = rad % TWO_PI;
  return r < 0 ? r + TWO_PI : r;
}

/** Wrap to (−π, π]. */
export function wrap(rad: number): number {
  const r = normalize(rad);
  return r > Math.PI ? r - TWO_PI : r;
}

function series(terms: readonly (readonly (readonly [number, number, number])[])[], tau: number): number {
  let sum = 0;
  let power = 1;
  for (const group of terms) {
    let s = 0;
    for (const [a, b, c] of group) s += a * Math.cos(b + c * tau);
    sum += s * power;
    power *= tau;
  }
  return sum;
}

/** Nutation in longitude Δψ in radians — Meeus ch. 22 (IAU 1980). */
export function nutationInLongitude(jde: number): number {
  const t = centuries(jde);
  const d = (297.85036 + 445267.11148 * t - 0.0019142 * t * t + (t * t * t) / 189474) * D2R;
  const m = (357.52772 + 35999.05034 * t - 0.0001603 * t * t - (t * t * t) / 300000) * D2R;
  const n = (134.96298 + 477198.867398 * t + 0.0086972 * t * t + (t * t * t) / 56250) * D2R;
  const f = (93.27191 + 483202.017538 * t - 0.0036825 * t * t + (t * t * t) / 327270) * D2R;
  const o = (125.04452 - 1934.136261 * t + 0.0020708 * t * t + (t * t * t) / 450000) * D2R;
  let psi = 0;
  for (let i = NUTATION_PSI.length - 1; i >= 0; i--) {
    const row = NUTATION_PSI[i];
    if (!row) continue;
    const [kd, km, kn, kf, ko, s0, s1] = row;
    psi += Math.sin(kd * d + km * m + kn * n + kf * f + ko * o) * (s0 + s1 * t);
  }
  return psi * 0.0001 * ARCSEC;
}

/**
 * Apparent geocentric longitude of the Sun (radians, equinox of date): truncated VSOP87D Earth series,
 * FK5 correction, nutation and aberration (Meeus ch. 25, higher-accuracy method).
 */
export function sunApparentLongitude(jde: number): number {
  const tau = centuries(jde) / 10;
  const l = series(VSOP_L, tau);
  const r = series(VSOP_R, tau);
  const geometric = l + Math.PI - 0.09033 * ARCSEC;
  return normalize(geometric + nutationInLongitude(jde) - (20.4898 * ARCSEC) / r);
}

/** Apparent longitude of the Moon (radians) — Meeus ch. 47 (main ELP-2000/82 terms) plus nutation. */
export function moonApparentLongitude(jde: number): number {
  const t = centuries(jde);
  const t2 = t * t;
  const t3 = t2 * t;
  const t4 = t3 * t;
  const lp = (218.3164477 + 481267.88123421 * t - 0.0015786 * t2 + t3 / 538841 - t4 / 65194000) * D2R;
  const d = (297.8501921 + 445267.1114034 * t - 0.0018819 * t2 + t3 / 545868 - t4 / 113065000) * D2R;
  const m = (357.5291092 + 35999.0502909 * t - 0.0001536 * t2 + t3 / 24490000) * D2R;
  const mp = (134.9633964 + 477198.8675055 * t + 0.0087414 * t2 + t3 / 69699 - t4 / 14712000) * D2R;
  const f = (93.272095 + 483202.0175233 * t - 0.0036539 * t2 - t3 / 3526000 + t4 / 863310000) * D2R;
  const a1 = (119.75 + 131.849 * t) * D2R;
  const a2 = (53.09 + 479264.29 * t) * D2R;
  const e = 1 - 0.002516 * t - 0.0000074 * t2;
  let sum = 3958 * Math.sin(a1) + 1962 * Math.sin(lp - f) + 318 * Math.sin(a2);
  for (const [kd, km, kmp, kf, coef] of MOON_LON) {
    const scale = km === 0 ? 1 : Math.abs(km) === 1 ? e : e * e;
    sum += coef * scale * Math.sin(kd * d + km * m + kmp * mp + kf * f);
  }
  return normalize(lp + sum * 1e-6 * D2R + nutationInLongitude(jde));
}
