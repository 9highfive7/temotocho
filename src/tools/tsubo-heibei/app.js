import { $, yen } from '../../lib/ui.js';
import { toM2, fromM2, unitPrice, fmt } from './lib.js';

const mode = () => document.querySelector('input[name="mode"]:checked').value;

function fail(msg) {
  for (const id of ['#answer', '#rows', '#types']) $(id).innerHTML = '';
  $('#detail').innerHTML = '';
  const s = document.createElement('span'); s.className = 'error'; s.textContent = msg; $('#detail').append(s);
}

function render() {
  const m = mode();
  $('#valueBox').hidden = m !== 'value';
  $('#sizeBox').hidden = m !== 'size';
  let m2;
  if (m === 'value') {
    const v = Number($('#v').value);
    if ($('#v').value === '' || !(v >= 0) || v > 1e9) return fail('広さを0以上の数字で入れてください。');
    m2 = toM2(v, $('#unit').value);
  } else {
    const w = Number($('#w').value), h = Number($('#h').value);
    if (!(w > 0) || !(h > 0) || w > 1e5 || h > 1e5) return fail('縦と横を0より大きい数字（メートル）で入れてください。');
    m2 = w * h;
  }
  const r = fromM2(m2);
  $('#answer').textContent = `${fmt(r.m2)}㎡ ＝ ${fmt(r.tsubo)}坪 ＝ ${fmt(r.jo, 1)}畳`;
  const rows = [
    ['平米（㎡）', `${fmt(r.m2, 3)}㎡`],
    ['坪', `${fmt(r.tsubo, 3)}坪`],
    ['畳（1畳＝1.62㎡）', `${fmt(r.jo, 2)}畳`],
  ];
  const p = $('#price').value;
  if (p !== '' && Number(p) >= 0 && m2 > 0) {
    const u = unitPrice(Number(p), m2);
    rows.push(['坪単価', `${yen(Math.round(u.perTsubo))}円／坪`], ['平米単価', `${yen(Math.round(u.perM2))}円／㎡`]);
  }
  $('#rows').innerHTML = rows.map(([k, v]) => `<tr><th scope="row">${k}</th><td class="num">${v}</td></tr>`).join('');
  $('#types').innerHTML = r.types.map((t) => `<tr><th scope="row">${t.name}</th><td class="num">${t.l}×${t.s}cm</td><td class="num">${fmt(t.area, 3)}㎡</td><td class="num">${fmt(t.count, 1)}枚</td></tr>`).join('');
  $('#detail').textContent = '畳の大きさは地域や建物によって違います。表の寸法は一般的な目安です。';
}

$('#form').addEventListener('input', render);
$('#form').addEventListener('change', render);
$('#form').addEventListener('submit', (e) => e.preventDefault());
render();
