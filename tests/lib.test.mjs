import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toWareki, fromWareki, erasOfYear, formatYm } from '../src/lib/wareki.js';
import { holidaysOf, holidayName } from '../src/lib/holidays.js';

test('和暦: 改元日の境目', () => {
  assert.equal(toWareki(2019, 4, 30).label, '平成31年');
  assert.equal(toWareki(2019, 5, 1).label, '令和元年');
  assert.equal(toWareki(1989, 1, 7).label, '昭和64年');
  assert.equal(toWareki(1989, 1, 8).label, '平成元年');
  assert.equal(toWareki(1926, 12, 24).label, '大正15年');
  assert.equal(toWareki(1926, 12, 25).label, '昭和元年');
  assert.equal(toWareki(2026, 12, 20).label, '令和8年');
});

test('和暦: 年単位と逆変換', () => {
  assert.deepEqual(erasOfYear(2019).map((e) => e.label), ['平成31年', '令和元年']);
  assert.deepEqual(erasOfYear(2000).map((e) => e.label), ['平成12年']);
  assert.equal(fromWareki('平成', 31), 2019);
  assert.equal(fromWareki('平成', 32), null);
  assert.equal(fromWareki('昭和', 64), 1989);
  assert.equal(fromWareki('令和', 8), 2026);
  assert.equal(fromWareki('令和', 0), null);
});

test('和暦: 年月の表記（4月入学・3月卒業）', () => {
  assert.equal(formatYm(2019, 3), '2019年3月（平成31年3月）');
  assert.equal(formatYm(2019, 4, 'wareki'), '平成31年4月');
  assert.equal(formatYm(1989, 4, 'wareki'), '平成元年4月');
  assert.equal(formatYm(2020, 4, 'wareki'), '令和2年4月');
});

const keys = (y) => [...holidaysOf(y).keys()].map((k) => k.slice(5));

test('祝日: 2025年', () => {
  assert.deepEqual(keys(2025), ['01-01','01-13','02-11','02-23','02-24','03-20','04-29','05-03','05-04','05-05','05-06','07-21','08-11','09-15','09-23','10-13','11-03','11-23','11-24']);
});

test('祝日: 2026年（国民の休日あり）', () => {
  assert.deepEqual(keys(2026), ['01-01','01-12','02-11','02-23','03-20','04-29','05-03','05-04','05-05','05-06','07-20','08-11','09-21','09-22','09-23','10-12','11-03','11-23']);
  assert.equal(holidayName('2026-09-22'), '国民の休日');
  assert.equal(holidayName('2026-05-06'), '振替休日');
});

test('祝日: 2019年の改元による連休と2020年の移動', () => {
  for (const d of ['2019-04-29','2019-04-30','2019-05-01','2019-05-02','2019-05-03','2019-05-06','2019-10-22']) assert.ok(holidayName(d), d);
  assert.equal(holidayName('2019-12-23'), null);
  assert.equal(holidayName('2020-07-24'), 'スポーツの日');
  assert.equal(holidayName('2020-10-12'), null);
  assert.equal(holidayName('2021-08-09'), '振替休日');
});

test('祝日: 2027年', () => {
  assert.deepEqual(keys(2027), ['01-01','01-11','02-11','02-23','03-21','03-22','04-29','05-03','05-04','05-05','07-19','08-11','09-20','09-23','10-11','11-03','11-23']);
});
