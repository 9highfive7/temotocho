// 日本の祝日（「国民の祝日に関する法律」に基づく）。1980〜2099年を対象に計算する。
// 春分・秋分は天文計算に基づく近似式で、正式には前年2月の官報で決まる。

const pad = (n) => String(n).padStart(2, '0');
export const ymd = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;

/** その月の第n月曜日の日付 */
function nthMonday(y, m, n) {
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const offset = (8 - first) % 7; // 最初の月曜までの日数
  return 1 + offset + (n - 1) * 7;
}

function shunbun(y) {
  return Math.floor(20.8431 + 0.242194 * (y - 1980) - Math.floor((y - 1980) / 4));
}
function shubun(y) {
  return Math.floor(23.2488 + 0.242194 * (y - 1980) - Math.floor((y - 1980) / 4));
}

// 一度きりの祝日・休日
const SPECIAL = {
  '1989-02-24': '昭和天皇の大喪の礼',
  '1990-11-12': '即位礼正殿の儀',
  '1993-06-09': '皇太子徳仁親王の結婚の儀',
  '2019-05-01': '天皇の即位の日',
  '2019-10-22': '即位礼正殿の儀',
};

/** 法律で日付が決まる祝日（振替休日・国民の休日を除く） */
function baseHolidays(y) {
  const h = new Map();
  const add = (m, d, name) => h.set(ymd(y, m, d), name);

  add(1, 1, '元日');
  if (y >= 2000) add(1, nthMonday(y, 1, 2), '成人の日');
  else add(1, 15, '成人の日');
  add(2, 11, '建国記念の日');
  if (y >= 2020) add(2, 23, '天皇誕生日');
  add(3, shunbun(y), '春分の日');
  if (y >= 2007) add(4, 29, '昭和の日');
  else if (y >= 1989) add(4, 29, 'みどりの日');
  else add(4, 29, '天皇誕生日');
  add(5, 3, '憲法記念日');
  if (y >= 2007) add(5, 4, 'みどりの日');
  add(5, 5, 'こどもの日');
  if (y === 2020) add(7, 23, '海の日');
  else if (y === 2021) add(7, 22, '海の日');
  else if (y >= 2003) add(7, nthMonday(y, 7, 3), '海の日');
  else if (y >= 1996) add(7, 20, '海の日');
  if (y === 2020) add(8, 10, '山の日');
  else if (y === 2021) add(8, 8, '山の日');
  else if (y >= 2016) add(8, 11, '山の日');
  if (y >= 2003) add(9, nthMonday(y, 9, 3), '敬老の日');
  else add(9, 15, '敬老の日');
  add(9, shubun(y), '秋分の日');
  if (y === 2020) add(7, 24, 'スポーツの日');
  else if (y === 2021) add(7, 23, 'スポーツの日');
  else if (y >= 2022) add(10, nthMonday(y, 10, 2), 'スポーツの日');
  else if (y >= 2000) add(10, nthMonday(y, 10, 2), '体育の日');
  else add(10, 10, '体育の日');
  add(11, 3, '文化の日');
  add(11, 23, '勤労感謝の日');
  if (y >= 1989 && y <= 2018) add(12, 23, '天皇誕生日');

  for (const [k, v] of Object.entries(SPECIAL)) if (k.startsWith(`${y}-`)) h.set(k, v);
  return h;
}

const cache = new Map();

/** その年の祝日・休日の Map（'YYYY-MM-DD' → 名前） */
export function holidaysOf(y) {
  if (cache.has(y)) return cache.get(y);
  const base = baseHolidays(y);
  const all = new Map(base);
  const dates = [...base.keys()].sort();

  // 振替休日
  for (const k of dates) {
    const [yy, mm, dd] = k.split('-').map(Number);
    const dt = new Date(Date.UTC(yy, mm - 1, dd));
    if (dt.getUTCDay() !== 0) continue;
    const next = new Date(dt);
    do {
      next.setUTCDate(next.getUTCDate() + 1);
    } while (y >= 2007 && all.has(next.toISOString().slice(0, 10)));
    const nk = next.toISOString().slice(0, 10);
    if (!all.has(nk)) all.set(nk, '振替休日');
  }

  // 国民の休日（祝日に挟まれた平日）
  for (let i = 0; y >= 1986 && i < dates.length - 1; i++) {
    const a = new Date(dates[i] + 'T00:00:00Z');
    const b = new Date(dates[i + 1] + 'T00:00:00Z');
    if ((b - a) / 86400000 === 2) {
      const mid = new Date(a);
      mid.setUTCDate(mid.getUTCDate() + 1);
      const mk = mid.toISOString().slice(0, 10);
      if (mid.getUTCDay() !== 0 && !all.has(mk)) all.set(mk, '国民の休日');
    }
  }

  const sorted = new Map([...all.entries()].sort((p, q) => p[0].localeCompare(q[0])));
  cache.set(y, sorted);
  return sorted;
}

/** 'YYYY-MM-DD' が祝日・休日ならその名前、違えば null */
export function holidayName(dateStr) {
  const y = Number(dateStr.slice(0, 4));
  return holidaysOf(y).get(dateStr) ?? null;
}
