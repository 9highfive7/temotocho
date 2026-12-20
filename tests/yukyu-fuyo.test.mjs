import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse, iso } from '../src/lib/calendar.js';
import { classify, grantDays, schedule, status, stepLabel, TABLE } from '../src/tools/yukyu-fuyo/lib.js';

test('表の値（労働基準法施行規則24条の3）', () => {
  assert.deepEqual(TABLE.full, [10, 11, 12, 14, 16, 18, 20]);
  assert.deepEqual(TABLE.w4, [7, 8, 9, 10, 12, 13, 15]);
  assert.deepEqual(TABLE.w3, [5, 6, 6, 8, 9, 10, 11]);
  assert.deepEqual(TABLE.w2, [3, 4, 4, 5, 6, 6, 7]);
  assert.deepEqual(TABLE.w1, [1, 2, 2, 2, 3, 3, 3]);
});

test('6年6か月以降は毎年同じ日数', () => {
  assert.equal(grantDays('full', 6), 20);
  assert.equal(grantDays('full', 20), 20);
  assert.equal(grantDays('w3', 9), 11);
});

test('週30時間以上なら日数に関係なく通常の表', () => {
  assert.equal(classify({ days: 'w4', hours30: true }), 'full');
  assert.equal(classify({ days: 'w4', hours30: false }), 'w4');
  assert.throws(() => classify({ days: 'x', hours30: false }));
});

test('4月1日入社は10月1日から毎年', () => {
  const s = schedule(parse('2024-04-01'), 'full', 3);
  assert.deepEqual(s.map((g) => iso(g.date)), ['2024-10-01', '2025-10-01', '2026-10-01']);
  assert.deepEqual(s.map((g) => g.days), [10, 11, 12]);
});

test('月末入社は月末にそろえる', () => {
  assert.equal(iso(schedule(parse('2025-08-31'), 'full', 1)[0].date), '2026-02-28');
});

test('基準日の状況と時効', () => {
  const st = status(parse('2020-04-01'), 'full', parse('2026-12-20'));
  assert.equal(iso(st.last.date), '2026-10-01');
  assert.equal(st.last.days, 20); // 6年6か月
  assert.equal(iso(st.next.date), '2027-10-01');
  assert.equal(st.next.days, 20);
  assert.deepEqual(st.alive.map((g) => g.days), [18, 20]);
  assert.equal(st.cap, 38);
});

test('時効の境目: 付与からちょうど2年の日には消えている', () => {
  const st = status(parse('2020-04-01'), 'full', parse('2022-10-01'));
  assert.deepEqual(st.alive.map((g) => iso(g.date)), ['2021-10-01', '2022-10-01']);
});

test('付与前・入社前', () => {
  const st = status(parse('2026-10-01'), 'w3', parse('2026-12-20'));
  assert.equal(st.last, null);
  assert.equal(st.cap, 0);
  assert.equal(iso(st.next.date), '2027-04-01');
  assert.equal(st.next.days, 5);
});

test('勤続の表記', () => {
  assert.equal(stepLabel(6), '6か月');
  assert.equal(stepLabel(18), '1年6か月');
  assert.equal(stepLabel(78), '6年6か月');
});
