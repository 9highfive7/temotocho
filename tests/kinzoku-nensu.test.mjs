import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse, iso } from '../src/lib/calendar.js';
import { tenure, diffYmd, addMonths, roundYears } from '../src/tools/kinzoku-nensu/lib.js';

const ymd = (t) => `${t.y}-${t.m}-${t.d}`;

test('説明文の例: 4/1入社・3/31退職', () => {
  assert.equal(ymd(tenure(parse('2020-04-01'), parse('2025-03-31'))), '5-0-0');
  assert.equal(ymd(tenure(parse('2020-04-01'), parse('2025-03-31'), false)), '4-11-30');
});

test('月末をまたぐ日数', () => {
  assert.equal(ymd(diffYmd(parse('2027-01-31'), parse('2027-03-01'))), '0-1-1');
  assert.equal(ymd(diffYmd(parse('2026-12-15'), parse('2027-01-10'))), '0-0-26');
});

test('月数と日数', () => {
  const t = tenure(parse('2024-04-01'), parse('2026-12-20'));
  assert.equal(ymd(t), '2-8-20');
  assert.equal(t.totalMonths, 32);
  assert.equal(t.days, 994);
});

test('端数の丸め', () => {
  assert.equal(roundYears({ y: 5, m: 11, d: 0 }, 'down'), 5);
  assert.equal(roundYears({ y: 5, m: 0, d: 1 }, 'up'), 6);
  assert.equal(roundYears({ y: 5, m: 0, d: 0 }, 'up'), 5);
  assert.equal(roundYears({ y: 5, m: 6, d: 0 }, 'half'), 6);
  assert.equal(roundYears({ y: 5, m: 5, d: 30 }, 'half'), 5);
});

test('月を足す（月末の丸め）', () => {
  assert.equal(iso(addMonths(parse('2027-01-31'), 1)), '2027-02-28');
  assert.equal(iso(addMonths(parse('2028-01-31'), 1)), '2028-02-29');
  assert.equal(iso(addMonths(parse('2027-01-31'), 6)), '2027-07-31');
  assert.equal(iso(addMonths(parse('2020-04-01'), 120)), '2030-04-01');
});

test('終了日が前ならエラー', () => {
  assert.throws(() => tenure(parse('2027-01-02'), parse('2027-01-01')));
});
