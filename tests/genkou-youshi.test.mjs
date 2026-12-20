import { test } from 'node:test';
import assert from 'node:assert/strict';
import { counts, manuscriptLines, pages } from '../src/tools/genkou-youshi/lib.js';

const a = (n, ch = 'あ') => ch.repeat(n);

test('文字数の3つの数え方', () => {
  const c = counts('あい う\nえお\r\n\nか');
  assert.equal(c.withSpaces, 7);
  assert.equal(c.withoutSpaces, 6);
  assert.equal(c.withNewlines, 10);
  assert.equal(c.paragraphs, 3);
  assert.equal(counts('👨‍👩‍👧').withSpaces, 1);
});

test('1字下げで行が増える', () => {
  assert.equal(manuscriptLines(a(20), { indent: false }), 1);
  assert.equal(manuscriptLines(a(20)), 2);
  assert.equal(manuscriptLines('　' + a(19)), 1);
});

test('句読点のぶら下げ', () => {
  const t = a(19) + '。'; // 下げ1＋19字で20マス埋まり、「。」はぶら下げ
  assert.equal(manuscriptLines(t), 1);
  assert.equal(manuscriptLines(t, { hang: false }), 2);
  assert.equal(manuscriptLines(a(19) + '。。'), 2);
});

test('空行と段落', () => {
  assert.equal(manuscriptLines('あ\n\nい'), 3);
  assert.equal(manuscriptLines(''), 0);
});

test('半角英数字は2字で1マス', () => {
  assert.equal(manuscriptLines('2026' + a(17)), 1);
  assert.equal(manuscriptLines('2026' + a(17), { halfPair: false }), 2);
});

test('枚数（400字詰め・200字詰め）', () => {
  assert.deepEqual(pages(45), { pages: 3, lastRows: 5 });
  assert.deepEqual(pages(40), { pages: 2, lastRows: 20 });
  assert.deepEqual(pages(25, 10), { pages: 3, lastRows: 5 });
  // 説明文の例: 1,000字・10段落（各100字）→ 各段落6行（下げ1＋100=101マス→6行）→60行→3枚
  const essay = Array(10).fill(a(100)).join('\n');
  assert.equal(pages(manuscriptLines(essay)).pages, 3);
});
