import { $, yen } from '../../lib/ui.js';
import { convert, round, daysFromHolidays, daysFromWeekly, UNITS } from './lib.js';

const DAYS_UI = {
  holidays: { label: '年間休日（日）', value: 120, min: 0, max: 364 },
  weekly: { label: '週の勤務日数（日）', value: 5, min: 0.5, max: 7 },
  days: { label: '月の勤務日数（日）', value: 20, min: 0.5, max: 31 },
};

function monthDays() {
  const mode = $('#daysMode').value;
  const v = Number($('#daysValue').value);
  const u = DAYS_UI[mode];
  if (!(v >= u.min && v <= u.max)) return null;
  if (mode === 'holidays') return daysFromHolidays(v);
  if (mode === 'weekly') return daysFromWeekly(v);
  return v;
}

function fail(msg) {
  $('#answer').textContent = '';
  $('#mainLabel').textContent = '';
  $('#rows').innerHTML = '';
  $('#detail').innerHTML = '';
  const s = document.createElement('span'); s.className = 'error'; s.textContent = msg; $('#detail').append(s);
}

function render() {
  const days = monthDays();
  $('#daysHint').textContent = days ? `月平均 ${days.toFixed(1)} 日として計算します。` : '';
  const amount = Number($('#amount').value);
  const hours = Number($('#hours').value);
  const bonus = Number($('#bonus').value || 0);
  if (!($('#amount').value !== '' && amount >= 0)) return fail('金額を0以上の数字で入れてください。');
  if (!(hours > 0 && hours <= 24)) return fail('1日の労働時間は24時間以内で入れてください。');
  if (!days) return fail('勤務日数の欄を確かめてください。');
  if (!(bonus >= 0 && bonus <= 24)) return fail('賞与は0から24か月分の間で入れてください。');

  const unit = $('#unit').value;
  const r = convert(amount, unit, { hours, days, bonus });
  // いちばん知りたい値: 時給・日給なら年収、月給・年収なら時給
  const main = unit === 'hour' || unit === 'day' ? 'year' : 'hour';
  $('#mainLabel').textContent = `${UNITS[main]}にすると`;
  $('#answer').textContent = `${yen(round(r[main]))}円`;

  const line = (k, note = '') => `<tr${k === unit ? ' class="mark"' : ''}><th scope="row">${UNITS[k]}${k === unit ? '（入力）' : ''}</th><td class="num">${yen(round(r[k]))}円</td><td>${note}</td></tr>`;
  $('#rows').innerHTML = [
    line('hour'),
    line('day', `${hours}時間`),
    line('month', `${days.toFixed(1)}日・${round(r.monthlyHours * 10) / 10}時間`),
    line('year', bonus ? `月給×12か月＋賞与${bonus}か月分（${yen(round(r.bonusTotal))}円）` : '月給×12か月'),
  ].join('');
  $('#detail').textContent = `どれも税金や社会保険料を引く前の額面です。年間の労働時間は${yen(round(r.yearlyHours))}時間として計算しています。`;
}

$('#daysMode').addEventListener('change', () => {
  const u = DAYS_UI[$('#daysMode').value];
  $('#daysLabel').textContent = u.label;
  $('#daysValue').value = u.value;
  $('#daysValue').min = u.min;
  $('#daysValue').max = u.max;
});
$('#form').addEventListener('input', render);
$('#form').addEventListener('change', render);
$('#form').addEventListener('submit', (e) => e.preventDefault());
render();
