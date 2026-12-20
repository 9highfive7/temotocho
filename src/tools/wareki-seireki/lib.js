// 和暦・西暦の変換と年齢早見表の計算
import { ERAS, erasOfYear, fromWareki, toWareki } from '../../lib/wareki.js';

const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const ANIMALS = ['ねずみ', 'うし', 'とら', 'うさぎ', 'たつ', 'へび', 'うま', 'ひつじ', 'さる', 'とり', 'いぬ', 'いのしし'];

/** 干支（十干十二支）と十二支の動物 */
export function eto(y) {
  const s = (((y - 4) % 10) + 10) % 10;
  const b = (((y - 4) % 12) + 12) % 12;
  return { kanshi: STEMS[s] + BRANCHES[b], branch: BRANCHES[b], animal: ANIMALS[b] };
}

/** birthYear 生まれの人の、year 年における満年齢 [誕生日前, 誕生日以降] */
export function agesIn(birthYear, year) {
  const after = year - birthYear;
  return [Math.max(0, after - 1), after];
}

/** 改元の年なら、境目の説明 */
export function eraChangeNote(y) {
  const eras = erasOfYear(y);
  if (eras.length < 2) return '';
  const e = ERAS.find((x) => x.start[0] === y);
  const [, m, d] = e.start;
  const prevEnd = new Date(Date.UTC(y, m - 1, d - 1));
  return `${y}年は改元の年です。${prevEnd.getUTCMonth() + 1}月${prevEnd.getUTCDate()}日までが${eras[0].label}、${m}月${d}日からが${eras[1].label}です。`;
}

/** 西暦の年 → 表示用の和暦（改元年は「平成31年／令和元年」） */
export function warekiOfYear(y) {
  const eras = erasOfYear(y);
  return eras.map((e) => e.label).join('／');
}

/** 和暦 → 西暦。範囲外なら理由つきでエラーを返す */
export function seirekiOf(eraName, year) {
  const y = fromWareki(eraName, year);
  if (y !== null) return { ok: true, year: y };
  const i = ERAS.findIndex((e) => e.name === eraName);
  if (i > 0) {
    const next = ERAS[i - 1];
    const last = next.start[0] - ERAS[i].start[0] + 1;
    return { ok: false, message: `${eraName}は${last}年（${next.start[0]}年）までです。${eraName}${year}年は存在しません。` };
  }
  return { ok: false, message: '年は1以上の数字で入力してください。' };
}

/** 早見表の行 */
export function table(fromYear, toYear, thisYear) {
  const rows = [];
  for (let y = toYear; y >= fromYear; y--) {
    const [before, after] = agesIn(y, thisYear);
    rows.push({ y, wareki: warekiOfYear(y), eto: eto(y), before, after });
  }
  return rows;
}

export { toWareki };
