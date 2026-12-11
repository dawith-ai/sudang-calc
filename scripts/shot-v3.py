import http.server
import socketserver
import threading
import os
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath("dist")
PORT = 4207


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def log_message(self, *args):
        pass


socketserver.TCPServer.allow_reuse_address = True
httpd = socketserver.TCPServer(("127.0.0.1", PORT), Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()

os.makedirs("screenshots/v3", exist_ok=True)
BASE = f"http://127.0.0.1:{PORT}"

with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path=os.environ.get("CHROME_PATH", "/workspace/.chrome-sz2/chromium"),
        args=["--no-sandbox", "--disable-gpu"],
        env={**os.environ, "LD_LIBRARY_PATH": os.environ.get("CHROME_LIB", "/workspace/.chrome-sz2/lib")},
    )

    errors = []

    desk = browser.new_context(viewport={"width": 1440, "height": 980}, device_scale_factor=2)
    page = desk.new_page()
    page.on("console", lambda m: errors.append(f"[desktop {page.url}] {m.type}: {m.text}") if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(f"[desktop {page.url}] pageerror: {e}"))

    for path, name in [
        ("/", "home-desktop"),
        ("/overtime/", "overtime-desktop"),
        ("/ordinary-wage/", "ordinary-wage-desktop"),
        ("/freelance-3-3/", "freelance-desktop"),
        ("/weekly-holiday/", "weekly-holiday-desktop"),
        ("/tracker/", "tracker-desktop"),
        ("/guides/3-3-vs-8-8/", "guide-desktop"),
    ]:
        page.goto(BASE + path, wait_until="networkidle")
        page.wait_for_timeout(350)
        page.screenshot(path=f"screenshots/v3/{name}.png")

    # overtime: big result region only
    page.goto(BASE + "/overtime/", wait_until="networkidle")
    page.wait_for_timeout(300)
    page.locator(".calc-result").screenshot(path="screenshots/v3/overtime-result.png")

    # key metrics presence check
    metrics = page.locator(".key-metric").count()
    print("key metrics on overtime:", metrics)

    mob = browser.new_context(
        viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True
    )
    m = mob.new_page()
    m.on("console", lambda msg: errors.append(f"[mobile {m.url}] {msg.type}: {msg.text}") if msg.type == "error" else None)
    m.on("pageerror", lambda e: errors.append(f"[mobile {m.url}] pageerror: {e}"))

    m.goto(BASE + "/overtime/", wait_until="networkidle")
    m.wait_for_timeout(400)
    m.screenshot(path="screenshots/v3/overtime-mobile-top.png")
    print("mini visible at top:", m.locator("#mini-result").is_visible(), "|", m.locator("#mini-result strong").inner_text())

    # change an input: the mini total should follow
    m.fill("#ot-hourly", "15,000")
    m.wait_for_timeout(250)
    print("mini after change:", m.locator("#mini-result strong").inner_text())

    m.locator(".calc-result").scroll_into_view_if_needed()
    m.wait_for_timeout(400)
    print("mini after scrolling to result:", m.locator("#mini-result").is_visible())
    m.screenshot(path="screenshots/v3/overtime-mobile-result.png")

    m.goto(BASE + "/ordinary-wage/", wait_until="networkidle")
    m.wait_for_timeout(350)
    m.screenshot(path="screenshots/v3/ordinary-wage-mobile-top.png")

    m.goto(BASE + "/", wait_until="networkidle")
    m.wait_for_timeout(350)
    m.screenshot(path="screenshots/v3/home-mobile.png")

    # adsense script check
    for path in ["/", "/overtime/", "/tracker/"]:
        page.goto(BASE + path, wait_until="domcontentloaded")
        src = page.locator('script[src*="pagead2.googlesyndication.com"]').count()
        print(f"adsense script {path}: {src}")

    print("console errors:", len(errors))
    for e in errors[:10]:
        print(" ", e)

    browser.close()
