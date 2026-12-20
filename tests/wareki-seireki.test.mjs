import { test } from 'node:test';
import assert from 'node:assert/strict';
import { eto, agesIn, eraChangeNote, warekiOfYear, seirekiOf, table } from '../src/tools/wareki-seireki/lib.js';
import { render } from '../src/tools/wareki-seireki/prerender.mjs';

test('干支', () => {
  assert.equal(eto(2026).kanshi, '丙午');
  assert.equal(eto(2024).kanshi, '甲辰');
  assert.equal(eto(1984).kanshi, '甲子');
  assert.equal(eto(2000).animal, 'たつ');
});

test('満年齢', () => {
  assert.deepEqual(agesIn(1995, 2026), [30, 31]);
  assert.deepEqual(agesIn(2026, 2026), [0, 0]);
});

test('改元の年の表示', () => {
  assert.equal(warekiOfYear(2019), '平成31年／令和元年');
  assert.equal(warekiOfYear(1995), '平成7年');
  assert.match(eraChangeNote(2019), /4月30日までが平成31年、5月1日からが令和元年/);
  assert.match(eraChangeNote(1989), /1月7日までが昭和64年、1月8日からが平成元年/);
  assert.equal(eraChangeNote(2000), '');
});

test('和暦→西暦とエラー', () => {
  assert.deepEqual(seirekiOf('平成', 7), { ok: true, year: 1995 });
  assert.equal(seirekiOf('平成', 32).ok, false);
  assert.match(seirekiOf('平成', 32).message, /平成は31年（2019年）まで/);
  assert.equal(seirekiOf('令和', 0).ok, false);
});

test('早見表と事前描画', () => {
  const t = table(1926, 2026, 2026);
  assert.equal(t.length, 101);
  assert.equal(t[0].y, 2026);
  const html = render({ thisYear: 2026 });
  assert.match(html.rows, /<tr data-year="1995"><th scope="row">1995年<\/th><td>平成7年<\/td>/);
});
