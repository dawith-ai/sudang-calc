import test from "node:test";
import assert from "node:assert/strict";

import {
  monthlyHours,
  calcOrdinaryWage,
  MINIMUM_WAGE_2026,
  calcAllowances,
  judgeStatement,
  statutoryLeaveDays,
  calcAnnualLeave,
  calcWeeklyHoliday,
  calcBusinessWithholding,
  grossFromNet,
  calcOtherIncome,
  calcComprehensiveWage,
  calcShiftAllowance,
  MAX_MONTHLY_OVERTIME,
  monthOf,
  isMonthKey,
  formatMonth,
  normalizeEntry,
  monthsOf,
  filterByMonth,
  summarize,
  toCsv,
  addEntry,
  removeEntry,
  TRACKER_MAX_ENTRIES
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

/* 명세서 오차 검증 */
test("명세서 검증: 법정액과 같으면 정상, 1,000원 이내 차이는 정상", () => {
  assert.equal(judgeStatement({ legalAmount: 510000, statementAmount: 510000 }).status, "match");
  assert.equal(judgeStatement({ legalAmount: 510000, statementAmount: 509200 }).status, "match");
  assert.equal(judgeStatement({ legalAmount: 510000, statementAmount: 510800 }).status, "match");
});

test("명세서 검증: 적게 찍히면 미지급 의심, 많으면 초과 지급", () => {
  const short = judgeStatement({ legalAmount: 510000, statementAmount: 420000 });
  assert.equal(short.status, "short");
  assert.equal(short.diff, -90000);
  assert.equal(short.label, "미지급 의심");

  const over = judgeStatement({ legalAmount: 510000, statementAmount: 560000 });
  assert.equal(over.status, "over");
  assert.equal(over.diff, 50000);
  assert.equal(over.label, "초과 지급");
});

test("명세서 검증: 법정 계산액이 0이면 판정하지 않는다", () => {
  const result = judgeStatement({ legalAmount: 0, statementAmount: 300000 });
  assert.equal(result.status, "none");
});

/* 포괄임금제 역산 */
test("포괄임금: 연봉 3,600만원·고정연장 20시간이면 통상시급 12,552.3원", () => {
  const result = calcComprehensiveWage({ annualSalary: 36000000, fixedOvertimeHours: 20 });
  assert.equal(result.monthlyWage, 3000000);
  assert.equal(result.monthlyHours, 209);
  close(result.hourlyWage, 3000000 / 239);
  close(result.basePay, (3000000 / 239) * 209);
  close(result.fixedOtPay, (3000000 / 239) * 20 * 1.5);
  close(result.basePay + result.fixedOtPay, 3000000, 0.0001);
  assert.equal(result.belowMinimum, false);
});

test("포괄임금: 고정연장이 없으면 기본급이 월 급여 전액", () => {
  const result = calcComprehensiveWage({ monthlyWage: 2500000, fixedOvertimeHours: 0 });
  close(result.hourlyWage, 2500000 / 209);
  close(result.basePay, 2500000, 0.0001);
  assert.equal(result.fixedOtPay, 0);
});

test("포괄임금: 약정 초과 연장은 1.5배로 추가 청구", () => {
  const result = calcComprehensiveWage({
    monthlyWage: 3000000,
    fixedOvertimeHours: 20,
    actualOvertimeHours: 30
  });
  assert.equal(result.excessHours, 10);
  close(result.extraClaim, (3000000 / 239) * 10 * 1.5);
  close(result.totalWithExtra, 3000000 + (3000000 / 239) * 10 * 1.5);
});

test("포괄임금: 실제 연장이 고정시간 이하면 추가 청구 0원", () => {
  const result = calcComprehensiveWage({ monthlyWage: 3000000, fixedOvertimeHours: 20, actualOvertimeHours: 12 });
  assert.equal(result.excessHours, 0);
  assert.equal(result.extraClaim, 0);
});

test("포괄임금: 기본급이 최저임금에 미달하면 경고", () => {
  const result = calcComprehensiveWage({ monthlyWage: 2000000, fixedOvertimeHours: 20 });
  close(result.hourlyWage, 2000000 / 239);
  assert.equal(result.belowMinimum, true);
});

test("포괄임금: 월 고정연장이 법정 한도(월 52시간)를 넘으면 경고", () => {
  assert.equal(MAX_MONTHLY_OVERTIME, 52);
  assert.equal(calcComprehensiveWage({ monthlyWage: 3000000, fixedOvertimeHours: 60 }).overMaxFixed, true);
  assert.equal(calcComprehensiveWage({ monthlyWage: 3000000, fixedOvertimeHours: 40 }).overMaxFixed, false);
});

/* 교대근무 야간수당 */
test("교대 야간: 월 통상임금 260만원, 야간 8회×8시간, 휴일 2회", () => {
  const result = calcShiftAllowance({
    monthlyWage: 2600000,
    nightShifts: 8,
    hoursPerShift: 8,
    holidayNightShifts: 2
  });
  close(result.hourlyWage, 2600000 / 209);
  assert.equal(result.totalNightHours, 64);
  assert.equal(result.holidayNightHours, 16);
  assert.equal(result.weekdayNightHours, 48);
  close(result.nightPremium, (2600000 / 209) * 48 * 0.5);
  assert.equal(result.holidayRate, 2);
  close(result.holidayNightTotal, (2600000 / 209) * 16 * 2);
  close(result.holidayPremium, (2600000 / 209) * 16 * 1);
  close(result.totalPremium, (2600000 / 209) * 48 * 0.5 + (2600000 / 209) * 16 * 1);
});

test("교대 야간: 휴일 8시간 초과 구간은 2.5배", () => {
  const result = calcShiftAllowance({
    monthlyWage: 2600000,
    nightShifts: 4,
    hoursPerShift: 8,
    holidayNightShifts: 4,
    holidayOver8: true
  });
  assert.equal(result.holidayRate, 2.5);
  close(result.holidayNightTotal, (2600000 / 209) * 32 * 2.5);
});

test("교대 야간: 휴일 횟수가 전체 횟수보다 크면 전체로 맞춘다", () => {
  const result = calcShiftAllowance({ monthlyWage: 2000000, nightShifts: 3, hoursPerShift: 8, holidayNightShifts: 9 });
  assert.equal(result.holidayNightShifts, 3);
  assert.equal(result.weekdayNightShifts, 0);
});

test("교대 야간: 월 통상임금이 0이면 모두 0원", () => {
  const result = calcShiftAllowance({ monthlyWage: 0, nightShifts: 8, hoursPerShift: 8 });
  assert.equal(result.hourlyWage, 0);
  assert.equal(result.nightPremium, 0);
  assert.equal(result.totalPremium, 0);
});

/* 정산 기록장 */
test("기록장: 월 키 생성과 형식 검사", () => {
  assert.equal(monthOf(new Date("2026-12-11T01:00:00+09:00")), "2026-12");
  assert.equal(monthOf(new Date("2027-01-05T10:00:00+09:00")), "2027-01");
  assert.equal(isMonthKey("2026-12"), true);
  assert.equal(isMonthKey("2026-13"), false);
  assert.equal(isMonthKey("12-2026"), false);
  assert.equal(formatMonth("2026-12"), "2026년 12월");
});

test("기록장: 월이 비어 있으면 기록 시각의 월로 채운다", () => {
  const entry = normalizeEntry({ kind: "overtime", amount: 1000, ts: "2026-12-05T01:00:00Z" });
  assert.equal(entry.month, "2026-12");
  assert.equal(entry.amount, 1000);
  assert.equal(entry.group, "wage");
});

test("기록장: 추가·삭제·정렬", () => {
  let list = [];
  const first = addEntry(list, { kind: "overtime", amount: 510000, summary: "연장 10시간", ts: "2026-12-01T01:00:00Z" });
  assert.equal(first.entries.length, 1);
  list = addEntry(first.entries, { kind: "freelance", amount: 967000, summary: "계약 100만원", ts: "2026-12-02T01:00:00Z" }).entries;
  assert.equal(list.length, 2);
  assert.equal(list[0].kind, "freelance");
  assert.equal(list[0].month, "2026-12");
  assert.equal(list[0].label, "3.3% 원천징수");
  assert.equal(list[0].group, "freelance");

  list = removeEntry(list, list[0].id);
  assert.equal(list.length, 1);
  assert.equal(list[0].kind, "overtime");
});

test("기록장: 잘못된 종류·금액은 저장하지 않는다", () => {
  assert.equal(addEntry([], { kind: "unknown", amount: 1000 }).added, null);
  assert.equal(addEntry([], { kind: "overtime", amount: 0 }).added, null);
  assert.equal(addEntry([], { kind: "overtime", amount: -500 }).added, null);
});

test("기록장: 수당 합계와 프리랜서 세후 합계를 따로 더한다", () => {
  const list = [
    { kind: "overtime", amount: 510000, month: "2026-12", ts: "2026-12-10T00:00:00Z" },
    { kind: "weekly-holiday", amount: 41280, month: "2026-12", ts: "2026-12-09T00:00:00Z" },
    { kind: "freelance", amount: 967000, month: "2026-12", ts: "2026-12-08T00:00:00Z" },
    { kind: "shift-allowance", amount: 298565, month: "2026-11", ts: "2026-11-08T00:00:00Z" }
  ].map((entry) => normalizeEntry(entry));

  const totals = summarize(list);
  assert.equal(totals.count, 4);
  assert.equal(totals.wageTotal, 510000 + 41280 + 298565);
  assert.equal(totals.freelanceTotal, 967000);
  assert.equal(totals.total, 510000 + 41280 + 298565 + 967000);
  assert.equal(totals.wageCount, 3);
  assert.equal(totals.freelanceCount, 1);
  assert.deepEqual(
    totals.byMonth.map((row) => row.month),
    ["2026-12", "2026-11"]
  );
});

test("기록장: 월 필터와 월 목록", () => {
  const list = [
    { kind: "overtime", amount: 100000, month: "2026-12", ts: "2026-12-01T00:00:00Z" },
    { kind: "overtime", amount: 200000, month: "2026-11", ts: "2026-11-01T00:00:00Z" },
    { kind: "overtime", amount: 300000, month: "2026-11", ts: "2026-11-20T00:00:00Z" }
  ].map((entry) => normalizeEntry(entry));

  assert.deepEqual(monthsOf(list), ["2026-12", "2026-11"]);
  assert.equal(filterByMonth(list, "all").length, 3);
  assert.equal(filterByMonth(list, "2026-11").length, 2);
  assert.equal(summarize(filterByMonth(list, "2026-11")).wageTotal, 500000);
});

test("기록장: CSV는 머리글과 금액을 담고 쉼표를 안전하게 감싼다", () => {
  const list = [
    normalizeEntry({ kind: "overtime", amount: 510000, month: "2026-12", ts: "2026-12-10T00:00:00Z", summary: "연장 10시간, 야간 5시간" })
  ];
  const csv = toCsv(list);
  const [header, row] = csv.split("\r\n");
  assert.equal(header, "월,기록일시,계산기,내용,금액(원)");
  assert.ok(row.startsWith("2026-12,"));
  assert.ok(row.includes('"연장 10시간, 야간 5시간"'));
  assert.ok(row.endsWith(",510000"));
});

test("기록장: 보관 개수 상한을 지킨다", () => {
  let list = [];
  for (let index = 0; index < TRACKER_MAX_ENTRIES + 3; index += 1) {
    list = addEntry(list, { kind: "overtime", amount: 1000 + index, ts: new Date(2026, 0, 1 + index).toISOString() }).entries;
  }
  assert.equal(list.length, TRACKER_MAX_ENTRIES);
});
