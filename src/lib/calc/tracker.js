/**
 * 정산 기록장(로컬 저장) 데이터 정리·집계·CSV 변환.
 * 저장은 브라우저 localStorage에서 하고, 이 파일은 순수 함수만 둔다.
 */

export const TRACKER_KINDS = {
  overtime: { label: "야간·연장·휴일수당", short: "가산수당", group: "wage" },
  "weekly-holiday": { label: "주휴수당", short: "주휴수당", group: "wage" },
  "comprehensive-wage": { label: "포괄임금제 역산", short: "포괄임금", group: "wage" },
  "shift-allowance": { label: "교대근무 야간수당", short: "교대 야간", group: "wage" },
  freelance: { label: "3.3% 원천징수", short: "3.3% 정산", group: "freelance" }
};

export const TRACKER_STORAGE_KEY = "sudangcalc.tracker.v1";

const MAX_ENTRIES = 500;
const MAX_TEXT = 200;

export function isMonthKey(value) {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(String(value ?? ""));
}

/** Date를 "YYYY-MM"로 만든다. */
export function monthOf(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return monthOf(new Date());
  const month = String(d.getMonth() + 1).padStart(2, "0");
  return `${d.getFullYear()}-${month}`;
}

export function formatMonth(month) {
  if (!isMonthKey(month)) return "기간 미지정";
  const [year, mm] = String(month).split("-");
  return `${year}년 ${Number(mm)}월`;
}

const clampText = (value) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_TEXT);

/**
 * 저장된(또는 새로 만든) 기록 한 건을 검증해 정리한다.
 * 형식이 맞지 않으면 null을 돌려 기록 목록에서 제외한다.
 */
export function normalizeEntry(raw, { id, now = new Date() } = {}) {
  if (!raw || typeof raw !== "object") return null;
  const kind = String(raw.kind ?? "");
  const meta = TRACKER_KINDS[kind];
  if (!meta) return null;

  const amount = Math.round(Number(raw.amount));
  if (!Number.isFinite(amount) || amount <= 0) return null;

  const tsDate = new Date(raw.ts ?? now);
  const ts = Number.isNaN(tsDate.getTime()) ? new Date(now) : tsDate;
  const month = isMonthKey(raw.month) ? raw.month : monthOf(ts);

  return {
    id: clampText(id || raw.id || `${ts.getTime().toString(36)}-${Math.random().toString(36).slice(2, 8)}`).slice(0, 60),
    ts: ts.toISOString(),
    month,
    kind,
    label: meta.label,
    group: meta.group,
    amount,
    summary: clampText(raw.summary)
  };
}

/** 최신 기록이 위로 오도록 정렬한 새 배열 */
export function sortEntries(entries = []) {
  return [...entries].sort((a, b) => String(b.ts).localeCompare(String(a.ts)));
}

/** 기록에 등장한 월 목록 (최신 월 먼저) */
export function monthsOf(entries = []) {
  return [...new Set(entries.map((entry) => entry.month).filter(isMonthKey))].sort((a, b) =>
    String(b).localeCompare(String(a))
  );
}

/** "all"이면 전체, 아니면 해당 월만 */
export function filterByMonth(entries = [], month = "all") {
  if (month === "all" || !isMonthKey(month)) return [...entries];
  return entries.filter((entry) => entry.month === month);
}

/**
 * 합계를 계산한다. 수당(근로) 기록과 프리랜서 세후 기록을 따로 더한다.
 */
export function summarize(entries = []) {
  const byMonth = new Map();
  const byKind = {};
  let wageTotal = 0;
  let freelanceTotal = 0;
  let wageCount = 0;
  let freelanceCount = 0;

  for (const entry of entries) {
    const isWage = entry.group !== "freelance";
    if (isWage) {
      wageTotal += entry.amount;
      wageCount += 1;
    } else {
      freelanceTotal += entry.amount;
      freelanceCount += 1;
    }

    const bucket = byMonth.get(entry.month) ?? { month: entry.month, wage: 0, freelance: 0, count: 0 };
    bucket[isWage ? "wage" : "freelance"] += entry.amount;
    bucket.count += 1;
    byMonth.set(entry.month, bucket);

    const kindBucket = byKind[entry.kind] ?? { count: 0, amount: 0, label: entry.label };
    kindBucket.count += 1;
    kindBucket.amount += entry.amount;
    byKind[entry.kind] = kindBucket;
  }

  return {
    count: entries.length,
    wageTotal,
    freelanceTotal,
    total: wageTotal + freelanceTotal,
    wageCount,
    freelanceCount,
    byMonth: [...byMonth.values()].sort((a, b) => String(b.month).localeCompare(String(a.month))),
    byKind
  };
}

const csvCell = (value) => {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/** CSV 본문 (엑셀용 BOM은 내려받을 때 붙인다) */
export function toCsv(entries = []) {
  const header = ["월", "기록일시", "계산기", "내용", "금액(원)"];
  const rows = sortEntries(entries).map((entry) => [
    entry.month,
    new Date(entry.ts).toLocaleString("ko-KR"),
    entry.label,
    entry.summary,
    entry.amount
  ]);
  return [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
}

/** 새 기록을 목록 앞에 붙이고 최대 개수를 지킨다. */
export function addEntry(entries = [], entry) {
  const clean = normalizeEntry(entry);
  if (!clean) return { entries: [...entries], added: null };
  return { entries: [clean, ...entries].slice(0, MAX_ENTRIES), added: clean };
}

/** 기록 한 건 삭제 */
export function removeEntry(entries = [], id) {
  return entries.filter((entry) => entry.id !== id);
}

export const TRACKER_MAX_ENTRIES = MAX_ENTRIES;
