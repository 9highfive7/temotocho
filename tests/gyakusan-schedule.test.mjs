import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse, iso } from '../src/lib/calendar.js';
import { plan, slack, onOrBefore, workdaysBetween } from '../src/tools/gyakusan-schedule/lib.js';

const o = { closed: [0, 6], holidays: true, yearEnd: false, extra: [] };
const steps = [{ name: '資料集め', days: 3 }, { name: '下書き', days: 5 }, { name: '見直し', days: 2 }];
const span = (s) => `${iso(s.start)}/${iso(s.end)}`;

test('説明文の例（2月11日の祝日を飛ばし、12日を予備に）', () => {
  const r = plan(parse('2027-02-12'), steps, o, { useDeadline: true, buffer: 1 });
  assert.deepEqual(r.steps.map(span), ['2027-01-28/2027-02-01', '2027-02-02/2027-02-08', '2027-02-09/2027-02-10']);
  assert.equal(span(r.buffer), '2027-02-12/2027-02-12');
  assert.equal(r.total, 11);
});

test('締め切り当日を使わない', () => {
  const r = plan(parse('2027-02-12'), [{ name: 'a', days: 1 }], o, { useDeadline: false });
  assert.equal(span(r.steps[0]), '2027-02-10/2027-02-10');
  assert.equal(r.buffer, null);
});

test('締め切りが休みなら前の営業日まで', () => {
  const r = plan(parse('2027-02-14'), [{ name: 'a', days: 2 }], o);
  assert.equal(iso(r.lastDay), '2027-02-12');
  assert.equal(span(r.steps[0]), '2027-02-10/2027-02-12');
  assert.equal(iso(onOrBefore(parse('2027-02-11'), o)), '2027-02-10');
});

test('今日からの余裕と不足', () => {
  const start = parse('2027-01-28');
  assert.equal(slack(parse('2027-01-25'), start, o), 3);
  assert.equal(slack(start, start, o), 0);
  assert.equal(slack(parse('2027-02-03'), start, o), -4);
  assert.equal(workdaysBetween(parse('2027-02-08'), parse('2027-02-15'), o), 4);
});

test('入力の誤り', () => {
  assert.throws(() => plan(parse('2027-02-12'), [], o));
  assert.throws(() => plan(parse('2027-02-12'), [{ name: 'a', days: 0 }], o));
  assert.throws(() => plan(parse('2027-02-12'), [{ name: 'a', days: 1.5 }], o));
  assert.throws(() => plan(parse('2027-02-12'), steps, { ...o, closed: [0, 1, 2, 3, 4, 5, 6] }));
});
