/**
 * 교대근무(3조 2교대·4조 2교대) 야간수당 계산
 * 근거
 *  - 근로기준법 제56조: 야간근로(22시~06시) 100분의 50 이상 가산,
 *    휴일근로 8시간 이내 100분의 50, 8시간 초과 100분의 100 가산
 *  - 근로기준법 제51조·제51조의2: 탄력적·선택적 근로시간제(교대제 개편 시 서면 합의)
 *  - 최저임금법 제6조
 */

import { MINIMUM_WAGE_2026 } from "./ordinary-wage.js";

/** 야간근로 가산율 (기본 1.0 대비 추가 0.5) */
export const NIGHT_PREMIUM = 0.5;

/** 휴일 야간근로 총 배율: 휴일 0.5 + 야간 0.5 + 기본 1.0 */
export const HOLIDAY_NIGHT_RATE = 2.0;

/** 휴일 8시간 초과 구간의 야간근로 총 배율: 휴일 1.0 + 야간 0.5 + 기본 1.0 */
export const HOLIDAY_OVER8_NIGHT_RATE = 2.5;

const positive = (value) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
};

/**
 * 월 통상임금과 월 야간근무 횟수로 야간가산수당과 휴일 중복 수당을 계산한다.
 *
 * 통상시급 = 월 통상임금 ÷ 월 소정근로시간(209)
 * 야간가산수당 = 통상시급 × 야간시간 × 0.5
 * 휴일 야간수당 = 통상시급 × 휴일 야간시간 × 2.0 (8시간 초과 구간은 2.5)
 *
 * @param {object} input
 * @param {number} input.monthlyWage 월 통상임금
 * @param {number} input.nightShifts 월 야간근무 횟수
 * @param {number} input.hoursPerShift 1회 야간근무 시간(22시~06시)
 * @param {number} input.holidayNightShifts 그중 휴일(주휴일·공휴일) 야간근무 횟수
 * @param {boolean} input.holidayOver8 휴일 근무가 8시간을 넘긴 뒤의 야간인지
 * @param {number} input.monthlyHours 월 소정근로시간 (기본 209)
 */
export function calcShiftAllowance({
  monthlyWage = 0,
  nightShifts = 0,
  hoursPerShift = 0,
  holidayNightShifts = 0,
  holidayOver8 = false,
  monthlyHours = 209
} = {}) {
  const monthly = positive(monthlyWage);
  const hours = positive(monthlyHours) || 209;
  const hourlyWage = monthly / hours;

  const shifts = positive(nightShifts);
  const perShift = positive(hoursPerShift);
  const totalNightHours = shifts * perShift;

  const holidayShifts = Math.min(shifts, positive(holidayNightShifts));
  const weekdayShifts = shifts - holidayShifts;
  const weekdayNightHours = weekdayShifts * perShift;
  const holidayNightHours = holidayShifts * perShift;

  const nightPremium = hourlyWage * weekdayNightHours * NIGHT_PREMIUM;
  const weekdayNightTotal = hourlyWage * weekdayNightHours * (1 + NIGHT_PREMIUM);

  const holidayRate = holidayOver8 ? HOLIDAY_OVER8_NIGHT_RATE : HOLIDAY_NIGHT_RATE;
  const holidayNightTotal = hourlyWage * holidayNightHours * holidayRate;
  const holidayPremium = hourlyWage * holidayNightHours * (holidayRate - 1);

  const totalPremium = nightPremium + holidayPremium;
  const totalWithBase = weekdayNightTotal + holidayNightTotal;

  return {
    monthlyWage: monthly,
    monthlyHours: hours,
    hourlyWage,
    nightShifts: shifts,
    hoursPerShift: perShift,
    totalNightHours,
    holidayNightShifts: holidayShifts,
    weekdayNightShifts: weekdayShifts,
    weekdayNightHours,
    holidayNightHours,
    nightPremium,
    weekdayNightTotal,
    holidayRate,
    holidayNightTotal,
    holidayPremium,
    totalPremium,
    totalWithBase,
    perShiftPremium: perShift * hourlyWage * NIGHT_PREMIUM,
    yearlyPremium: totalPremium * 12,
    belowMinimum: hourlyWage > 0 && hourlyWage < MINIMUM_WAGE_2026,
    minimumWage: MINIMUM_WAGE_2026
  };
}
