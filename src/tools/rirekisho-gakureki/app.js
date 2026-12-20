import { $, fillSelect, bindCopy } from '../../lib/ui.js';
import { toWareki, formatYm } from '../../lib/wareki.js';
import { buildHistory, rirekishoLines, isHayaumare, AFTER_HIGH, AFTER_KOSEN } from './lib.js';

const now = new Date();
const thisYear = now.getFullYear();
const today = { y: thisYear, m: now.getMonth() + 1 };

const years = [];
for (let y = thisYear - 8; y >= 1940; y--) years.push([y, `${y}年（${toWareki(y, 12, 31).label}）`]);
fillSelect($('#by'), years, 2000);
fillSelect($('#bm'), Array.from({ length: 12 }, (_, i) => [i + 1, `${i + 1}月`]), 4);
const counts = (max) => Array.from({ length: max + 1 }, (_, i) => [i, i === 0 ? 'なし' : `${i}年`]);
fillSelect($('#highRepeat'), counts(3), 0);
fillSelect($('#ronin'), counts(5), 0);
fillSelect($('#afterRepeat'), counts(4), 0);

function fillDays() {
  const y = Number($('#by').value);
  const m = Number($('#bm').value);
  const last = new Date(y, m, 0).getDate();
  const keep = Math.min(Number($('#bd').value) || 2, last);
  fillSelect($('#bd'), Array.from({ length: last }, (_, i) => [i + 1, `${i + 1}日`]), keep);
}

function fillAfter() {
  const kosen = $('#high').value === 'kosen';
  const table = kosen ? AFTER_KOSEN : AFTER_HIGH;
  const prev = $('#after').value;
  const def = kosen ? 'none' : 'univ4';
  fillSelect($('#after'), Object.entries(table).map(([k, v]) => [k, v.label]), table[prev] ? prev : def);
}

fillDays();
fillAfter();

function render() {
  const by = Number($('#by').value), bm = Number($('#bm').value), bd = Number($('#bd').value);
  const style = $('input[name="style"]:checked').value;
  const high = $('#high').value;
  const after = $('#after').value;

  $('#afterSet').hidden = high === 'none';
  $('#senmonField').hidden = after !== 'senmon';
  $('#afterDetail').hidden = after === 'none';
  $('#gradField').hidden = !['univ4', 'univ6', 'hennyu'].includes(after);
  if ($('#gradField').hidden) $('#grad').value = 'none';

  $('#hayaumare').textContent = isHayaumare(bm, bd)
    ? `${bm}月${bd}日生まれは「早生まれ」です。同じ年の4月2日以降に生まれた人より1年早く入学します。`
    : '';

  const rows = buildHistory({
    by, bm, bd, high,
    highRepeat: $('#highRepeat').value,
    ronin: $('#ronin').value,
    after,
    senmonYears: $('#senmonYears').value,
    afterRepeat: $('#afterRepeat').value,
    grad: $('#grad').value,
  });

  const tbody = $('#rows');
  tbody.innerHTML = '';
  for (const r of rows) {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = r.school;
    const td1 = document.createElement('td');
    td1.textContent = formatYm(r.entry.y, r.entry.m, style) + (r.entry.label !== '入学' ? `（${r.entry.label}）` : '');
    const td2 = document.createElement('td');
    td2.textContent = formatYm(r.exit.y, r.exit.m, style) + (r.exit.label !== '卒業' ? `（${r.exit.label}）` : '');
    tr.append(th, td1, td2);
    tbody.append(tr);
  }
  $('#answer').textContent = formatYm(rows[1].exit.y, 3, style);
  $('#copyText').value = rirekishoLines(rows, style, today).join('\n');
}

$('#by').addEventListener('change', () => { fillDays(); render(); });
$('#bm').addEventListener('change', () => { fillDays(); render(); });
$('#high').addEventListener('change', () => { fillAfter(); render(); });
$('#form').addEventListener('change', render);
bindCopy($('#copy'), () => $('#copyText').value);
render();
