import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse, iso } from '../src/lib/calendar.js';
import { hiwari, period, countWorkdays, roundYen, avgFromHolidays } from '../src/tools/kyuyo-hiwari/lib.js';

const o = { closed: [0, 6], holidays: true, yearEnd: false, extra: [] };
const p = (d, c) => { const r = period(parse(d), c); return `${iso(r.start)}/${iso(r.end)}`; };

test('計算期間（末日締め・20日締め・月末の丸め）', () => {
  assert.equal(p('2027-04-15', 0), '2027-04-01/2027-04-30');
  assert.equal(p('2027-04-15', 20), '2027-03-21/2027-04-20');
  assert.equal(p('2027-04-25', 20), '2027-04-21/2027-05-20');
  assert.equal(p('2027-02-20', 25), '2027-01-26/2027-02-25');
  assert.equal(p('2028-02-10', 0), '2028-02-01/2028-02-29');
});

test('説明文の例（4月15日入社、末日締め）', () => {
  const r = hiwari({ salary: 300000, date: parse('2027-04-15'), mode: 'join', closing: 0, opts: o, avgDays: avgFromHolidays(120) });
  assert.deepEqual(r.methods.map((m) => m.amount), [160000, 157142, 161632]);
  assert.equal(countWorkdays(parse('2027-04-01'), parse('2027-04-30'), o), 21);
});

test('20日締めで4月15日に退職', () => {
  const r = hiwari({ salary: 300000, date: parse('2027-04-15'), mode: 'leave', closing: 20, opts: o, avgDays: avgFromHolidays(120) });
  assert.equal(iso(r.worked.start), '2027-03-21');
  assert.equal(r.methods[0].num, 26);
  assert.equal(r.methods[0].den, 31);
});

test('月平均で割って月給を超えるときは上限', () => {
  const r = hiwari({ salary: 200000, date: parse('2027-03-01'), mode: 'join', closing: 0, opts: o, avgDays: 20 });
  assert.equal(r.methods[2].capped, true);
  assert.equal(r.methods[2].amount, 200000);
});

test('端数処理と年間休日', () => {
  assert.equal(roundYen(100.5, 'down'), 100);
  assert.equal(roundYen(100.5, 'round'), 101);
  assert.equal(roundYen(100.0000001, 'up'), 100);
  assert.equal(avgFromHolidays(125), 20);
});

test('入力の誤り', () => {
  assert.throws(() => hiwari({ salary: 0, date: parse('2027-04-15'), mode: 'join', closing: 0, opts: o, avgDays: 20 }));
  assert.throws(() => hiwari({ salary: 1, date: parse('2027-04-15'), mode: 'join', closing: 0, opts: { ...o, closed: [0, 1, 2, 3, 4, 5, 6] }, avgDays: 20 }));
});
