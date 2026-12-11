import {
  MINIMUM_WAGE_2026,
  calcOrdinaryWage,
  calcAllowances,
  statutoryLeaveDays,
  calcAnnualLeave,
  calcWeeklyHoliday,
  calcBusinessWithholding,
  grossFromNet,
  calcOtherIncome
} from "../lib/calc/index.js";

const nf = new Intl.NumberFormat("ko-KR");
const won = (value) => `${nf.format(Math.round(Number(value) || 0))}원`;
const won2 = (value) =>
  `${new Intl.NumberFormat("ko-KR", { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(
    Number(value) || 0
  )}원`;
const pct = (value) => `${((Number(value) || 0) * 100).toFixed(2)}%`;
const h = (value) => {
  const n = Number(value) || 0;
  return `${new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 1 }).format(n)}시간`;
};

function num(value) {
  const cleaned = String(value ?? "").replace(/[^\d.-]/g, "");
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

function field(form, name) {
  return form.elements.namedItem(name);
}

function val(form, name, fallback = 0) {
  const el = field(form, name);
  if (!el) return fallback;
  return num(el.value);
}

function checked(form, name) {
  const el = field(form, name);
  return Boolean(el && el.checked);
}

function out(form) {
  return document.getElementById(form.dataset.result);
}

function list(items) {
  return `<ul class="rows">${items
    .map((item) => {
      const [label, value, cls] = item;
      return `<li${cls ? ` class="${cls}"` : ""}><span>${label}</span><span>${value}</span></li>`;
    })
    .join("")}</ul>`;
}

function note(text, kind = "warn") {
  return `<p class="result-note${kind === "ok" ? " ok" : ""}">${text}</p>`;
}

function smallNote(text) {
  return `<p class="form-note">${text}</p>`;
}

function summary(big, unit, sub) {
  return `<div class="result-head"><span>계산 결과</span></div>
    <p class="big">${big}<small>${unit}</small></p>
    <p class="big-sub">${sub}</p>`;
}

/* 통상임금 */
function initOrdinaryWage(form) {
  const target = out(form);
  const monthly = val(form, "monthlyWage");
  const weeklyHours = val(form, "weeklyHours", 40) || 40;
  const dailyHours = val(form, "dailyHours", 8) || 8;

  if (!monthly) {
    target.innerHTML = `<p class="result-empty">월 통상임금을 입력하면 통상시급과 1일 통상임금이 계산됩니다.</p>`;
    return;
  }

  const r = calcOrdinaryWage({ monthlyWage: monthly, weeklyHours, dailyHours });
  const minimumNote = r.belowMinimum
    ? note(
        `통상시급 ${won(r.hourlyWage)}은 2026년 최저임금 ${won(MINIMUM_WAGE_2026)}보다 낮습니다. 최저임금법 위반 여부를 확인하세요.`
      )
    : note(
        `2026년 최저임금 ${won(MINIMUM_WAGE_2026)} 대비 ${pct(r.hourlyWage / MINIMUM_WAGE_2026)} 수준입니다.`,
        "ok"
      );

  target.innerHTML =
    summary(won(r.hourlyWage), "통상시급", `1일 통상임금 ${won(r.dailyWage)} (${dailyHours}시간 기준)`) +
    list([
      ["월 통상임금", won(r.monthlyWage)],
      ["월 소정근로시간", `${h(r.monthlyHours)} (주 ${weeklyHours}시간 기준)`],
      ["통상시급", won2(r.hourlyWage)],
      ["1일 통상임금", won(r.dailyWage)],
      ["주 통상임금", won(r.weeklyWage)],
      ["최저임금 월 환산액", won(r.minimumMonthly)]
    ]) +
    minimumNote +
    smallNote(
      "정기상여금, 식대 같은 수당을 통상임금에 넣을지는 취업규칙과 판례에 따라 판단이 갈립니다. 실제 수당 소송·정산에서는 노무사 확인이 필요합니다."
    );
}

/* 연차수당 */
function initAnnualLeave(form) {
  const target = out(form);
  const hourly = val(form, "hourlyWage");
  const dailyHours = val(form, "dailyHours", 8) || 8;
  const years = val(form, "years");
  const months = val(form, "monthsUnderOneYear");
  const unused = val(form, "unusedDays");

  if (!hourly) {
    target.innerHTML = `<p class="result-empty">통상시급을 입력하면 연차수당이 계산됩니다.</p>`;
    return;
  }

  const r = calcAnnualLeave({
    hourlyWage: hourly,
    dailyHours,
    years,
    monthsUnderOneYear: months,
    unusedDays: unused
  });

  const over = unused > r.entitlement;
  const warnings = [];
  if (over) {
    warnings.push(
      note(
        `미사용 일수 ${unused}일이 법정 발생일수 ${r.entitlement}일보다 큽니다. 회사 규정으로 더 준 연차, 이월분, 사용촉진 미이행분이 있는지 확인하세요.`
      )
    );
  }
  if (years < 1 && months > 11) {
    warnings.push(note("1년 미만 근로자의 연차는 최대 11일까지 발생합니다. 입력한 개근 월수를 다시 확인하세요."));
  }

  target.innerHTML =
    summary(won(r.amount), "연차수당", `${r.unusedDays}일 × 1일 통상임금 ${won(r.dailyWage)}`) +
    list([
      ["법정 연차일수", `${r.entitlement}일`],
      ["미사용 연차일수", `${r.unusedDays}일`],
      ["1일 통상임금", won(r.dailyWage)],
      ["연차수당", won(r.amount), "total"]
    ]) +
    warnings.join("");
}

/* 야간·연장·휴일 */
function initOvertime(form) {
  const target = out(form);
  const hourly = val(form, "hourlyWage");
  const smallBusiness = checked(form, "smallBusiness");
  const hours = {
    overtime: val(form, "overtime"),
    night: val(form, "night"),
    overtimeNight: val(form, "overtimeNight"),
    holiday8: val(form, "holiday8"),
    holidayOver8: val(form, "holidayOver8"),
    holidayNight: val(form, "holidayNight"),
    holidayOver8Night: val(form, "holidayOver8Night")
  };

  if (!hourly) {
    target.innerHTML = `<p class="result-empty">통상시급을 입력하면 가산수당이 계산됩니다.</p>`;
    return;
  }

  const r = calcAllowances({ hourlyWage: hourly, hours, smallBusiness });

  if (r.totalHours === 0) {
    target.innerHTML = `<p class="result-empty">연장, 야간, 휴일 근로시간을 하나 이상 입력하세요.</p>`;
    return;
  }

  const rows = r.rows
    .filter((row) => row.hours > 0)
    .map((row) => [
      `${row.label} ${h(row.hours)} × ${row.rate}`,
      won(row.total)
    ]);

  target.innerHTML =
    summary(won(r.total), "총 가산수당", `기본급 ${won(r.baseTotal)} + 가산 ${won(r.premiumTotal)} (${h(r.totalHours)})`) +
    list([
      ...rows,
      ["기본급 합계", won(r.baseTotal)],
      ["가산수당 합계", won(r.premiumTotal)],
      ["총액", won(r.total), "total"]
    ]) +
    (smallBusiness
      ? note("5인 미만 사업장은 근로기준법 제56조가 적용되지 않아 가산수당을 계산하지 않았습니다. 입력한 시간은 1배로만 반영했습니다.")
      : note(
          "야간(22시~06시)과 연장이 겹치면 2배, 휴일 8시간 초과 야간은 2.5배가 됩니다. 실제 근무표에서 중복 시간을 따로 세어 입력하세요.",
          "ok"
        ));
}

/* 주휴수당 */
function initWeeklyHoliday(form) {
  const target = out(form);
  const hourly = val(form, "hourlyWage");
  const weekly = val(form, "weeklyHours");
  const dailyHours = val(form, "dailyHours", 8) || 8;
  const attended = field(form, "attended")?.value !== "no";

  if (!hourly || !weekly) {
    target.innerHTML = `<p class="result-empty">시급과 주 소정근로시간을 입력하면 주휴수당이 계산됩니다.</p>`;
    return;
  }

  const r = calcWeeklyHoliday({ hourlyWage: hourly, weeklyHours: weekly, dailyHours, attended });

  if (!r.eligible) {
    const reason = !r.eligibleByHours
      ? `주 소정근로시간이 ${h(weekly)}로 15시간 미만이라 주휴수당 대상이 아닙니다.`
      : "1주 소정근로일을 개근하지 않아 주휴수당이 발생하지 않습니다. 지각·조퇴는 개근에 영향이 없고, 결근이 있을 때 지급하지 않는 것이 원칙입니다.";
    target.innerHTML =
      summary(won(0), "주휴수당", "지급 대상 아님") +
      list([
        ["주 소정근로시간", h(weekly)],
        ["지급 조건", "미충족"],
        ["주휴수당(주)", won(0), "total"]
      ]) +
      note(reason);
    return;
  }

  target.innerHTML =
    summary(won(r.weeklyPay), "주휴수당(1주)", `월 환산 ${won(r.monthlyPay)} (4.345주 기준)`) +
    list([
      ["주 소정근로시간", h(weekly)],
      ["주휴 인정시간", h(r.holidayHours)],
      ["주휴수당(1주)", won(r.weeklyPay)],
      ["월 환산", won(r.monthlyPay)],
      ["연 환산", won(r.monthlyPay * 12), "total"]
    ]) +
    note(
      "월 환산은 1년 평균 주 수 4.345주를 곱한 참고값입니다. 급여 담당자는 보통 월 소정근로시간에 주휴시간을 포함해 계산합니다.",
      "ok"
    );
}

/* 3.3% */
function initFreelance(form) {
  const target = out(form);
  const amount = val(form, "amount");
  const mode = field(form, "mode")?.value === "reverse" ? "reverse" : "gross";
  const smallAmountExempt = checked(form, "smallAmountExempt");
  const label = document.getElementById("freelance-amount-label");

  if (label) {
    label.textContent = mode === "reverse" ? "실지급액(세후)" : "계약금액(세전)";
  }

  if (!amount) {
    target.innerHTML = `<p class="result-empty">금액을 입력하면 3.3% 원천징수액과 실지급액이 계산됩니다.</p>`;
    return;
  }

  if (mode === "reverse") {
    const r = grossFromNet(amount);
    target.innerHTML =
      summary(won(r.gross), "계약금액", `실지급 ${won(r.net)} 기준 역산`) +
      list([
        ["실지급액(요청)", won(r.requestedNet)],
        ["소득세 3%", won(r.incomeTax)],
        ["지방소득세 0.3%", won(r.localTax)],
        ["공제 합계", won(r.totalTax), "minus"],
        ["계약금액(세전)", won(r.gross)],
        ["역산 실지급액", won(r.net), "total"]
      ]) +
      (Math.abs(r.diff) > 0
        ? note(`1원 단위 반올림 때문에 실지급액이 요청한 금액과 ${Math.abs(r.diff)}원 차이 날 수 있습니다.`)
        : "") +
      note("3.3%는 소득세 3%와 지방소득세 0.3%를 합한 비율입니다. 세금은 계약금액 전체에 붙으므로 실지급액에서 나누는 방식(÷0.967)으로 역산합니다.", "ok");
    return;
  }

  const r = calcBusinessWithholding(amount, { smallAmountExempt });
  target.innerHTML =
    summary(won(r.net), "실지급액", `계약금액 ${won(r.gross)}에서 ${won(r.totalTax)} 공제`) +
    list([
      ["계약금액(세전)", won(r.gross)],
      ["소득세 3%", won(r.incomeTax), "minus"],
      ["지방소득세 0.3%", won(r.localTax), "minus"],
      ["공제 합계", won(r.totalTax), "minus"],
      ["실지급액", won(r.net)],
      ["실효세율", pct(r.effectiveRate), "total"]
    ]) +
    (r.exempt
      ? note("소득세가 1,000원 미만이라 소액부징수로 세금을 떼지 않았습니다. 실제 지급처가 징수하는지 확인하세요.")
      : "") +
    note("3.3%는 종합소득세 신고 때 정산되는 선납 성격입니다. 경비율이나 장부에 따라 환급 또는 추가 납부가 생길 수 있습니다.", "ok");
}

/* 사업소득 */
function initBusinessIncome(form) {
  const target = out(form);
  const amount = val(form, "amount");
  const count = Math.max(1, Math.floor(val(form, "count", 1) || 1));
  const smallAmountExempt = checked(form, "smallAmountExempt");

  if (!amount) {
    target.innerHTML = `<p class="result-empty">건당 지급액을 입력하면 원천징수액이 계산됩니다.</p>`;
    return;
  }

  const r = calcBusinessWithholding(amount, { smallAmountExempt });
  const monthlyNet = r.net * count;
  const monthlyTax = r.totalTax * count;
  const yearlyNet = monthlyNet * 12;

  target.innerHTML =
    summary(won(r.net), "건당 실지급액", `${count}건 기준 월 실지급 ${won(monthlyNet)}`) +
    list([
      ["건당 지급액", won(r.gross)],
      ["소득세 3%", won(r.incomeTax), "minus"],
      ["지방소득세 0.3%", won(r.localTax), "minus"],
      ["건당 실지급액", won(r.net)],
      [`월 공제 합계(${count}건)`, won(monthlyTax)],
      [`월 실지급 합계(${count}건)`, won(monthlyNet), "total"]
    ]) +
    list([
      ["연 환산 지급액(12개월)", won(r.gross * count * 12)],
      ["연 환산 실지급액", won(yearlyNet)]
    ]) +
    (r.exempt
      ? note("건당 소득세가 1,000원 미만이라 소액부징수로 0원 처리했습니다.")
      : "") +
    note(
      "인적용역 사업소득은 지급받을 때 3.3%를 떼고, 다음 해 5월 종합소득세 신고로 정산합니다. 단순경비율 대상이면 대부분 원천징수분이 환급되지만, 소득이 크면 추가 납부가 생깁니다.",
      "ok"
    );
}

/* 기타소득 */
function initOtherIncome(form) {
  const target = out(form);
  const amount = val(form, "amount");
  const expenseRate = num(field(form, "expenseRate")?.value ?? 0.6);
  const smallAmountExempt = checked(form, "smallAmountExempt");

  if (!amount) {
    target.innerHTML = `<p class="result-empty">지급액을 입력하면 기타소득 원천징수액이 계산됩니다.</p>`;
    return;
  }

  const r = calcOtherIncome(amount, { expenseRate, smallAmountExempt });
  const rateLabel = `${Math.round(r.expenseRate * 100)}%`;

  target.innerHTML =
    summary(won(r.net), "실지급액", `공제 ${won(r.totalTax)} (실효 ${pct(r.effectiveRate)})`) +
    list([
      ["지급액", won(r.gross)],
      [`필요경비(${rateLabel})`, won(r.expense)],
      ["과세표준", won(r.taxable)],
      ["소득세 20%", won(r.incomeTax), "minus"],
      ["지방소득세(소득세의 10%)", won(r.localTax), "minus"],
      ["공제 합계", won(r.totalTax), "minus"],
      ["실지급액", won(r.net), "total"]
    ]) +
    (r.exempt ? note("소득세가 1,000원 미만이라 소액부징수로 0원 처리했습니다.") : "") +
    (r.overComprehensiveLimit
      ? note("과세표준이 300만원을 넘어 종합소득세와 합산되는 대상입니다. 다음 해 5월 신고 때 다른 소득과 함께 계산해야 합니다.")
      : "") +
    note("원고료, 강연료, 자문료처럼 필요경비 60%가 인정되는 기타소득은 8.8%가 됩니다. 필요경비율은 지급 항목에 따라 다르므로 지급명세서를 확인하세요.", "ok");
}

const CALCULATORS = {
  "ordinary-wage": initOrdinaryWage,
  "annual-leave": initAnnualLeave,
  overtime: initOvertime,
  "weekly-holiday": initWeeklyHoliday,
  freelance: initFreelance,
  "business-income": initBusinessIncome,
  "other-income": initOtherIncome
};

function bindMoneyInputs(form) {
  form.querySelectorAll("input[data-money]").forEach((input) => {
    input.addEventListener("input", () => {
      const atEnd = input.selectionStart === input.value.length;
      const digits = input.value.replace(/\D/g, "").slice(0, 12);
      const formatted = digits ? Number(digits).toLocaleString("ko-KR") : "";
      if (formatted === input.value) return;
      input.value = formatted;
      if (atEnd) {
        input.setSelectionRange(formatted.length, formatted.length);
      }
    });
  });
}

document.querySelectorAll("form[data-calc]").forEach((form) => {
  const key = form.dataset.calc;
  const render = CALCULATORS[key];
  if (!render) return;
  bindMoneyInputs(form);
  const run = () => render(form);
  form.addEventListener("input", run);
  form.addEventListener("change", run);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    run();
  });
  form.querySelectorAll(".segmented input").forEach((input) => {
    input.addEventListener("change", run);
  });
  run();
});
