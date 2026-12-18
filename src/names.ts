/** Names in several languages. `hanja` is traditional Chinese characters, `zh` simplified. */
export interface Names {
  readonly hanja: string;
  readonly zh: string;
  readonly ko: string;
  readonly vi: string;
  readonly en: string;
}

const make = (hanja: string, zh: string, ko: string, vi: string, en: string): Names => ({ hanja, zh, ko, vi, en });

/** The ten heavenly stems — 甲 (0) … 癸 (9). */
export const STEMS: readonly Names[] = [
  make("甲", "甲", "갑", "Giáp", "Jia"),
  make("乙", "乙", "을", "Ất", "Yi"),
  make("丙", "丙", "병", "Bính", "Bing"),
  make("丁", "丁", "정", "Đinh", "Ding"),
  make("戊", "戊", "무", "Mậu", "Wu"),
  make("己", "己", "기", "Kỷ", "Ji"),
  make("庚", "庚", "경", "Canh", "Geng"),
  make("辛", "辛", "신", "Tân", "Xin"),
  make("壬", "壬", "임", "Nhâm", "Ren"),
  make("癸", "癸", "계", "Quý", "Gui"),
];

/** The twelve earthly branches — 子 (0) … 亥 (11). */
export const BRANCHES: readonly Names[] = [
  make("子", "子", "자", "Tý", "Zi"),
  make("丑", "丑", "축", "Sửu", "Chou"),
  make("寅", "寅", "인", "Dần", "Yin"),
  make("卯", "卯", "묘", "Mão", "Mao"),
  make("辰", "辰", "진", "Thìn", "Chen"),
  make("巳", "巳", "사", "Tỵ", "Si"),
  make("午", "午", "오", "Ngọ", "Wu"),
  make("未", "未", "미", "Mùi", "Wei"),
  make("申", "申", "신", "Thân", "Shen"),
  make("酉", "酉", "유", "Dậu", "You"),
  make("戌", "戌", "술", "Tuất", "Xu"),
  make("亥", "亥", "해", "Hợi", "Hai"),
];

/**
 * Zodiac animals in branch order. Vietnam uses the water buffalo for 丑 and the cat for 卯 — that is `vi`.
 */
export const ZODIAC: readonly Names[] = [
  make("鼠", "鼠", "쥐", "Chuột", "Rat"),
  make("牛", "牛", "소", "Trâu", "Ox"),
  make("虎", "虎", "호랑이", "Hổ", "Tiger"),
  make("兔", "兔", "토끼", "Mèo", "Rabbit"),
  make("龍", "龙", "용", "Rồng", "Dragon"),
  make("蛇", "蛇", "뱀", "Rắn", "Snake"),
  make("馬", "马", "말", "Ngựa", "Horse"),
  make("羊", "羊", "양", "Dê", "Goat"),
  make("猴", "猴", "원숭이", "Khỉ", "Monkey"),
  make("雞", "鸡", "닭", "Gà", "Rooster"),
  make("狗", "狗", "개", "Chó", "Dog"),
  make("豬", "猪", "돼지", "Lợn", "Pig"),
];

/** The 24 solar terms from solar longitude 0° (春分) in 15° steps; index (0–23) × 15 = longitude. */
export const SOLAR_TERMS: readonly Names[] = [
  make("春分", "春分", "춘분", "Xuân phân", "Spring Equinox"),
  make("清明", "清明", "청명", "Thanh minh", "Pure Brightness"),
  make("穀雨", "谷雨", "곡우", "Cốc vũ", "Grain Rain"),
  make("立夏", "立夏", "입하", "Lập hạ", "Start of Summer"),
  make("小滿", "小满", "소만", "Tiểu mãn", "Grain Buds"),
  make("芒種", "芒种", "망종", "Mang chủng", "Grain in Ear"),
  make("夏至", "夏至", "하지", "Hạ chí", "Summer Solstice"),
  make("小暑", "小暑", "소서", "Tiểu thử", "Minor Heat"),
  make("大暑", "大暑", "대서", "Đại thử", "Major Heat"),
  make("立秋", "立秋", "입추", "Lập thu", "Start of Autumn"),
  make("處暑", "处暑", "처서", "Xử thử", "End of Heat"),
  make("白露", "白露", "백로", "Bạch lộ", "White Dew"),
  make("秋分", "秋分", "추분", "Thu phân", "Autumn Equinox"),
  make("寒露", "寒露", "한로", "Hàn lộ", "Cold Dew"),
  make("霜降", "霜降", "상강", "Sương giáng", "Frost's Descent"),
  make("立冬", "立冬", "입동", "Lập đông", "Start of Winter"),
  make("小雪", "小雪", "소설", "Tiểu tuyết", "Minor Snow"),
  make("大雪", "大雪", "대설", "Đại tuyết", "Major Snow"),
  make("冬至", "冬至", "동지", "Đông chí", "Winter Solstice"),
  make("小寒", "小寒", "소한", "Tiểu hàn", "Minor Cold"),
  make("大寒", "大寒", "대한", "Đại hàn", "Major Cold"),
  make("立春", "立春", "입춘", "Lập xuân", "Start of Spring"),
  make("雨水", "雨水", "우수", "Vũ thủy", "Rain Water"),
  make("驚蟄", "惊蛰", "경칩", "Kinh trập", "Awakening of Insects"),
];
