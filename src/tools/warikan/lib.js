// 割り勘（傾斜・固定額・端数の丸めと幹事の調整）

/** n を unit 単位に丸める。how: 'up' | 'down' | 'round' */
export function roundTo(n, unit, how) {
  const q = n / unit;
  const r = how === 'up' ? Math.ceil(q - 1e-9) : how === 'down' ? Math.floor(q + 1e-9) : Math.round(q);
  return r * unit;
}

/**
 * groups: [{ name, count, mode: 'ratio' | 'fixed', value }]
 * opts: { unit, how, hostGroup（幹事がいる区分の番号、なければ -1） }
 */
export function split(total, groups, { unit = 1, how = 'up', hostGroup = -1 } = {}) {
  if (!(total > 0)) throw new Error('合計金額を入れてください');
  const gs = groups.filter((g) => g.count > 0);
  if (!gs.length) throw new Error('人数を1人以上入れてください');
  for (const g of gs) {
    if (!Number.isInteger(g.count)) throw new Error('人数は整数で入れてください');
    if (!(g.value >= 0)) throw new Error('比率や金額は0以上で入れてください');
  }
  const fixedTotal = gs.filter((g) => g.mode === 'fixed').reduce((s, g) => s + g.count * g.value, 0);
  const rest = total - fixedTotal;
  if (rest < 0) throw new Error('金額を決めた人の合計が、全体の合計を超えています');
  const weight = gs.filter((g) => g.mode !== 'fixed').reduce((s, g) => s + g.count * g.value, 0);
  if (rest > 0 && weight === 0) throw new Error('比率で払う人がいないので、残りを割れません');
  const rows = groups.map((g, i) => {
    if (!(g.count > 0)) return { ...g, index: i, exact: 0, each: 0, subtotal: 0 };
    const exact = g.mode === 'fixed' ? g.value : (rest * g.value) / weight;
    const each = g.mode === 'fixed' ? g.value : roundTo(exact, unit, how);
    return { ...g, index: i, exact, each, subtotal: each * g.count };
  });
  const collected = rows.reduce((s, r) => s + r.subtotal, 0);
  const diff = collected - total; // 正なら余り、負なら不足
  let host = null;
  if (hostGroup >= 0 && rows[hostGroup] && rows[hostGroup].count > 0 && diff !== 0) {
    const r = rows[hostGroup];
    host = { index: hostGroup, pays: r.each - diff };
    if (host.pays < 0) host = { ...host, over: true };
  }
  return { rows, collected, diff, host, rest, weight };
}
