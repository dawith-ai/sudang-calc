import json
import os

from playwright.sync_api import sync_playwright

OUT = "screenshots/live-ci"
os.makedirs(OUT, exist_ok=True)
BASE = "https://sudangcalc.com"

report = {"console_errors": [], "requests_failed": [], "images": []}

with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path=os.environ.get("CHROME_PATH", "/workspace/.chrome-sz2/chromium"),
        args=["--no-sandbox", "--disable-gpu"],
        env={**os.environ, "LD_LIBRARY_PATH": os.environ.get("CHROME_LIB", "/workspace/.chrome-sz2/lib")},
    )

    for name, viewport, mobile in [("desktop", {"width": 1440, "height": 900}, False), ("mobile", {"width": 390, "height": 844}, True)]:
        ctx = browser.new_context(viewport=viewport, device_scale_factor=2, is_mobile=mobile)
        page = ctx.new_page()
        page.on("console", lambda m: report["console_errors"].append(m.text) if m.type == "error" else None)
        page.on("requestfailed", lambda r: report["requests_failed"].append(f"{r.url} {r.failure}"))
        resp = page.goto(BASE + "/", wait_until="networkidle")
        page.wait_for_timeout(800)
        report[f"status_{name}"] = resp.status
        page.screenshot(path=f"{OUT}/live-home-{name}.png")
        page.locator("header.site-header").screenshot(path=f"{OUT}/live-header-{name}.png")
        page.locator("footer.site-footer").screenshot(path=f"{OUT}/live-footer-{name}.png")

        info = page.evaluate(
            """() => {
              const img = document.querySelector('img.brand-mark');
              const foot = document.querySelector('img.footer-mark');
              const r = img.getBoundingClientRect();
              const icons = [...document.querySelectorAll('link[rel*=icon]')].map(l => l.getAttribute('href'));
              const og = document.querySelector('meta[property="og:image"]').content;
              return {
                brandSrc: img.currentSrc, brandNatural: [img.naturalWidth, img.naturalHeight],
                brandBox: [Math.round(r.width), Math.round(r.height)],
                brandComplete: img.complete && img.naturalWidth > 0,
                footerComplete: foot.complete && foot.naturalWidth > 0,
                footerNatural: [foot.naturalWidth, foot.naturalHeight],
                icons, og
              };
            }"""
        )
        report["images"].append({name: info})

        # icon assets actually load
        for url in [
            BASE + "/assets/dawith-ci.png",
            BASE + "/assets/favicon-32.png",
            BASE + "/assets/favicon-192.png",
            BASE + "/assets/apple-touch-icon.png",
            BASE + "/assets/og.png",
        ]:
            r = ctx.request.get(url)
            report.setdefault("assets", {})[url] = [r.status, len(r.body())]
        ctx.close()

    browser.close()

print(json.dumps(report, ensure_ascii=False, indent=2))
