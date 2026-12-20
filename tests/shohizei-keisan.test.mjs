import { test } from 'node:test';
import assert from 'node:assert/strict';
import { roundDiv, taxOf, invoice } from '../src/tools/shohizei-keisan/lib.js';

test('丸め', () => {
  assert.equal(roundDiv(105, 10, 'down'), 10);
  assert.equal(roundDiv(105, 10, 'half'), 11);
  assert.equal(roundDiv(104, 10, 'half'), 10);
  assert.equal(roundDiv(101, 10, 'up'), 11);
  assert.equal(roundDiv(100, 10, 'up'), 10);
});

test('税抜→税込・税込→税抜', () => {
  assert.deepEqual(taxOf(1000, 'ex', 10, 'down'), { ex: 1000, tax: 100, in: 1100 });
  assert.deepEqual(taxOf(99, 'ex', 10, 'down'), { ex: 99, tax: 9, in: 108 });
  assert.deepEqual(taxOf(108, 'in', 10, 'down'), { ex: 99, tax: 9, in: 108 });
  assert.deepEqual(taxOf(108, 'in', 10, 'up'), { ex: 98, tax: 10, in: 108 });
  assert.deepEqual(taxOf(1080, 'in', 8, 'down'), { ex: 1000, tax: 80, in: 1080 });
  assert.throws(() => taxOf(10.5, 'ex', 10, 'down'));
});

test('インボイス: 説明文の例（105円×3行、切り捨て）', () => {
  const r = invoice([{ price: 105, qty: 1, rate: 10 }, { price: 105, qty: 1, rate: 10 }, { price: 105, qty: 1, rate: 10 }], 'ex', 'down');
  assert.equal(r.total.tax, 31);
  assert.equal(r.total.perLineTax, 30);
  assert.equal(r.total.in, 346);
});

test('インボイス: 税率の混在', () => {
  const r = invoice([{ price: 1980, qty: 3, rate: 10 }, { price: 648, qty: 2, rate: 8 }, { price: 1234, qty: 1, rate: 10 }], 'ex', 'down');
  assert.deepEqual(r.byRate.map((x) => [x.rate, x.ex, x.tax]), [[10, 7174, 717], [8, 1296, 103]]);
  assert.equal(r.total.in, 9290);
});
