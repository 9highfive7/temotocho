import { $, setupOffDays, bindCopy } from '../../lib/ui.js';

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s) => s.replace(/[&<>"']/g, (c) => ESC[c]);
import { parse, iso, shift, label } from '../../lib/calendar.js';
import { plan, slack } from './lib.js';

const now = new Date();
const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
$('#deadline').value = iso(shift(today, 30));
const opts = await setupOffDays();

let seq = 0;
function addItem(name = '', days = 1) {
  const i = ++seq;
  const tr = document.createElement('tr');
  tr.innerHTML = `<td><label class="sr-only" for="n${i}">工程の名前</label><input type="text" id="n${i}" class="i-name"></td>
<td><label class="sr-only" for="d${i}">かかる日数</label><input type="number" id="d${i}" class="i-days" inputmode="numeric" min="1" max="250" step="1"></td>
<td><button type="button" class="quiet copy-btn i-del">削除</button></td>`;
  tr.querySelector('.i-name').value = name;
  tr.querySelector('.i-days').value = days;
  tr.querySelector('.i-del').addEventListener('click', () => { tr.remove(); render(); });
  $('#items').append(tr);
}
addItem('資料集め', 3);
addItem('下書き', 5);
addItem('見直し・修正', 2);
addItem('印刷・提出の準備', 1);
$('#addItem').addEventListener('click', () => { addItem(); render(); $('#items tr:last-child .i-name').focus(); });

const short = (d) => `${d.getUTCMonth() + 1}月${d.getUTCDate()}日（${'日月火水木金土'[d.getUTCDay()]}）`;
let copyText = '';

function fail(msg) {
  $('#answer').textContent = '';
  $('#rows').innerHTML = '';
  $('#detail').innerHTML = '';
  const s = document.createElement('span'); s.className = 'error'; s.textContent = msg; $('#detail').append(s);
  copyText = '';
}

function render() {
  const deadline = parse($('#deadline').value);
  if (!deadline) return fail('締め切り日を選んでください。');
  const steps = [];
  let n = 0;
  for (const tr of document.querySelectorAll('#items tr')) {
    n++;
    const days = Number(tr.querySelector('.i-days').value);
    const name = tr.querySelector('.i-name').value.trim() || `工程${n}`;
    steps.push({ name, days });
  }
  const buffer = Math.max(0, Math.floor(Number($('#buffer').value) || 0));
  let r;
  try { r = plan(deadline, steps, opts(deadline.getUTCFullYear()), { useDeadline: $('#useDeadline').checked, buffer }); } catch (e) { return fail(e.message); }
  $('#answer').textContent = label(r.start);
  const sl = slack(today, r.start, opts(today.getUTCFullYear()));
  const parts = [`工程と予備を合わせて${r.total}営業日です。`];
  if (sl > 0) parts.push(`今日から始めると、${sl}営業日の余裕があります。`);
  else if (sl === 0) parts.push('今日が始める日です。');
  else parts.push(`今日から始めると${-sl}営業日足りません。工程の日数を見直すか、予備の日数を減らすと、どこまで縮められるかがわかります。`);
  if (r.lastDay < deadline && $('#useDeadline').checked) parts.push(`締め切り日が休みなので、その前の営業日（${short(r.lastDay)}）までに終える予定にしています。`);
  $('#detail').textContent = parts.join('');
  const rows = r.steps.map((s) => `<tr><th scope="row">${esc(s.name)}</th><td>${short(s.start)}</td><td>${short(s.end)}</td><td class="num">${s.days}日</td></tr>`);
  if (r.buffer) rows.push(`<tr><th scope="row">予備</th><td>${short(r.buffer.start)}</td><td>${short(r.buffer.end)}</td><td class="num">${r.buffer.days}日</td></tr>`);
  rows.push(`<tr><th scope="row">締め切り</th><td colspan="3">${label(deadline)}</td></tr>`);
  $('#rows').innerHTML = rows.join('');
  copyText = [...r.steps.map((s) => `${s.name}：${short(s.start)}〜${short(s.end)}（${s.days}日）`),
    ...(r.buffer ? [`予備：${short(r.buffer.start)}〜${short(r.buffer.end)}`] : []),
    `締め切り：${label(deadline)}`].join('\n');
}

bindCopy($('#copy'), () => copyText);
$('#form').addEventListener('input', render);
$('#form').addEventListener('change', render);
$('#form').addEventListener('submit', (e) => e.preventDefault());
render();
