// 文字数カウントと原稿用紙の枚数の目安

/** 見た目の1文字（絵文字や結合文字を1つと数える）に分ける */
export function graphemes(s) {
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    return Array.from(new Intl.Segmenter('ja', { granularity: 'grapheme' }).segment(s), (x) => x.segment);
  }
  return Array.from(s);
}

export function normalize(text) {
  return String(text).replace(/\r\n?/g, '\n');
}

/** いろいろな数え方の文字数 */
export function counts(text) {
  const t = normalize(text);
  const all = graphemes(t);
  const noNewline = all.filter((c) => c !== '\n');
  const noSpace = noNewline.filter((c) => !/^\s$/u.test(c));
  const lines = t === '' ? 0 : t.split('\n').length;
  const paragraphs = t.split(/\n/).filter((l) => l.trim() !== '').length;
  return { withSpaces: noNewline.length, withoutSpaces: noSpace.length, withNewlines: all.length, lines, paragraphs };
}

// 行の頭に置かない文字（句読点・閉じ括弧など）
const NO_HEAD = new Set('、。，．,.」』）)】〕〉》］]｝}！？!?ー…‥・：；ゝゞヽヾぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶ'.split(''));
export const isNoHead = (c) => NO_HEAD.has(c);

/**
 * 原稿用紙に書いたときの行数を数える。
 * opts: { cols: 20, indent: true（段落の頭を1字下げ）, hang: true（行頭の句読点を前の行の外にぶら下げ）, halfPair: true（半角英数字は2字で1マス） }
 */
export function manuscriptLines(text, opts = {}) {
  const cols = opts.cols || 20;
  const t = normalize(text);
  if (t === '') return 0;
  let total = 0;
  for (const para of t.split('\n')) {
    if (para === '') { total += 1; continue; }
    const cells = toCells(para, opts.halfPair !== false);
    if (opts.indent !== false && cells[0] !== '　' && cells[0] !== ' ') cells.unshift('　');
    let lines = 1, pos = 0, hung = false;
    for (const c of cells) {
      if (pos >= cols) {
        if (opts.hang !== false && isNoHead(c) && !hung) { hung = true; continue; }
        lines++; pos = 0; hung = false;
      }
      pos++;
    }
    total += lines;
  }
  return total;
}

function toCells(para, halfPair) {
  const g = graphemes(para);
  if (!halfPair) return g;
  const out = [];
  for (let i = 0; i < g.length; i++) {
    if (/^[0-9A-Za-z]$/.test(g[i]) && /^[0-9A-Za-z]$/.test(g[i + 1] || '')) { out.push(g[i] + g[i + 1]); i++; }
    else out.push(g[i]);
  }
  return out;
}

/** 行数 → 枚数と最後の1枚の行数 */
export function pages(lines, rows = 20) {
  if (lines === 0) return { pages: 0, lastRows: 0 };
  return { pages: Math.ceil(lines / rows), lastRows: ((lines - 1) % rows) + 1 };
}
