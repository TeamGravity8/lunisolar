# @gravity8/lunisolar

[English](./README.md) · **한국어** · [简体中文](./README.zh-Hans.md) · [繁體中文](./README.zh-Hant.md) · [Tiếng Việt](./README.vi.md)

JavaScript·TypeScript 용 한국·중국·베트남 음력(태음태양력) 라이브러리입니다. 다음을 제공합니다: 양력 ↔ 음력 변환(윤달 포함), 24절기와 그 시각, 육십갑자(연·월·일·시주), 만세력 하루 보기.

- **나라마다 다르게.** 세 나라는 같은 천문 계산(합삭·중기)을 쓰지만, 날짜를 정하는 기준 시각이 다르고 그 기준도 시대에 따라 바뀌었습니다(한국 1954–1961년 UTC+8:30, 북베트남 1967년 UTC+8 → UTC+7, 중국 1929년 전 베이징 자오선). 그래서 같은 음력 날짜가 나라마다 다른 날일 수 있습니다. 1985년 설은 베트남 1월 21일, 중국 2월 20일입니다.
- **공식 역서와 하루하루 대조.** 한국 1000–2050(한국천문연구원)과 중국 1000–2099(1901년부터 홍콩천문대, 그 전은 寿星天文历 재구성)의 모든 날을 시험합니다.
- **런타임 의존성 없음.** 천문 계산을 라이브러리 안에서 합니다(태양 VSOP87, 달 ELP-2000/82 주요항, 장동 IAU 1980, 관측 ΔT). Node.js 18 이상, 브라우저, 엣지 런타임에서 돕니다.
- **사실만.** 사주 풀이·길흉·택일 같은 해석은 넣지 않습니다.

```sh
npm install @gravity8/lunisolar
```

## 쓰기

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

더 많은 예시는 [`examples/basic.ts`](./examples/basic.ts)에 있습니다.

## API

나라는 `"KR" | "CN" | "VN"` 입니다. 양력은 그레고리력(1582년 이전은 proleptic)의 `{ year, month, day }`, 음력은 `{ year, month, day, leap }` 입니다. 다루는 음력 연도는 1000–2200 이고, 잘못된 입력은 `RangeError`(모르는 나라는 `TypeError`)를 던집니다.

| 함수 | 설명 |
|---|---|
| `solarToLunar(date, country)` · `lunarToSolar(lunar, country)` | 변환. 그 해에 없는 윤달이나 30일이면 `lunarToSolar` 가 던집니다. |
| `jdnToLunar(jdn, country)` · `lunarToJdn(lunar, country)` | 같은 변환을 율리우스 일 번호(JDN)로. |
| `isValidLunarDate(lunar, country)` | 그 나라 역법에 있는 날짜인지. |
| `lunarYear(year, country)` · `leapMonthOf(year, country)` | 음력 한 해의 모든 달(`{ month, leap, startJdn, days }`), 윤달 번호(없으면 0). |
| `solarTerms(year, country)` · `solarTermTime(year, index)` | 양력 한 해의 24절기(소한부터 동지까지, 순간·현지 날짜·시각), 절기 하나의 순간(`index` × 15° = 태양 황경). |
| `fourPillars(dateTime, country, options?)` | 연·월·일·시주. 옵션: `utcOffsetMinutes`, `dayBoundary`(`"midnight"` 또는 `"zi"`). |
| `dayInfo(date, country)` · `monthInfo(year, month, country)` | 만세력: 날마다 음력 날짜, 요일, 간지, 절기. |
| `ganzhi` · `ganzhiOf` · `dayGanzhi` · `yearGanzhi` · `zodiacOf` | 육십갑자 도구. |
| `STEMS` · `BRANCHES` · `ZODIAC` · `SOLAR_TERMS` | 이름 — 번체·간체 한자, 한국어, 베트남어, 영어. |
| `toJdn` · `fromJdn` · `calendarOffsetHours` | 그 밖의 도구. |

## 사주

- 연주는 입춘 시각에, 월주는 절(節, 태양 황경 315° + 30°n) 시각에 바뀝니다.
- 입력 시각은 `utcOffsetMinutes` 를 주지 않으면 그 나라 역법 기준 시각(서머타임 없음)입니다.
- 23–24시: 기본(`"midnight"`, 야자시)은 일주를 그대로 두고 시주를 다음 날의 자시로 냅니다. `dayBoundary: "zi"`(조자시)는 23시에 날이 바뀝니다.
- 지역 경도(진태양시) 보정은 하지 않습니다.

## 나라별 기준 시각

| 나라 | 합삭·절기의 날짜를 정하는 시각 |
|---|---|
| 중국 `CN` | 1928년까지 베이징 지방시(동경 116°25′, UTC+7:45:40), 1929년부터 UTC+8 |
| 한국 `KR` | 1911년까지 중국과 같음(실제 시행 역서가 중국과 같았음), 1912년부터 UTC+9, 1954-03-21~1961-08-09 UTC+8:30, 그 뒤 UTC+9 |
| 베트남 `VN` | 1966년까지 중국과 같음, 1967-08-08부터 UTC+7(북베트남, 1976년부터 전국) |

## 정확도

- 한국 1000–2050·중국 1000–2099 는 공식 표와 모든 날이 같습니다. 공식 역서가 현대 천문 계산과 다른 해(옛 역법, 베이징 자오선, 자정에 몇 초 차이로 든 합삭)는 그 해의 표를 데이터로 담고, 나머지는 계산합니다. 현대에는 중국 2057·2097 두 해뿐입니다.
- 절기 시각은 고정밀 천체력(寿星)과 1분 안팎입니다(1900–2100 평균 14초, 최대 95초). 날짜는 홍콩천문대 1901–2100 표와 같고, 자정 30분 안쪽 8건만 다릅니다.
- 베트남은 공개 라이선스의 공식 표가 없습니다. 1967년부터 UTC+7 로 계산하고, 문헌에 남은 날짜(1968·1985·2007·2030·2053 설)로 시험합니다.
- 2050년 무렵 이후는 미래의 ΔT(지구 자전)에 달려 있고, ΔT 는 예측일 뿐입니다. 자정 1–2분 안에 든 합삭·절기는 하루 옮겨질 수 있습니다.
- 알려진 모든 차이와 원인: [`docs/differences.md`](./docs/differences.md).

## 1582년 이전 날짜

양력은 그레고리력을 거꾸로 늘린 것(proleptic)으로, 한국천문연구원 기반 표와 같습니다. 율리우스력 날짜는 율리우스 일 번호(`toJdn`·`fromJdn`)를 거쳐 바꾸세요.

## 출처와 라이선스

MIT © Gravity8. Jean Meeus 『Astronomical Algorithms』(2판)과 공개된 역법 규칙으로 구현했습니다. 계수 표와 공식 역서 자료는 MIT 라이선스 프로젝트와 홍콩천문대(DATA.GOV.HK)에서 왔습니다 — [`NOTICE.md`](./NOTICE.md), [`data/README.md`](./data/README.md). 호응옥득(Hồ Ngọc Đức)의 코드·표는 비상업 조건이라 쓰지 않았습니다.

## 개발

```sh
npm ci
npm run typecheck
npm test        # Node.js >= 22.18
npm run build
```

[`CONTRIBUTING.md`](./CONTRIBUTING.md)를 보세요.
