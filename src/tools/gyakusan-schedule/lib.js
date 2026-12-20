// 締め切りからの逆算スケジュール（営業日で工程を並べる）
import { addBusinessDays, offReason, shift } from '../../lib/calendar.js';

export const isWorkday = (d, opts) => !offReason(d, opts);

/** d が休みなら、その前のいちばん近い営業日 */
export function onOrBefore(d, opts) {
  let x = d;
  for (let i = 0; !isWorkday(x, opts); i++) {
    x = shift(x, -1);
    if (i > 4000) throw new Error('営業日が見つかりません');
  }
  return x;
}

/** a 以上 b 未満の営業日の数 */
export function workdaysBetween(a, b, opts) {
  let n = 0;
  for (let d = a; d < b; d = shift(d, 1)) if (isWorkday(d, opts)) n++;
  return n;
}

/**
 * 工程を締め切りから逆に並べる。
 * steps: [{ name, days }]（作業する順）。days は営業日で1以上。
 * useDeadline: 締め切り当日も作業に使う。buffer: 最後の工程と締め切りのあいだに空ける予備の営業日
 */
export function plan(deadline, steps, opts, { useDeadline = true, buffer = 0 } = {}) {
  if ((opts.closed || []).length >= 7) throw new Error('すべての曜日が休みになっています');
  if (!steps.length) throw new Error('工程を1つ以上入れてください');
  for (const s of steps) if (!(Number.isInteger(s.days) && s.days >= 1)) throw new Error('日数は1以上の整数で入れてください');
  const lastDay = useDeadline ? onOrBefore(deadline, opts) : addBusinessDays(deadline, -1, opts).date;
  let end = lastDay;
  let bufferRange = null;
  if (buffer > 0) {
    const bEnd = end;
    end = addBusinessDays(end, -buffer, opts).date;
    bufferRange = { start: addBusinessDays(end, 1, opts).date, end: bEnd, days: buffer };
  }
  const out = [];
  for (let i = steps.length - 1; i >= 0; i--) {
    const s = steps[i];
    const start = s.days > 1 ? addBusinessDays(end, -(s.days - 1), opts).date : end;
    out.unshift({ name: s.name, days: s.days, start, end });
    end = addBusinessDays(start, -1, opts).date;
  }
  const total = steps.reduce((a, s) => a + s.days, 0) + buffer;
  return { steps: out, buffer: bufferRange, lastDay, start: out[0].start, total };
}

/** 今日から見た余裕。正なら開始までの営業日、負なら足りない営業日 */
export function slack(today, start, opts) {
  return start >= today ? workdaysBetween(today, start, opts) : -workdaysBetween(start, today, opts);
}
