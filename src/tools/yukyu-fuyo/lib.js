// 年次有給休暇の付与日数（労働基準法39条、同施行規則24条の3の表）
import { addMonths } from '../kinzoku-nensu/lib.js';

/** 継続勤務の節目（月）: 6か月、1年6か月、…、6年6か月。以後は1年ごとに6年6か月以上の日数 */
export const STEPS = [6, 18, 30, 42, 54, 66, 78];

/** 働き方の区分ごとの付与日数（STEPS の順） */
export const TABLE = {
  full: [10, 11, 12, 14, 16, 18, 20], // 週30時間以上、または週5日以上（年217日以上）
  w4: [7, 8, 9, 10, 12, 13, 15], // 週4日（年169〜216日）
  w3: [5, 6, 6, 8, 9, 10, 11], // 週3日（年121〜168日）
  w2: [3, 4, 4, 5, 6, 6, 7], // 週2日（年73〜120日）
  w1: [1, 2, 2, 2, 3, 3, 3], // 週1日（年48〜72日）
  none: [0, 0, 0, 0, 0, 0, 0], // 年47日以下は法律上の付与なし
};

/** 区分を決める。週30時間以上なら日数にかかわらず通常の付与 */
export function classify({ days, hours30 }) {
  if (hours30) return 'full';
  if (!(days in TABLE)) throw new Error('不明な区分です');
  return days;
}

/** n回目（0始まり）の付与日数 */
export function grantDays(kind, n) {
  const row = TABLE[kind];
  return row[Math.min(n, row.length - 1)];
}

/** 継続勤務の月数を「◯年◯か月」に */
export function stepLabel(months) {
  const y = Math.floor(months / 12), m = months % 12;
  return `${y ? `${y}年` : ''}${m ? `${m}か月` : ''}`;
}

/** 入社日から count 回分の付与予定 */
export function schedule(hire, kind, count = 10) {
  const out = [];
  for (let n = 0; n < count; n++) {
    const months = 6 + 12 * n;
    out.push({ n, months, date: addMonths(hire, months), days: grantDays(kind, n) });
  }
  return out;
}

/** 基準日時点の状況。直近2回の付与分が時効前（付与から2年）で残りうる */
export function status(hire, kind, today) {
  const all = schedule(hire, kind, 60);
  const past = all.filter((g) => g.date <= today);
  const next = all.find((g) => g.date > today) || null;
  const last = past.length ? past[past.length - 1] : null;
  const alive = past.filter((g) => addMonths(g.date, 24) > today);
  const cap = alive.reduce((s, g) => s + g.days, 0);
  return { last, next, alive, cap, count: past.length };
}
