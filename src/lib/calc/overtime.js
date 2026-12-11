/**
 * 연장, 야간, 휴일 근로 가산수당 계산
 * 근거: 근로기준법 제56조
 *  - 연장근로: 통상임금의 100분의 50 이상 가산
 *  - 야간근로(22시~06시): 100분의 50 이상 가산
 *  - 휴일근로: 8시간 이내 100분의 50, 8시간 초과 100분의 100 가산
 */

export const ALLOWANCE_ROWS = [
  { key: "overtime", label: "연장근로", rate: 1.5, group: "weekday" },
  { key: "night", label: "야간근로(22시~06시)", rate: 1.5, group: "weekday" },
  { key: "overtimeNight", label: "연장 + 야간 중복", rate: 2.0, group: "weekday" },
  { key: "holiday8", label: "휴일근로 8시간 이내", rate: 1.5, group: "holiday" },
  { key: "holidayOver8", label: "휴일근로 8시간 초과", rate: 2.0, group: "holiday" },
  { key: "holidayNight", label: "휴일 야간(8시간 이내)", rate: 2.0, group: "holiday" },
  { key: "holidayOver8Night", label: "휴일 야간(8시간 초과)", rate: 2.5, group: "holiday" }
];

/**
 * @param {object} input
 * @param {number} input.hourlyWage 통상시급
 * @param {object} input.hours 각 항목의 근로시간
 * @param {boolean} input.smallBusiness 5인 미만 사업장이면 가산하지 않는다
 */
export function calcAllowances({ hourlyWage = 0, hours = {}, smallBusiness = false } = {}) {
  const hourly = Number(hourlyWage) || 0;
  const rows = ALLOWANCE_ROWS.map((row) => {
    const h = Math.max(0, Number(hours[row.key]) || 0);
    if (h === 0) {
      return { ...row, hours: 0, rate: smallBusiness ? 1 : row.rate, base: 0, premium: 0, total: 0 };
    }
    const rate = smallBusiness ? 1 : row.rate;
    const base = hourly * h;
    const total = hourly * h * rate;
    return {
      ...row,
      hours: h,
      rate,
      base,
      premium: total - base,
      total
    };
  });

  const totalHours = rows.reduce((sum, row) => sum + row.hours, 0);
  const baseTotal = rows.reduce((sum, row) => sum + row.base, 0);
  const premiumTotal = rows.reduce((sum, row) => sum + row.premium, 0);
  const total = rows.reduce((sum, row) => sum + row.total, 0);

  return {
    rows,
    totalHours,
    baseTotal,
    premiumTotal,
    total,
    applied: !smallBusiness,
    hourlyWage: hourly
  };
}

/**
 * 급여명세서에 찍힌 가산수당과 법정 계산액을 비교한다.
 * 반올림·수당 항목 차이를 감안해 기본 허용 오차는 1,000원으로 둔다.
 *
 * @param {object} input
 * @param {number} input.legalAmount 법정 계산액
 * @param {number} input.statementAmount 명세서에 찍힌 금액
 * @param {number} input.tolerance 허용 오차(원)
 */
export function judgeStatement({ legalAmount = 0, statementAmount = 0, tolerance = 1000 } = {}) {
  const legal = Math.round(Number(legalAmount) || 0);
  const statement = Math.round(Number(statementAmount) || 0);
  const limit = Math.max(0, Number(tolerance) || 0);
  const diff = statement - legal;

  if (legal <= 0) {
    return { legal, statement, diff, tolerance: limit, status: "none", label: "계산값 없음", tone: "neutral" };
  }
  if (Math.abs(diff) <= limit) {
    return { legal, statement, diff, tolerance: limit, status: "match", label: "정상", tone: "ok" };
  }
  if (diff < 0) {
    return {
      legal,
      statement,
      diff,
      tolerance: limit,
      status: "short",
      label: "미지급 의심",
      tone: "warn"
    };
  }
  return {
    legal,
    statement,
    diff,
    tolerance: limit,
    status: "over",
    label: "초과 지급",
    tone: "over"
  };
}
