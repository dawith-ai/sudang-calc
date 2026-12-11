"""Live screenshots at the required review viewports: 1440x900 and 390x844."""
import os
from playwright.sync_api import sync_playwright

OUT = "screenshots/live-2026-12-11"
os.makedirs(OUT, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path=os.environ.get("CHROME_PATH", "/workspace/.chrome-sz2/chromium"),
        args=["--no-sandbox", "--disable-gpu"],
        env={**os.environ, "LD_LIBRARY_PATH": os.environ.get("CHROME_LIB", "/workspace/.chrome-sz2/lib")},
    )
    errors = []
    for label, w, h, mobile in [("desktop", 1440, 900, False), ("mobile", 390, 844, True)]:
        ctx = browser.new_context(
            viewport={"width": w, "height": h},
            device_scale_factor=2,
            is_mobile=mobile,
            has_touch=mobile,
            user_agent=None
            if not mobile
            else "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36",
        )
        page = ctx.new_page()
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))
        for path, name in [("/", "home"), ("/overtime/", "overtime"), ("/tracker/", "tracker")]:
            page.goto("https://sudangcalc.com" + path, wait_until="networkidle", timeout=60000)
            page.wait_for_timeout(1200)
            page.screenshot(path=f"{OUT}/live-{name}-{label}-{w}x{h}.png")
            if name in ("home", "overtime"):
                page.screenshot(path=f"{OUT}/live-{name}-{label}-{w}x{h}-full.png", full_page=True)
        ctx.close()
    browser.close()

print("errors:", errors or "none")
