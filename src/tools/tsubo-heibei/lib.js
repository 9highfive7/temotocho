// 平米・坪・畳の換算
export const TSUBO = 400 / 121; // 1坪 = 6尺四方 = (20/11 m)^2 ≒ 3.30579㎡
export const JO_AD = 1.62; // 不動産広告で1畳とする広さの下限（㎡）

// 畳の種類（長辺×短辺 cm）。地域や建物で差があるため目安
export const TATAMI = [
  { name: '京間（本間）', l: 191, s: 95.5 },
  { name: '中京間', l: 182, s: 91 },
  { name: '江戸間（関東間）', l: 176, s: 88 },
  { name: '団地間', l: 170, s: 85 },
];
export const tatamiArea = (t) => (t.l * t.s) / 10000;

/** 値を㎡にそろえる。unit: 'm2' | 'tsubo' | 'jo' */
export function toM2(v, unit) {
  if (unit === 'm2') return v;
  if (unit === 'tsubo') return v * TSUBO;
  if (unit === 'jo') return v * JO_AD;
  throw new Error('単位が不明です');
}

export function fromM2(m2) {
  return {
    m2,
    tsubo: m2 / TSUBO,
    jo: m2 / JO_AD,
    types: TATAMI.map((t) => ({ ...t, area: tatamiArea(t), count: m2 / tatamiArea(t) })),
  };
}

/** 価格と面積から、坪単価と㎡単価 */
export function unitPrice(price, m2) {
  if (!(price >= 0) || !(m2 > 0)) throw new Error('価格と面積を確かめてください');
  return { perM2: price / m2, perTsubo: (price / m2) * TSUBO };
}

/** 小数の表示 */
export const fmt = (n, d = 2) => n.toLocaleString('ja-JP', { maximumFractionDigits: d, minimumFractionDigits: 0 });
