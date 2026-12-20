// 給与の日割り（入社月・退職月）。暦日・所定労働日・月平均所定労働日数の3通り
import { offReason, shift } from '../../lib/calendar.js';

const dim = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
const day = (y, m, d) => new Date(Date.UTC(y, m, Math.min(d, dim(y, m))));

/** date を含む給与の計算期間。closing は締め日（0なら末日） */
export function period(date, closing) {
  const y = date.getUTCFullYear(), m = date.getUTCMonth(), d = date.getUTCDate();
  if (!closing) return { start: day(y, m, 1), end: day(y, m, 31) };
  if (d <= closing) return { start: shift(day(y, m - 1, closing), 1), end: day(y, m, closing) };
  return { start: shift(day(y, m, closing), 1), end: day(y, m + 1, closing) };
}

export function countDays(a, b) {
  return Math.round((b - a) / 86400000) + 1;
}

export function countWorkdays(a, b, opts) {
  let n = 0;
  for (let d = a; d <= b; d = shift(d, 1)) if (!offReason(d, opts)) n++;
  return n;
}

export function roundYen(n, how) {
  const x = Math.round(n * 1e6) / 1e6; // 浮動小数の誤差をならす
  return how === 'up' ? Math.ceil(x) : how === 'round' ? Math.round(x) : Math.floor(x);
}

/**
 * salary: 月給。date: 入社日または退職日。mode: 'join' | 'leave'
 * opts: 休みの設定。avgDays: 月平均所定労働日数。how: 円未満の端数
 */
export function hiwari({ salary, date, mode, closing, opts, avgDays, how = 'down' }) {
  if (!(salary > 0)) throw new Error('月給を入れてください');
  if (!(avgDays > 0)) throw new Error('月平均所定労働日数を入れてください');
  const p = period(date, closing);
  const w = mode === 'join' ? { start: date, end: p.end } : { start: p.start, end: date };
  const cal = { num: countDays(w.start, w.end), den: countDays(p.start, p.end) };
  const work = { num: countWorkdays(w.start, w.end, opts), den: countWorkdays(p.start, p.end, opts) };
  if (work.den === 0) throw new Error('計算期間に勤務日がありません。休みの設定を確かめてください');
  const methods = [
    { id: 'calendar', ...cal, amount: roundYen((salary * cal.num) / cal.den, how) },
    { id: 'workdays', ...work, amount: roundYen((salary * work.num) / work.den, how) },
    { id: 'average', num: work.num, den: avgDays, amount: roundYen(Math.min(salary, (salary * work.num) / avgDays), how), capped: (salary * work.num) / avgDays > salary },
  ];
  return { period: p, worked: w, methods };
}

/** 年間休日から月平均所定労働日数 */
export const avgFromHolidays = (holidays, yearDays = 365) => (yearDays - holidays) / 12;
