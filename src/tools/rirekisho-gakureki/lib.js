// 履歴書の学歴：入学・卒業の年月を計算する（日本の学校は4月入学・3月卒業）
import { formatYm } from '../../lib/wareki.js';

/** 小学校に入学する年。4月1日生まれまでが早生まれ側（前の学年）に入る。 */
export function elementaryEntryYear(by, bm, bd) {
  return bm < 4 || (bm === 4 && bd === 1) ? by + 6 : by + 7;
}

/** 早生まれ（1月1日〜4月1日生まれ）かどうか */
export function isHayaumare(bm, bd) {
  return bm < 4 || (bm === 4 && bd === 1);
}

export const AFTER_HIGH = {
  none: { label: '進学しない' },
  univ4: { label: '大学（4年制）', school: '大学', years: 4 },
  univ6: { label: '大学（6年制：医・歯・薬・獣医など）', school: '大学', years: 6 },
  tandai: { label: '短期大学（2年制）', school: '短期大学', years: 2 },
  senmon: { label: '専門学校', school: '専門学校', years: null },
};
export const AFTER_KOSEN = {
  none: { label: '進学しない' },
  senkouka: { label: '専攻科（2年）', school: '高等専門学校 専攻科', years: 2, entryLabel: '入学' },
  hennyu: { label: '大学に3年次編入（2年）', school: '大学', years: 2, entryLabel: '3年次編入学' },
};

/**
 * 学歴を年表にする。
 * opts: { by, bm, bd, high: 'koko'|'kosen'|'none', highRepeat, ronin, after, senmonYears, afterRepeat, grad: 'none'|'master'|'doctor' }
 * 返り値: [{ school, entry: {y,m,label}, exit: {y,m,label} }]
 */
export function buildHistory(opts) {
  const { by, bm, bd } = opts;
  const n = (v) => Math.max(0, Number(v) || 0);
  const rows = [];
  const push = (school, entryY, years, entryLabel = '入学', exitLabel = '卒業') => {
    const exitY = entryY + years;
    rows.push({ school, entry: { y: entryY, m: 4, label: entryLabel }, exit: { y: exitY, m: 3, label: exitLabel } });
    return exitY;
  };

  let y = elementaryEntryYear(by, bm, bd);
  y = push('小学校', y, 6);
  y = push('中学校', y, 3);
  if (opts.high === 'none') return rows;

  if (opts.high === 'kosen') {
    y = push('高等専門学校', y, 5 + n(opts.highRepeat));
    const a = AFTER_KOSEN[opts.after] || AFTER_KOSEN.none;
    if (!a.years) return rows;
    y = push(a.school, y + n(opts.ronin), a.years + n(opts.afterRepeat), a.entryLabel);
    if (opts.after === 'hennyu') y = addGrad(rows, y, opts.grad, push);
    return rows;
  }

  y = push('高等学校', y, 3 + n(opts.highRepeat));
  const a = AFTER_HIGH[opts.after] || AFTER_HIGH.none;
  if (opts.after === 'none' || !a) return rows;
  const years = opts.after === 'senmon' ? Math.min(4, Math.max(1, n(opts.senmonYears) || 2)) : a.years;
  y = push(a.school, y + n(opts.ronin), years + n(opts.afterRepeat));
  if (opts.after === 'univ4' || opts.after === 'univ6') y = addGrad(rows, y, opts.grad, push);
  return rows;
}

function addGrad(rows, y, grad, push) {
  if (grad === 'master' || grad === 'doctor') {
    y = push('大学院 修士課程', y, 2, '入学', '修了');
    if (grad === 'doctor') y = push('大学院 博士後期課程', y, 3, '入学', '修了');
  }
  return y;
}

/**
 * 履歴書の学歴欄に書く行（中学校卒業から）。
 * today: { y, m } 卒業月がこれより後なら「卒業見込み」にする。
 */
export function rirekishoLines(rows, style, today) {
  const lines = [];
  rows.forEach((r, i) => {
    const name = `〇〇${r.school}`;
    const after = (p) => today && (p.y > today.y || (p.y === today.y && p.m > today.m));
    if (i >= 2) {
      const label = after(r.entry) ? `${r.entry.label}予定` : r.entry.label;
      lines.push(`${formatYm(r.entry.y, r.entry.m, style)}　${name}　${label}`);
    }
    if (i >= 1) {
      const label = after(r.exit) ? `${r.exit.label}見込み` : r.exit.label;
      lines.push(`${formatYm(r.exit.y, r.exit.m, style)}　${name}　${label}`);
    }
  });
  return lines;
}
