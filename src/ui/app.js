import {
  MINIMUM_WAGE_2026,
  calcOrdinaryWage,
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
  TRACKER_KINDS,
  TRACKER_STORAGE_KEY,
  TRACKER_MAX_ENTRIES,
  isMonthKey,
  monthOf,
  formatMonth,
  monthsOf,
  filterByMonth,
  summarize,
  toCsv,
  addEntry,
  removeEntry,
  sortEntries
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

const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });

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

function summary(big, unit, sub, metrics = []) {
  const tiles = metrics.length
    ? `<div class="key-metrics">${metrics
        .map(([label, value]) => `<div class="key-metric"><span>${label}</span><strong>${value}</strong></div>`)
        .join("")}</div>`
    : "";
  return `<div class="result-hero">
    <div class="result-head"><span>계산 결과</span></div>
    <p class="big">${big}<small>${unit}</small></p>
    <p class="big-sub">${sub}</p>
    ${tiles}
  </div>`;
}

/* 모바일에서 폼을 채우는 동안에도 결과 숫자가 보이게 한다 */
function updateMini(form) {
  const mini = document.getElementById("mini-result");
  if (!mini) return;
  const target = out(form);
  const big = target?.querySelector(".big");
  const valueEl = mini.querySelector("[data-mini-value]");
  const labelEl = mini.querySelector("[data-mini-label]");
  if (!big || !big.firstChild) {
    mini.hidden = true;
    return;
  }
  const value = String(big.firstChild.textContent || "").trim();
  if (!value) {
    mini.hidden = true;
    return;
  }
  if (valueEl) valueEl.textContent = value;
  if (labelEl) labelEl.textContent = big.querySelector("small")?.textContent?.trim() || "계산 결과";
  mini.hidden = false;
}

/* ------------------------------------------------------------------
   정산 기록장: 브라우저 저장소 읽기·쓰기와 화면
------------------------------------------------------------------ */
const TRACK = new Map();
const PRINT_SHEETS = { overtime: "ot-print-sheet", freelance: "fr-print-sheet" };

function setTrack(kind, payload) {
  TRACK.set(kind, payload);
}

function readStore() {
  try {
    const raw = window.localStorage.getItem(TRACKER_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return sortEntries(parsed.map((entry) => normalizeStored(entry)).filter(Boolean));
  } catch {
    return [];
  }
}

function normalizeStored(entry) {
  const clean = addEntry([], entry).added;
  return clean;
}

function writeStore(entries) {
  try {
    window.localStorage.setItem(TRACKER_STORAGE_KEY, JSON.stringify(entries.slice(0, TRACKER_MAX_ENTRIES)));
    return true;
  } catch {
    return false;
  }
}

function setStatus(element, html, tone = "ok") {
  if (!element) return;
  element.className = `track-status ${tone}`;
  element.innerHTML = html;
}

function statementHtml({ docType, title, subtitle, meta = [], rows = [], total, note: footNote = "", blanks = [] }) {
  const today = new Date().toLocaleDateString("ko-KR");
  const metaRows = meta
    .map(([label, value]) => `<tr><th>${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`)
    .join("");
  const blankRows = blanks
    .map((label) => `<tr><th>${escapeHtml(label)}</th><td class="sheet-blank"></td></tr>`)
    .join("");
  const bodyRows = rows
    .map(
      ([label, detail, amount]) =>
        `<tr><td>${escapeHtml(label)}</td><td class="num">${escapeHtml(detail)}</td><td class="num">${escapeHtml(amount)}</td></tr>`
    )
    .join("");
  return `<div class="sheet">
    <div class="sheet-head">
      <p class="sheet-kicker">${escapeHtml(docType)}</p>
      <h2>${escapeHtml(title)}</h2>
      ${subtitle ? `<p class="sheet-sub">${escapeHtml(subtitle)}</p>` : ""}
    </div>
    ${metaRows || blankRows ? `<table class="sheet-meta"><tbody>${metaRows}${blankRows}</tbody></table>` : ""}
    <table class="sheet-table">
      <thead><tr><th>항목</th><th class="num">계산</th><th class="num">금액</th></tr></thead>
      <tbody>${bodyRows}</tbody>
    </table>
    ${total ? `<div class="sheet-total"><span>${escapeHtml(total.label)}</span><strong>${escapeHtml(total.value)}</strong></div>` : ""}
    ${footNote ? `<p class="sheet-note">${escapeHtml(footNote)}</p>` : ""}
    <p class="sheet-foot">수당계산소(sudangcalc.com) 계산 결과 · 출력일 ${escapeHtml(today)} · 참고용이며 법적 효력이 없습니다.</p>
  </div>`;
}

function currentMonthFrom(actionsEl) {
  const input = actionsEl?.querySelector("[data-track-month]");
  return isMonthKey(input?.value) ? input.value : monthOf(new Date());
}

function bindActions() {
  document.querySelectorAll(".calc-actions").forEach((actionsEl) => {
    const kind = actionsEl.dataset.actions;
    const status = actionsEl.querySelector("[data-track-status]");
    const monthInput = actionsEl.querySelector("[data-track-month]");
    if (monthInput && !monthInput.value) monthInput.value = monthOf(new Date());

    actionsEl.querySelector("[data-track-add]")?.addEventListener("click", () => {
      const payload = TRACK.get(kind);
      if (!payload || !payload.amount) {
        setStatus(status, "기록할 금액이 없습니다. 입력값을 확인해 주세요.", "warn");
        return;
      }
      const month = currentMonthFrom(actionsEl);
      const result = addEntry(readStore(), {
        kind,
        month,
        amount: payload.amount,
        summary: payload.summary,
        ts: new Date().toISOString()
      });
      if (!result.added) {
        setStatus(status, "기록을 저장할 수 없는 값입니다.", "warn");
        return;
      }
      if (!writeStore(result.entries)) {
        setStatus(status, "브라우저 저장 공간을 쓸 수 없습니다. 시크릿 모드이거나 저장이 차단됐는지 확인해 주세요.", "warn");
        return;
      }
      setStatus(
        status,
        `${formatMonth(month)} 기록장에 ${won(payload.amount)}을 추가했습니다. <a href="/tracker/">기록장 보기</a>`,
        "ok"
      );
    });

    actionsEl.querySelector("[data-copy]")?.addEventListener("click", async () => {
      const payload = TRACK.get(kind);
      if (!payload || !payload.copy) {
        setStatus(status, "복사할 계산 결과가 없습니다.", "warn");
        return;
      }
      const text = payload.copy(currentMonthFrom(actionsEl));
      let copied = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
          copied = true;
        }
      } catch {
        copied = false;
      }
      if (!copied) {
        const area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.left = "-9999px";
        document.body.appendChild(area);
        area.select();
        try {
          copied = document.execCommand("copy");
        } catch {
          copied = false;
        }
        area.remove();
      }
      setStatus(
        status,
        copied ? "요약을 복사했습니다. 카톡이나 메일에 붙여넣으세요." : "복사하지 못했습니다. 인쇄로 저장해 주세요.",
        copied ? "ok" : "warn"
      );
    });

    actionsEl.querySelector("[data-print]")?.addEventListener("click", () => {
      const payload = TRACK.get(kind);
      const sheetId = PRINT_SHEETS[kind];
      const sheet = sheetId ? document.getElementById(sheetId) : null;
      if (payload?.print && sheet) {
        sheet.innerHTML = payload.print(currentMonthFrom(actionsEl));
      }
      document.body.classList.add("print-ready");
      window.print();
    });
  });
}

window.addEventListener("beforeprint", () => {
  if (document.querySelector(".print-sheet .sheet")) document.body.classList.add("print-ready");
});

window.addEventListener("afterprint", () => {
  document.body.classList.remove("print-ready");
});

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
    summary(won(r.hourlyWage), "통상시급", `1일 통상임금 ${won(r.dailyWage)} (${dailyHours}시간 기준)`, [
      ["1일 통상임금", won(r.dailyWage)],
      ["월 소정근로", h(r.monthlyHours)],
      ["최저임금 대비", pct(r.hourlyWage / MINIMUM_WAGE_2026)]
    ]) +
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
    summary(won(r.amount), "연차수당", `${r.unusedDays}일 × 1일 통상임금 ${won(r.dailyWage)}`, [
      ["법정 연차", `${r.entitlement}일`],
      ["미사용", `${r.unusedDays}일`],
      ["1일 통상임금", won(r.dailyWage)]
    ]) +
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
  const verifyOn = checked(form, "verifyStatement");
  const verifyBox = document.getElementById("ot-verify-box");
  if (verifyBox) verifyBox.hidden = !verifyOn;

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
    setTrack("overtime", null);
    return;
  }

  const r = calcAllowances({ hourlyWage: hourly, hours, smallBusiness });

  if (r.totalHours === 0) {
    target.innerHTML = `<p class="result-empty">연장, 야간, 휴일 근로시간을 하나 이상 입력하세요.</p>`;
    setTrack("overtime", null);
    return;
  }

  const activeRows = r.rows.filter((row) => row.hours > 0);
  const rows = activeRows.map((row) => [`${row.label} ${h(row.hours)} × ${row.rate}`, won(row.total)]);

  let verifyHtml = "";
  if (verifyOn) {
    const judge = judgeStatement({ legalAmount: r.total, statementAmount: val(form, "statementAmount") });
    const diffLabel = judge.diff === 0 ? "0원" : `${judge.diff < 0 ? "−" : "+"}${won(Math.abs(judge.diff))}`;
    const message =
      judge.status === "short"
        ? `명세서 금액이 법정 계산액보다 ${won(Math.abs(judge.diff))} 적습니다. 근무기록과 수당 항목을 확인하고 급여 담당자에게 계산 내역을 요청하세요.`
        : judge.status === "over"
          ? `명세서 금액이 법정 계산액보다 ${won(judge.diff)} 많습니다. 수당 항목이 중복됐거나 통상시급이 더 높게 적용됐을 수 있습니다.`
          : judge.status === "match"
            ? "법정 계산액과 1,000원 이내로 맞습니다. 반올림이나 수당 항목 차이일 수 있습니다."
            : "명세서 금액을 입력하면 법정 계산액과 비교합니다.";
    verifyHtml = `<div class="verify-result ${judge.tone}">
      <div class="verify-head"><span>명세서 오차 검증</span><strong class="verify-badge ${judge.tone}">${judge.label}</strong></div>
      ${list([
        ["법정 계산액", won(judge.legal)],
        ["명세서 금액", won(judge.statement)],
        ["차액", diffLabel, "total"]
      ])}
      <p class="verify-msg">${message}</p>
    </div>`;
  }

  target.innerHTML =
    summary(won(r.total), "총 가산수당", `기본급 ${won(r.baseTotal)} + 가산 ${won(r.premiumTotal)} (${h(r.totalHours)})`, [
      ["기본급", won(r.baseTotal)],
      ["가산수당", won(r.premiumTotal)],
      ["총 근로시간", h(r.totalHours)]
    ]) +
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
        )) +
    verifyHtml;

  const statementRows = activeRows.map((row) => [
    row.label,
    `${h(row.hours)} × ${row.rate}`,
    won(row.total)
  ]);

  setTrack("overtime", {
    amount: r.total,
    summary: `${h(r.totalHours)} · 기본 ${won(r.baseTotal)} + 가산 ${won(r.premiumTotal)}`,
    print: (month) =>
      statementHtml({
        docType: "가산수당 정산 명세서",
        title: "야간·연장·휴일수당 정산 명세서",
        subtitle: `${formatMonth(month)} 기준 · 2026년 법정 가산율 적용`,
        meta: [
          ["산출 기준", "근로기준법 제56조 (연장 0.5, 야간 0.5, 휴일 0.5 / 8시간 초과 1.0 가산)"],
          ["통상시급", won2(hourly)],
          ["총 근로시간", h(r.totalHours)],
          ["5인 미만 사업장", smallBusiness ? "해당 (가산 미적용)" : "해당 없음"]
        ],
        blanks: ["회사명", "근로자"],
        rows: statementRows,
        total: { label: "총 가산수당", value: won(r.total) },
        note: "기본급과 가산수당을 합한 금액입니다. 실제 지급액은 취업규칙과 근무기록에 따라 달라질 수 있습니다."
      }),
    copy: (month) =>
      [
        `[수당계산소] ${formatMonth(month)} 야간·연장·휴일수당 정산`,
        `통상시급 ${won2(hourly)}`,
        ...activeRows.map((row) => `${row.label} ${h(row.hours)} × ${row.rate} = ${won(row.total)}`),
        `기본급 합계 ${won(r.baseTotal)} + 가산수당 ${won(r.premiumTotal)}`,
        `총 가산수당 ${won(r.total)}`,
        smallBusiness ? "5인 미만 사업장으로 가산수당을 적용하지 않았습니다." : "",
        "계산: https://sudangcalc.com/overtime/"
      ]
        .filter(Boolean)
        .join("\n")
  });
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
    setTrack("weekly-holiday", null);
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
    setTrack("weekly-holiday", null);
    return;
  }

  target.innerHTML =
    summary(won(r.weeklyPay), "주휴수당(1주)", `월 환산 ${won(r.monthlyPay)} (4.345주 기준)`, [
      ["주휴 인정시간", h(r.holidayHours)],
      ["월 환산", won(r.monthlyPay)],
      ["연 환산", won(r.monthlyPay * 12)]
    ]) +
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

  setTrack("weekly-holiday", {
    amount: r.monthlyPay,
    summary: `주 ${h(weekly)} · 1주 ${won(r.weeklyPay)} × 4.345주`,
    copy: (month) =>
      [
        `[수당계산소] ${formatMonth(month)} 주휴수당`,
        `시급 ${won(hourly)} · 주 소정근로 ${h(weekly)} (주휴 ${h(r.holidayHours)})`,
        `주휴수당 1주 ${won(r.weeklyPay)} · 월 환산 ${won(r.monthlyPay)}`,
        "계산: https://sudangcalc.com/weekly-holiday/"
      ].join("\n")
  });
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
    setTrack("freelance", null);
    return;
  }

  if (mode === "reverse") {
    const r = grossFromNet(amount);
    target.innerHTML =
      summary(won(r.gross), "계약금액", `실지급 ${won(r.net)} 기준 역산`, [
        ["실지급액", won(r.requestedNet)],
        ["공제 합계", won(r.totalTax)],
        ["실효세율", pct(r.gross ? r.totalTax / r.gross : 0)]
      ]) +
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

    setTrack("freelance", {
      amount: r.net,
      summary: `실지급 ${won(r.requestedNet)} 역산 · 계약 ${won(r.gross)} / 공제 ${won(r.totalTax)}`,
      print: (month) =>
        statementHtml({
          docType: "프리랜서 정산 청구서",
          title: "3.3% 원천징수 정산 청구서",
          subtitle: `${formatMonth(month)} 기준 · 실지급액에서 계약금액 역산`,
          meta: [
            ["산출 기준", "소득세법 제129조 (소득세 3% + 지방소득세 0.3%)"],
            ["계산 방향", "실지급액 → 계약금액"],
            ["요청 실지급액", won(r.requestedNet)]
          ],
          blanks: ["지급처", "청구인"],
          rows: [
            ["계약금액(세전)", "역산", won(r.gross)],
            ["소득세 3%", "-", won(r.incomeTax)],
            ["지방소득세 0.3%", "-", won(r.localTax)],
            ["공제 합계", "-", won(r.totalTax)],
            ["실지급액", "계약금액 - 공제", won(r.net)]
          ],
          total: { label: "청구 계약금액", value: won(r.gross) },
          note: "1원 단위 반올림으로 요청 금액과 차이가 날 수 있습니다."
        }),
      copy: (month) =>
        [
          `[수당계산소] ${formatMonth(month)} 3.3% 정산 (실지급액 기준)`,
          `요청 실지급액 ${won(r.requestedNet)} → 계약금액 ${won(r.gross)}`,
          `소득세 ${won(r.incomeTax)} + 지방소득세 ${won(r.localTax)} = 공제 ${won(r.totalTax)}`,
          `실지급액 ${won(r.net)}`,
          "계산: https://sudangcalc.com/freelance-3-3/"
        ].join("\n")
    });
    return;
  }

  const r = calcBusinessWithholding(amount, { smallAmountExempt });
  target.innerHTML =
    summary(won(r.net), "실지급액", `계약금액 ${won(r.gross)}에서 ${won(r.totalTax)} 공제`, [
      ["계약금액", won(r.gross)],
      ["공제 합계", won(r.totalTax)],
      ["실효세율", pct(r.effectiveRate)]
    ]) +
    list([
      ["계약금액(세전)", won(r.gross)],
      ["소득세 3%", won(r.incomeTax), "minus"],
      ["지방소득세 0.3%", won(r.localTax), "minus"],
      ["공제 합계", won(r.totalTax), "minus"],
      ["실지급액", won(r.net), "total"],
      ["실효세율", pct(r.effectiveRate)]
    ]) +
    (r.exempt
      ? note("소득세가 1,000원 미만이라 소액부징수로 세금을 떼지 않았습니다. 실제 지급처가 징수하는지 확인하세요.")
      : "") +
    note("3.3%는 종합소득세 신고 때 정산되는 선납 성격입니다. 경비율이나 장부에 따라 환급 또는 추가 납부가 생길 수 있습니다.", "ok");

  setTrack("freelance", {
    amount: r.net,
    summary: `계약 ${won(r.gross)} · 공제 ${won(r.totalTax)} (${pct(r.effectiveRate)})`,
    print: (month) =>
      statementHtml({
        docType: "프리랜서 정산 청구서",
        title: "3.3% 원천징수 정산 청구서",
        subtitle: `${formatMonth(month)} 기준 · 계약금액에서 실지급액 계산`,
        meta: [
          ["산출 기준", "소득세법 제129조 (소득세 3% + 지방소득세 0.3%)"],
          ["계산 방향", "계약금액 → 실지급액"],
          ["소액부징수", smallAmountExempt ? "적용" : "미적용"]
        ],
        blanks: ["지급처", "청구인"],
        rows: [
          ["계약금액(세전)", "입력값", won(r.gross)],
          ["소득세 3%", "계약금액 × 3%", won(r.incomeTax)],
          ["지방소득세 0.3%", "소득세 × 10%", won(r.localTax)],
          ["공제 합계", "-", won(r.totalTax)],
          ["실지급액", "계약금액 - 공제", won(r.net)]
        ],
        total: { label: "실지급액", value: won(r.net) },
        note: r.exempt
          ? "소득세가 1,000원 미만이라 소액부징수로 공제하지 않았습니다."
          : "3.3%는 종합소득세 신고 때 정산되는 선납 세금입니다."
      }),
    copy: (month) =>
      [
        `[수당계산소] ${formatMonth(month)} 3.3% 원천징수 정산`,
        `계약금액 ${won(r.gross)}`,
        `소득세 ${won(r.incomeTax)} + 지방소득세 ${won(r.localTax)} = 공제 ${won(r.totalTax)}`,
        `실지급액 ${won(r.net)} (실효세율 ${pct(r.effectiveRate)})`,
        "계산: https://sudangcalc.com/freelance-3-3/"
      ].join("\n")
  });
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
    summary(won(r.net), "건당 실지급액", `${count}건 기준 월 실지급 ${won(monthlyNet)}`, [
      ["월 실지급", won(monthlyNet)],
      ["월 공제", won(monthlyTax)],
      ["연 실지급", won(yearlyNet)]
    ]) +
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
    summary(won(r.net), "실지급액", `공제 ${won(r.totalTax)} (실효 ${pct(r.effectiveRate)})`, [
      ["지급액", won(r.gross)],
      ["공제 합계", won(r.totalTax)],
      ["실효세율", pct(r.effectiveRate)]
    ]) +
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

/* 포괄임금제 역산 */
function initComprehensiveWage(form) {
  const target = out(form);
  const annual = val(form, "annualSalary");
  const fixed = val(form, "fixedOvertimeHours");
  const actual = val(form, "actualOvertimeHours");

  if (!annual) {
    target.innerHTML = `<p class="result-empty">계약 연봉을 입력하면 기본급과 고정연장수당이 역산됩니다.</p>`;
    setTrack("comprehensive-wage", null);
    return;
  }

  const r = calcComprehensiveWage({
    annualSalary: annual,
    fixedOvertimeHours: fixed,
    actualOvertimeHours: actual
  });

  const warnings = [];
  if (r.belowMinimum) {
    warnings.push(
      note(
        `역산한 통상시급 ${won2(r.hourlyWage)}이 2026년 최저임금 ${won(r.minimumWage)}보다 낮습니다. 기본급 기준으로 최저임금에 미달하면 차액 지급 대상입니다.`
      )
    );
  }
  if (r.overMaxFixed) {
    warnings.push(
      note(
        `월 고정연장시간이 ${h(fixed)}로 법정 연장근로 한도(월 ${r.maxMonthlyOvertime}시간, 주 12시간)를 넘습니다. 약정 자체가 무효로 판단될 수 있습니다.`
      )
    );
  }
  const extra =
    r.excessHours > 0
      ? list([
          ["월 실제 연장근로", h(r.actualOvertimeHours)],
          ["약정 초과 시간", h(r.excessHours)],
          ["추가 청구액(1.5배)", won(r.extraClaim), "total"]
        ]) +
        note(
          `약정한 고정연장 ${h(r.fixedOvertimeHours)}를 넘긴 ${h(r.excessHours)}은 고정연장수당에 포함되지 않습니다. 근무기록을 갖추고 ${won(r.extraClaim)}을 따로 청구할 수 있습니다.`
        )
      : note(
          `실제 연장근로 ${h(r.actualOvertimeHours)}이 약정 ${h(r.fixedOvertimeHours)} 이내라 추가 청구액은 없습니다. 다만 근무기록이 약정보다 많다면 그만큼 다시 계산하세요.`,
          "ok"
        );

  target.innerHTML =
    summary(won(r.basePay), "기본급(월)", `통상시급 ${won2(r.hourlyWage)} · 고정연장수당 ${won(r.fixedOtPay)}`, [
      ["월 급여", won(r.monthlyWage)],
      ["고정연장수당", won(r.fixedOtPay)],
      ["추가 청구액", won(r.extraClaim)]
    ]) +
    list([
      ["계약 연봉", won(r.annualSalary)],
      ["월 급여", won(r.monthlyWage)],
      ["월 소정근로시간", h(r.monthlyHours)],
      ["월 고정연장시간", h(r.fixedOvertimeHours)],
      ["기본급", won(r.basePay)],
      ["고정연장수당", won(r.fixedOtPay)],
      ["실제 통상시급", won2(r.hourlyWage)],
      ["고정연장 1시간당", won2(r.fixedOtHourlyPay)],
      ["고정연장수당 비중", pct(r.fixedOtShare)]
    ]) +
    extra +
    warnings.join("");

  setTrack("comprehensive-wage", {
    amount: r.monthlyWage + r.extraClaim,
    summary: `기본급 ${won(r.basePay)} + 고정연장 ${won(r.fixedOtPay)}${r.extraClaim > 0 ? ` + 추가 ${won(r.extraClaim)}` : ""}`,
    copy: (month) =>
      [
        `[수당계산소] ${formatMonth(month)} 포괄임금제 역산`,
        `연봉 ${won(r.annualSalary)} · 월 급여 ${won(r.monthlyWage)} · 고정연장 ${h(r.fixedOvertimeHours)}`,
        `기본급 ${won(r.basePay)} + 고정연장수당 ${won(r.fixedOtPay)}`,
        `실제 통상시급 ${won2(r.hourlyWage)}`,
        r.excessHours > 0 ? `약정 초과 ${h(r.excessHours)} 추가 청구 ${won(r.extraClaim)}` : "약정 초과 없음",
        "계산: https://sudangcalc.com/calculators/comprehensive-wage/"
      ].join("\n")
  });
}

/* 교대근무 야간수당 */
function initShiftAllowance(form) {
  const target = out(form);
  const monthly = val(form, "monthlyWage");
  const shifts = val(form, "nightShifts");
  const perShift = val(form, "hoursPerShift");
  const holidayShifts = val(form, "holidayNightShifts");
  const holidayOver8 = checked(form, "holidayOver8");

  if (!monthly) {
    target.innerHTML = `<p class="result-empty">월 통상임금을 입력하면 야간가산수당이 계산됩니다.</p>`;
    setTrack("shift-allowance", null);
    return;
  }
  if (!shifts || !perShift) {
    target.innerHTML = `<p class="result-empty">월 야간근무 횟수와 1회 야간근무 시간을 입력하세요.</p>`;
    setTrack("shift-allowance", null);
    return;
  }

  const r = calcShiftAllowance({
    monthlyWage: monthly,
    nightShifts: shifts,
    hoursPerShift: perShift,
    holidayNightShifts: holidayShifts,
    holidayOver8
  });

  const warnings = [];
  if (r.belowMinimum) {
    warnings.push(
      note(
        `통상시급 ${won2(r.hourlyWage)}이 2026년 최저임금 ${won(r.minimumWage)}보다 낮습니다. 통상임금 구성과 최저임금 위반 여부를 확인하세요.`
      )
    );
  }
  if (holidayShifts > shifts) {
    warnings.push(note("휴일 야간 횟수가 전체 야간 횟수보다 큽니다. 전체 횟수까지만 반영했습니다."));
  }

  target.innerHTML =
    summary(
      won(r.totalPremium),
      "야간가산수당(추가분)",
      `야간 ${h(r.totalNightHours)} · 기본 포함 총액 ${won(r.totalWithBase)}`,
      [
        ["야간 시간", h(r.totalNightHours)],
        ["기본 포함 총액", won(r.totalWithBase)],
        ["연 환산 가산", won(r.yearlyPremium)]
      ]
    ) +
    list([
      ["월 통상임금", won(r.monthlyWage)],
      ["통상시급", won2(r.hourlyWage)],
      ["월 야간근무", `${r.nightShifts}회 × ${h(r.hoursPerShift)} = ${h(r.totalNightHours)}`],
      ["평일 야간", `${r.weekdayNightShifts}회 (${h(r.weekdayNightHours)})`],
      ["야간 가산 0.5배", won(r.nightPremium)],
      ["휴일 야간", `${r.holidayNightShifts}회 (${h(r.holidayNightHours)}) × ${r.holidayRate}배`],
      ["휴일 야간 수당(기본 포함)", won(r.holidayNightTotal)],
      ["야간 1회당 가산", won(r.perShiftPremium)],
      ["월 가산 합계", won(r.totalPremium), "total"],
      ["연 환산 가산", won(r.yearlyPremium)]
    ]) +
    note(
      "월급제에서는 기본급에 소정근로 대가가 포함되어 있어 야간근로에 대해서는 0.5배분을 더 받는 구조입니다. 휴일 야간은 휴일 가산이 함께 붙어 2배(8시간 초과 구간은 2.5배)가 됩니다.",
      "ok"
    ) +
    warnings.join("");

  setTrack("shift-allowance", {
    amount: r.totalPremium,
    summary: `야간 ${r.nightShifts}회 × ${h(r.hoursPerShift)} · 가산 ${won(r.nightPremium)} + 휴일 ${won(r.holidayPremium)}`,
    copy: (month) =>
      [
        `[수당계산소] ${formatMonth(month)} 교대근무 야간수당`,
        `월 통상임금 ${won(r.monthlyWage)} · 통상시급 ${won2(r.hourlyWage)}`,
        `야간 ${r.nightShifts}회 × ${h(r.hoursPerShift)} = ${h(r.totalNightHours)}`,
        `야간 가산 0.5배 ${won(r.nightPremium)}`,
        `휴일 야간 ${r.holidayNightShifts}회 × ${r.holidayRate}배 = ${won(r.holidayNightTotal)}`,
        `월 가산 합계 ${won(r.totalPremium)} (기본 포함 ${won(r.totalWithBase)})`,
        "계산: https://sudangcalc.com/calculators/shift-allowance/"
      ].join("\n")
  });
}

/* 정산 기록장 페이지 */
function initTracker() {
  const root = document.getElementById("track-app");
  if (!root) return;

  const monthSelect = document.getElementById("track-month");
  const statsEl = document.getElementById("track-stats");
  const listEl = document.getElementById("track-list");
  const csvButton = document.getElementById("track-csv");
  const printButton = document.getElementById("track-print");
  const clearButton = document.getElementById("track-clear");
  const printSheetEl = document.getElementById("track-print-sheet");

  let state = "all";

  const statCard = (label, value, hint, tone = "") =>
    `<div class="track-stat ${tone}"><span class="track-stat-label">${label}</span><strong>${value}</strong><span class="track-stat-hint">${hint}</span></div>`;

  function renderSelect(entries) {
    const months = monthsOf(entries);
    if (state !== "all" && !months.includes(state)) state = "all";
    monthSelect.innerHTML = [
      `<option value="all">전체 기간</option>`,
      ...months.map(
        (month) =>
          `<option value="${month}"${month === state ? " selected" : ""}>${formatMonth(month)}</option>`
      )
    ].join("");
    monthSelect.value = state;
    monthSelect.disabled = entries.length === 0;
  }

  function render() {
    const entries = sortEntries(readStore());
    renderSelect(entries);
    const filtered = filterByMonth(entries, state);
    const totals = summarize(filtered);
    const thisMonth = summarize(filterByMonth(entries, monthOf(new Date())));

    statsEl.innerHTML = [
      statCard("수당 합계", won(totals.wageTotal), `${totals.wageCount}건 (근로 소득)`),
      statCard("프리랜서 세후 합계", won(totals.freelanceTotal), `${totals.freelanceCount}건 (3.3% 공제 후)`),
      statCard("이번 달 수당", won(thisMonth.wageTotal), `${formatMonth(monthOf(new Date()))} 기준`),
      statCard("기록 건수", `${totals.count}건`, `최대 ${TRACKER_MAX_ENTRIES}건 보관`, "muted")
    ].join("");

    if (!entries.length) {
      listEl.innerHTML = `<div class="track-empty">
        <p class="track-empty-title">아직 기록이 없습니다.</p>
        <p>계산기에서 결과를 확인한 뒤 “이번 달 정산 기록장에 추가” 버튼을 누르면 여기에 쌓입니다.</p>
        <div class="track-empty-links">
          <a class="chip" href="/overtime/">야간·연장·휴일수당</a>
          <a class="chip" href="/weekly-holiday/">주휴수당</a>
          <a class="chip" href="/freelance-3-3/">3.3% 원천징수</a>
          <a class="chip" href="/calculators/comprehensive-wage/">포괄임금제</a>
          <a class="chip" href="/calculators/shift-allowance/">교대·야간</a>
        </div>
      </div>`;
      return;
    }

    const byId = new Map(filtered.map((entry) => [entry.id, entry]));
    const rows = totals.byMonth
      .map((bucket) => {
        const monthEntries = filtered.filter((entry) => entry.month === bucket.month);
        const monthParts = [];
        if (bucket.wage) monthParts.push(`수당 ${won(bucket.wage)}`);
        if (bucket.freelance) monthParts.push(`프리랜서 ${won(bucket.freelance)}`);
        const head = `<tr class="track-month-row"><td colspan="5"><strong>${formatMonth(bucket.month)}</strong> · ${bucket.count}건 · ${monthParts.join(" / ")}</td></tr>`;
        const body = monthEntries
          .map((entry) => {
            const meta = TRACKER_KINDS[entry.kind];
            return `<tr>
              <td class="track-when">${new Date(entry.ts).toLocaleDateString("ko-KR")}</td>
              <td><span class="track-kind ${entry.group}">${escapeHtml(meta?.short || entry.label)}</span></td>
              <td class="track-detail">${escapeHtml(entry.summary)}</td>
              <td class="num">${won(entry.amount)}</td>
              <td class="track-remove"><button type="button" class="link-btn" data-remove="${escapeHtml(entry.id)}" aria-label="이 기록 삭제">삭제</button></td>
            </tr>`;
          })
          .join("");
        return head + body;
      })
      .join("");

    listEl.innerHTML = `<div class="table-scroll track-table">
      <table>
        <thead><tr><th>기록일</th><th>계산기</th><th>내용</th><th class="num">금액</th><th></th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <div class="track-total-line">
      <span>선택 기간 수당 합계 <strong>${won(totals.wageTotal)}</strong></span>
      <span>프리랜서 세후 합계 <strong>${won(totals.freelanceTotal)}</strong></span>
    </div>`;

    listEl.querySelectorAll("[data-remove]").forEach((button) => {
      button.addEventListener("click", () => {
        const id = button.dataset.remove;
        if (!byId.has(id)) return;
        const next = removeEntry(readStore(), id);
        writeStore(next);
        render();
      });
    });
  }

  monthSelect?.addEventListener("change", () => {
    state = monthSelect.value;
    render();
  });

  csvButton?.addEventListener("click", () => {
    const entries = filterByMonth(sortEntries(readStore()), state);
    if (!entries.length) {
      csvButton.textContent = "내보낼 기록 없음";
      setTimeout(() => {
        csvButton.textContent = "CSV 내보내기";
      }, 1600);
      return;
    }
    const blob = new Blob([`\uFEFF${toCsv(entries)}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `sudang-tracker-${state === "all" ? "all" : state}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  });

  printButton?.addEventListener("click", () => {
    const entries = filterByMonth(sortEntries(readStore()), state);
    if (!entries.length || !printSheetEl) {
      printButton.textContent = "인쇄할 기록 없음";
      setTimeout(() => {
        printButton.textContent = "정산 내역서 인쇄";
      }, 1600);
      return;
    }
    const totals = summarize(entries);
    const title = state === "all" ? "정산 내역서 (전체 기간)" : `정산 내역서 (${formatMonth(state)})`;
    const rows = [...entries]
      .sort((a, b) => String(a.ts).localeCompare(String(b.ts)))
      .map((entry) => [
        `${formatMonth(entry.month)} ${TRACKER_KINDS[entry.kind]?.short || entry.label}`,
        entry.summary,
        won(entry.amount)
      ]);
    printSheetEl.innerHTML = statementHtml({
      docType: "정산 내역서",
      title,
      subtitle: `기록 ${totals.count}건 · 내 브라우저에 저장된 내역`,
      meta: [
        ["수당 합계", won(totals.wageTotal)],
        ["프리랜서 세후 합계", won(totals.freelanceTotal)],
        ["총합", won(totals.total)]
      ],
      rows,
      total: { label: "총합", value: won(totals.total) },
      note: "브라우저에 저장된 기록을 그대로 출력한 참고 자료입니다. 실제 지급액은 임금명세서와 원천징수영수증으로 확인하세요."
    });
    document.body.classList.add("print-ready");
    window.print();
  });

  clearButton?.addEventListener("click", () => {
    const entries = readStore();
    if (!entries.length) {
      clearButton.textContent = "기록 없음";
      setTimeout(() => {
        clearButton.textContent = "전체 삭제";
      }, 1600);
      return;
    }
    const ok = window.confirm(`기록 ${entries.length}건을 모두 삭제할까요? 이 작업은 되돌릴 수 없습니다.`);
    if (!ok) return;
    writeStore([]);
    state = "all";
    render();
  });

  // 다른 탭에서 기록이 바뀌면 다시 그린다.
  window.addEventListener("storage", (event) => {
    if (event.key === TRACKER_STORAGE_KEY) render();
  });

  render();
}

const CALCULATORS = {
  "ordinary-wage": initOrdinaryWage,
  "annual-leave": initAnnualLeave,
  overtime: initOvertime,
  "weekly-holiday": initWeeklyHoliday,
  freelance: initFreelance,
  "business-income": initBusinessIncome,
  "other-income": initOtherIncome,
  "comprehensive-wage": initComprehensiveWage,
  "shift-allowance": initShiftAllowance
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
  const run = () => {
    render(form);
    updateMini(form);
  };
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

/* 모바일 하단 결과 바: 결과 카드가 화면에 들어오면 숨기고, 누르면 결과로 이동한다 */
function setupMini() {
  const mini = document.getElementById("mini-result");
  const panel = document.querySelector(".calc-result");
  if (!mini || !panel) return;
  mini.querySelector("[data-mini-jump]")?.addEventListener("click", () => {
    panel.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  if (!("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver(
    (entries) => {
      mini.classList.toggle("off", entries.some((entry) => entry.isIntersecting));
    },
    { threshold: 0 }
  );
  observer.observe(panel);
}

bindActions();
initTracker();
setupMini();
