/**
 * 연차 유급휴가 일수와 미사용 연차수당
 * 근거: 근로기준법 제60조, 근로기준법 시행령 제6조
 */

/** 법정 연차 일수. 1년 미만은 1개월 개근당 1일(최대 11일), 1년 이상은 15일부터 2년마다 1일씩 늘어 최대 25일. */
export function statutoryLeaveDays({ years = 0, monthsUnderOneYear = 0 } = {}) {
  const y = Number(years) || 0;
  if (y >= 1) {
    return Math.min(25, 15 + Math.floor((y - 1) / 2));
  }
  const months = Math.max(0, Math.min(11, Math.floor(Number(monthsUnderOneYear) || 0)));
  return months;
}

/**
 * @param {object} input
 * @param {number} input.hourlyWage 통상시급
 * @param {number} input.dailyHours 1일 소정근로시간 (기본 8)
 * @param {number} input.unusedDays 미사용 연차일수
 * @param {number} input.years 근속연수(년)
 * @param {number} input.monthsUnderOneYear 1년 미만일 때 개근 월수
 */
export function calcAnnualLeave({
  hourlyWage = 0,
  dailyHours = 8,
  unusedDays = 0,
  years = 0,
  monthsUnderOneYear = 0
} = {}) {
  const hourly = Math.max(0, Number(hourlyWage) || 0);
  const daily = Math.max(0, Number(dailyHours) || 0);
  const unused = Math.max(0, Number(unusedDays) || 0);
  const entitlement = statutoryLeaveDays({ years, monthsUnderOneYear });
  const dailyWage = hourly * daily;
  const amount = dailyWage * unused;

  return {
    entitlement,
    unusedDays: unused,
    dailyWage,
    amount,
    hourlyWage: hourly,
    dailyHours: daily
  };
}
