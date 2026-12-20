import { $ } from '../../lib/ui.js';
import { WEEK, parse, iso, shift, label, addBusinessDays, daysBetween, countBusinessDays, holidaysIn, parseExtra } from './lib.js';

const today = new Date();
const todayIso = iso(new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())));
$('#start').value = todayIso;
$('#from').value = todayIso;
$('#to').value = iso(shift(parse(todayIso), 30));

// 休みの曜日のチェックボックス（月曜始まりで並べる）
for (const w of [1, 2, 3, 4, 5, 6, 0]) {
  const l = document.createElement('label');
  l.innerHTML = `<input type="checkbox" name="closed" value="${w}"${w === 0 || w === 6 ? ' checked' : ''}> ${WEEK[w]}`;
  $('#closed').append(l);
}

const val = (name) => document.querySelector(`input[name="${name}"]:checked`).value;

function opts(baseYear) {
  return {
    closed: [...document.querySelectorAll('input[name="closed"]:checked')].map((c) => Number(c.value)),
    holidays: $('#useHolidays').checked,
    yearEnd: $('#yearEnd').checked,
    extra: parseExtra($('#extra').value, baseYear),
  };
}

function inRange(d) {
  return d && d.getUTCFullYear() >= 1980 && d.getUTCFullYear() <= 2099;
}

function fail(msg) {
  $('#answer').textContent = '';
  $('#detail').innerHTML = '';
  const s = document.createElement('span'); s.className = 'error'; s.textContent = msg; $('#detail').append(s);
  $('#skipBox').innerHTML = '';
}

function list(title, items) {
  if (!items.length) return '';
  const lis = items.map((x) => `<li>${label(x.date)} ${x.name || x.reason}</li>`).join('');
  return `<h3>${title}</h3><ul>${lis}</ul>`;
}

function render() {
  const mode = val('mode');
  $('#afterBox').hidden = mode !== 'after';
  $('#betweenBox').hidden = mode !== 'between';
  $('#offBox').open = $('#offBox').open || (mode === 'after' && val('count') === 'business');

  if (mode === 'after') {
    const start = parse($('#start').value);
    const n = Number($('#n').value);
    if (!inRange(start)) return fail('開始日を1980年から2099年の間で選んでください。');
    if (!Number.isInteger(n) || n < 0 || n > 10000) return fail('日数は0から10000までの整数で入れてください。');
    const sign = Number($('#dir').value);
    const word = sign > 0 ? '後' : '前';
    if (val('count') === 'calendar') {
      const d = shift(start, n * sign);
      if (!inRange(d)) return fail('結果が1980年から2099年の範囲を超えます。');
      $('#answer').textContent = label(d);
      const h = holidaysIn(start, d).filter((x) => iso(x.date) !== iso(start));
      $('#detail').textContent = `${label(start)}の${n}日${word}です。${n % 7 === 0 && n ? `ちょうど${n / 7}週間${word}にあたります。` : ''}`;
      $('#skipBox').innerHTML = list('途中にある祝日', h);
    } else {
      let r;
      try { r = addBusinessDays(start, n * sign, opts(start.getUTCFullYear())); } catch (e) { return fail(e.message); }
      if (!inRange(r.date)) return fail('結果が1980年から2099年の範囲を超えます。');
      const cal = Math.abs(daysBetween(start, r.date));
      $('#answer').textContent = label(r.date);
      $('#detail').textContent = `${label(start)}から${n}営業日${word}です。カレンダーでは${cal}日${word}になります。`;
      $('#skipBox').innerHTML = list('飛ばした休み（曜日の休みを除く）', r.skipped);
    }
  } else {
    const a = parse($('#from').value), b = parse($('#to').value);
    if (!inRange(a) || !inRange(b)) return fail('2つの日付を1980年から2099年の間で選んでください。');
    const inc = $('#includeStart').checked;
    const days = Math.abs(daysBetween(a, b, inc));
    const o = opts(a.getUTCFullYear());
    const { business, off } = countBusinessDays(a, b, o, inc);
    $('#answer').textContent = `${days}日`;
    const weeks = Math.floor(days / 7), rest = days % 7;
    const offText = Object.entries(off).map(([k, v]) => `${k}${v}日`).join('、');
    $('#detail').textContent = `${label(a <= b ? a : b)}から${label(a <= b ? b : a)}まで（${inc ? '開始日を含む' : '開始日を含まない'}）。${weeks ? `${weeks}週間${rest ? `と${rest}日` : ''}。` : ''}このうち営業日は${business}日です${offText ? `（休み: ${offText}）` : ''}。`;
    const lo = a <= b ? a : b, hi = a <= b ? b : a;
    $('#skipBox').innerHTML = list('期間中の祝日', holidaysIn(inc ? lo : shift(lo, 1), hi));
  }
}

$('#form').addEventListener('input', render);
$('#form').addEventListener('change', render);
$('#form').addEventListener('submit', (e) => e.preventDefault());
render();
