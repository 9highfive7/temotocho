// 消費税の計算（整数で計算して小数の誤差を出さない）

/** a ÷ b を指定の方法で整数に丸める（a, b は0以上の整数） */
export function roundDiv(a, b, mode) {
  if (mode === 'up') return Math.floor((a + b - 1) / b);
  if (mode === 'half') return Math.floor((2 * a + b) / (2 * b));
  return Math.floor(a / b);
}

/** 1つの金額の税額。kind: 'ex'（税抜）| 'in'（税込）、rate: 10 | 8 */
export function taxOf(amount, kind, rate, mode) {
  if (!Number.isInteger(amount) || amount < 0) throw new Error('金額は0以上の整数で入れてください');
  if (kind === 'ex') {
    const tax = roundDiv(amount * rate, 100, mode);
    return { ex: amount, tax, in: amount + tax };
  }
  const tax = roundDiv(amount * rate, 100 + rate, mode);
  return { ex: amount - tax, tax, in: amount };
}

/**
 * 請求書の明細から、税率ごとの合計と税額を出す。
 * items: [{ price, qty, rate }]（price は単価、kind に合わせて税抜か税込）
 * invoice: 税率ごとに合計してから1回だけ端数処理（適格請求書の方式）
 * perLine: 1行ごとに端数処理して足した場合（比較用）
 */
export function invoice(items, kind, mode) {
  const groups = {};
  const perLineTax = {};
  for (const it of items) {
    const amount = Math.round(it.price * it.qty);
    if (!Number.isFinite(amount) || amount < 0) throw new Error('単価と数量を確かめてください');
    groups[it.rate] = (groups[it.rate] || 0) + amount;
    perLineTax[it.rate] = (perLineTax[it.rate] || 0) + taxOf(amount, kind, it.rate, mode).tax;
  }
  const byRate = Object.keys(groups)
    .map(Number)
    .sort((a, b) => b - a)
    .map((rate) => ({ rate, ...taxOf(groups[rate], kind, rate, mode), perLineTax: perLineTax[rate] }));
  const sum = (k) => byRate.reduce((s, r) => s + r[k], 0);
  return { byRate, total: { ex: sum('ex'), tax: sum('tax'), in: sum('in'), perLineTax: sum('perLineTax') } };
}
