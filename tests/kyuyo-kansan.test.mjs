import { test } from 'node:test';
import assert from 'node:assert/strict';
import { convert, round, daysFromHolidays, daysFromWeekly } from '../src/tools/kyuyo-kansan/lib.js';

test('月給→時給（説明文の例）', () => {
  assert.equal(round(convert(250000, 'month', { hours: 8, days: daysFromHolidays(120) }).hour), 1531);
  assert.equal(round(convert(250000, 'month', { hours: 8, days: daysFromHolidays(105) }).hour), 1442);
});

test('月給＋賞与→年収', () => {
  assert.equal(round(convert(280000, 'month', { hours: 8, days: 20, bonus: 2 }).year), 3920000);
});

test('年収→月給（賞与込みで割り戻す）', () => {
  const r = convert(4000000, 'year', { hours: 8, days: 20, bonus: 4 });
  assert.equal(round(r.month), 250000);
  assert.equal(round(r.bonusTotal), 1000000);
});

test('時給→月給（週3日・1日5時間）', () => {
  assert.equal(round(convert(1200, 'hour', { hours: 5, days: daysFromWeekly(3) }).month), 78000);
});

test('日給→時給と不正な入力', () => {
  assert.equal(convert(12000, 'day', { hours: 8, days: 20 }).hour, 1500);
  assert.throws(() => convert(1000, 'hour', { hours: 0, days: 20 }));
});
