"""Extract layout/typography metrics from a URL at desktop and mobile widths."""
import json
import os
import sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1]
TAG = sys.argv[2] if len(sys.argv) > 2 else "ref"

JS = r"""
() => {
  const pick = (el, props) => {
    if (!el) return null;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const out = {rect: {x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height)}};
    for (const p of props) out[p] = cs.getPropertyValue(p);
    out.text = (el.textContent || '').trim().slice(0, 80);
    out.tag = el.tagName.toLowerCase();
    out.cls = (el.className && typeof el.className === 'string') ? el.className.slice(0, 80) : '';
    return out;
  };
  const txt = ['font-family','font-size','font-weight','line-height','letter-spacing','color','text-align'];
  const box = ['width','max-width','padding','margin','background-color','border-radius','box-shadow','border','display','gap','grid-template-columns','justify-content','align-items'];
  const data = {};
  data.viewport = {w: innerWidth, h: innerHeight, scrollW: document.documentElement.scrollWidth, scrollH: document.documentElement.scrollHeight};
  data.body = pick(document.body, [...txt, 'background-color']);
  data.html = pick(document.documentElement, ['background-color','font-size']);
  data.h1 = pick(document.querySelector('h1'), txt);
  data.h2 = pick(document.querySelector('h2'), txt);
  data.h3 = pick(document.querySelector('h3'), txt);
  data.p = pick(document.querySelector('main p, p'), txt);
  data.header = pick(document.querySelector('header'), [...box, ...txt]);
  data.nav = pick(document.querySelector('header nav, nav'), [...box, ...txt]);
  data.main = pick(document.querySelector('main'), box);
  data.footer = pick(document.querySelector('footer'), [...box, ...txt]);
  data.btn = pick(document.querySelector('a[class*=btn], button, a[class*=button]'), [...box, ...txt]);
  // all large containers
  const containers = [...document.querySelectorAll('header > *, main > *, main > * > *, footer > *, nav > *')].slice(0, 40).map(el => pick(el, box));
  data.containers = containers;
  // content edges from visible text-bearing leaf elements
  let minL = 1e9, maxR = -1e9, minLel = null, maxRel = null;
  for (const el of document.querySelectorAll('main *, header *, footer *')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    const hasText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1);
    if (!hasText && !['IMG','SVG','BUTTON','INPUT'].includes(el.tagName)) continue;
    if (r.left < minL) { minL = r.left; minLel = el.tagName + '.' + (el.className||''); }
    if (r.right > maxR) { maxR = r.right; maxRel = el.tagName + '.' + (el.className||''); }
  }
  data.edges = {minLeft: Math.round(minL), maxRight: Math.round(maxR), leftEl: String(minLel).slice(0,60), rightEl: String(maxRel).slice(0,60)};
  // typography scale sample
  const sizes = {};
  for (const el of document.querySelectorAll('h1,h2,h3,h4,p,a,span,li,button,strong')) {
    const t = (el.textContent||'').trim();
    if (t.length < 2) continue;
    const cs = getComputedStyle(el);
    const key = cs.fontSize + '/' + cs.fontWeight;
    if (!sizes[key]) sizes[key] = {count: 0, example: t.slice(0,40), color: cs.color, lh: cs.lineHeight};
    sizes[key].count++;
  }
  data.typeScale = Object.fromEntries(Object.entries(sizes).sort((a,b)=>parseFloat(b[0])-parseFloat(a[0])).slice(0, 14));
  data.colors = {};
  for (const el of document.querySelectorAll('*')) {
    const cs = getComputedStyle(el);
    for (const p of ['color','backgroundColor','borderColor']) {
      const v = cs[p];
      if (!v || v === 'rgba(0, 0, 0, 0)') continue;
      data.colors[v] = (data.colors[v] || 0) + 1;
    }
  }
  data.colors = Object.fromEntries(Object.entries(data.colors).sort((a,b)=>b[1]-a[1]).slice(0, 18));
  data.fontsLoaded = [...document.fonts].map(f => f.family + ' ' + f.weight + ' ' + f.status).slice(0, 10);
  return data;
}
"""

with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path=os.environ.get("CHROME_PATH", "/workspace/.chrome-sz2/chromium"),
        args=["--no-sandbox", "--disable-gpu"],
        env={**os.environ, "LD_LIBRARY_PATH": os.environ.get("CHROME_LIB", "/workspace/.chrome-sz2/lib")},
    )
    out = {}
    for label, w, h in [("desktop", 1440, 900), ("mobile", 390, 844)]:
        ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=1,
                                  user_agent=None if w == 1440 else "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36")
        page = ctx.new_page()
        page.goto(URL, wait_until="networkidle", timeout=60000)
        page.wait_for_timeout(1200)
        page.screenshot(path=f"screenshots/audit/{TAG}-{label}-top.png")
        page.screenshot(path=f"screenshots/audit/{TAG}-{label}-full.png", full_page=True)
        out[label] = page.evaluate(JS)
        ctx.close()
    browser.close()

os.makedirs("screenshots/audit", exist_ok=True)
with open(f"screenshots/audit/{TAG}.json", "w") as f:
    json.dump(out, f, ensure_ascii=False, indent=1)
print(json.dumps(out, ensure_ascii=False, indent=1)[:12000])
