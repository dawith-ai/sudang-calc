import http.server
import socketserver
import threading
import os
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath("dist")
PORT = 4199


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def log_message(self, *args):
        pass


socketserver.TCPServer.allow_reuse_address = True
httpd = socketserver.TCPServer(("127.0.0.1", PORT), Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()

os.makedirs("screenshots", exist_ok=True)
BASE = f"http://127.0.0.1:{PORT}"

with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path=os.environ.get("CHROME_PATH", "/workspace/.chrome-sz2/chromium"),
        args=["--no-sandbox", "--disable-gpu"],
        env={**os.environ, "LD_LIBRARY_PATH": os.environ.get("CHROME_LIB", "/workspace/.chrome-sz2/lib")},
    )
    ctx = browser.new_context(viewport={"width": 1440, "height": 980}, device_scale_factor=2)
    page = ctx.new_page()

    shots = [
        ("/", "home-desktop", False),
        ("/ordinary-wage/", "ordinary-wage", False),
        ("/overtime/", "overtime", False),
        ("/freelance-3-3/", "freelance", False),
        ("/other-income/", "other-income", False),
        ("/guides/3-3-vs-8-8/", "guide", False),
        ("/", "home-full", True),
        ("/ordinary-wage/", "ordinary-wage-full", True),
    ]
    for path, name, full in shots:
        page.goto(BASE + path, wait_until="networkidle")
        page.wait_for_timeout(300)
        page.screenshot(path=f"screenshots/{name}.png", full_page=full)
        print("shot", name)

    mobile = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    m = mobile.new_page()
    m.goto(BASE + "/", wait_until="networkidle")
    m.wait_for_timeout(300)
    m.screenshot(path="screenshots/home-mobile.png", full_page=False)
    print("shot mobile")

    # 콘솔 오류 수집
    errors = []
    page2 = ctx.new_page()
    page2.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page2.on("pageerror", lambda exc: errors.append(str(exc)))
    for path in ["/", "/ordinary-wage/", "/overtime/", "/annual-leave/", "/weekly-holiday/",
                 "/freelance-3-3/", "/business-income/", "/other-income/", "/guides/", "/about/"]:
        page2.goto(BASE + path, wait_until="networkidle")
        page2.wait_for_timeout(150)
    print("console errors:", errors)

    browser.close()

httpd.shutdown()
