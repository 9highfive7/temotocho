import { $, yen } from '../../lib/ui.js';
import { taxOf, invoice } from './lib.js';

let seq = 0;
function addItem(price = '', qty = 1, rate = 10, name = '') {
  const i = ++seq;
  const tr = document.createElement('tr');
  tr.innerHTML = `<td><label class="sr-only" for="n${i}">品目</label><input type="text" id="n${i}" class="i-name"></td>
<td><label class="sr-only" for="p${i}">単価</label><input type="number" id="p${i}" class="i-price" inputmode="numeric" min="0" step="1"></td>
<td><label class="sr-only" for="q${i}">数量</label><input type="number" id="q${i}" class="i-qty" inputmode="decimal" min="0" step="any"></td>
<td><label class="sr-only" for="r${i}">税率</label><select id="r${i}" class="i-rate"><option value="10">10%</option><option value="8">8%</option></select></td>
<td><button type="button" class="quiet copy-btn i-del">削除</button></td>`;
  tr.querySelector('.i-name').value = name;
  tr.querySelector('.i-price').value = price;
  tr.querySelector('.i-qty').value = qty;
  tr.querySelector('.i-rate').value = String(rate);
  tr.querySelector('.i-del').addEventListener('click', () => { tr.remove(); render(); });
  $('#items').append(tr);
}
addItem(1980, 3, 10, '文房具');
addItem(648, 2, 8, '飲料');
addItem(1234, 1, 10, '送料');
$('#addItem').addEventListener('click', () => { addItem(); render(); $('#items tr:last-child .i-price').focus(); });

const mode = () => document.querySelector('input[name="mode"]:checked').value;

function fail(msg) {
  $('#answer').textContent = '';
  $('#rows').innerHTML = '';
  $('#resHead').innerHTML = '';
  $('#detail').innerHTML = '';
  const s = document.createElement('span'); s.className = 'error'; s.textContent = msg; $('#detail').append(s);
}

function render() {
  const m = mode();
  $('#singleBox').hidden = m !== 'single';
  $('#invoiceBox').hidden = m !== 'invoice';
  const kind = $('#kind').value;
  const rounding = $('#rounding').value;
  $('#mainLabel').textContent = kind === 'ex' ? '税込' : '消費税額';

  if (m === 'single') {
    const v = $('#amount').value;
    const amount = Number(v);
    if (v === '' || !Number.isInteger(amount) || amount < 0 || amount > 1e12) return fail('金額は0以上の整数（円）で入れてください。');
    const r = taxOf(amount, kind, Number($('#rate').value), rounding);
    $('#answer').textContent = `${yen(kind === 'ex' ? r.in : r.tax)}円`;
    $('#resHead').innerHTML = '';
    $('#rows').innerHTML = [['税抜', r.ex], ['消費税', r.tax], ['税込', r.in]]
      .map(([k, v]) => `<tr><th scope="row">${k}</th><td class="num">${yen(v)}円</td></tr>`).join('');
    $('#detail').textContent = '';
    return;
  }

  const items = [];
  for (const tr of document.querySelectorAll('#items tr')) {
    const p = tr.querySelector('.i-price').value, q = tr.querySelector('.i-qty').value;
    if (p === '' && tr.querySelector('.i-name').value === '') continue;
    const price = Number(p), qty = Number(q);
    if (!(price >= 0) || !(qty >= 0) || p === '' || q === '') return fail('単価と数量は0以上の数字で入れてください。');
    items.push({ price, qty, rate: Number(tr.querySelector('.i-rate').value) });
  }
  if (!items.length) return fail('明細を1行以上入れてください。');
  let r;
  try { r = invoice(items, kind, rounding); } catch (e) { return fail(e.message); }
  $('#mainLabel').textContent = kind === 'ex' ? '請求金額（税込）' : 'うち消費税';
  $('#answer').textContent = `${yen(kind === 'ex' ? r.total.in : r.total.tax)}円`;
  $('#resHead').innerHTML = '<tr><th scope="col">税率</th><th scope="col" class="num">税抜</th><th scope="col" class="num">消費税</th><th scope="col" class="num">税込</th></tr>';
  const row = (k, x) => `<tr><th scope="row">${k}</th><td class="num">${yen(x.ex)}円</td><td class="num">${yen(x.tax)}円</td><td class="num">${yen(x.in)}円</td></tr>`;
  $('#rows').innerHTML = r.byRate.map((x) => row(`${x.rate}%対象${x.rate === 8 ? '（軽減税率）' : ''}`, x)).join('') + row('合計', r.total);
  const diff = r.total.perLineTax - r.total.tax;
  $('#detail').textContent = diff === 0
    ? '1行ごとに端数処理した場合も、消費税の合計は同じです。'
    : `1行ごとに端数処理して足すと消費税は${yen(r.total.perLineTax)}円になり、${yen(Math.abs(diff))}円${diff > 0 ? '多く' : '少なく'}なります。インボイス（適格請求書）では、税率ごとの合計に対して1回だけ端数処理します。`;
}

$('#form').addEventListener('input', render);
$('#form').addEventListener('change', render);
$('#form').addEventListener('submit', (e) => e.preventDefault());
render();
