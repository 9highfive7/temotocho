import { $, bindCopy } from '../../lib/ui.js';
import { toHalf, toFull, tidy, summary, normalizeHyphen } from './lib.js';

const ids = ['alnum', 'symbols', 'space', 'kana', 'hiragana', 'trim', 'collapse', 'jaSpace', 'joinLines', 'allLines', 'hyphen'];

function render() {
  const o = Object.fromEntries(ids.map((id) => [id, $(`#${id}`).checked]));
  const dir = document.querySelector('input[name="dir"]:checked').value;
  $('#kinds').disabled = dir === 'none';
  $('#hiragana').disabled = dir !== 'full';
  $('#joinLines').disabled = o.allLines;
  const src = $('#text').value;
  // 横棒を先にハイフンへそろえ、そのあとの変換で全角・半角を決める
  let s = o.hyphen ? normalizeHyphen(src) : src;
  s = dir === 'half' ? toHalf(s, o) : dir === 'full' ? toFull(s, o) : s;
  s = tidy(s, { ...o, hyphen: false });
  $('#out').value = s;
  const m = summary(src, s);
  $('#detail').textContent = src
    ? `${m.before}字・${m.linesBefore}行を、${m.after}字・${m.linesAfter}行にしました（改行は字数に含めています）。`
    : '';
}

bindCopy($('#copy'), () => $('#out').value);
$('#form').addEventListener('input', render);
$('#form').addEventListener('change', render);
$('#form').addEventListener('submit', (e) => e.preventDefault());
render();
