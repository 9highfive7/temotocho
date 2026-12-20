import { $ } from '../../lib/ui.js';
import { parse, iso, label } from '../../lib/calendar.js';
import { addMonths } from '../kinzoku-nensu/lib.js';
import { classify, schedule, status, stepLabel } from './lib.js';

const now = new Date();
const todayIso = iso(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
$('#base').value = todayIso;

function fail(msg) {
  $('#answer').textContent = '';
  $('#rows').innerHTML = '';
  $('#detail').innerHTML = '';
  const s = document.createElement('span'); s.className = 'error'; s.textContent = msg; $('#detail').append(s);
}

function render() {
  const hire = parse($('#hire').value), base = parse($('#base').value);
  if (!hire || !base) return fail('入社日と基準日を選んでください。');
  const hours30 = $('#hours30').checked;
  const kind = classify({ days: $('#days').value, hours30 });
  if (kind === 'none') {
    $('#answer').textContent = 'なし';
    $('#detail').textContent = '1年間の勤務日数が47日以下の場合、労働基準法で決められた有給休暇の付与はありません。会社が独自に与えている場合は、就業規則で確かめてください。';
    $('#rows').innerHTML = '';
    return;
  }
  const st = status(hire, kind, base);
  const parts = [];
  if (st.next) {
    $('#answer').textContent = `${label(st.next.date)}に${st.next.days}日`;
  } else {
    $('#answer').textContent = '';
  }
  if (base < hire) parts.push('基準日が入社日より前なので、入社後の予定を表示しています。');
  if (st.last) {
    parts.push(`いちばん最近の付与は${label(st.last.date)}の${st.last.days}日です。`);
    const alive = st.alive.map((g) => `${label(g.date)}の${g.days}日（${label(addMonths(g.date, 24))}に時効）`).join('と');
    parts.push(`時効の2年を過ぎていない付与は${alive}で、まったく使っていなければ合わせて${st.cap}日持っていることになります。`);
  } else {
    parts.push('基準日の時点では、まだ1回も付与されていません。');
  }
  if (hours30 && $('#days').value !== 'full') parts.push('週30時間以上なので、週5日の人と同じ表で数えています。');
  $('#detail').textContent = parts.join('');
  const first = Math.max(0, st.count - 2);
  $('#rows').innerHTML = schedule(hire, kind, first + 6).slice(first).map((g) => {
    const state = g.date > base ? (st.next && g.n === st.next.n ? '次回' : '予定')
      : addMonths(g.date, 24) > base ? '付与済み' : '時効';
    return `<tr><th scope="row">${label(g.date)}</th><td>${stepLabel(g.months)}</td><td class="num">${g.days}日</td><td>${state}</td></tr>`;
  }).join('');
}

$('#form').addEventListener('input', render);
$('#form').addEventListener('change', render);
$('#form').addEventListener('submit', (e) => e.preventDefault());
render();
