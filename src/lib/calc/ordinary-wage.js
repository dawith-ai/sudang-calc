/**
 * 통상임금 / 통상시급 계산
 * 근거: 근로기준법 제56조, 근로기준법 시행령 제6조, 최저임금법 제6조
 */

export const MINIMUM_WAGE_2026 = 10320;
export const MINIMUM_WAGE_2026_MONTHLY = 2156880;

/** 1년 평균 주 수 (365 / 7 / 12) */
export const WEEKS_PER_MONTH = 365 / 7 / 12; // 4.345238...

/**
 * 월 소정근로시간.
 * 주 40시간제는 주휴 8시간을 더해 48시간, 여기에 4.345주를 곱해 209시간이 된다.
 * 주 40시간 미만이면 주휴시간은 (주 소정근로시간 / 5)이고, 주 15시간 미만은 주휴가 없다.
 */
export function monthlyHours(weeklyHours, dailyHours = 8) {
  const weekly = Number(weeklyHours);
  const daily = Number(dailyHours) || 8;
  if (!Number.isFinite(weekly) || weekly <= 0) return 0;
  let holidayHours = 0;
  if (weekly >= 15) {
    holidayHours = Math.min(daily, weekly / 5);
  }
  return Math.round((weekly + holidayHours) * WEEKS_PER_MONTH);
}

/**
 * 월 통상임금 또는 통상시급을 기준으로 통상시급, 1일 통상임금, 주 통상임금을 계산한다.
 * monthlyWage를 넣으면 시급을, hourlyWage를 넣으면 월 통상임금을 역산한다.
 */
export function calcOrdinaryWage({
  monthlyWage = 0,
  hourlyWage = 0,
  weeklyHours = 40,
  dailyHours = 8
} = {}) {
  const hours = monthlyHours(weeklyHours, dailyHours);
  const weekly = Number(weeklyHours) || 0;
  const daily = Number(dailyHours) || 8;

  let monthly = Number(monthlyWage) || 0;
  let hourly = Number(hourlyWage) || 0;

  if (hours > 0) {
    if (!monthly && hourly) monthly = hourly * hours;
    if (!hourly && monthly) hourly = monthly / hours;
  }

  const dailyWage = hourly * daily;
  const weeklyWage = hourly * weekly;
  const minimumMonthly = MINIMUM_WAGE_2026 * hours;

  return {
    monthlyHours: hours,
    monthlyWage: monthly,
    hourlyWage: hourly,
    dailyWage,
    weeklyWage,
    minimumMonthly,
    belowMinimum: hourly > 0 && hourly < MINIMUM_WAGE_2026,
    minimumWage: MINIMUM_WAGE_2026
  };
}

/**
 * 주휴 포함 여부를 반영한 월 환산 배수 (주급을 월급으로)
 */
export function weeklyToMonthly(weeklyPay) {
  return (Number(weeklyPay) || 0) * WEEKS_PER_MONTH;
}
