// 年齢計算（満年齢・数え年・生まれてからの日数・次の誕生日）
const DAY = 86400000;
const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

/** その年の誕生日（2月29日生まれは、うるう年でない年は3月1日を誕生日として扱う） */
export function birthdayIn(y, bm, bd) {
  if (bm === 2 && bd === 29 && !isLeap(y)) return new Date(Date.UTC(y, 2, 1));
  return new Date(Date.UTC(y, bm - 1, bd));
}

/** ref の日の満年齢 */
export function ageOn(birth, ref) {
  const by = birth.getUTCFullYear(), bm = birth.getUTCMonth() + 1, bd = birth.getUTCDate();
  const y = ref.getUTCFullYear();
  return y - by - (ref < birthdayIn(y, bm, bd) ? 1 : 0);
}

/** 数え年（生まれた年を1歳とし、元日に1つ増える） */
export const kazoe = (birth, ref) => ref.getUTCFullYear() - birth.getUTCFullYear() + 1;

/** 生まれた日から ref までの日数（生まれた日を0日とする） */
export const daysSince = (birth, ref) => Math.round((ref - birth) / DAY);

/** 次の誕生日と、それまでの日数（ref が誕生日なら当日を返す） */
export function nextBirthday(birth, ref) {
  const bm = birth.getUTCMonth() + 1, bd = birth.getUTCDate();
  let d = birthdayIn(ref.getUTCFullYear(), bm, bd);
  if (d < ref) d = birthdayIn(ref.getUTCFullYear() + 1, bm, bd);
  return { date: d, days: Math.round((d - ref) / DAY), age: ageOn(birth, d) };
}
