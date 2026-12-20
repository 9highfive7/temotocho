// 和暦の変換。改元日で区切る（明治は1868年1月1日に遡って適用されたものとして扱う）。
export const ERAS = [
  { name: '令和', short: 'R', start: [2019, 5, 1] },
  { name: '平成', short: 'H', start: [1989, 1, 8] },
  { name: '昭和', short: 'S', start: [1926, 12, 25] },
  { name: '大正', short: 'T', start: [1912, 7, 30] },
  { name: '明治', short: 'M', start: [1868, 1, 1] },
];

const key = (y, m, d) => y * 10000 + m * 100 + d;

/** 西暦の年月日 → { era, year, label }。year=1 は「元年」と表示する。 */
export function toWareki(y, m = 12, d = 31) {
  const k = key(y, m, d);
  for (const e of ERAS) {
    if (k >= key(...e.start)) {
      const year = y - e.start[0] + 1;
      return { era: e.name, year, label: `${e.name}${year === 1 ? '元' : year}年` };
    }
  }
  return null;
}

/** 西暦の年 → その年に含まれる和暦（改元年は2つ）。 */
export function erasOfYear(y) {
  const first = toWareki(y, 1, 1);
  const last = toWareki(y, 12, 31);
  if (!first) return last ? [last] : [];
  return first.era === last.era ? [first] : [first, last];
}

/** 和暦 → 西暦の年。存在しない年（例：平成32年）は null。 */
export function fromWareki(eraName, year) {
  const i = ERAS.findIndex((e) => e.name === eraName);
  if (i < 0 || !Number.isInteger(year) || year < 1) return null;
  const e = ERAS[i];
  const y = e.start[0] + year - 1;
  if (i > 0) {
    const next = ERAS[i - 1];
    if (y > next.start[0]) return null;
  }
  return y;
}

/** 年月を「2007年4月（平成19年4月）」の形にする。 */
export function formatYm(y, m, style = 'both') {
  const w = toWareki(y, m, m === 4 ? 1 : 31);
  const seireki = `${y}年${m}月`;
  const wa = w ? `${w.label}${m}月` : seireki;
  if (style === 'seireki') return seireki;
  if (style === 'wareki') return wa;
  return `${seireki}（${wa}）`;
}
