// 日付計算：◯日後・◯日前、期間の日数、営業日（土日・祝日・独自の休み）
import { holidayName } from '../../lib/holidays.js';

export const WEEK = ['日', '月', '火', '水', '木', '金', '土'];
const DAY = 86400000;

export function parse(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCMonth() === +m[2] - 1 ? d : null;
}
export const iso = (d) => d.toISOString().slice(0, 10);
export const shift = (d, n) => new Date(d.getTime() + n * DAY);
export function label(d) {
  return `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月${d.getUTCDate()}日（${WEEK[d.getUTCDay()]}）`;
}

/**
 * 休みかどうかと、その理由。
 * opts: { closed: [0,6]（休みの曜日）, holidays: true（祝日を休む）, yearEnd: true（12/29〜1/3）, extra: ['2027-01-04', ...] }
 */
export function offReason(d, opts) {
  const k = iso(d);
  if ((opts.extra || []).includes(k)) return '指定した休み';
  if (opts.holidays !== false) {
    const h = holidayName(k);
    if (h) return h;
  }
  if (opts.yearEnd) {
    const md = k.slice(5);
    if (md >= '12-29' || md <= '01-03') return '年末年始';
  }
  if ((opts.closed || []).includes(d.getUTCDay())) return `${WEEK[d.getUTCDay()]}曜日`;
  return null;
}

/** 営業日で n 日後（n<0 なら前）。開始日は数えない。飛ばした休みの一覧も返す */
export function addBusinessDays(start, n, opts) {
  if ((opts.closed || []).length >= 7) throw new Error('すべての曜日が休みになっています');
  const step = n >= 0 ? 1 : -1;
  let left = Math.abs(n);
  let d = start;
  const skipped = [];
  let guard = 0;
  while (left > 0) {
    d = shift(d, step);
    const r = offReason(d, opts);
    if (r) {
      if (!r.endsWith('曜日')) skipped.push({ date: d, reason: r });
    } else left--;
    if (++guard > 40000) throw new Error('計算できる範囲を超えました');
  }
  return { date: d, skipped };
}

/** 2つの日付の間の日数（b−a）。includeStart なら開始日も1日と数える */
export function daysBetween(a, b, includeStart = false) {
  const diff = Math.round((b - a) / DAY);
  return diff + (includeStart ? Math.sign(diff || 1) : 0);
}

/** a の翌日から b まで（includeStart なら a から）の営業日数と休みの内訳 */
export function countBusinessDays(a, b, opts, includeStart = false) {
  let [from, to] = a <= b ? [a, b] : [b, a];
  if (!includeStart) from = shift(from, 1);
  let business = 0;
  const off = {};
  for (let d = from; d <= to; d = shift(d, 1)) {
    const r = offReason(d, opts);
    if (r) {
      const key = r.endsWith('曜日') ? r : r === '年末年始' || r === '指定した休み' ? r : '祝日・休日';
      off[key] = (off[key] || 0) + 1;
    } else business++;
  }
  return { business, off };
}

/** 範囲内の祝日（表示用） */
export function holidaysIn(a, b) {
  const [from, to] = a <= b ? [a, b] : [b, a];
  const out = [];
  for (let d = from; d <= to; d = shift(d, 1)) {
    const h = holidayName(iso(d));
    if (h) out.push({ date: d, name: h });
  }
  return out;
}

/** 「1/4, 2027-05-06」のような入力から日付の配列を作る。年のないものは基準年と翌年の両方に展開 */
export function parseExtra(text, baseYear) {
  const out = [];
  for (const raw of String(text).split(/[\s,、]+/)) {
    const s = raw.trim().replace(/[／/.]/g, '-');
    if (!s) continue;
    let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
    if (m) {
      const d = parse(`${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`);
      if (d) out.push(iso(d));
      continue;
    }
    m = /^(\d{1,2})-(\d{1,2})$/.exec(s);
    if (m) {
      for (const y of [baseYear - 1, baseYear, baseYear + 1]) {
        const d = parse(`${y}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}`);
        if (d) out.push(iso(d));
      }
    }
  }
  return out;
}
