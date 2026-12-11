/**
 * 주휴수당 계산
 * 근거: 근로기준법 제55조, 근로기준법 시행령 제30조
 *  - 1주 소정근로시간 15시간 이상, 1주 소정근로일 개근 시 지급
 *  - 주 40시간 이상: 1일 소정근로시간분 (8시간)
 *  - 주 40시간 미만: (주 소정근로시간 / 40) x 8시간
 */

import { weeklyToMonthly } from "./ordinary-wage.js";

export function calcWeeklyHoliday({
  hourlyWage = 0,
  weeklyHours = 0,
  dailyHours = 8,
  attended = true
} = {}) {
  const hourly = Math.max(0, Number(hourlyWage) || 0);
  const weekly = Math.max(0, Number(weeklyHours) || 0);
  const daily = Math.max(0, Number(dailyHours) || 8);
  const eligibleByHours = weekly >= 15;
  const eligible = eligibleByHours && Boolean(attended);

  const holidayHours = eligible ? (weekly >= 40 ? daily : (daily * weekly) / 40) : 0;
  const weeklyPay = holidayHours * hourly;
  const monthlyPay = weeklyToMonthly(weeklyPay);

  return {
    eligible,
    eligibleByHours,
    attended: Boolean(attended),
    holidayHours,
    weeklyPay,
    monthlyPay,
    hourlyWage: hourly,
    weeklyHours: weekly
  };
}
