// ビルド時に早見表を静的HTMLとして出す（JSが動かない環境や検索エンジン向け）。表示時は app.js が今年の値で描き直す。
import { table } from './lib.js';

export function render({ thisYear }) {
  const rows = table(1926, thisYear, thisYear)
    .map((r) => `<tr data-year="${r.y}"><th scope="row">${r.y}年</th><td>${r.wareki}</td><td>${r.eto.kanshi}（${r.eto.branch}）</td><td class="num">${r.before}歳</td><td class="num">${r.after}歳</td></tr>`)
    .join('\n');
  return {
    rows,
    title: `年齢早見表（${thisYear}年）`,
    note: `${thisYear}年の満年齢です。誕生日をまだ迎えていなければ「誕生日前」の列を見てください。`,
  };
}
