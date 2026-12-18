# @gravity8/lunisolar

**English** · [한국어](./README.ko.md) · [简体中文](./README.zh-Hans.md) · [繁體中文](./README.zh-Hant.md) · [Tiếng Việt](./README.vi.md)

Korean, Chinese and Vietnamese lunisolar calendars for JavaScript and TypeScript: solar ↔ lunar conversion with leap months, the 24 solar terms with their instants, the sexagenary cycle (year, month, day and hour pillars) and a perpetual-calendar (manseryeok, 萬歲曆) day view.

- **Country-aware.** The three calendars share the same astronomy — new moons and principal terms — but date them in different base times, which changed over history (Korea UTC+8:30 in 1954–1961, North Vietnam UTC+8 → UTC+7 in 1967, China's Beijing meridian before 1929). The same lunar date can fall on different days: Tết 1985 was 21 January in Vietnam, Chinese New Year 1985 was 20 February.
- **Verified day by day against official almanacs.** Every day of Korea 1000–2050 (Korea Astronomy and Space Science Institute) and China 1000–2099 (Hong Kong Observatory from 1901, a 寿星天文历 reconstruction before) is tested.
- **No runtime dependencies.** The astronomy is computed in the library (VSOP87 for the Sun, ELP-2000/82 main terms for the Moon, IAU 1980 nutation, observed ΔT). Runs on Node.js 18+, browsers and edge runtimes.
- **Facts only.** No fortune-telling, auspicious days or interpretation.

```sh
npm install @gravity8/lunisolar
```

## Usage

```ts
import { solarToLunar, lunarToSolar, solarTerms, fourPillars, dayInfo } from "@gravity8/lunisolar";

solarToLunar({ year: 2024, month: 2, day: 10 }, "KR");
// { year: 2024, month: 1, day: 1, leap: false }

lunarToSolar({ year: 2023, month: 2, day: 1, leap: true }, "KR"); // leap 2nd month
// { year: 2023, month: 3, day: 22 }

lunarToSolar({ year: 1985, month: 1, day: 1, leap: false }, "VN"); // { year: 1985, month: 1, day: 21 }
lunarToSolar({ year: 1985, month: 1, day: 1, leap: false }, "CN"); // { year: 1985, month: 2, day: 20 }

solarTerms(2025, "KR")[2];
// { index: 21, longitude: 315, kind: "sectional", names: { hanja: "立春", zh: "立春", ko: "입춘", vi: "Lập xuân", en: "Start of Spring" },
//   time: 1738591827059, date: { year: 2025, month: 2, day: 3 }, hour: 23, minute: 10 }

const p = fourPillars({ year: 1990, month: 5, day: 15, hour: 14, minute: 30 }, "KR");
[p.year, p.month, p.day, p.hour].map((g) => g.names.stem.hanja + g.names.branch.hanja); // ["庚午", "辛巳", "庚辰", "癸未"]

dayInfo({ year: 2025, month: 1, day: 29 }, "VN");
// { solar, jdn, weekday, lunar: { year: 2025, month: 1, day: 1, leap: false }, ganzhi: { year, month, day }, solarTerm: null }
```

More in [`examples/basic.ts`](./examples/basic.ts).

## API

Countries are `"KR" | "CN" | "VN"`. Solar dates are `{ year, month, day }` in the proleptic Gregorian calendar, lunar dates `{ year, month, day, leap }`. Supported lunar years: 1000–2200. Invalid input throws `RangeError` (`TypeError` for an unknown country).

| Function | Description |
|---|---|
| `solarToLunar(date, country)` · `lunarToSolar(lunar, country)` | Conversion. `lunarToSolar` throws if that leap month or day 30 does not exist that year. |
| `jdnToLunar(jdn, country)` · `lunarToJdn(lunar, country)` | The same on Julian Day Numbers. |
| `isValidLunarDate(lunar, country)` | Whether the date exists in that country's calendar. |
| `lunarYear(year, country)` · `leapMonthOf(year, country)` | All months of a lunar year (`{ month, leap, startJdn, days }`); the leap month number or 0. |
| `solarTerms(year, country)` · `solarTermTime(year, index)` | The 24 terms of a Gregorian year from 小寒 to 冬至 with instant (UTC ms), local date and time; one term's instant (`index` × 15° = solar longitude). |
| `fourPillars(dateTime, country, options?)` | Year, month, day and hour pillars. Options: `utcOffsetMinutes`, `dayBoundary` (`"midnight"` or `"zi"`). |
| `dayInfo(date, country)` · `monthInfo(year, month, country)` | Perpetual-calendar view: lunar date, weekday, pillars and the solar term of each day. |
| `ganzhi` · `ganzhiOf` · `dayGanzhi` · `yearGanzhi` · `zodiacOf` | Sexagenary helpers. |
| `STEMS` · `BRANCHES` · `ZODIAC` · `SOLAR_TERMS` | Names in traditional and simplified Chinese, Korean, Vietnamese and English. |
| `toJdn` · `fromJdn` · `calendarOffsetHours` | Utilities. |

## Four pillars

- The year pillar changes at the instant of 立春 and the month pillar at each sectional term (solar longitude 315° + 30°n).
- Input times are in the country's calendar time without daylight saving unless `utcOffsetMinutes` is given.
- 23:00–24:00: by default (`"midnight"`) the day pillar stays and the hour pillar is the next day's 子 hour; `dayBoundary: "zi"` changes the day at 23:00.
- No local-longitude (apparent solar time) correction.

## Countries and time zones

| Country | Time that decides the date of a new moon or solar term |
|---|---|
| China `CN` | Beijing local mean time (116°25′ E, UTC+7:45:40) until 1928; UTC+8 from 1929 |
| Korea `KR` | Same as China until 1911 (the almanac in force matched China's); UTC+9 from 1912, UTC+8:30 from 1954-03-21 to 1961-08-09, then UTC+9 |
| Vietnam `VN` | Same as China until 1966; UTC+7 from 1967-08-08 (North Vietnam, nationwide from 1976) |

## Accuracy

- Korea 1000–2050 and China 1000–2099 equal the official tables on every day. Years in which the official almanac differs from modern astronomy (historical calendars, the Beijing meridian, new moons within seconds of midnight) are carried as data; other years are computed. The only modern ones are China 2057 and 2097.
- Solar term instants are within about a minute of a high-precision ephemeris (寿星: mean 14 s, max 95 s over 1900–2100). Dates equal the Hong Kong Observatory table for 1901–2100 except 8 terms within 30 minutes of midnight.
- Vietnam has no openly licensed official table. From 1967 it is computed for UTC+7 and tested against documented dates (Tết 1968, 1985, 2007, 2030, 2053).
- After about 2050 results depend on future ΔT (Earth rotation), which is a prediction. An event within a minute or two of midnight may move by a day.
- Every known difference and its cause: [`docs/differences.md`](./docs/differences.md).

## Dates before 1582

Solar dates are proleptic Gregorian, as in the KASI-based tables. Convert through the Julian Day Number (`toJdn`, `fromJdn`) for Julian calendar dates.

## Sources and license

MIT © Gravity8. Implemented from Jean Meeus, *Astronomical Algorithms* (2nd ed.) and public calendar rules. Coefficient tables and official almanac data come from MIT-licensed projects and the Hong Kong Observatory via DATA.GOV.HK — see [`NOTICE.md`](./NOTICE.md) and [`data/README.md`](./data/README.md). Hồ Ngọc Đức's code and tables are licensed for non-commercial use only and are not used.

## Development

```sh
npm ci
npm run typecheck
npm test        # Node.js >= 22.18
npm run build
```

See [`CONTRIBUTING.md`](./CONTRIBUTING.md).
