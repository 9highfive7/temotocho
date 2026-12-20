import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse, iso, shift, addBusinessDays, daysBetween, countBusinessDays, parseExtra, offReason } from '../src/tools/hizuke-keisan/lib.js';

const base = { closed: [0, 6], holidays: true };

test('日付の読み取り', () => {
  assert.equal(parse('2026-02-30'), null);
  assert.equal(iso(parse('2028-02-29')), '2028-02-29');
  assert.equal(iso(shift(parse('2026-12-20'), 14)), '2027-01-03');
});

test('営業日で◯日後: 年末年始と祝日を飛ばす', () => {
  // 2026-12-25(金) から5営業日後。12/29〜1/3 休み、1/1元日
  const r = addBusinessDays(parse('2026-12-25'), 5, { ...base, yearEnd: true });
  // 12/28(月)=1, 1/4(月)=2, 1/5=3, 1/6=4, 1/7=5
  assert.equal(iso(r.date), '2027-01-07');
  assert.ok(r.skipped.some((s) => s.reason === '元日'));
});

test('営業日で◯日後: 2026年のシルバーウィーク', () => {
  // 9/18(金) から1営業日後 → 9/21敬老,9/22国民の休日,9/23秋分 → 9/24(木)
  assert.equal(iso(addBusinessDays(parse('2026-09-18'), 1, base).date), '2026-09-24');
});

test('営業日で◯日前と指定の休み', () => {
  const r = addBusinessDays(parse('2027-01-12'), -3, { ...base, extra: ['2027-01-08'] });
  // 1/11成人の日。1/12から前へ: 1/8指定休み, 1/7=1, 1/6=2, 1/5=3
  assert.equal(iso(r.date), '2027-01-05');
});

test('期間の日数と営業日数', () => {
  const a = parse('2027-04-28'), b = parse('2027-05-07');
  assert.equal(daysBetween(a, b), 9);
  assert.equal(daysBetween(a, b, true), 10);
  // 4/29〜5/7: 4/29祝,4/30金,5/1土,5/2日,5/3祝,5/4祝,5/5祝,5/6木,5/7金 → 営業日 3
  const c = countBusinessDays(a, b, base);
  assert.equal(c.business, 3);
  assert.equal(c.off['祝日・休日'], 4);
});

test('休みの日付の入力', () => {
  assert.deepEqual(parseExtra('2027/1/4、8-13', 2027), ['2027-01-04', '2026-08-13', '2027-08-13', '2028-08-13']);
  assert.equal(offReason(parse('2027-08-13'), { extra: parseExtra('8/13', 2027) }), '指定した休み');
});

test('すべての曜日が休みならエラー', () => {
  assert.throws(() => addBusinessDays(parse('2027-01-01'), 1, { closed: [0, 1, 2, 3, 4, 5, 6] }));
});
