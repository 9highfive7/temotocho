import { $ } from '../../lib/ui.js';
import { parseHM, fmt, day, total, monthRound } from './lib.js';

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s) => s.replace(/[&<>"']/g, (c) => ESC[c]);

let seq = 0;
function addItem(name = '', start = '09:00', end = '18:00', rest = 60) {
  const i = ++seq;
  const tr = document.createElement('tr');
  tr.innerHTML = `<td><label class="sr-only" for="n${i}">日（メモ）</label><input type="text" id="n${i}" class="i-name"></td>
<td><label class="sr-only" for="s${i}">出勤</label><input type="time" id="s${i}" class="i-start" step="60"></td>
<td><label class="sr-only" for="e${i}">退勤</label><input type="time" id="e${i}" class="i-end" step="60"></td>
<td><label class="sr-only" for="r${i}">休憩（分）</label><input type="number" id="r${i}" class="i-rest" inputmode="numeric" min="0" max="1440" step="1"></td>
<td><button type="button" class="quiet copy-btn i-del">削除</button></td>`;
  tr.querySelector('.i-name').value = name;
  tr.querySelector('.i-start').value = start;
  tr.querySelector('.i-end').value = end;
  tr.querySelector('.i-rest').value = rest;
  tr.querySelector('.i-del').addEventListener('click', () => { tr.remove(); render(); });
  $('#items').append(tr);
}
addItem('1日目', '09:00', '18:00', 60);
addItem('2日目', '08:52', '20:17', 60);
addItem('3日目', '13:00', '23:40', 45);
$('#addItem').addEventListener('click', () => {
  const last = document.querySelector('#items tr:last-child');
  addItem('', last?.querySelector('.i-start').value || '09:00', last?.querySelector('.i-end').value || '18:00', last?.querySelector('.i-rest').value || 60);
  render();
  $('#items tr:last-child .i-name').focus();
});

function fail(msg) {
  for (const id of ['#rows', '#sums']) $(id).innerHTML = '';
  $('#answer').textContent = '';
  $('#detail').innerHTML = '';
  const s = document.createElement('span'); s.className = 'error'; s.textContent = msg; $('#detail').append(s);
}

function render() {
  const scheduled = parseHM($('#scheduled').value);
  if (scheduled == null) return fail('1日の所定労働時間を入れてください。');
  const days = [];
  const names = [];
  const shortRest = [];
  let n = 0;
  for (const tr of document.querySelectorAll('#items tr')) {
    n++;
    const name = tr.querySelector('.i-name').value.trim() || `${n}日目`;
    let d;
    try {
      d = day({ start: parseHM(tr.querySelector('.i-start').value), end: parseHM(tr.querySelector('.i-end').value), rest: Number(tr.querySelector('.i-rest').value) || 0, scheduled });
    } catch (e) { return fail(`${name}: ${e.message}`); }
    days.push(d); names.push(name);
    if (d.restShort) shortRest.push(name);
  }
  if (!days.length) return fail('日を1行以上入れてください。');
  const t = total(days);
  $('#answer').textContent = fmt(t.work);
  const parts = [`${t.days}日分を1分単位で合計しました。`];
  if (shortRest.length) parts.push(`${shortRest.join('・')}は、休憩が労働基準法の目安（6時間を超えたら45分、8時間を超えたら1時間）より短くなっています。`);
  $('#detail').textContent = parts.join('');
  const row = (k, v) => `<tr><th scope="row">${k}</th><td class="num">${v}</td></tr>`;
  $('#sums').innerHTML = [
    row('所定の時間を超えた時間', fmt(t.overScheduled)),
    row('1日8時間を超えた時間', fmt(t.overLegal)),
    row('8時間超えを月でまとめて丸めた時間（30分未満切り捨て・30分以上切り上げ）', fmt(monthRound(t.overLegal))),
    row('深夜（22時〜5時）にかかった時間', fmt(t.night)),
  ].join('');
  $('#rows').innerHTML = days.map((d, i) => `<tr><th scope="row">${esc(names[i])}</th><td class="num">${fmt(d.work)}</td><td class="num">${fmt(d.overScheduled)}</td><td class="num">${fmt(d.overLegal)}</td><td class="num">${fmt(d.night)}</td></tr>`).join('');
}

$('#form').addEventListener('input', render);
$('#form').addEventListener('change', render);
$('#form').addEventListener('submit', (e) => e.preventDefault());
render();
