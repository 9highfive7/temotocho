import { test } from 'node:test';
import assert from 'node:assert/strict';
import { elementaryEntryYear, buildHistory, rirekishoLines } from '../src/tools/rirekisho-gakureki/lib.js';

const ym = (p) => `${p.y}-${p.m}`;

test('小学校入学年: 4月1日生まれは早い学年、4月2日生まれは遅い学年', () => {
  assert.equal(elementaryEntryYear(2000, 4, 1), 2006);
  assert.equal(elementaryEntryYear(2000, 4, 2), 2007);
  assert.equal(elementaryEntryYear(2000, 1, 1), 2006);
  assert.equal(elementaryEntryYear(2000, 12, 31), 2007);
});

test('高校→4年制大学（浪人・留年なし）', () => {
  const r = buildHistory({ by: 2000, bm: 5, bd: 10, high: 'koko', after: 'univ4', grad: 'none' });
  assert.deepEqual(r.map((x) => [x.school, ym(x.entry), ym(x.exit)]), [
    ['小学校', '2007-4', '2013-3'],
    ['中学校', '2013-4', '2016-3'],
    ['高等学校', '2016-4', '2019-3'],
    ['大学', '2019-4', '2023-3'],
  ]);
});

test('浪人1年・大学で留年1年・修士', () => {
  const r = buildHistory({ by: 1995, bm: 2, bd: 1, high: 'koko', ronin: 1, after: 'univ4', afterRepeat: 1, grad: 'master' });
  const univ = r.find((x) => x.school === '大学');
  assert.equal(ym(univ.entry), '2014-4');
  assert.equal(ym(univ.exit), '2019-3');
  const m = r.find((x) => x.school === '大学院 修士課程');
  assert.equal(ym(m.exit), '2021-3');
  assert.equal(m.exit.label, '修了');
});

test('高専→大学3年次編入', () => {
  const r = buildHistory({ by: 2001, bm: 8, bd: 1, high: 'kosen', after: 'hennyu', grad: 'none' });
  assert.deepEqual(r.slice(2).map((x) => [x.school, ym(x.entry), x.entry.label, ym(x.exit)]), [
    ['高等専門学校', '2017-4', '入学', '2022-3'],
    ['大学', '2022-4', '3年次編入学', '2024-3'],
  ]);
});

test('専門学校3年・中学まで', () => {
  const s = buildHistory({ by: 2003, bm: 10, bd: 1, high: 'koko', after: 'senmon', senmonYears: 3 });
  assert.equal(ym(s.at(-1).exit), '2025-3');
  const j = buildHistory({ by: 2003, bm: 10, bd: 1, high: 'none' });
  assert.equal(j.length, 2);
});

test('履歴書の行: 中学校卒業から、和暦、卒業見込み', () => {
  const r = buildHistory({ by: 2000, bm: 5, bd: 10, high: 'koko', after: 'univ4', grad: 'none' });
  const lines = rirekishoLines(r, 'wareki', { y: 2022, m: 12 });
  assert.deepEqual(lines, [
    '平成28年3月　〇〇中学校　卒業',
    '平成28年4月　〇〇高等学校　入学',
    '平成31年3月　〇〇高等学校　卒業',
    '平成31年4月　〇〇大学　入学',
    '令和5年3月　〇〇大学　卒業見込み',
  ]);
});
