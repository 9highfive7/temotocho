import { $, yen } from '../../lib/ui.js';
import { parse, iso, label } from '../../lib/calendar.js';
import { tenure, roundYears, addMonths, MILESTONES } from './lib.js';

const now = new Date();
const todayIso = iso(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
$('#end').value = todayIso;

function fail(msg) {
  for (const id of ['#answer', '#rows', '#miles']) $(id).innerHTML = '';
  $('#detail').innerHTML = '';
  const s = document.createElement('span'); s.className = 'error'; s.textContent = msg; $('#detail').append(s);
}

function render() {
  const s = parse($('#start').value), e = parse($('#end').value);
  if (!s || !e) return fail('入社日と終了日を選んでください。');
  if (e < s) return fail('終了日が入社日より前になっています。');
  const t = tenure(s, e, $('#inclusive').checked);
  $('#answer').textContent = `${t.y}年${t.m}か月${t.d}日`;
  $('#detail').textContent = `在籍した月数は${t.totalMonths}か月（端数${t.d}日）、日数にすると${yen(t.days)}日です。`;
  const row = (k, v) => `<tr><th scope="row">${k}</th><td class="num">${v}年</td></tr>`;
  $('#rows').innerHTML = [
    row('1年未満を切り捨て', roundYears(t, 'down')),
    row('1年未満を切り上げ', roundYears(t, 'up')),
    row('6か月以上を切り上げ', roundYears(t, 'half')),
  ].join('');
  const today = parse(todayIso);
  $('#miles').innerHTML = MILESTONES.map(([months, name]) => {
    const d = addMonths(s, months);
    const state = d <= today ? '迎えた' : `あと${yen(Math.round((d - today) / 86400000))}日`;
    return `<tr><th scope="row">${name}</th><td>${label(d)}</td><td>${state}</td></tr>`;
  }).join('');
}

$('#form').addEventListener('input', render);
$('#form').addEventListener('change', render);
$('#form').addEventListener('submit', (e) => e.preventDefault());
render();
