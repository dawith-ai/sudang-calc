"""브라우저에서 실제 계산기 UI를 조작해 결과를 검증한다."""
import http.server
import os
import socketserver
import sys
import threading

from playwright.sync_api import sync_playwright

ROOT = os.path.abspath("dist")
PORT = 4211
BASE = f"http://127.0.0.1:{PORT}"

results = []


def check(name, actual, expected, contains=True):
    ok = expected in actual if contains else actual == expected
    results.append((ok, name, actual, expected))
    print(("PASS" if ok else "FAIL"), name, "|", actual.replace("\n", " ")[:140])


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def log_message(self, *args):
        pass


socketserver.TCPServer.allow_reuse_address = True
httpd = socketserver.TCPServer(("127.0.0.1", PORT), Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()

with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path=os.environ.get("CHROME_PATH", "/workspace/.chrome-sz2/chromium"),
        args=["--no-sandbox"],
        env={**os.environ, "LD_LIBRARY_PATH": os.environ.get("CHROME_LIB", "/workspace/.chrome-sz2/lib")},
    )
    page = browser.new_page(viewport={"width": 1440, "height": 1000})
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)

    # 통상임금
    page.goto(BASE + "/ordinary-wage/", wait_until="networkidle")
    check("통상임금 기본 시급", page.inner_text("#ow-result .big"), "11,962")
    check("통상임금 1일", page.inner_text("#ow-result .big-sub"), "95,694")

    # 연차수당
    page.goto(BASE + "/annual-leave/", wait_until="networkidle")
    check("연차수당 기본", page.inner_text("#al-result .big"), "480,000")
    check("연차 법정일수", page.inner_text("#al-result .rows"), "16일")

    # 가산수당
    page.goto(BASE + "/overtime/", wait_until="networkidle")
    check("가산수당 합계", page.inner_text("#ot-result .big"), "510,000")
    page.check("#ot-small")
    check("5인 미만 합계", page.inner_text("#ot-result .big"), "324,000")
    page.uncheck("#ot-small")

    # 주휴수당
    page.goto(BASE + "/weekly-holiday/", wait_until="networkidle")
    check("주휴수당 주급", page.inner_text("#wh-result .big"), "41,280")
    page.select_option("#wh-attended", "no")
    check("주휴 결근 시 0원", page.inner_text("#wh-result .big"), "0원")
    page.select_option("#wh-attended", "yes")
    page.fill("#wh-weekly", "14")
    check("주휴 15시간 미만", page.inner_text("#wh-result .big"), "0원")

    # 3.3% 정방향
    page.goto(BASE + "/freelance-3-3/", wait_until="networkidle")
    check("3.3% 실지급", page.inner_text("#fr-result .big"), "3,191,100")
    # 역산 모드
    page.click(".segmented label:nth-child(2)")
    page.fill("#fr-amount", "3,000,000")
    check("3.3% 역산 계약금액", page.inner_text("#fr-result .big"), "3,102,378")
    page.fill("#fr-amount", "967,000")
    check("3.3% 역산 96.7만", page.inner_text("#fr-result .big"), "1,000,000")

    # 사업소득
    page.goto(BASE + "/business-income/", wait_until="networkidle")
    check("사업소득 건당 실지급", page.inner_text("#bi-result .big"), "2,901,000")
    page.fill("#bi-count", "3")
    check("사업소득 월 합계", page.inner_text("#bi-result .big-sub"), "8,703,000")

    # 기타소득
    page.goto(BASE + "/other-income/", wait_until="networkidle")
    check("기타소득 8.8%", page.inner_text("#oi-result .big"), "912,000")
    page.select_option("#oi-expense", "0.8")
    check("기타소득 80%", page.inner_text("#oi-result .big"), "956,000")
    page.select_option("#oi-expense", "0")
    check("기타소득 22%", page.inner_text("#oi-result .big"), "780,000")

    # 내부 링크 검증 (모든 페이지의 href가 실제 파일로 이어지는지)
    visited = set()
    queue = ["/"]
    broken = []
    while queue:
        path = queue.pop()
        if path in visited:
            continue
        visited.add(path)
        if path.startswith("http") or path.startswith("mailto"):
            continue
        resp = page.goto(BASE + path, wait_until="domcontentloaded")
        if resp and resp.status >= 400:
            broken.append((path, resp.status))
            continue
        hrefs = page.eval_on_selector_all("a[href]", "els => els.map(e => e.getAttribute('href'))")
        for href in hrefs:
            if href.startswith("/") and not href.startswith("//"):
                queue.append(href)

    print("pages visited:", len(visited), "broken:", broken)
    results.append((not broken, "internal links", f"{len(visited)} pages, broken={broken}", "no broken links"))
    print("console errors:", errors)
    results.append((not errors, "console errors", str(errors), "[]"))

    browser.close()

httpd.shutdown()

failed = [r for r in results if not r[0]]
print(f"\n{len(results) - len(failed)}/{len(results)} checks passed")
if failed:
    sys.exit(1)
