import test from "node:test";
import assert from "node:assert/strict";

import {
  monthlyHours,
  calcOrdinaryWage,
  MINIMUM_WAGE_2026,
  calcAllowances,
  statutoryLeaveDays,
  calcAnnualLeave,
  calcWeeklyHoliday,
  calcBusinessWithholding,
  grossFromNet,
  calcOtherIncome
} from "../src/lib/calc/index.js";

const close = (actual, expected, tolerance = 0.01) => {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `expected ${actual} to be within ${tolerance} of ${expected}`
  );
};

test("월 소정근로시간: 주 40시간은 209시간, 주 44시간은 226시간", () => {
  assert.equal(monthlyHours(40, 8), 209);
  assert.equal(monthlyHours(44, 8), 226);
  assert.equal(monthlyHours(20, 8), 104);
  assert.equal(monthlyHours(15, 8), 78);
  assert.equal(monthlyHours(10, 8), 43);
});

test("통상임금: 월 250만원, 주 40시간이면 통상시급 11,961.72원", () => {
  const result = calcOrdinaryWage({ monthlyWage: 2500000, weeklyHours: 40, dailyHours: 8 });
  assert.equal(result.monthlyHours, 209);
  close(result.hourlyWage, 2500000 / 209);
  close(result.dailyWage, (2500000 / 209) * 8);
  close(result.weeklyWage, (2500000 / 209) * 40);
});

test("통상임금: 2026년 최저임금 월 환산액은 2,156,880원", () => {
  const result = calcOrdinaryWage({ monthlyWage: MINIMUM_WAGE_2026 * 209, weeklyHours: 40 });
  close(result.hourlyWage, MINIMUM_WAGE_2026, 0.0001);
  assert.equal(result.belowMinimum, false);
  assert.equal(result.minimumMonthly, 2156880);
});

test("통상임금: 시급에서 월 통상임금 역산", () => {
  const result = calcOrdinaryWage({ hourlyWage: 12000, weeklyHours: 40 });
  assert.equal(result.monthlyWage, 12000 * 209);
  close(result.dailyWage, 96000, 0.0001);
});

test("통상임금: 최저임금 미달 판정", () => {
  const result = calcOrdinaryWage({ hourlyWage: 10000, weeklyHours: 40 });
  assert.equal(result.belowMinimum, true);
});

test("가산수당: 연장 10시간, 야간 5시간, 연장+야간 3시간, 휴일 8시간+2시간", () => {
  const result = calcAllowances({
    hourlyWage: 10000,
    hours: { overtime: 10, night: 5, overtimeNight: 3, holiday8: 8, holidayOver8: 2 }
  });
  const row = (key) => result.rows.find((item) => item.key === key);

  assert.equal(row("overtime").total, 150000);
  assert.equal(row("overtime").premium, 50000);
  assert.equal(row("night").total, 75000);
  assert.equal(row("overtimeNight").total, 60000);
  assert.equal(row("holiday8").total, 120000);
  assert.equal(row("holidayOver8").total, 40000);

  assert.equal(result.totalHours, 28);
  assert.equal(result.baseTotal, 280000);
  assert.equal(result.premiumTotal, 165000);
  assert.equal(result.total, 445000);
});

test("가산수당: 5인 미만 사업장은 가산하지 않는다", () => {
  const result = calcAllowances({
    hourlyWage: 10000,
    hours: { overtime: 10, night: 2 },
    smallBusiness: true
  });
  assert.equal(result.applied, false);
  assert.equal(result.total, 120000);
  assert.equal(result.premiumTotal, 0);
});

test("연차: 법정 연차일수", () => {
  assert.equal(statutoryLeaveDays({ monthsUnderOneYear: 7 }), 7);
  assert.equal(statutoryLeaveDays({ monthsUnderOneYear: 13 }), 11);
  assert.equal(statutoryLeaveDays({ years: 1 }), 15);
  assert.equal(statutoryLeaveDays({ years: 2 }), 15);
  assert.equal(statutoryLeaveDays({ years: 3 }), 16);
  assert.equal(statutoryLeaveDays({ years: 5 }), 17);
  assert.equal(statutoryLeaveDays({ years: 21 }), 25);
  assert.equal(statutoryLeaveDays({ years: 30 }), 25);
});

test("연차수당: 미사용 5일, 시급 1만원이면 40만원", () => {
  const result = calcAnnualLeave({ hourlyWage: 10000, dailyHours: 8, unusedDays: 5, years: 3 });
  assert.equal(result.entitlement, 16);
  assert.equal(result.dailyWage, 80000);
  assert.equal(result.amount, 400000);
});

test("주휴수당: 주 40시간, 시급 1만원이면 주 8만원", () => {
  const result = calcWeeklyHoliday({ hourlyWage: 10000, weeklyHours: 40 });
  assert.equal(result.eligible, true);
  assert.equal(result.holidayHours, 8);
  assert.equal(result.weeklyPay, 80000);
  close(result.monthlyPay, 80000 * (365 / 7 / 12));
});

test("주휴수당: 주 20시간은 4시간분, 주 14시간은 대상 아님", () => {
  const part = calcWeeklyHoliday({ hourlyWage: 10000, weeklyHours: 20 });
  assert.equal(part.holidayHours, 4);
  assert.equal(part.weeklyPay, 40000);

  const short = calcWeeklyHoliday({ hourlyWage: 10000, weeklyHours: 14 });
  assert.equal(short.eligible, false);
  assert.equal(short.weeklyPay, 0);
});

test("주휴수당: 결근하면 지급하지 않는다", () => {
  const result = calcWeeklyHoliday({ hourlyWage: 10000, weeklyHours: 40, attended: false });
  assert.equal(result.eligible, false);
  assert.equal(result.weeklyPay, 0);
});

test("3.3% 원천징수: 100만원이면 소득세 3만원, 지방소득세 3천원, 실지급 96만7천원", () => {
  const result = calcBusinessWithholding(1000000);
  assert.equal(result.incomeTax, 30000);
  assert.equal(result.localTax, 3000);
  assert.equal(result.totalTax, 33000);
  assert.equal(result.net, 967000);
  close(result.effectiveRate, 0.033, 0.0001);
});

test("3.3% 원천징수: 300만원", () => {
  const result = calcBusinessWithholding(3000000);
  assert.equal(result.incomeTax, 90000);
  assert.equal(result.localTax, 9000);
  assert.equal(result.net, 2901000);
});

test("3.3% 역산: 실지급 96만7천원이면 계약금액 100만원", () => {
  const result = grossFromNet(967000);
  assert.equal(result.gross, 1000000);
  assert.equal(result.net, 967000);
  assert.equal(result.diff, 0);
});

test("3.3% 역산: 1원 단위 오차는 1원 이내", () => {
  const result = grossFromNet(2000000);
  assert.ok(Math.abs(result.diff) <= 1, `diff ${result.diff}`);
});

test("소액부징수: 소득세가 1천원 미만이면 0원", () => {
  const result = calcBusinessWithholding(30000);
  assert.equal(result.incomeTax, 0);
  assert.equal(result.totalTax, 0);
  assert.equal(result.net, 30000);

  const without = calcBusinessWithholding(30000, { smallAmountExempt: false });
  assert.equal(without.incomeTax, 900);
});

test("기타소득: 필요경비 60%면 실효 8.8%", () => {
  const result = calcOtherIncome(1000000, { expenseRate: 0.6 });
  assert.equal(result.expense, 600000);
  assert.equal(result.taxable, 400000);
  assert.equal(result.incomeTax, 80000);
  assert.equal(result.localTax, 8000);
  assert.equal(result.net, 912000);
  close(result.effectiveRate, 0.088, 0.0001);
});

test("기타소득: 필요경비 80%면 4.4%, 필요경비 0%면 22%", () => {
  const eighty = calcOtherIncome(1000000, { expenseRate: 0.8 });
  assert.equal(eighty.totalTax, 44000);
  close(eighty.effectiveRate, 0.044, 0.0001);

  const zero = calcOtherIncome(1000000, { expenseRate: 0 });
  assert.equal(zero.totalTax, 220000);
  close(zero.effectiveRate, 0.22, 0.0001);
});

test("기타소득: 과세표준 300만원 초과는 종합과세 대상으로 표시", () => {
  const result = calcOtherIncome(10000000, { expenseRate: 0.6 });
  assert.equal(result.taxable, 4000000);
  assert.equal(result.overComprehensiveLimit, true);
});
