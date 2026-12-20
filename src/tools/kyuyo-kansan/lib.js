// 時給・日給・月給・年収の換算（額面。税金や社会保険料は考えない）
export const UNITS = { hour: '時給', day: '日給', month: '月給', year: '年収' };

/** 年間休日 → 月平均の勤務日数 */
export const daysFromHolidays = (holidays) => (365 - holidays) / 12;
/** 週の勤務日数 → 月平均の勤務日数（1年を52週として） */
export const daysFromWeekly = (perWeek) => (perWeek * 52) / 12;

/**
 * amount を unit から全単位に換算する。
 * p: { hours: 1日の労働時間, days: 月の勤務日数, bonus: 賞与（月給の何か月分） }
 */
export function convert(amount, unit, p) {
  const { hours, days } = p;
  const bonus = p.bonus || 0;
  if (!(amount >= 0) || !(hours > 0) || !(days > 0) || bonus < 0) throw new Error('入力を確かめてください');
  let hour;
  if (unit === 'hour') hour = amount;
  else if (unit === 'day') hour = amount / hours;
  else if (unit === 'month') hour = amount / (hours * days);
  else if (unit === 'year') hour = amount / (12 + bonus) / (hours * days);
  else throw new Error('単位が不明です');
  const day = hour * hours;
  const month = day * days;
  const bonusTotal = month * bonus;
  const year = month * 12 + bonusTotal;
  return { hour, day, month, year, bonusTotal, monthlyHours: hours * days, yearlyHours: hours * days * 12 };
}

/** 円の表示（時給は1円未満を四捨五入、他も円単位） */
export const round = (n) => Math.round(n);
