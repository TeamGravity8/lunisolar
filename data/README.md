# Reference data

Compact year tables of the **official almanacs** the library must match. `test/official.test.ts` compares every day with them, and
`scripts/build-official-data.ts` keeps the years that differ from the astronomy in `src/data/official.ts`.

| File | Country | Lunar years | Source |
|---|---|---|---|
| `official-kr.json` | Korea | 1000–2050 | Korea Astronomy and Space Science Institute (KASI), via the table of [korean-lunar-calendar](https://github.com/usingsky/korean_lunar_calendar_js) (MIT, © 2022 Jinil Lee) |
| `official-cn.json` | China | 1000–1900 | [6tail/lunar-javascript](https://github.com/6tail/lunar-javascript) (MIT, © 2018 6tail) — 寿星天文历 (许剑伟) with historical corrections |
| `official-cn.json` | China | 1901–2099 | Hong Kong Observatory, 「公曆與農曆日期對照表」, under the [DATA.GOV.HK terms](https://data.gov.hk/en/terms-and-conditions) |
| `hko-solar-terms.json` | China | 1901–2100 | Solar term dates from the same Hong Kong Observatory table |
| `pillars-cn-sample.json` | China | 1901–2099 | 3000 sample four-pillar results from lunar-javascript (UTC+8) |

## Format

`official-*.json` maps a lunar year to `[JDN of New Year, leap position, month-length bits]`:

- **JDN of New Year**: Julian Day Number of the 1st day of the 1st month.
- **Leap position**: zero-based position of the leap month in the year, or 0 if there is none (a leap 4th month is position 5).
- **Month-length bits**: one bit per month in order; 1 = 30 days, 0 = 29 days.

`hko-solar-terms.json` maps a Gregorian year to `[[term name, JDN], …]`.

## Dates before 1582

The JDN does not depend on a calendar. The library reads and writes dates before 1582 in the proleptic Gregorian calendar.
