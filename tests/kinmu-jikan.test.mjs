import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseHM, fmt, day, total, monthRound } from '../src/tools/kinmu-jikan/lib.js';

test('時刻の読み取りと表示', () => {
  assert.equal(parseHM('09:05'), 545);
  assert.equal(parseHM('9:05'), 545);
  assert.equal(parseHM('9:60'), null);
  assert.equal(parseHM(''), null);
  assert.equal(fmt(595), '9時間55分');
  assert.equal(fmt(5), '0時間05分');
});

test('説明文の3日目（13:00〜23:40、休憩45分）', () => {
  const d = day({ start: 780, end: 1420, rest: 45, scheduled: 480 });
  assert.equal(d.work, 595);
  assert.equal(d.overLegal, 115);
  assert.equal(d.night, 100);
  assert.equal(d.restShort, 15);
});

test('所定7時間30分', () => {
  const d = day({ start: 540, end: 1050, rest: 30, scheduled: 450 });
  assert.equal(d.work, 480);
  assert.equal(d.overScheduled, 30);
  assert.equal(d.overLegal, 0);
});

test('日付をまたぐ夜勤', () => {
  const d = day({ start: 1320, end: 420, rest: 60 });
  assert.equal(d.span, 540);
  assert.equal(d.night, 420);
});

test('早朝の深夜帯', () => {
  assert.equal(day({ start: 240, end: 780, rest: 60 }).night, 60);
});

test('休憩の目安', () => {
  assert.equal(day({ start: 540, end: 930, rest: 0 }).restShort, 45); // 6時間30分
  assert.equal(day({ start: 540, end: 900, rest: 0 }).restShort, 0); // ちょうど6時間
});

test('月の合計と丸め', () => {
  const t = total([day({ start: 540, end: 1080, rest: 60 }), day({ start: 532, end: 1217, rest: 60 }), day({ start: 780, end: 1420, rest: 45 })]);
  assert.equal(t.work, 1700);
  assert.equal(t.overLegal, 260);
  assert.equal(monthRound(260), 240);
  assert.equal(monthRound(270), 300);
  assert.equal(monthRound(29), 0);
});

test('入力の誤り', () => {
  assert.throws(() => day({ start: null, end: 600 }));
  assert.throws(() => day({ start: 540, end: 600, rest: 120 }));
});
