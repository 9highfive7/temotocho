// ツール共通のちいさな部品
export const $ = (sel, root = document) => root.querySelector(sel);

/** <select> に選択肢を入れる。items は [value, label] の配列 */
export function fillSelect(select, items, selected) {
  select.innerHTML = '';
  for (const [value, label] of items) {
    const o = document.createElement('option');
    o.value = String(value);
    o.textContent = label;
    if (String(value) === String(selected)) o.selected = true;
    select.append(o);
  }
}

/** ボタンを押すとテキストをコピーし、ボタンの文言で結果を知らせる */
export function bindCopy(button, getText) {
  const original = button.textContent;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(getText());
      button.textContent = 'コピーしました';
    } catch {
      button.textContent = 'コピーできませんでした';
    }
    setTimeout(() => (button.textContent = original), 1800);
  });
}

export function el(tag, attrs = {}, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else e.setAttribute(k, v);
  }
  for (const c of children) e.append(c);
  return e;
}

export const yen = (n) => n.toLocaleString('ja-JP');

/**
 * 「休みにする日」の入力（#closed, #useHolidays, #yearEnd, #extra）を用意し、
 * 計算用の設定を返す関数を返す。
 */
export async function setupOffDays() {
  const { WEEK, parseExtra } = await import('./calendar.js');
  for (const w of [1, 2, 3, 4, 5, 6, 0]) {
    const l = document.createElement('label');
    l.innerHTML = `<input type="checkbox" name="closed" value="${w}"${w === 0 || w === 6 ? ' checked' : ''}> ${WEEK[w]}`;
    $('#closed').append(l);
  }
  return (baseYear) => ({
    closed: [...document.querySelectorAll('input[name="closed"]:checked')].map((c) => Number(c.value)),
    holidays: $('#useHolidays').checked,
    yearEnd: $('#yearEnd').checked,
    extra: parseExtra($('#extra').value, baseYear),
  });
}
