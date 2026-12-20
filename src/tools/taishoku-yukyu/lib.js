// 退職日と有給休暇の消化：最終出社日 ⇔ 退職日 を所定労働日で数えて逆算する
import { offReason, shift, iso } from '../../lib/calendar.js';

/** 最終出社日の翌日から有給を n 日使ったときの退職日と、有給を使う日の一覧 */
export function fromLastWorkday(lastWork, n, opts) {
  const leave = [];
  let d = lastWork;
  let guard = 0;
  while (leave.length < n) {
    d = shift(d, 1);
    if (!offReason(d, opts)) leave.push(d);
    if (++guard > 5000) throw new Error('計算できる範囲を超えました');
  }
  return { lastWork, leave, retire: leave.length ? leave.at(-1) : lastWork };
}

/** 退職日から逆算して、有給を n 日使い切るための最終出社日 */
export function fromRetireDate(retire, n, opts) {
  const leave = [];
  let d = retire;
  let guard = 0;
  // 退職日当日が勤務日ならその日から、休みなら直前の勤務日から有給を当てる
  while (leave.length < n) {
    if (!offReason(d, opts)) leave.unshift(d);
    d = shift(d, -1);
    if (++guard > 5000) throw new Error('計算できる範囲を超えました');
  }
  // 最終出社日 = 有給の初日より前で、いちばん近い勤務日
  let w = leave.length ? shift(leave[0], -1) : retire;
  while (offReason(w, opts)) w = shift(w, -1);
  return { lastWork: w, leave, retire };
}

/** 表示用：start〜end の月ごとのカレンダー（週は日曜始まり） */
export function months(start, end, marks, opts) {
  const out = [];
  let y = start.getUTCFullYear(), m = start.getUTCMonth();
  const endKey = end.getUTCFullYear() * 12 + end.getUTCMonth();
  while (y * 12 + m <= endKey) {
    const first = new Date(Date.UTC(y, m, 1));
    const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const cells = Array(first.getUTCDay()).fill(null);
    for (let d = 1; d <= days; d++) {
      const date = new Date(Date.UTC(y, m, d));
      const k = iso(date);
      cells.push({ d, k, mark: marks[k] || (offReason(date, opts) ? 'off' : '') });
    }
    while (cells.length % 7) cells.push(null);
    out.push({ y, m: m + 1, weeks: Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7)) });
    if (++m > 11) { m = 0; y++; }
  }
  return out;
}
