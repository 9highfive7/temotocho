import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fiscalYear, gradeOf, gradeName, birthRange, table } from '../src/tools/gakunen-hayami/lib.js';
import { rowsHtml } from '../src/tools/gakunen-hayami/prerender.mjs';

test('年度', () => {
  assert.equal(fiscalYear(2026, 12), 2026);
  assert.equal(fiscalYear(2027, 3), 2026);
  assert.equal(fiscalYear(2027, 4), 2027);
});

test('説明文の例: 2019年6月生まれ', () => {
  assert.equal(gradeName(gradeOf(2019, 6, 10, 2026)), '小学1年生');
  assert.equal(gradeName(gradeOf(2019, 6, 10, 2027)), '小学2年生');
});

test('早生まれと4月1日・4月2日', () => {
  assert.equal(gradeOf(2019, 4, 1, 2026), 2);
  assert.equal(gradeOf(2019, 4, 2, 2026), 1);
  assert.equal(gradeName(gradeOf(2020, 3, 1, 2026)), '小学1年生');
});

test('学年の名前', () => {
  assert.equal(gradeName(0), '年長');
  assert.equal(gradeName(-3), '未就学（幼稚園入園前）');
  assert.equal(gradeName(9), '中学3年生');
  assert.equal(gradeName(12), '高校3年生');
  assert.equal(gradeName(13), '大学1年生に相当');
  assert.equal(gradeName(20), '高校卒業から8年目');
});

test('生まれた期間と表', () => {
  assert.deepEqual(birthRange(1, 2026), { from: [2019, 4, 2], to: [2020, 4, 1] });
  const t = table(2026);
  assert.equal(t.length, 19);
  assert.equal(t.find((r) => r.g === 7).age, 13);
  assert.match(rowsHtml(2026), /小学1年生<\/th><td>2019年（平成31年）4月2日<\/td><td>2020年（令和2年）4月1日/);
});
