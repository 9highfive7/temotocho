import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toHalf, toFull, tidy, summary } from '../src/tools/zenkaku-hankaku/lib.js';

const all = { alnum: true, symbols: true, space: true, kana: true, hiragana: true };

test('全角を半角に（濁点は2文字に分かれる）', () => {
  assert.equal(toHalf('ＡＢＣ１２３！　ガッコウ　パン。ヴ', all), 'ABC123! ｶﾞｯｺｳ ﾊﾟﾝ｡ｳﾞ');
});

test('半角を全角に（濁点を1文字にまとめる）', () => {
  assert.equal(toFull('ABC123! ｶﾞｯｺｳ ﾊﾟﾝ｡ｳﾞ', all), 'ＡＢＣ１２３！　ガッコウ　パン。ヴ');
});

test('英数字だけ変換し、記号やカタカナは残す', () => {
  const only = { alnum: true, symbols: false, space: false, kana: false };
  assert.equal(toHalf('ＴＥＬ：０３－１２３４　カナ', only), 'TEL：03－1234　カナ');
});

test('ひらがなをカタカナに、半角にない字は残す', () => {
  assert.equal(toFull('やまだ たろう', { ...all, space: false }), 'ヤマダ タロウ');
  assert.equal(toHalf('ヵヶヮ', all), 'ヵヶヮ');
  assert.equal(toHalf('漢字ひらがな', all), '漢字ひらがな');
});

test('単独の濁点', () => {
  assert.equal(toFull('ﾞ', all), '゛');
  assert.equal(toHalf('゛', all), 'ﾞ');
});

test('PDFの段落内の改行をつなぎ、英単語の間は空白を残す', () => {
  const src = 'これはPDFから\nコピーした文章です。\nIt is\na test.\n\n次の段落。';
  assert.equal(tidy(src, { joinLines: true }), 'これはPDFからコピーした文章です。It is a test.\n\n次の段落。');
  assert.equal(tidy(src, { allLines: true }), 'これはPDFからコピーした文章です。It is a test.次の段落。');
});

test('日本語のあいだの空白だけ消す', () => {
  assert.equal(tidy('申 込 書は PDF で', { jaSpace: true }), '申込書は PDF で');
});

test('行頭・行末の空白、続いた空白', () => {
  assert.equal(tidy('  a   b  \n\u3000c\u3000', { trim: true, collapse: true }), 'a b\nc');
});

test('数字のあいだの横棒だけ半角ハイフンに', () => {
  assert.equal(tidy('090ー1234−5678 〒100－0001 コーヒー', { hyphen: true }), '090-1234-5678 〒100-0001 コーヒー');
});

test('CRLF をそろえる', () => {
  assert.equal(tidy('a\r\nb', {}), 'a\nb');
});

test('字数と行数', () => {
  assert.deepEqual(summary('ｶﾞ\nA', 'ガ A'), { before: 4, after: 3, linesBefore: 2, linesAfter: 1 });
});
