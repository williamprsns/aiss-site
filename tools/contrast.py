"""Contrast of the hero's text against the photo behind it. Every line should print 4.5 or more.

python3 tools/contrast.py       run after `node preview/build.mjs`
"""
import io
import pathlib

import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

PAGE = (pathlib.Path(__file__).resolve().parent.parent / "preview/dist/index.html").as_uri()
TEXT = ".hero-lede,.ledger-label,.ledger-note,.ledger-side dt"
LINES = """q => [...document.querySelectorAll(q)].flatMap(e => {
  const r = document.createRange(); r.selectNodeContents(e);
  return [...r.getClientRects()].map(b => [getComputedStyle(e).color, b.x, b.y, b.width, b.height]);
})"""


def light(c):
    c = np.asarray(c) / 255
    return np.where(c <= 0.03928, c / 12.92, ((c + 0.055) / 1.055) ** 2.4) @ np.array([0.2126, 0.7152, 0.0722])


with sync_playwright() as p:
    browser = p.chromium.launch()
    for width in (2200, 1920, 1440, 1280, 1024, 768, 390):
        page = browser.new_page(viewport={"width": width, "height": 1300})
        page.goto(PAGE)
        page.wait_for_timeout(600)
        lines = page.evaluate(LINES, TEXT)
        page.add_style_tag(content=".hero-grid,.ledger{visibility:hidden!important}")
        shot = np.asarray(Image.open(io.BytesIO(page.screenshot())).convert("RGB")).astype(float)
        worst = 99.0
        for colour, x, y, w, h in lines:
            ink = [float(v) for v in colour[colour.index("(") + 1 : -1].split(",")[:3]]
            behind = shot[int(y) : int(y + h), int(max(0, x)) : int(x + w)]
            if behind.size:
                worst = min(worst, (light(ink) + 0.05) / (np.percentile(light(behind), 98) + 0.05))
        print(width, round(float(worst), 1))
    browser.close()
