import { $, setupOffDays, yen } from '../../lib/ui.js';
import { parse, label } from '../../lib/calendar.js';
import { hiwari, avgFromHolidays } from './lib.js';

const opts = await setupOffDays();
const mode = () => document.querySelector('input[name="mode"]:checked').value;
const short = (d) => `${d.getUTCMonth() + 1}月${d.getUTCDate()}日`;
const fmt = (x) => (Number.isInteger(x) ? String(x) : x.toFixed(2));

function fail(msg) {
  $('#answer').textContent = '';
  $('#rows').innerHTML = '';
  $('#detail').innerHTML = '';
  const s = document.createElement('span'); s.className = 'error'; s.textContent = msg; $('#detail').append(s);
}

const NAMES = { calendar: 'その月の暦日数で割る', workdays: 'その月の勤務日数で割る', average: '月平均の勤務日数で割る' };

function render() {
  $('#dateLabel').textContent = mode() === 'join' ? '入社日' : '退職日（最後に在籍する日）';
  const date = parse($('#date').value);
  if (!date) return fail('日付を選んでください。');
  const salary = Number($('#salary').value);
  const hol = Number($('#holidays').value);
  const y = date.getUTCFullYear();
  const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  let r;
  try {
    r = hiwari({ salary, date, mode: mode(), closing: Number($('#closing').value), opts: opts(y), avgDays: avgFromHolidays(hol, leap ? 366 : 365), how: $('#how').value });
  } catch (e) { return fail(e.message); }
  if (r.worked.end < r.worked.start) return fail('計算期間の外の日付です。');
  const [c, w, a] = r.methods;
  $('#answer').textContent = `${yen(c.amount)}円`;
  const parts = [`給与の計算期間は${label(r.period.start)}から${label(r.period.end)}まで、在籍するのは${short(r.worked.start)}から${short(r.worked.end)}までです。`];
  const amounts = r.methods.map((m) => m.amount);
  const gap = Math.max(...amounts) - Math.min(...amounts);
  if (gap > 0) parts.push(`割り方によって、最大で${yen(gap)}円の差があります。`);
  if (a.capped) parts.push('月平均で割ると月給を超えるので、月給を上限にしています。');
  $('#detail').textContent = parts.join('');
  const row = (m, expr) => `<tr><th scope="row">${NAMES[m.id]}</th><td>${expr}</td><td class="num">${yen(m.amount)}円</td></tr>`;
  $('#rows').innerHTML = [
    row(c, `${yen(salary)}円×${c.num}日÷${c.den}日`),
    row(w, `${yen(salary)}円×${w.num}日÷${w.den}日`),
    row(a, `${yen(salary)}円×${w.num}日÷${fmt(a.den)}日`),
  ].join('');
}

$('#form').addEventListener('input', render);
$('#form').addEventListener('change', render);
$('#form').addEventListener('submit', (e) => e.preventDefault());
render();
