import { $, yen } from '../../lib/ui.js';
import { counts, manuscriptLines, pages } from './lib.js';

function render() {
  const text = $('#text').value;
  const [cols, rows] = $('#paper').value.split('x').map(Number);
  const opts = { cols, indent: $('#indent').checked, hang: $('#hang').checked, halfPair: $('#halfPair').checked };
  const c = counts(text);
  const lines = manuscriptLines(text, opts);
  const p = pages(lines, rows);

  $('#answer').textContent = p.pages ? `${p.pages}枚` : '0枚';
  const parts = [];
  if (lines) parts.push(`${lines}行で、${p.pages}枚目の${p.lastRows}行目まで使います。`);
  const target = Number($('#target').value);
  if (target > 0) {
    const need = Math.round(target * rows);
    if (lines >= need) parts.push(`指定の${target}枚（${need}行）に届いています。`);
    else parts.push(`指定の${target}枚（${need}行）まで、あと${need - lines}行（およそ${yen((need - lines) * cols)}字）です。`);
  }
  $('#detail').textContent = parts.join('');

  const row = (k, v) => `<tr><th scope="row">${k}</th><td class="num">${yen(v)}</td></tr>`;
  $('#rows').innerHTML = [
    row('文字数（空白を含む・改行を除く）', c.withSpaces),
    row('文字数（空白と改行を除く）', c.withoutSpaces),
    row('文字数（改行も1字と数える）', c.withNewlines),
    row('段落の数（空行を除く）', c.paragraphs),
    row(`原稿用紙の行数（${cols}字詰め）`, lines),
  ].join('');
}

$('#form').addEventListener('input', render);
$('#form').addEventListener('change', render);
$('#form').addEventListener('submit', (e) => e.preventDefault());
render();
