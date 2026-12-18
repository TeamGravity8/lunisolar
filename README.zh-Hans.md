# @gravity8/lunisolar

[English](./README.md) · [한국어](./README.ko.md) · **简体中文** · [繁體中文](./README.zh-Hant.md) · [Tiếng Việt](./README.vi.md)

适用于 JavaScript 和 TypeScript 的韩国、中国、越南农历（阴阳历）库：公历 ↔ 农历转换（含闰月）、二十四节气及其时刻、六十甲子（年、月、日、时四柱）以及万年历的每日数据。

- **按国家区分。** 三国历法使用相同的天文计算（合朔与中气），但以不同的基准时刻定日期，且基准随历史变更（韩国 1954–1961 年 UTC+8:30、北越 1967 年 UTC+8 → UTC+7、中国 1929 年前用北京子午线）。同一个农历日期在各国可能落在不同的日子：1985 年越南春节是 1 月 21 日，中国春节是 2 月 20 日。
- **与官方历书逐日核对。** 韩国 1000–2050（韩国天文研究院）与中国 1000–2099（1901 年起为香港天文台，之前为寿星天文历重建）的每一天都经过测试。
- **无运行时依赖。** 天文计算在库内完成（太阳 VSOP87、月球 ELP-2000/82 主要项、IAU 1980 章动、实测 ΔT）。可在 Node.js 18 以上、浏览器和边缘运行环境中使用。
- **只提供事实。** 不含命理解读、吉凶与择日。

```sh
npm install @gravity8/lunisolar
```

## 用法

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

更多示例见 [`examples/basic.ts`](./examples/basic.ts)。

## API

国家为 `"KR" | "CN" | "VN"`。公历日期为公历（1582 年前为逆推公历）的 `{ year, month, day }`，农历日期为 `{ year, month, day, leap }`。支持农历 1000–2200 年。输入无效时抛出 `RangeError`（未知国家为 `TypeError`）。

| 函数 | 说明 |
|---|---|
| `solarToLunar(date, country)` · `lunarToSolar(lunar, country)` | 转换。该年没有此闰月或三十日时 `lunarToSolar` 会抛出错误。 |
| `jdnToLunar(jdn, country)` · `lunarToJdn(lunar, country)` | 以儒略日数（JDN）进行相同转换。 |
| `isValidLunarDate(lunar, country)` | 该日期是否存在于该国历法。 |
| `lunarYear(year, country)` · `leapMonthOf(year, country)` | 农历一年的所有月份（`{ month, leap, startJdn, days }`）；闰月月份，无则为 0。 |
| `solarTerms(year, country)` · `solarTermTime(year, index)` | 公历一年的二十四节气（小寒至冬至，含时刻、当地日期与时间）；单个节气的时刻（`index` × 15° = 太阳黄经）。 |
| `fourPillars(dateTime, country, options?)` | 年、月、日、时四柱。选项：`utcOffsetMinutes`、`dayBoundary`（`"midnight"` 或 `"zi"`）。 |
| `dayInfo(date, country)` · `monthInfo(year, month, country)` | 万年历：每天的农历日期、星期、干支与节气。 |
| `ganzhi` · `ganzhiOf` · `dayGanzhi` · `yearGanzhi` · `zodiacOf` | 六十甲子工具。 |
| `STEMS` · `BRANCHES` · `ZODIAC` · `SOLAR_TERMS` | 名称：繁体与简体中文、韩文、越南文、英文。 |
| `toJdn` · `fromJdn` · `calendarOffsetHours` | 其他工具。 |

## 四柱

- 年柱在立春时刻更换，月柱在每个节（太阳黄经 315° + 30°n）时刻更换。
- 未提供 `utcOffsetMinutes` 时，输入时间视为该国历法基准时刻（不含夏令时）。
- 23–24 时：默认（`"midnight"`，夜子时）日柱不变、时柱取次日子时；`dayBoundary: "zi"` 则在 23 时换日。
- 不做地方经度（真太阳时）修正。

## 各国基准时刻

| 国家 | 决定合朔与节气日期的时刻 |
|---|---|
| 中国 `CN` | 1928 年前为北京地方平时（东经 116°25′，UTC+7:45:40），1929 年起 UTC+8 |
| 韩国 `KR` | 1911 年前与中国相同（实际施行的历书与中国一致）；1912 年起 UTC+9，1954-03-21 至 1961-08-09 为 UTC+8:30，之后 UTC+9 |
| 越南 `VN` | 1966 年前与中国相同；1967-08-08 起 UTC+7（北越，1976 年起全国） |

## 准确度

- 韩国 1000–2050 与中国 1000–2099 每天都与官方表一致。官方历书与现代天文计算不同的年份（古历、北京子午线、距午夜数秒的合朔）以数据方式收录，其余年份为计算结果。现代只有中国 2057 与 2097 两年。
- 节气时刻与高精度星历（寿星）相差约一分钟以内（1900–2100 平均 14 秒、最大 95 秒）。日期与香港天文台 1901–2100 表一致，只有 8 个距午夜 30 分钟内的节气不同。
- 越南没有开放授权的官方表。1967 年起以 UTC+7 计算，并以文献记载的日期（1968、1985、2007、2030、2053 年春节）测试。
- 约 2050 年以后的结果取决于未来的 ΔT（地球自转），只能预测。距午夜一两分钟内的合朔或节气可能移动一天。
- 所有已知差异及原因：[`docs/differences.md`](./docs/differences.md)。

## 1582 年以前的日期

公历日期为逆推公历，与韩国天文研究院的表相同。需要儒略历日期时，请经由儒略日数（`toJdn`、`fromJdn`）转换。

## 来源与许可

MIT © Gravity8。依据 Jean Meeus《Astronomical Algorithms》（第 2 版）与公开的历法规则实现。系数表与官方历书数据来自 MIT 许可项目与香港天文台（DATA.GOV.HK）——见 [`NOTICE.md`](./NOTICE.md)、[`data/README.md`](./data/README.md)。胡玉德（Hồ Ngọc Đức）的代码与表格仅限非商业使用，故未采用。

## 开发

```sh
npm ci
npm run typecheck
npm test        # Node.js >= 22.18
npm run build
```

见 [`CONTRIBUTING.md`](./CONTRIBUTING.md)。
