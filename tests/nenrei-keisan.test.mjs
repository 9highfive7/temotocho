import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse, iso } from '../src/lib/calendar.js';
import { ageOn, kazoe, daysSince, nextBirthday, birthdayIn } from '../src/tools/nenrei-keisan/lib.js';

test('満年齢: 誕生日の前日・当日', () => {
  const b = parse('1990-05-10');
  assert.equal(ageOn(b, parse('2026-05-09')), 35);
  assert.equal(ageOn(b, parse('2026-05-10')), 36);
});

test('2月29日生まれ', () => {
  const b = parse('2000-02-29');
  assert.equal(iso(birthdayIn(2027, 2, 29)), '2027-03-01');
  assert.equal(ageOn(b, parse('2027-02-28')), 26);
  assert.equal(ageOn(b, parse('2027-03-01')), 27);
  assert.equal(ageOn(b, parse('2028-02-29')), 28);
});

test('数え年（説明文の例: 12月31日生まれ）', () => {
  const b = parse('2026-12-31');
  assert.equal(kazoe(b, parse('2026-12-31')), 1);
  assert.equal(kazoe(b, parse('2027-01-01')), 2);
});

test('日数と次の誕生日', () => {
  const b = parse('1990-01-01');
  assert.equal(daysSince(b, parse('1990-01-11')), 10);
  const nb = nextBirthday(parse('1990-12-25'), parse('2026-12-20'));
  assert.equal(iso(nb.date), '2026-12-25');
  assert.equal(nb.days, 5);
  assert.equal(nb.age, 36);
  assert.equal(nextBirthday(parse('1990-12-20'), parse('2026-12-20')).days, 0);
});
