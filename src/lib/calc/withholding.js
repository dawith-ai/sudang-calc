/**
 * 사업소득(3.3%)과 기타소득 원천징수 계산
 * 근거
 *  - 소득세법 제127조(원천징수의무), 제129조(원천징수세율)
 *  - 소득세법 제86조(소액부징수): 징수할 세액이 1천원 미만이면 징수하지 않는다
 *  - 지방세법: 개인지방소득세는 소득세액의 10%
 *  - 소득세법 제37조, 시행령 제87조: 기타소득 필요경비(원고료·강연료 등 60%)
 */

export const BUSINESS_TAX_RATE = 0.03;
export const LOCAL_TAX_RATE = 0.1; // 소득세액의 10%
export const BUSINESS_TOTAL_RATE = BUSINESS_TAX_RATE * (1 + LOCAL_TAX_RATE); // 0.033
export const OTHER_INCOME_TAX_RATE = 0.2;
export const SMALL_AMOUNT_THRESHOLD = 1000; // 소액부징수 기준(소득세)

const roundWon = (value) => Math.round(Number(value) || 0);

/**
 * 세전 금액(계약금액)에서 3.3%를 떼고 실지급액을 계산한다.
 */
export function calcBusinessWithholding(grossAmount, { smallAmountExempt = true } = {}) {
  const gross = Math.max(0, roundWon(grossAmount));
  let incomeTax = roundWon(gross * BUSINESS_TAX_RATE);
  const exempt = Boolean(smallAmountExempt) && incomeTax > 0 && incomeTax < SMALL_AMOUNT_THRESHOLD;
  if (exempt) incomeTax = 0;
  const localTax = roundWon(incomeTax * LOCAL_TAX_RATE);
  const totalTax = incomeTax + localTax;
  const net = gross - totalTax;

  return {
    gross,
    incomeTax,
    localTax,
    totalTax,
    net,
    effectiveRate: gross > 0 ? totalTax / gross : 0,
    exempt
  };
}

/**
 * 실지급액(세후)에서 세전 계약금액을 역산한다.
 * 3.3%는 세전 금액에 정률로 붙으므로 gross = net / 0.967 로 구한다.
 */
export function grossFromNet(netAmount) {
  const net = Math.max(0, roundWon(netAmount));
  const gross = roundWon(net / (1 - BUSINESS_TOTAL_RATE));
  const result = calcBusinessWithholding(gross);
  return {
    ...result,
    requestedNet: net,
    diff: result.net - net
  };
}

/**
 * 기타소득 원천징수.
 * @param {number} grossAmount 지급액
 * @param {object} options
 * @param {number} options.expenseRate 필요경비율 (0.6, 0.8, 0)
 * @param {boolean} options.smallAmountExempt 소액부징수 적용
 */
export function calcOtherIncome(grossAmount, { expenseRate = 0.6, smallAmountExempt = true } = {}) {
  const gross = Math.max(0, roundWon(grossAmount));
  const rate = Math.min(1, Math.max(0, Number(expenseRate) || 0));
  const expense = roundWon(gross * rate);
  const taxable = gross - expense;
  let incomeTax = roundWon(taxable * OTHER_INCOME_TAX_RATE);
  const exempt = Boolean(smallAmountExempt) && incomeTax > 0 && incomeTax < SMALL_AMOUNT_THRESHOLD;
  if (exempt) incomeTax = 0;
  const localTax = roundWon(incomeTax * LOCAL_TAX_RATE);
  const totalTax = incomeTax + localTax;

  return {
    gross,
    expenseRate: rate,
    expense,
    taxable,
    incomeTax,
    localTax,
    totalTax,
    net: gross - totalTax,
    effectiveRate: gross > 0 ? totalTax / gross : 0,
    exempt,
    overComprehensiveLimit: taxable > 3000000
  };
}
