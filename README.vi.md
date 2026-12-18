# @gravity8/lunisolar

[English](./README.md) · [한국어](./README.ko.md) · [简体中文](./README.zh-Hans.md) · [繁體中文](./README.zh-Hant.md) · **Tiếng Việt**

Thư viện âm lịch (lịch âm dương) Hàn Quốc, Trung Quốc và Việt Nam cho JavaScript và TypeScript: chuyển đổi dương lịch ↔ âm lịch (kể cả tháng nhuận), 24 tiết khí cùng thời điểm, lục thập hoa giáp (tứ trụ năm, tháng, ngày, giờ) và dữ liệu lịch vạn niên cho từng ngày.

- **Theo từng nước.** Ba nước dùng cùng một phép tính thiên văn (sóc và trung khí) nhưng xác định ngày theo giờ chuẩn khác nhau, và giờ chuẩn ấy đã thay đổi theo lịch sử (Hàn Quốc UTC+8:30 năm 1954–1961, miền Bắc Việt Nam UTC+8 → UTC+7 năm 1967, Trung Quốc dùng kinh tuyến Bắc Kinh trước năm 1929). Cùng một ngày âm lịch có thể rơi vào những ngày khác nhau: Tết năm 1985 ở Việt Nam là 21 tháng 1, ở Trung Quốc là 20 tháng 2.
- **Đối chiếu từng ngày với lịch chính thức.** Mọi ngày của Hàn Quốc 1000–2050 (Viện Thiên văn và Vũ trụ Hàn Quốc) và Trung Quốc 1000–2099 (Đài Thiên văn Hồng Kông từ năm 1901, bản dựng lại theo 寿星天文历 trước đó) đều được kiểm thử.
- **Không có phụ thuộc lúc chạy.** Phép tính thiên văn nằm trong thư viện (Mặt Trời VSOP87, Mặt Trăng các số hạng chính ELP-2000/82, chương động IAU 1980, ΔT quan trắc). Chạy được trên Node.js 18 trở lên, trình duyệt và môi trường edge.
- **Chỉ có dữ kiện.** Không có luận giải tử vi, cát hung hay chọn ngày.

```sh
npm install @gravity8/lunisolar
```

## Cách dùng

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

Thêm ví dụ trong [`examples/basic.ts`](./examples/basic.ts).

## API

Nước là `"KR" | "CN" | "VN"`. Ngày dương lịch là `{ year, month, day }` theo lịch Gregory (trước năm 1582 là lịch Gregory ngoại suy), ngày âm lịch là `{ year, month, day, leap }`. Hỗ trợ năm âm lịch 1000–2200. Dữ liệu vào không hợp lệ sẽ ném `RangeError` (nước không xác định ném `TypeError`).

| Hàm | Mô tả |
|---|---|
| `solarToLunar(date, country)` · `lunarToSolar(lunar, country)` | Chuyển đổi. `lunarToSolar` ném lỗi nếu năm đó không có tháng nhuận hoặc ngày 30 ấy. |
| `jdnToLunar(jdn, country)` · `lunarToJdn(lunar, country)` | Chuyển đổi tương tự qua số ngày Julius (JDN). |
| `isValidLunarDate(lunar, country)` | Ngày đó có tồn tại trong lịch của nước ấy không. |
| `lunarYear(year, country)` · `leapMonthOf(year, country)` | Mọi tháng của một năm âm lịch (`{ month, leap, startJdn, days }`); số tháng nhuận, hoặc 0. |
| `solarTerms(year, country)` · `solarTermTime(year, index)` | 24 tiết khí của một năm dương lịch từ Tiểu hàn đến Đông chí, kèm thời điểm, ngày và giờ địa phương; thời điểm của một tiết khí (`index` × 15° = kinh độ Mặt Trời). |
| `fourPillars(dateTime, country, options?)` | Tứ trụ năm, tháng, ngày, giờ. Tùy chọn: `utcOffsetMinutes`, `dayBoundary` (`"midnight"` hoặc `"zi"`). |
| `dayInfo(date, country)` · `monthInfo(year, month, country)` | Lịch vạn niên: ngày âm lịch, thứ, can chi và tiết khí của từng ngày. |
| `ganzhi` · `ganzhiOf` · `dayGanzhi` · `yearGanzhi` · `zodiacOf` | Công cụ can chi. |
| `STEMS` · `BRANCHES` · `ZODIAC` · `SOLAR_TERMS` | Tên bằng chữ Hán phồn thể và giản thể, tiếng Hàn, tiếng Việt, tiếng Anh. |
| `toJdn` · `fromJdn` · `calendarOffsetHours` | Công cụ khác. |

## Tứ trụ

- Trụ năm đổi vào thời điểm Lập xuân, trụ tháng đổi vào thời điểm của mỗi tiết (kinh độ Mặt Trời 315° + 30°n).
- Nếu không truyền `utcOffsetMinutes`, giờ nhập vào được hiểu theo giờ chuẩn lịch của nước đó (không có giờ mùa hè).
- 23–24 giờ: mặc định (`"midnight"`) trụ ngày giữ nguyên và trụ giờ là giờ Tý của ngày hôm sau; `dayBoundary: "zi"` đổi ngày lúc 23 giờ.
- Không hiệu chỉnh theo kinh độ địa phương (giờ Mặt Trời thực).

## Giờ chuẩn của từng nước

| Nước | Giờ dùng để xác định ngày của sóc và tiết khí |
|---|---|
| Trung Quốc `CN` | Giờ trung bình địa phương Bắc Kinh (kinh đông 116°25′, UTC+7:45:40) đến năm 1928; UTC+8 từ năm 1929 |
| Hàn Quốc `KR` | Giống Trung Quốc đến năm 1911 (lịch thực sự ban hành trùng với Trung Quốc); UTC+9 từ năm 1912, UTC+8:30 từ 1954-03-21 đến 1961-08-09, sau đó UTC+9 |
| Việt Nam `VN` | Giống Trung Quốc đến năm 1966; UTC+7 từ 1967-08-08 (miền Bắc, cả nước từ năm 1976) |

## Độ chính xác

- Hàn Quốc 1000–2050 và Trung Quốc 1000–2099 trùng với bảng chính thức ở mọi ngày. Những năm lịch chính thức khác với thiên văn hiện đại (lịch cổ, kinh tuyến Bắc Kinh, sóc chỉ cách nửa đêm vài giây) được lưu dưới dạng dữ liệu; các năm khác được tính toán. Thời hiện đại chỉ có Trung Quốc năm 2057 và 2097.
- Thời điểm tiết khí lệch khoảng một phút trở xuống so với lịch thiên văn chính xác cao (寿星: trung bình 14 giây, tối đa 95 giây trong 1900–2100). Ngày trùng với bảng của Đài Thiên văn Hồng Kông 1901–2100, trừ 8 tiết khí nằm trong khoảng 30 phút quanh nửa đêm.
- Việt Nam không có bảng chính thức với giấy phép mở. Từ năm 1967 được tính theo UTC+7 và kiểm thử bằng các ngày có trong tài liệu (Tết 1968, 1985, 2007, 2030, 2053).
- Sau khoảng năm 2050, kết quả phụ thuộc vào ΔT tương lai (sự quay của Trái Đất), vốn chỉ là dự báo. Sóc hoặc tiết khí cách nửa đêm một hai phút có thể lệch một ngày.
- Mọi khác biệt đã biết và nguyên nhân: [`docs/differences.md`](./docs/differences.md).

## Ngày trước năm 1582

Ngày dương lịch là lịch Gregory ngoại suy, giống các bảng dựa trên dữ liệu của Viện Thiên văn và Vũ trụ Hàn Quốc. Nếu cần ngày theo lịch Julius, hãy chuyển qua số ngày Julius (`toJdn`, `fromJdn`).

## Nguồn và giấy phép

MIT © Gravity8. Được xây dựng từ sách *Astronomical Algorithms* (ấn bản 2) của Jean Meeus và các quy tắc lịch công khai. Bảng hệ số và dữ liệu lịch chính thức lấy từ các dự án giấy phép MIT và Đài Thiên văn Hồng Kông (DATA.GOV.HK) — xem [`NOTICE.md`](./NOTICE.md), [`data/README.md`](./data/README.md). Mã nguồn và bảng của Hồ Ngọc Đức chỉ được dùng cho mục đích phi thương mại nên không được sử dụng.

## Phát triển

```sh
npm ci
npm run typecheck
npm test        # Node.js >= 22.18
npm run build
```

Xem [`CONTRIBUTING.md`](./CONTRIBUTING.md).
