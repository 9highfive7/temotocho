import { table, fiscalYear } from './lib.js';

export function rowsHtml(fy) {
  return table(fy).map((r) => `<tr data-g="${r.g}"><th scope="row">${r.name}</th><td>${r.from}</td><td>${r.to}</td><td class="num">${r.age}歳</td></tr>`).join('\n');
}

export function render({ thisYear }) {
  const now = new Date();
  const fy = fiscalYear(thisYear, now.getMonth() + 1);
  return { rows: rowsHtml(fy), title: `${fy}年度の学年早見表` };
}
