/**
 * 포괄임금제 역산·분석
 * 근거
 *  - 근로기준법 제56조: 연장근로 가산 100분의 50 이상
 *  - 근로기준법 제17조: 임금의 구성항목·계산방법·지급방법 서면 명시
 *  - 최저임금법 제6조: 기본급이 최저임금에 미달하면 차액 지급
 *
 * 포괄임금제 계약은 연장·야간·휴일수당을 미리 포함해 월 급여를 정한다.
 * 계약 연봉과 월 고정연장시간을 알면 기본급과 고정연장수당, 실제 통상시급을 역산할 수 있다.
 */

import { MINIMUM_WAGE_2026, WEEKS_PER_MONTH } from "./ordinary-wage.js";

/** 고정연장수당에 적용되는 배율 (기본 1.0 + 가산 0.5) */
export const FIXED_OT_RATE = 1.5;

/** 주 40시간제 월 소정근로시간 */
export const MONTHLY_HOURS_40 = 209;

/** 근로기준법 제53조 연장근로 한도(1주 12시간)를 월로 환산한 값 */
export const MAX_MONTHLY_OVERTIME = Math.round(12 * WEEKS_PER_MONTH);

const positive = (value) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
};

/**
 * 계약 연봉(또는 월 급여)과 월 고정연장시간으로 기본급·고정연장수당·통상시급을 역산한다.
 *
 * 월 급여 M = 통상시급 x × 209 + 통상시급 x × 고정연장시간 × 1.5
 *          = x × (209 + 고정연장시간 × 1.5)
 * 따라서 x = M ÷ (209 + 고정연장시간 × 1.5)
 *
 * @param {object} input
 * @param {number} input.annualSalary 계약 연봉 (월 급여가 없을 때 사용)
 * @param {number} input.monthlyWage 월 급여 (있으면 우선)
 * @param {number} input.fixedOvertimeHours 월 고정연장시간
 * @param {number} input.actualOvertimeHours 월 실제 연장근로시간
 * @param {number} input.monthlyHours 월 소정근로시간 (기본 209)
 */
export function calcComprehensiveWage({
  annualSalary = 0,
  monthlyWage = 0,
  fixedOvertimeHours = 0,
  actualOvertimeHours = 0,
  monthlyHours = MONTHLY_HOURS_40
} = {}) {
  const monthly = positive(monthlyWage) || positive(annualSalary) / 12;
  const hours = positive(monthlyHours) || MONTHLY_HOURS_40;
  const fixed = positive(fixedOvertimeHours);
  const actual = positive(actualOvertimeHours);

  const denominator = hours + fixed * FIXED_OT_RATE;
  const hourlyWage = monthly > 0 && denominator > 0 ? monthly / denominator : 0;
  const basePay = hourlyWage * hours;
  const fixedOtPay = hourlyWage * fixed * FIXED_OT_RATE;
  const excessHours = Math.max(0, actual - fixed);
  const extraClaim = hourlyWage * excessHours * FIXED_OT_RATE;

  return {
    annualSalary: monthly * 12,
    monthlyWage: monthly,
    monthlyHours: hours,
    fixedOvertimeHours: fixed,
    actualOvertimeHours: actual,
    hourlyWage,
    basePay,
    fixedOtPay,
    fixedOtHourlyPay: hourlyWage * FIXED_OT_RATE,
    excessHours,
    extraClaim,
    totalWithExtra: monthly + extraClaim,
    fixedOtShare: monthly > 0 ? fixedOtPay / monthly : 0,
    belowMinimum: hourlyWage > 0 && hourlyWage < MINIMUM_WAGE_2026,
    minimumWage: MINIMUM_WAGE_2026,
    overMaxFixed: fixed > MAX_MONTHLY_OVERTIME,
    maxMonthlyOvertime: MAX_MONTHLY_OVERTIME
  };
}
