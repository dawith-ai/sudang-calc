import http.server, socketserver, threading, functools, os
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath("dist")
PORT = 4399
Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
srv = socketserver.TCPServer(("127.0.0.1", PORT), Handler)
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{PORT}"

pages = ["/weekly-holiday/", "/guides/weekly-holiday-15-hours/", "/guides/severance-average-wage/", "/guides/", "/"]
with sync_playwright() as p:
    b = p.chromium.launch(
        executable_path=os.environ.get("CHROME_PATH", "/workspace/.chrome-sz2/chromium"),
        args=["--no-sandbox", "--disable-gpu"],
        env={**os.environ, "LD_LIBRARY_PATH": os.environ.get("CHROME_LIB", "/workspace/.chrome-sz2/lib")},
    )
    for w, h, tag in [(1440, 900, "d"), (390, 844, "m")]:
        pg = b.new_page(viewport={"width": w, "height": h})
        for path in pages:
            pg.goto(BASE + path, wait_until="networkidle")
            name = path.strip("/").replace("/", "-") or "home"
            pg.screenshot(path=f"browser/chk-{tag}-{name}.png", full_page=True)
            ow = pg.evaluate("document.documentElement.scrollWidth > document.documentElement.clientWidth")
            print(tag, path, "overflow:", ow)
        pg.close()
    b.close()
srv.shutdown()
