import http.server
import os
import socketserver
import threading

from playwright.sync_api import sync_playwright

ROOT = os.path.abspath("dist")
PORT = 4198


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def log_message(self, *args):
        pass


socketserver.TCPServer.allow_reuse_address = True
httpd = socketserver.TCPServer(("127.0.0.1", PORT), Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()

OUT = "screenshots/ci"
os.makedirs(OUT, exist_ok=True)
BASE = f"http://127.0.0.1:{PORT}"

with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path=os.environ.get("CHROME_PATH", "/workspace/.chrome-sz2/chromium"),
        args=["--no-sandbox", "--disable-gpu"],
        env={**os.environ, "LD_LIBRARY_PATH": os.environ.get("CHROME_LIB", "/workspace/.chrome-sz2/lib")},
    )

    # desktop
    ctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=2)
    page = ctx.new_page()
    page.goto(BASE + "/", wait_until="networkidle")
    page.wait_for_timeout(600)
    page.screenshot(path=f"{OUT}/local-home-desktop.png")
    page.locator("header.site-header").screenshot(path=f"{OUT}/local-header-desktop.png")
    page.locator("footer.site-footer").screenshot(path=f"{OUT}/local-footer-desktop.png")
    page.locator(".brand").screenshot(path=f"{OUT}/local-brand.png")
    ctx.close()

    # mobile
    ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True)
    page = ctx.new_page()
    page.goto(BASE + "/", wait_until="networkidle")
    page.wait_for_timeout(600)
    page.screenshot(path=f"{OUT}/local-home-mobile.png")
    page.locator("header.site-header").screenshot(path=f"{OUT}/local-header-mobile.png")
    page.locator("footer.site-footer").screenshot(path=f"{OUT}/local-footer-mobile.png")
    ctx.close()

    browser.close()

print("done")
