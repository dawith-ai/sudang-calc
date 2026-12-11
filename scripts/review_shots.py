"""Screenshot the local dist build at the review viewports."""
import http.server
import os
import socketserver
import sys
import threading

from playwright.sync_api import sync_playwright

ROOT = os.path.abspath("dist")
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 4211
TAG = sys.argv[2] if len(sys.argv) > 2 else "local"

PAGES = [
    ("/", "home"),
    ("/overtime/", "overtime"),
    ("/ordinary-wage/", "ordinary"),
    ("/freelance-3-3/", "freelance"),
    ("/tracker/", "tracker"),
    ("/guides/209-hours/", "guide"),
]


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def log_message(self, *a):
        pass


socketserver.TCPServer.allow_reuse_address = True
httpd = socketserver.TCPServer(("127.0.0.1", PORT), Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORT}"
os.makedirs("screenshots/review", exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path=os.environ.get("CHROME_PATH", "/workspace/.chrome-sz2/chromium"),
        args=["--no-sandbox", "--disable-gpu"],
        env={**os.environ, "LD_LIBRARY_PATH": os.environ.get("CHROME_LIB", "/workspace/.chrome-sz2/lib")},
    )
    errors = []
    for label, width, height, mobile in [("desktop", 1440, 900, False), ("mobile", 390, 844, True)]:
        ctx = browser.new_context(
            viewport={"width": width, "height": height},
            device_scale_factor=2 if not mobile else 2,
            is_mobile=mobile,
            has_touch=mobile,
        )
        page = ctx.new_page()
        page.on("console", lambda m: errors.append(f"[{label}] {m.type}: {m.text}") if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(f"[{label}] pageerror: {e}"))
        for path, name in PAGES:
            page.goto(BASE + path, wait_until="networkidle")
            page.wait_for_timeout(700)
            page.screenshot(path=f"screenshots/review/{TAG}-{name}-{label}.png", full_page=(name in ("home", "overtime")))
            if name == "home":
                page.screenshot(path=f"screenshots/review/{TAG}-home-{label}-top.png")
        ctx.close()
    browser.close()

print("errors:", errors or "none")
