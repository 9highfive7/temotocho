import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse, iso } from '../src/lib/calendar.js';
import { fromLastWorkday, fromRetireDate, months } from '../src/tools/taishoku-yukyu/lib.js';

const o = { closed: [0, 6], holidays: true };

test('退職日から逆算（説明文の例: 2027/3/31退職・有給20日）', () => {
  const r = fromRetireDate(parse('2027-03-31'), 20, o);
  assert.equal(iso(r.leave[0]), '2027-03-03');
  assert.equal(iso(r.lastWork), '2027-03-02');
  assert.equal(r.leave.length, 20);
  assert.ok(!r.leave.some((d) => iso(d) === '2027-03-22'));
});

test('最終出社日から（年末年始をまたぐ）', () => {
  const r = fromLastWorkday(parse('2026-12-25'), 5, { ...o, yearEnd: true });
  assert.deepEqual(r.leave.map(iso), ['2026-12-28', '2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07']);
  assert.equal(iso(r.retire), '2027-01-07');
});

test('退職日が休日のとき・有給0日', () => {
  const r = fromRetireDate(parse('2027-01-31'), 2, o); // 1/31 は日曜
  assert.deepEqual(r.leave.map(iso), ['2027-01-28', '2027-01-29']);
  assert.equal(iso(r.lastWork), '2027-01-27');
  const z = fromLastWorkday(parse('2027-01-29'), 0, o);
  assert.equal(iso(z.retire), '2027-01-29');
});

test('前後をまたぐ逆算は往復で一致する', () => {
  const a = fromRetireDate(parse('2027-05-31'), 15, o);
  const b = fromLastWorkday(a.lastWork, 15, o);
  assert.equal(iso(b.retire), '2027-05-31');
});

test('月ごとのカレンダー', () => {
  const ms = months(parse('2027-02-25'), parse('2027-03-03'), {}, o);
  assert.equal(ms.length, 2);
  assert.equal(ms[0].weeks[0].filter(Boolean)[0].d, 1);
  assert.equal(ms[0].weeks[0][1].d, 1); // 2027/2/1 は月曜
});
