import { $, setupOffDays } from '../../lib/ui.js';
import { parse, iso, shift, label, daysBetween } from '../../lib/calendar.js';
import { fromLastWorkday, fromRetireDate, months } from './lib.js';

const opts = await setupOffDays();
const now = new Date();
const todayIso = iso(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
$('#date').value = iso(shift(parse(todayIso), 30));

const mode = () => document.querySelector('input[name="mode"]:checked').value;
const WEEK_HEAD = ['日', '月', '火', '水', '木', '金', '土'];

function fail(msg) {
  $('#answer').textContent = '';
  $('#answerLine').hidden = true;
  $('#detail').innerHTML = '';
  const s = document.createElement('span'); s.className = 'error'; s.textContent = msg; $('#detail').append(s);
  $('#calendar').innerHTML = '';
}

function calendarHtml(r, o) {
  const marks = {};
  for (const d of r.leave) marks[iso(d)] = 'leave';
  marks[iso(r.lastWork)] = 'last';
  marks[iso(r.retire)] = r.leave.length ? 'retire' : 'last';
  const ms = months(r.lastWork, r.retire, marks, o);
  const name = { last: '最終出社日', leave: '有給', retire: '退職日（有給）', off: '休み' };
  const legend = `<p class="cal-legend"><span class="cal-key last">最終出社日</span><span class="cal-key leave">有給を使う日</span><span class="cal-key retire">退職日</span><span class="cal-key off">休み</span></p>`;
  return legend + ms.map((m) => `<table class="cal"><caption>${m.y}年${m.m}月</caption>
<thead><tr>${WEEK_HEAD.map((w) => `<th scope="col">${w}</th>`).join('')}</tr></thead>
<tbody>${m.weeks.map((w) => `<tr>${w.map((c) => c ? `<td class="${c.mark}"${c.mark ? ` title="${name[c.mark]}"` : ''}><span class="sr-only">${m.m}月</span>${c.d}${c.mark && c.mark !== 'off' ? `<span class="sr-only">${name[c.mark]}</span>` : ''}</td>` : '<td></td>').join('')}</tr>`).join('')}</tbody></table>`).join('');
}

function render() {
  const isLast = mode() === 'last';
  $('#dateLabel').textContent = isLast ? '最終出社日' : '退職日';
  $('#answerLabel').textContent = isLast ? '退職日は' : '最終出社日は';
  const d = parse($('#date').value);
  const n = Number($('#days').value);
  if (!d || d.getUTCFullYear() < 1980 || d.getUTCFullYear() > 2098) return fail('日付を1980年から2098年の間で選んでください。');
  if (!Number.isInteger(n) || n < 0 || n > 200) return fail('有給の日数は0から200までの整数で入れてください。');
  const o = opts(d.getUTCFullYear());
  if (o.closed.length >= 7) return fail('休みの曜日がすべて選ばれています。勤務する曜日のチェックを外してください。');
  let r;
  try { r = isLast ? fromLastWorkday(d, n, o) : fromRetireDate(d, n, o); } catch (e) { return fail(e.message); }
  $('#answerLine').hidden = false;
  $('#answer').textContent = label(isLast ? r.retire : r.lastWork);
  const span = daysBetween(r.lastWork, r.retire);
  const parts = [`最終出社日は${label(r.lastWork)}、退職日は${label(r.retire)}です。`];
  if (n) parts.push(`有給を${n}日使い、最終出社日から退職日まではカレンダーで${span}日あります。`);
  if (n && r.leave.length) parts.push(`有給は${label(r.leave[0])}から使い始めます。`);
  const daysLeft = daysBetween(parse(todayIso), r.lastWork);
  if (daysLeft > 0) parts.push(`今日から最終出社日まで${daysLeft}日です。`);
  $('#detail').textContent = parts.join('');
  $('#calendar').innerHTML = calendarHtml(r, o);
}

$('#form').addEventListener('input', render);
$('#form').addEventListener('change', render);
$('#form').addEventListener('submit', (e) => e.preventDefault());
render();
