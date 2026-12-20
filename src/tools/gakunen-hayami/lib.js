// 学年早見表：生年月日と年度から学年を出す
import { elementaryEntryYear } from '../rirekisho-gakureki/lib.js';
import { toWareki } from '../../lib/wareki.js';

/** 日付（年・月）から年度。4月始まり */
export const fiscalYear = (y, m) => (m >= 4 ? y : y - 1);

const NAMES = { '-2': '年少（幼稚園3年保育の1年目）', '-1': '年中', '0': '年長' };

/** 学年の番号 g の名前。1〜6 小学校、7〜9 中学校、10〜12 高校、13〜16 大学1〜4年に相当 */
export function gradeName(g) {
  if (g >= 1 && g <= 6) return `小学${g}年生`;
  if (g >= 7 && g <= 9) return `中学${g - 6}年生`;
  if (g >= 10 && g <= 12) return `高校${g - 9}年生`;
  if (g >= 13 && g <= 16) return `大学${g - 12}年生に相当`;
  if (NAMES[g]) return NAMES[g];
  if (g < -2) return '未就学（幼稚園入園前）';
  return `高校卒業から${g - 12}年目`;
}

/** 生年月日と年度から学年番号 */
export function gradeOf(by, bm, bd, fy) {
  return fy - elementaryEntryYear(by, bm, bd) + 1;
}

/** 年度 fy に学年 g の人が生まれた期間 */
export function birthRange(g, fy) {
  return { from: [fy - g - 6, 4, 2], to: [fy - g - 5, 4, 1] };
}

const fmtYmd = ([y, m, d]) => `${y}年（${toWareki(y, m, d).label}）${m}月${d}日`;

/** 早見表の行 */
export function table(fy, from = -2, to = 16) {
  const rows = [];
  for (let g = from; g <= to; g++) {
    const r = birthRange(g, fy);
    rows.push({ g, name: gradeName(g).replace('（幼稚園3年保育の1年目）', ''), from: fmtYmd(r.from), to: fmtYmd(r.to), age: g + 6 });
  }
  return rows;
}
