// Run `node examples/basic.ts` after `npm run build` — it imports the package by name, as users do.
import {
  dayInfo,
  fourPillars,
  lunarToSolar,
  solarTerms,
  solarToLunar,
  type Ganzhi,
} from "@gravity8/lunisolar";

const text = (g: Ganzhi) => g.names.stem.hanja + g.names.branch.hanja;

// Solar → lunar (may differ between countries)
console.log(solarToLunar({ year: 2024, month: 2, day: 10 }, "KR")); // { year: 2024, month: 1, day: 1, leap: false }

// Lunar → solar — 1st day of the leap 2nd month of 2023
console.log(lunarToSolar({ year: 2023, month: 2, day: 1, leap: true }, "KR")); // { year: 2023, month: 3, day: 22 }

// The same New Year in each country — 1985: Vietnam 21 January, China 20 February
for (const country of ["KR", "CN", "VN"] as const) {
  console.log(country, lunarToSolar({ year: 1985, month: 1, day: 1, leap: false }, country));
}

// The 24 solar terms, with times
for (const t of solarTerms(2025, "KR").slice(0, 3)) {
  console.log(t.names.ko, `${t.date.year}-${t.date.month}-${t.date.day} ${t.hour}:${String(t.minute).padStart(2, "0")}`);
}

// Four pillars (year, month, day, hour)
const p = fourPillars({ year: 1990, month: 5, day: 15, hour: 14, minute: 30 }, "KR");
console.log([p.year, p.month, p.day, p.hour].map(text).join(" "));

// One manseryeok day
const d = dayInfo({ year: 2025, month: 1, day: 29 }, "VN");
console.log(d.lunar, text(d.ganzhi.year), text(d.ganzhi.month), text(d.ganzhi.day));
