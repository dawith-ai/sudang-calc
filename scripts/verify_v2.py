"""2차 고도화(정산 기록장·인쇄·복사·명세서 검증·신규 계산기) 브라우저 실측.

- 기존 계산기 회귀 확인
- 신규 계산기 2종 계산값
- localStorage 기록 추가 → /tracker/ 반영 → 필터 → CSV → 삭제 → 초기화
- 명세서 오차 검증 3가지 판정
- 요약 복사(클립보드)와 인쇄 뷰 확인
- 내부 링크 전수, 콘솔 오류, 데스크톱/모바일 스크린샷
"""
import http.server
import os
import re
import socketserver
import sys
import threading
import urllib.parse

from playwright.sync_api import sync_playwright

ROOT = os.path.abspath("dist")
PORT = 4212
BASE = f"http://127.0.0.1:{PORT}"
SHOTS = "screenshots"

results = []


def check(name, actual, expected, contains=True):
    actual = "" if actual is None else str(actual)
    expected = expected if isinstance(expected, str) else str(expected)
    ok = expected in actual if contains else actual == expected
    results.append((ok, name, actual, expected))
    print(("PASS" if ok else "FAIL"), "|", name, "|", actual.replace("\n", " ")[:160])
    return ok


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def log_message(self, *args):
        pass


socketserver.TCPServer.allow_reuse_address = True
httpd = socketserver.TCPServer(("127.0.0.1", PORT), Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()

os.makedirs(SHOTS, exist_ok=True)

console_errors = []


def attach_errors(page):
    page.on("pageerror", lambda exc: console_errors.append(f"pageerror: {exc}"))
    page.on(
        "console",
        lambda msg: console_errors.append(f"console: {msg.text}") if msg.type == "error" else None,
    )


with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path=os.environ.get("CHROME_PATH", "/workspace/.chrome-sz2/chromium"),
        args=["--no-sandbox", "--disable-gpu"],
        env={**os.environ, "LD_LIBRARY_PATH": os.environ.get("CHROME_LIB", "/workspace/.chrome-sz2/lib")},
    )
    ctx = browser.new_context(viewport={"width": 1440, "height": 1000}, device_scale_factor=1)
    ctx.grant_permissions(["clipboard-read", "clipboard-write"], origin=BASE)
    page = ctx.new_page()
    attach_errors(page)
    page.set_default_timeout(15000)

    # ---------- 기존 계산기 회귀 ----------
    page.goto(BASE + "/ordinary-wage/", wait_until="networkidle")
    check("통상임금 통상시급", page.inner_text("#ow-result .big"), "11,962")
    page.goto(BASE + "/annual-leave/", wait_until="networkidle")
    check("연차수당 기본", page.inner_text("#al-result .big"), "480,000")
    page.goto(BASE + "/weekly-holiday/", wait_until="networkidle")
    check("주휴수당 주급", page.inner_text("#wh-result .big"), "41,280")
    page.goto(BASE + "/freelance-3-3/", wait_until="networkidle")
    check("3.3% 실지급", page.inner_text("#fr-result .big"), "3,191,100")
    page.goto(BASE + "/business-income/", wait_until="networkidle")
    check("사업소득 건당", page.inner_text("#bi-result .big"), "2,901,000")
    page.goto(BASE + "/other-income/", wait_until="networkidle")
    check("기타소득 8.8%", page.inner_text("#oi-result .big"), "912,000")

    # ---------- 신규: 포괄임금제 역산 ----------
    page.goto(BASE + "/calculators/comprehensive-wage/", wait_until="networkidle")
    check("포괄임금 기본급", page.inner_text("#cw-result .big"), "2,623,431")
    check("포괄임금 통상시급", page.inner_text("#cw-result .big-sub"), "12,552.3")
    check("포괄임금 고정연장수당", page.inner_text("#cw-result .rows"), "376,569")
    check("포괄임금 약정 초과", page.inner_text("#cw-result"), "약정 초과 시간")
    check("포괄임금 추가 청구액", page.inner_text("#cw-result"), "188,285")
    page.fill("#cw-annual", "24,000,000")
    check("포괄임금 최저임금 경고", page.inner_text("#cw-result"), "최저임금")
    page.fill("#cw-annual", "36,000,000")
    page.fill("#cw-fixed", "60")
    check("포괄임금 연장 한도 경고", page.inner_text("#cw-result"), "법정 연장근로 한도")
    page.fill("#cw-fixed", "20")
    page.fill("#cw-actual", "12")
    check("포괄임금 초과 없음", page.inner_text("#cw-result"), "추가 청구액은 없습니다")
    page.fill("#cw-actual", "30")

    # ---------- 신규: 교대근무 야간수당 ----------
    page.goto(BASE + "/calculators/shift-allowance/", wait_until="networkidle")
    check("교대 야간가산 합계", page.inner_text("#sa-result .big"), "497,608")
    check("교대 야간 총액", page.inner_text("#sa-result .big-sub"), "1,293,780")
    check("교대 야간 평일 가산", page.inner_text("#sa-result .rows"), "298,565")
    check("교대 휴일 야간", page.inner_text("#sa-result .rows"), "398,086")
    page.check("#sa-over8")
    check("교대 휴일 2.5배 합계", page.inner_text("#sa-result .big"), "597,129")
    check("교대 휴일 2.5배 표기", page.inner_text("#sa-result .rows"), "× 2.5배")
    page.uncheck("#sa-over8")
    page.fill("#sa-count", "0")
    check("교대 야간 0회 안내", page.inner_text("#sa-result"), "월 야간근무 횟수와")
    page.fill("#sa-count", "8")

    # ---------- 명세서 오차 검증기 ----------
    page.goto(BASE + "/overtime/", wait_until="networkidle")
    check("가산수당 기본 합계", page.inner_text("#ot-result .big"), "510,000")
    page.check("#ot-verify")
    check("검증 토글 열림", page.is_visible("#ot-statement"), True, contains=False)
    page.fill("#ot-statement", "420,000")
    check("명세서 미지급 의심", page.inner_text("#ot-result .verify-badge"), "미지급 의심")
    check("명세서 차액", page.inner_text("#ot-result .verify-result"), "−90,000원")
    page.fill("#ot-statement", "510,000")
    check("명세서 정상", page.inner_text("#ot-result .verify-badge"), "정상")
    page.fill("#ot-statement", "560,000")
    check("명세서 초과 지급", page.inner_text("#ot-result .verify-badge"), "초과 지급")
    page.check("#ot-small")
    check("5인 미만 합계", page.inner_text("#ot-result .big"), "324,000")
    page.uncheck("#ot-small")

    # ---------- 요약 복사 ----------
    page.click('[data-actions="overtime"] [data-copy]')
    page.wait_for_timeout(400)
    check("복사 상태 안내", page.inner_text('[data-actions="overtime"] [data-track-status]'), "복사했습니다")
    clip = page.evaluate("() => navigator.clipboard.readText()")
    check("복사 내용 총액", clip, "총 가산수당 510,000원")
    check("복사 내용 항목", clip, "연장근로 10시간 × 1.5 = 180,000원")

    # ---------- 인쇄 뷰 ----------
    page.click('[data-actions="overtime"] [data-print]')
    page.wait_for_timeout(300)
    check("인쇄 명세서 제목", page.inner_text("#ot-print-sheet .sheet h2"), "야간·연장·휴일수당 정산 명세서")
    check("인쇄 명세서 총액", page.inner_text("#ot-print-sheet .sheet-total"), "510,000원")
    page.evaluate("document.body.classList.add('print-ready')")
    page.emulate_media(media="print")
    display = page.evaluate("getComputedStyle(document.querySelector('#ot-print-sheet')).display")
    header_display = page.evaluate("getComputedStyle(document.querySelector('.site-header')).display")
    check("인쇄 시 명세서 표시", display, "block", contains=False)
    check("인쇄 시 헤더 숨김", header_display, "none", contains=False)
    page.screenshot(path=f"{SHOTS}/print-overtime.png", full_page=True)
    page.pdf(path=f"{SHOTS}/print-overtime.pdf", format="A4")
    page.emulate_media(media="screen")
    page.evaluate("document.body.classList.remove('print-ready')")

    page.goto(BASE + "/freelance-3-3/", wait_until="networkidle")
    page.click('[data-actions="freelance"] [data-print]')
    page.wait_for_timeout(300)
    check("인쇄 청구서 제목", page.inner_text("#fr-print-sheet .sheet h2"), "3.3% 원천징수 정산 청구서")
    check("인쇄 청구서 실지급", page.inner_text("#fr-print-sheet .sheet-total"), "3,191,100원")

    # ---------- 기록장: 기록 추가 ----------
    page.goto(BASE + "/overtime/", wait_until="networkidle")
    default_month = page.input_value('[data-actions="overtime"] [data-track-month]')
    check("기록 월 기본값이 이번 달", re.match(r"^\d{4}-\d{2}$", default_month) is not None, True, contains=False)
    page.click('[data-actions="overtime"] [data-track-add]')
    page.wait_for_timeout(300)
    check("기록 추가 안내", page.inner_text('[data-actions="overtime"] [data-track-status]'), "510,000원을 추가했습니다")

    page.goto(BASE + "/freelance-3-3/", wait_until="networkidle")
    page.click('[data-actions="freelance"] [data-track-add]')
    page.wait_for_timeout(300)
    page.goto(BASE + "/calculators/shift-allowance/", wait_until="networkidle")
    page.click('[data-actions="shift-allowance"] [data-track-add]')
    page.wait_for_timeout(300)
    page.goto(BASE + "/calculators/comprehensive-wage/", wait_until="networkidle")
    page.click('[data-actions="comprehensive-wage"] [data-track-add]')
    page.wait_for_timeout(300)
    page.goto(BASE + "/weekly-holiday/", wait_until="networkidle")
    page.click('[data-actions="weekly-holiday"] [data-track-add]')
    page.wait_for_timeout(300)

    stored = page.evaluate("() => localStorage.getItem('sudangcalc.tracker.v1')")
    check("localStorage 5건 저장", stored.count('"kind"'), 5, contains=False)

    # ---------- 기록장 화면 ----------
    page.goto(BASE + "/tracker/", wait_until="networkidle")
    stats = page.inner_text("#track-stats")
    check("기록장 수당 합계", stats, "4,375,264원")  # 510,000 + 497,608 + 3,188,285 + 179,371
    check("기록장 프리랜서 합계", stats, "3,191,100원")
    check("기록장 건수", stats, "5건")
    body = page.inner_text("#track-list")
    check("기록장 행 표시", body, "가산수당")
    check("기록장 월 헤더", body, "년 12월")
    check("기록장 수당/프리랜서 구분", page.inner_text(".track-total-line"), "프리랜서 세후 합계")
    options = page.eval_on_selector_all("#track-month option", "els => els.map(e => e.textContent)")
    check("월 필터 옵션", " ".join(options), "전체 기간")
    page.select_option("#track-month", default_month)
    check("월 필터 선택 후 합계", page.inner_text("#track-stats"), "4,375,264원")

    # 새로고침해도 유지
    page.reload(wait_until="networkidle")
    check("새로고침 후 유지", page.inner_text("#track-stats"), "5건")
    page.screenshot(path=f"{SHOTS}/tracker-desktop.png", full_page=False)
    page.screenshot(path=f"{SHOTS}/tracker-full.png", full_page=True)

    # ---------- CSV ----------
    with page.expect_download() as dl:
        page.click("#track-csv")
    download = dl.value
    csv_path = os.path.join(SHOTS, "tracker-export.csv")
    download.save_as(csv_path)
    raw = open(csv_path, "rb").read()
    check("CSV BOM", raw[:3].hex(), "efbbbf", contains=False)
    text = raw.decode("utf-8-sig")
    check("CSV 머리글", text.splitlines()[0], "월,기록일시,계산기,내용,금액(원)")
    check("CSV 금액 포함", text, "510000")

    # ---------- 인쇄 내역서 ----------
    page.click("#track-print")
    page.wait_for_timeout(300)
    check("기록장 인쇄 제목", page.inner_text("#track-print-sheet .sheet h2"), "정산 내역서")
    check("기록장 인쇄 총합", page.inner_text("#track-print-sheet .sheet-total"), "7,566,364원")

    # ---------- 건별 삭제 ----------
    before = page.eval_on_selector_all("#track-list tbody tr:not(.track-month-row)", "els => els.length")
    page.click("#track-list [data-remove]")
    page.wait_for_timeout(300)
    after = page.eval_on_selector_all("#track-list tbody tr:not(.track-month-row)", "els => els.length")
    check("건별 삭제", after, before - 1, contains=False)

    # ---------- 전체 삭제 ----------
    page.once("dialog", lambda dialog: dialog.accept())
    page.click("#track-clear")
    page.wait_for_timeout(300)
    check("전체 삭제 후 빈 상태", page.inner_text("#track-list"), "아직 기록이 없습니다")
    check("전체 삭제 후 합계", page.inner_text("#track-stats"), "0원")

    # ---------- 기록장 빈 상태 링크 ----------
    check("빈 상태 계산기 링크", page.inner_text(".track-empty-links"), "포괄임금제")

    # ---------- 내부 링크 전수 ----------
    visited = set()
    queue = ["/"]
    broken = []
    statuses = {}
    while queue:
        path = queue.pop().split("#")[0] or "/"
        if path in visited:
            continue
        visited.add(path)
        if path.startswith("http") or path.startswith("mailto"):
            continue
        resp = page.goto(BASE + urllib.parse.urljoin("/", path), wait_until="domcontentloaded")
        if resp is None or resp.status >= 400:
            broken.append((path, resp.status if resp else "no response"))
            continue
        statuses[path] = resp.status
        hrefs = page.eval_on_selector_all("a[href]", "els => els.map(e => e.getAttribute('href'))")
        for href in hrefs:
            if href.startswith("/") and not href.startswith("//"):
                queue.append(href)

    print("pages visited:", len(visited), "broken:", broken)
    results.append((not broken, "internal links", f"{len(visited)} pages, broken={broken}", "0 broken"))
    check("신규 계산기 페이지 방문", "/calculators/comprehensive-wage/" in statuses, True, contains=False)
    check("기록장 페이지 방문", "/tracker/" in statuses, True, contains=False)

    # ---------- 콘솔 오류 ----------
    print("console errors:", console_errors)
    results.append((not console_errors, "console errors", str(console_errors)[:300], "[]"))

    # ---------- 데스크톱 스크린샷 ----------
    page.emulate_media(media="screen")
    for path, name in [
        ("/", "home-v2-desktop"),
        ("/calculators/comprehensive-wage/", "comprehensive-wage-desktop"),
        ("/calculators/shift-allowance/", "shift-allowance-desktop"),
    ]:
        page.goto(BASE + path, wait_until="networkidle")
        page.wait_for_timeout(200)
        page.screenshot(path=f"{SHOTS}/{name}.png", full_page=False)

    # ---------- 모바일 ----------
    mobile = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    m = mobile.new_page()
    attach_errors(m)
    overflow = []
    for path, name in [
        ("/tracker/", "tracker-mobile"),
        ("/calculators/comprehensive-wage/", "comprehensive-wage-mobile"),
        ("/calculators/shift-allowance/", "shift-allowance-mobile"),
        ("/overtime/", "overtime-mobile"),
    ]:
        m.goto(BASE + path, wait_until="networkidle")
        m.wait_for_timeout(200)
        width = m.evaluate("() => [document.documentElement.scrollWidth, window.innerWidth]")
        if width[0] > width[1] + 1:
            overflow.append((path, width))
        m.screenshot(path=f"{SHOTS}/{name}.png", full_page=False)
    check("모바일 가로 넘침 없음", str(overflow), "[]", contains=False)

    # 모바일에서도 기록 추가 동작
    m.goto(BASE + "/overtime/", wait_until="networkidle")
    m.click('[data-actions="overtime"] [data-track-add]')
    m.wait_for_timeout(300)
    check("모바일 기록 추가", m.inner_text('[data-actions="overtime"] [data-track-status]'), "추가했습니다")
    m.goto(BASE + "/tracker/", wait_until="networkidle")
    check("모바일 기록장 반영", m.inner_text("#track-stats"), "1건")

    browser.close()

httpd.shutdown()

failed = [r for r in results if not r[0]]
print(f"\n{len(results) - len(failed)}/{len(results)} checks passed")
if failed:
    for item in failed:
        print("FAILED:", item[1], "|", str(item[2])[:200], "| expected:", item[3])
    sys.exit(1)
