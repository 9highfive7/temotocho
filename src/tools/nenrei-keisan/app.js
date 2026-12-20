import { $, fillSelect, yen } from '../../lib/ui.js';
import { toWareki } from '../../lib/wareki.js';
import { parse, iso, label } from '../../lib/calendar.js';
import { ageOn, kazoe, daysSince, nextBirthday } from './lib.js';
import { eto } from '../wareki-seireki/lib.js';

const now = new Date();
$('#ref').value = iso(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
const years = [];
for (let y = now.getFullYear(); y >= 1900; y--) years.push([y, `${y}年（${toWareki(y, 12, 31).label}）`]);
fillSelect($('#by'), years, 1990);
fillSelect($('#bm'), Array.from({ length: 12 }, (_, i) => [i + 1, `${i + 1}月`]), 1);

function fillDays() {
  const last = new Date(Number($('#by').value), Number($('#bm').value), 0).getDate();
  const keep = Math.min(Number($('#bd').value) || 1, last);
  fillSelect($('#bd'), Array.from({ length: last }, (_, i) => [i + 1, `${i + 1}日`]), keep);
}
fillDays();

function render() {
  const by = Number($('#by').value), bm = Number($('#bm').value), bd = Number($('#bd').value);
  const birth = new Date(Date.UTC(by, bm - 1, bd));
  const ref = parse($('#ref').value);
  if (!ref) { $('#answer').textContent = ''; $('#rows').innerHTML = ''; $('#detail').textContent = '基準日を選んでください。'; return; }
  if (ref < birth) { $('#answer').textContent = ''; $('#rows').innerHTML = ''; $('#detail').textContent = '基準日が生年月日より前になっています。'; return; }
  const age = ageOn(birth, ref);
  const nb = nextBirthday(birth, ref);
  const e = eto(by);
  $('#answer').textContent = `${age}歳`;
  const rows = [
    ['数え年', `${kazoe(birth, ref)}歳`],
    ['生まれてからの日数', `${yen(daysSince(birth, ref))}日（生まれた日を0日目として）`],
    ['次の誕生日', nb.days === 0 ? `今日が${nb.age}歳の誕生日です` : `${label(nb.date)}に${nb.age}歳（あと${yen(nb.days)}日）`],
    ['生まれた年', `${by}年（${toWareki(by, bm, bd).label}）、${e.kanshi}（${e.animal}年）`],
  ];
  $('#rows').innerHTML = rows.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join('');
  $('#detail').textContent = bm === 2 && bd === 29 ? '2月29日生まれの人は、うるう年でない年は3月1日に1つ年をとるものとして計算しています。' : '';
}

$('#by').addEventListener('change', fillDays);
$('#bm').addEventListener('change', fillDays);
$('#form').addEventListener('input', render);
$('#form').addEventListener('change', render);
$('#form').addEventListener('submit', (e) => e.preventDefault());
render();
