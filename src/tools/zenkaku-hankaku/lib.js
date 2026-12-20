// 全角・半角の変換と、空白・改行の整理

const HALF_KANA = 'ｦｧｨｩｪｫｬｭｮｯｰｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ｡｢｣､･';
const FULL_KANA = 'ヲァィゥェォャュョッーアイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン。「」、・';
const H2F = new Map([...HALF_KANA].map((c, i) => [c, FULL_KANA[i]]));
const F2H = new Map([...FULL_KANA].map((c, i) => [c, HALF_KANA[i]]));

const isAlnum = (c) => /[0-9A-Za-z]/.test(c);
const isKatakana = (c) => c >= '\u30A1' && c <= '\u30FC';

/** 全角 → 半角。opts: { alnum, symbols, space, kana } */
export function toHalf(text, opts) {
  let out = '';
  for (const ch of text) {
    const code = ch.codePointAt(0);
    if (code >= 0xff01 && code <= 0xff5e) {
      const a = String.fromCharCode(code - 0xfee0);
      out += (isAlnum(a) ? opts.alnum : opts.symbols) ? a : ch;
    } else if (ch === '\u3000') {
      out += opts.space ? ' ' : ch;
    } else if (opts.kana && (isKatakana(ch) || ch === '\u309B' || ch === '\u309C' || '。「」、'.includes(ch))) {
      out += kanaToHalf(ch);
    } else {
      out += ch;
    }
  }
  return out;
}

function kanaToHalf(ch) {
  if (ch === '\u309B') return 'ﾞ';
  if (ch === '\u309C') return 'ﾟ';
  if (F2H.has(ch)) return F2H.get(ch);
  const [base, mark] = [...ch.normalize('NFD')];
  if (mark && F2H.has(base)) return F2H.get(base) + (mark === '\u3099' ? 'ﾞ' : 'ﾟ');
  return ch; // ヮ・ヵ・ヶ・ヰ・ヱなど半角にない字はそのまま
}

/** 半角 → 全角。opts: { alnum, symbols, space, kana, hiragana } */
export function toFull(text, opts) {
  let out = '';
  const chars = [...text];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const code = ch.codePointAt(0);
    if (code >= 0x21 && code <= 0x7e) {
      out += (isAlnum(ch) ? opts.alnum : opts.symbols) ? String.fromCharCode(code + 0xfee0) : ch;
    } else if (ch === ' ') {
      out += opts.space ? '\u3000' : ch;
    } else if (opts.kana && (H2F.has(ch) || ch === 'ﾞ' || ch === 'ﾟ')) {
      const next = chars[i + 1];
      if (H2F.has(ch) && (next === 'ﾞ' || next === 'ﾟ')) {
        const joined = (H2F.get(ch) + (next === 'ﾞ' ? '\u3099' : '\u309A')).normalize('NFC');
        if (joined.length === 1) { out += joined; i++; continue; }
      }
      out += H2F.get(ch) ?? (ch === 'ﾞ' ? '\u309B' : '\u309C');
    } else if (opts.hiragana && ch >= '\u3041' && ch <= '\u3096') {
      out += String.fromCharCode(code + 0x60);
    } else {
      out += ch;
    }
  }
  return out;
}

const JA = '[\\u3000-\\u303F\\u3040-\\u30FF\\u3400-\\u9FFF\\uF900-\\uFAFF\\uFF01-\\uFF60]';

/** 数字にはさまれた横棒（長音・全角ハイフン・マイナス・ダッシュなど）を半角ハイフンに */
export function normalizeHyphen(text) {
  return text.replace(/(?<=[0-9０-９])[ー‐‑–—―−－﹣](?=[0-9０-９])/g, '-');
}

/** 空白と改行の整理。opts: { trim, collapse, jaSpace, joinLines, allLines, hyphen } */
export function tidy(text, opts) {
  let s = text.replace(/\r\n?/g, '\n');
  if (opts.hyphen) s = normalizeHyphen(s);
  if (opts.jaSpace) s = s.replace(new RegExp(`(?<=${JA})[ \\t\\u3000]+(?=${JA})`, 'g'), '');
  if (opts.collapse) s = s.replace(/[ \t]{2,}/g, ' ').replace(/\u3000{2,}/g, '\u3000');
  if (opts.trim) s = s.split('\n').map((l) => l.replace(/^[ \t\u3000]+|[ \t\u3000]+$/g, '')).join('\n');
  if (opts.allLines) {
    s = joinLines(s.replace(/\n{2,}/g, '\n'));
  } else if (opts.joinLines) {
    s = s.split(/\n{2,}/).map(joinLines).join('\n\n');
  }
  return s;
}

/** 改行を消してつなぐ。英数字どうしのあいだだけ空白を1つ残す */
function joinLines(block) {
  return block.split('\n').reduce((acc, line) => {
    if (!acc) return line;
    if (!line) return acc;
    const needSpace = /[0-9A-Za-z,.;:!?)]$/.test(acc) && /^[0-9A-Za-z(]/.test(line);
    return acc + (needSpace ? ' ' : '') + line;
  }, '');
}

/** 変わった文字の数（同じ位置どうしの比較ではなく、長さと改行の差で目安を出す） */
export function summary(before, after) {
  const lines = (t) => (t ? t.split('\n').length : 0);
  return { before: [...before].length, after: [...after].length, linesBefore: lines(before), linesAfter: lines(after) };
}
