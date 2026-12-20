import { $ } from '../../lib/ui.js';
import { warekiOfYear, eraChangeNote, eto, agesIn, seirekiOf, table } from './lib.js';

const thisYear = new Date().getFullYear();

function showSeireki() {
  const v = $('#sy').value.trim();
  const y = Number(v);
  if (!v) { $('#sAnswer').textContent = ''; $('#sNote').textContent = ''; return; }
  if (!Number.isInteger(y) || y < 1868 || y > 2100) {
    $('#sAnswer').textContent = '';
    $('#sNote').innerHTML = '<span class="error">1868から2100までの西暦を入力してください。</span>';
    return;
  }
  $('#sAnswer').textContent = warekiOfYear(y);
  const e = eto(y);
  const [b, a] = agesIn(y, thisYear);
  const age = y <= thisYear ? `${y}年生まれの人は、${thisYear}年の誕生日前は${b}歳、誕生日以降は${a}歳です。` : '';
  $('#sNote').textContent = [eraChangeNote(y), `干支は${e.kanshi}（${e.animal}年）。`, age].filter(Boolean).join(' ');
}

function showWareki() {
  const v = $('#wy').value.trim();
  if (!v) { $('#wAnswer').textContent = ''; $('#wNote').textContent = ''; return; }
  const r = seirekiOf($('#we').value, Number(v));
  if (!r.ok) {
    $('#wAnswer').textContent = '';
    $('#wNote').innerHTML = '';
    const s = document.createElement('span'); s.className = 'error'; s.textContent = r.message; $('#wNote').append(s);
    return;
  }
  $('#wAnswer').textContent = `${r.year}年`;
  $('#wNote').textContent = eraChangeNote(r.year);
}

function renderTable() {
  const rows = table(1926, thisYear, thisYear);
  const tbody = $('#rows');
  const frag = document.createDocumentFragment();
  for (const r of rows) {
    const tr = document.createElement('tr');
    tr.dataset.year = r.y;
    tr.innerHTML = `<th scope="row">${r.y}年</th><td>${r.wareki}</td><td>${r.eto.kanshi}（${r.eto.branch}）</td><td class="num">${r.before}歳</td><td class="num">${r.after}歳</td>`;
    frag.append(tr);
  }
  tbody.replaceChildren(frag);
  $('#tableNote').textContent = `${thisYear}年の満年齢です。誕生日をまだ迎えていなければ「誕生日前」の列を見てください。`;
  $('#tableTitle').textContent = `年齢早見表（${thisYear}年）`;
}

function markRow() {
  const y = $('#sy').value.trim() || '';
  for (const tr of document.querySelectorAll('#rows tr')) tr.classList.toggle('mark', tr.dataset.year === y);
}

$('#sy').addEventListener('input', () => { showSeireki(); markRow(); });
$('#wy').addEventListener('input', showWareki);
$('#we').addEventListener('change', showWareki);
for (const f of document.querySelectorAll('form')) f.addEventListener('submit', (e) => e.preventDefault());
renderTable();
showSeireki();
showWareki();
