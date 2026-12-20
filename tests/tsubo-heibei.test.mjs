import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TSUBO, toM2, fromM2, unitPrice, tatamiArea, TATAMI } from '../src/tools/tsubo-heibei/lib.js';

const near = (a, b, eps = 1e-3) => assert.ok(Math.abs(a - b) < eps, `${a} ≒ ${b}`);

test('坪と平米（説明文の例）', () => {
  near(TSUBO, 3.30579);
  near(fromM2(100).tsubo, 30.25, 1e-9);
  near(toM2(30, 'tsubo'), 99.17, 0.005);
});

test('畳（広告の1.62㎡）', () => {
  near(fromM2(16.2).jo, 10, 1e-9);
  near(toM2(6, 'jo'), 9.72, 1e-9);
});

test('畳の種類と「2割以上違う」', () => {
  const kyo = tatamiArea(TATAMI[0]), danchi = tatamiArea(TATAMI[3]);
  near(kyo, 1.824, 1e-3);
  assert.ok(kyo / danchi > 1.2);
});

test('坪単価', () => {
  const u = unitPrice(33057900, 100);
  near(u.perM2, 330579, 1e-6);
  near(u.perTsubo, 330579 * TSUBO, 1e-3);
  assert.throws(() => unitPrice(100, 0));
});
