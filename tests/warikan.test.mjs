import { test } from 'node:test';
import assert from 'node:assert/strict';
import { split, roundTo } from '../src/tools/warikan/lib.js';

const g = [
  { name: '上司', count: 1, mode: 'ratio', value: 1.5 },
  { name: '一般', count: 4, mode: 'ratio', value: 1 },
  { name: '新人', count: 2, mode: 'ratio', value: 0.5 },
];

test('丸め', () => {
  assert.equal(roundTo(4923.08, 100, 'up'), 5000);
  assert.equal(roundTo(4923.08, 100, 'down'), 4900);
  assert.equal(roundTo(4950, 100, 'round'), 5000);
  assert.equal(roundTo(5000, 100, 'up'), 5000);
  assert.equal(roundTo(4000.0000001, 1000, 'up'), 4000);
});

test('説明文の例（100円単位で切り上げ、400円の余り）', () => {
  const r = split(32000, g, { unit: 100, how: 'up' });
  assert.deepEqual(r.rows.map((x) => x.each), [7400, 5000, 2500]);
  assert.equal(r.collected, 32400);
  assert.equal(r.diff, 400);
  assert.equal(r.host, null);
});

test('幹事が余りを調整', () => {
  const r = split(32000, g, { unit: 100, how: 'up', hostGroup: 1 });
  assert.equal(r.host.pays, 4600);
});

test('切り捨ての不足を幹事が出す', () => {
  const r = split(32000, g, { unit: 100, how: 'down', hostGroup: 0 });
  assert.deepEqual(r.rows.map((x) => x.each), [7300, 4900, 2400]);
  assert.equal(r.diff, -300);
  assert.equal(r.host.pays, 7600);
});

test('金額で決めた人を先に引く', () => {
  const r = split(20000, [
    { name: '社会人', count: 3, mode: 'ratio', value: 1 },
    { name: '学生', count: 2, mode: 'fixed', value: 2000 },
  ], { unit: 1, how: 'up' });
  assert.equal(r.rows[0].each, 5334);
  assert.equal(r.rows[1].each, 2000);
  assert.equal(r.rest, 16000);
});

test('全員同じ・ぴったり', () => {
  const r = split(12000, [{ name: '全員', count: 4, mode: 'ratio', value: 1 }], { unit: 100, how: 'up', hostGroup: 0 });
  assert.equal(r.rows[0].each, 3000);
  assert.equal(r.diff, 0);
  assert.equal(r.host, null);
});

test('入力の誤り', () => {
  assert.throws(() => split(0, g));
  assert.throws(() => split(1000, [{ name: 'a', count: 0, mode: 'ratio', value: 1 }]));
  assert.throws(() => split(1000, [{ name: 'a', count: 1, mode: 'fixed', value: 2000 }]));
  assert.throws(() => split(1000, [{ name: 'a', count: 1, mode: 'fixed', value: 500 }]));
  assert.throws(() => split(1000, [{ name: 'a', count: 1.5, mode: 'ratio', value: 1 }]));
});
