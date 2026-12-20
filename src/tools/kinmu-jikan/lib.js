// 勤務時間・残業時間の集計（1分単位）

/** "9:05" や "09:05" を分に。不正なら null */
export function parseHM(s) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(s || '').trim());
  if (!m || +m[2] > 59 || +m[1] > 47) return null;
  return +m[1] * 60 + +m[2];
}

/** 分を「8時間05分」に */
export function fmt(min) {
  const sign = min < 0 ? '−' : '';
  const a = Math.abs(min);
  return `${sign}${Math.floor(a / 60)}時間${String(a % 60).padStart(2, '0')}分`;
}

const overlap = (a1, a2, b1, b2) => Math.max(0, Math.min(a2, b2) - Math.max(a1, b1));
const NIGHTS = [[-120, 300], [1320, 1740], [2760, 3180]]; // 22時〜翌5時（前日分・当日分・翌日分）

/** 1日分。scheduled は所定労働時間（分）。退勤が出勤より前なら日付をまたいだとみなす */
export function day({ start, end, rest = 0, scheduled = 480 }) {
  if (start == null || end == null) throw new Error('出勤と退勤の時刻を入れてください');
  if (!(rest >= 0)) throw new Error('休憩は0分以上で入れてください');
  const span = end > start ? end - start : end + 1440 - start;
  const work = span - rest;
  if (work < 0) throw new Error('休憩が勤務の長さより長くなっています');
  const night = NIGHTS.reduce((s, [a, b]) => s + overlap(start, start + span, a, b), 0);
  const needRest = work > 480 ? 60 : work > 360 ? 45 : 0;
  return {
    span, work, night,
    overScheduled: Math.max(0, work - scheduled),
    overLegal: Math.max(0, work - 480),
    restShort: rest < needRest ? needRest - rest : 0,
  };
}

/** 月の合計の端数（30分未満切り捨て、30分以上切り上げ） */
export function monthRound(min) {
  const r = min % 60;
  return r < 30 ? min - r : min - r + 60;
}

export function total(days) {
  const sum = (k) => days.reduce((s, d) => s + d[k], 0);
  return { days: days.length, work: sum('work'), overScheduled: sum('overScheduled'), overLegal: sum('overLegal'), night: sum('night') };
}
