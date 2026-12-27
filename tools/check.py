"""Check the built preview in a real browser: page errors, missing files, sideways scroll, and full-page pictures.

python3 tools/check.py [folder for pictures]        run after `node preview/build.mjs`
"""
import pathlib
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = (ROOT / "preview/dist/index.html").as_uri()
OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/aiss-check")
OUT.mkdir(parents=True, exist_ok=True)
bad = []

with sync_playwright() as p:
    browser = p.chromium.launch()
    for width in (1440, 1024, 768, 390, 360):
        for view in ("home", "work", "contact", "privacy"):
            page = browser.new_page(viewport={"width": width, "height": 900})
            page.on("pageerror", lambda e, w=width, v=view: bad.append(f"{v} {w}: {e}"))
            page.on("requestfailed", lambda r, w=width, v=view: bad.append(f"{v} {w}: missing {r.url}"))
            page.goto(f"{PAGE}#{view}")
            page.wait_for_timeout(500)
            for y in range(0, page.evaluate("document.documentElement.scrollHeight"), 700):  # wake everything that waits to be seen
                page.evaluate(f"scrollTo(0,{y})")
                page.wait_for_timeout(60)
            over = page.evaluate("document.documentElement.scrollWidth - innerWidth")
            if over > 0:
                bad.append(f"{view} {width}: {over}px too wide")
            if width in (1440, 390):
                page.evaluate("scrollTo(0,0)")
                page.wait_for_timeout(300)
                page.screenshot(path=str(OUT / f"{view}-{width}.png"), full_page=True)
            page.close()
    browser.close()

print("\n".join(bad) if bad else f"All clear. Pictures in {OUT}")
sys.exit(1 if bad else 0)
