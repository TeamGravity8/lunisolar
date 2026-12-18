# @gravity8/lunisolar

[English](./README.md) · [한국어](./README.ko.md) · [简体中文](./README.zh-Hans.md) · **繁體中文** · [Tiếng Việt](./README.vi.md)

適用於 JavaScript 與 TypeScript 的韓國、中國、越南農曆（陰陽曆）函式庫：公曆 ↔ 農曆轉換（含閏月）、二十四節氣及其時刻、六十甲子（年、月、日、時四柱）以及萬年曆（萬歲曆）的每日資料。

- **依國家區分。** 三國曆法使用相同的天文計算（合朔與中氣），但以不同的基準時刻定日期，且基準隨歷史變更（韓國 1954–1961 年 UTC+8:30、北越 1967 年 UTC+8 → UTC+7、中國 1929 年前用北京子午線）。同一個農曆日期在各國可能落在不同的日子：1985 年越南春節是 1 月 21 日，中國春節是 2 月 20 日。
- **與官方曆書逐日核對。** 韓國 1000–2050（韓國天文研究院）與中國 1000–2099（1901 年起為香港天文台，之前為壽星天文曆重建）的每一天都經過測試。
- **無執行期相依套件。** 天文計算在函式庫內完成（太陽 VSOP87、月球 ELP-2000/82 主要項、IAU 1980 章動、實測 ΔT）。可在 Node.js 18 以上、瀏覽器與邊緣執行環境中使用。
- **只提供事實。** 不含命理解讀、吉凶與擇日。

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

更多範例見 [`examples/basic.ts`](./examples/basic.ts)。

## API

國家為 `"KR" | "CN" | "VN"`。公曆日期為公曆（1582 年前為逆推公曆）的 `{ year, month, day }`，農曆日期為 `{ year, month, day, leap }`。支援農曆 1000–2200 年。輸入無效時拋出 `RangeError`（未知國家為 `TypeError`）。

| 函式 | 說明 |
|---|---|
| `solarToLunar(date, country)` · `lunarToSolar(lunar, country)` | 轉換。該年沒有此閏月或三十日時 `lunarToSolar` 會拋出錯誤。 |
| `jdnToLunar(jdn, country)` · `lunarToJdn(lunar, country)` | 以儒略日數（JDN）進行相同轉換。 |
| `isValidLunarDate(lunar, country)` | 該日期是否存在於該國曆法。 |
| `lunarYear(year, country)` · `leapMonthOf(year, country)` | 農曆一年的所有月份（`{ month, leap, startJdn, days }`）；閏月月份，無則為 0。 |
| `solarTerms(year, country)` · `solarTermTime(year, index)` | 公曆一年的二十四節氣（小寒至冬至，含時刻、當地日期與時間）；單一節氣的時刻（`index` × 15° = 太陽黃經）。 |
| `fourPillars(dateTime, country, options?)` | 年、月、日、時四柱。選項：`utcOffsetMinutes`、`dayBoundary`（`"midnight"` 或 `"zi"`）。 |
| `dayInfo(date, country)` · `monthInfo(year, month, country)` | 萬年曆：每天的農曆日期、星期、干支與節氣。 |
| `ganzhi` · `ganzhiOf` · `dayGanzhi` · `yearGanzhi` · `zodiacOf` | 六十甲子工具。 |
| `STEMS` · `BRANCHES` · `ZODIAC` · `SOLAR_TERMS` | 名稱：繁體與簡體中文、韓文、越南文、英文。 |
| `toJdn` · `fromJdn` · `calendarOffsetHours` | 其他工具。 |

## 四柱

- 年柱在立春時刻更換，月柱在每個節（太陽黃經 315° + 30°n）時刻更換。
- 未提供 `utcOffsetMinutes` 時，輸入時間視為該國曆法基準時刻（不含夏令時間）。
- 23–24 時：預設（`"midnight"`，夜子時）日柱不變、時柱取次日子時；`dayBoundary: "zi"` 則在 23 時換日。
- 不做地方經度（真太陽時）修正。

## 各國基準時刻

| 國家 | 決定合朔與節氣日期的時刻 |
|---|---|
| 中國 `CN` | 1928 年前為北京地方平時（東經 116°25′，UTC+7:45:40），1929 年起 UTC+8 |
| 韓國 `KR` | 1911 年前與中國相同（實際施行的曆書與中國一致）；1912 年起 UTC+9，1954-03-21 至 1961-08-09 為 UTC+8:30，之後 UTC+9 |
| 越南 `VN` | 1966 年前與中國相同；1967-08-08 起 UTC+7（北越，1976 年起全國） |

## 準確度

- 韓國 1000–2050 與中國 1000–2099 每天都與官方表一致。官方曆書與現代天文計算不同的年份（古曆、北京子午線、距午夜數秒的合朔）以資料方式收錄，其餘年份為計算結果。現代只有中國 2057 與 2097 兩年。
- 節氣時刻與高精度星曆（壽星）相差約一分鐘以內（1900–2100 平均 14 秒、最大 95 秒）。日期與香港天文台 1901–2100 表一致，只有 8 個距午夜 30 分鐘內的節氣不同。
- 越南沒有開放授權的官方表。1967 年起以 UTC+7 計算，並以文獻記載的日期（1968、1985、2007、2030、2053 年春節）測試。
- 約 2050 年以後的結果取決於未來的 ΔT（地球自轉），只能預測。距午夜一兩分鐘內的合朔或節氣可能移動一天。
- 所有已知差異及原因：[`docs/differences.md`](./docs/differences.md)。

## 1582 年以前的日期

公曆日期為逆推公曆，與韓國天文研究院的表相同。需要儒略曆日期時，請經由儒略日數（`toJdn`、`fromJdn`）轉換。

## 來源與授權

MIT © Gravity8。依據 Jean Meeus《Astronomical Algorithms》（第 2 版）與公開的曆法規則實作。係數表與官方曆書資料來自 MIT 授權專案與香港天文台（DATA.GOV.HK）——見 [`NOTICE.md`](./NOTICE.md)、[`data/README.md`](./data/README.md)。胡玉德（Hồ Ngọc Đức）的程式碼與表格僅限非商業使用，故未採用。

## 開發

```sh
npm ci
npm run typecheck
npm test        # Node.js >= 22.18
npm run build
```

見 [`CONTRIBUTING.md`](./CONTRIBUTING.md)。
