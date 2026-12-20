import { $, bindCopy, yen } from '../../lib/ui.js';
import { split } from './lib.js';

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s) => s.replace(/[&<>"']/g, (c) => ESC[c]);

let seq = 0;
function addItem(name = '', count = 1, mode = 'ratio', value = 1) {
  const i = ++seq;
  const tr = document.createElement('tr');
  tr.innerHTML = `<td><label class="sr-only" for="n${i}">区分</label><input type="text" id="n${i}" class="i-name"></td>
<td><label class="sr-only" for="c${i}">人数</label><input type="number" id="c${i}" class="i-count" inputmode="numeric" min="0" max="999" step="1"></td>
<td><label class="sr-only" for="m${i}">払い方</label><select id="m${i}" class="i-mode"><option value="ratio">比率</option><option value="fixed">金額</option></select></td>
<td><label class="sr-only" for="v${i}">比率・金額</label><input type="number" id="v${i}" class="i-value" inputmode="decimal" min="0" step="any"></td>
<td><button type="button" class="quiet copy-btn i-del">削除</button></td>`;
  tr.querySelector('.i-name').value = name;
  tr.querySelector('.i-count').value = count;
  tr.querySelector('.i-mode').value = mode;
  tr.querySelector('.i-value').value = value;
  tr.querySelector('.i-del').addEventListener('click', () => { tr.remove(); render(); });
  $('#items').append(tr);
}
addItem('上司', 1, 'ratio', 1.5);
addItem('一般', 4, 'ratio', 1);
addItem('新人', 2, 'ratio', 0.5);
$('#addItem').addEventListener('click', () => { addItem(); render(); $('#items tr:last-child .i-name').focus(); });

let copyText = '';
function fail(msg) {
  $('#answer').textContent = '';
  $('#rows').innerHTML = '';
  $('#detail').innerHTML = '';
  const s = document.createElement('span'); s.className = 'error'; s.textContent = msg; $('#detail').append(s);
  copyText = '';
}

function readGroups() {
  return [...document.querySelectorAll('#items tr')].map((tr, i) => ({
    name: tr.querySelector('.i-name').value.trim() || `区分${i + 1}`,
    count: Number(tr.querySelector('.i-count').value) || 0,
    mode: tr.querySelector('.i-mode').value,
    value: Number(tr.querySelector('.i-value').value),
  }));
}

function syncHost(groups) {
  const sel = $('#host');
  const cur = sel.value;
  const opts = [['-1', '調整しない'], ...groups.map((g, i) => [String(i), `${g.name}の1人`])];
  const sig = opts.map((o) => o.join(':')).join('|');
  if (sel.dataset.sig === sig) return;
  sel.innerHTML = opts.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('');
  sel.value = opts.some(([v]) => v === cur) ? cur : '-1';
  sel.dataset.sig = sig;
}

function render() {
  const groups = readGroups();
  syncHost(groups);
  const total = Number($('#total').value);
  let r;
  try {
    r = split(total, groups, { unit: Number($('#unit').value), how: $('#how').value, hostGroup: Number($('#host').value) });
  } catch (e) { return fail(e.message); }
  const people = r.rows.reduce((s, x) => s + (x.count > 0 ? x.count : 0), 0);
  const parts = [`${people}人で${yen(total)}円を払います。`];
  if (r.host && !r.host.over) {
    const h = r.rows[r.host.index];
    parts.push(`幹事（${h.name}の1人）が${yen(r.host.pays)}円にして、集める合計を支払いとぴったり合わせています。`);
    $('#answer').textContent = `${yen(total)}円`;
  } else {
    $('#answer').textContent = `${yen(r.collected)}円`;
    if (r.diff > 0) parts.push(`支払いより${yen(r.diff)}円多く集まります。`);
    else if (r.diff < 0) parts.push(`支払いに${yen(-r.diff)}円足りません。誰かが多めに出すか、幹事の区分を選んでください。`);
    else parts.push('集める合計は支払いとぴったり同じです。');
    if (r.host?.over) parts.push('余りが幹事の1人分より大きいので、幹事の分だけでは調整できません。単位を小さくしてください。');
  }
  $('#detail').textContent = parts.join('');
  const lines = [];
  $('#rows').innerHTML = r.rows.filter((x) => x.count > 0).map((x) => {
    const isHost = r.host && !r.host.over && r.host.index === x.index;
    const sub = isHost ? x.subtotal - r.diff : x.subtotal;
    lines.push(`${x.name}：1人${yen(x.each)}円×${x.count}人${isHost ? `（幹事は${yen(r.host.pays)}円）` : ''}`);
    const note = isHost ? `<br><span class="result-note">うち幹事1人は${yen(r.host.pays)}円</span>` : '';
    return `<tr><th scope="row">${esc(x.name)}</th><td class="num">${yen(x.each)}円${note}</td><td class="num">${x.count}人</td><td class="num">${yen(sub)}円</td></tr>`;
  }).join('');
  copyText = [`合計${yen(total)}円`, ...lines].join('\n');
}

bindCopy($('#copy'), () => copyText);
$('#form').addEventListener('input', render);
$('#form').addEventListener('change', render);
$('#form').addEventListener('submit', (e) => e.preventDefault());
render();
