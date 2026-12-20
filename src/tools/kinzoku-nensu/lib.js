// 勤続年数（期間を◯年◯か月◯日で表す）
import { shift } from '../../lib/calendar.js';

const dim = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); // m は0始まり

/** start から end までの期間（end は含まない）を年・月・日で。月は「同じ日付」を基準に数え、月末は丸める */
export function diffYmd(start, end) {
  let k = (end.getUTCFullYear() - start.getUTCFullYear()) * 12 + (end.getUTCMonth() - start.getUTCMonth());
  while (k > 0 && addMonths(start, k) > end) k--;
  const base = addMonths(start, k);
  const d = Math.round((end - base) / 86400000);
  return { y: Math.floor(k / 12), m: k % 12, d };
}

/** 勤続期間。inclusive なら入社日と終了日の両方を在籍日として数える */
export function tenure(start, end, inclusive = true) {
  if (end < start) throw new Error('終了日が入社日より前です');
  const to = inclusive ? shift(end, 1) : end;
  const ymd = diffYmd(start, to);
  const days = Math.round((to - start) / 86400000);
  return { ...ymd, totalMonths: ymd.y * 12 + ymd.m, days };
}

/** 月を足す（月末は丸める: 1月31日の1か月後は2月28日か29日） */
export function addMonths(d, n) {
  const y = d.getUTCFullYear(), m = d.getUTCMonth() + n;
  const ty = y + Math.floor(m / 12), tm = ((m % 12) + 12) % 12;
  return new Date(Date.UTC(ty, tm, Math.min(d.getUTCDate(), dim(ty, tm))));
}

/** 年数の丸め（1年未満の扱い） */
export function roundYears(t, how) {
  const frac = t.m > 0 || t.d > 0;
  if (how === 'up') return t.y + (frac ? 1 : 0);
  if (how === 'half') return t.y + (t.m >= 6 ? 1 : 0);
  return t.y;
}

export const MILESTONES = [[6, '入社から6か月'], [12, '勤続1年'], [36, '勤続3年'], [60, '勤続5年'], [120, '勤続10年'], [180, '勤続15年'], [240, '勤続20年'], [300, '勤続25年'], [360, '勤続30年']];
