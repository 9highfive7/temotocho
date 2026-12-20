import { $, fillSelect } from '../../lib/ui.js';
import { toWareki } from '../../lib/wareki.js';
import { elementaryEntryYear, isHayaumare } from '../rirekisho-gakureki/lib.js';
import { fiscalYear, gradeOf, gradeName, table } from './lib.js';

const now = new Date();
const thisFy = fiscalYear(now.getFullYear(), now.getMonth() + 1);
const years = [];
for (let y = now.getFullYear(); y >= 1980; y--) years.push([y, `${y}年（${toWareki(y, 12, 31).label}）`]);
fillSelect($('#by'), years, now.getFullYear() - 8);
fillSelect($('#bm'), Array.from({ length: 12 }, (_, i) => [i + 1, `${i + 1}月`]), 4);
fillSelect($('#fy'), [-1, 0, 1, 2, 3, 4, 5].map((k) => [thisFy + k, `${thisFy + k}年度${k === 0 ? '（今年度）' : ''}`]), thisFy);

function fillDays() {
  const last = new Date(Number($('#by').value), Number($('#bm').value), 0).getDate();
  const keep = Math.min(Number($('#bd').value) || 2, last);
  fillSelect($('#bd'), Array.from({ length: last }, (_, i) => [i + 1, `${i + 1}日`]), keep);
}
fillDays();

function render() {
  const by = Number($('#by').value), bm = Number($('#bm').value), bd = Number($('#bd').value);
  const fy = Number($('#fy').value);
  const g = gradeOf(by, bm, bd, fy);
  $('#fyLabel').textContent = `${fy}年度は`;
  $('#answer').textContent = gradeName(g);
  const entry = elementaryEntryYear(by, bm, bd);
  const parts = [`小学校の入学は${entry}年4月（${toWareki(entry, 4, 1).label}4月）です。`];
  if (isHayaumare(bm, bd)) parts.push(`${bm}月${bd}日生まれは早生まれで、同じ年の4月2日以降に生まれた人より1つ上の学年です。`);
  $('#detail').textContent = parts.join('');

  if ($('#rows').dataset.fy !== String(fy)) {
    $('#rows').innerHTML = table(fy).map((r) => `<tr data-g="${r.g}"><th scope="row">${r.name}</th><td>${r.from}</td><td>${r.to}</td><td class="num">${r.age}歳</td></tr>`).join('');
    $('#rows').dataset.fy = String(fy);
    $('#tableTitle').textContent = `${fy}年度の学年早見表`;
  }
  for (const tr of document.querySelectorAll('#rows tr')) tr.classList.toggle('mark', tr.dataset.g === String(g));
}

$('#by').addEventListener('change', fillDays);
$('#bm').addEventListener('change', fillDays);
$('#form').addEventListener('change', render);
render();
