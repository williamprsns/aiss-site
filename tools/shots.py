"""Turn browser-pane captures into sharp pictures for the site. Needs Pillow and numpy.

stitch  a.jpg b.jpg c.jpg d.jpg out.webp            four 1280-wide tiles (top left, top right, bottom left, bottom right)
cutout  white1.jpg white2.jpg black1.jpg black2.jpg step out.webp
        the same frozen frame shot on white and on black, in two halves `step` pixels apart; gives exact transparency

How to take the tiles, in the page's console (the pane caps a screenshot at 1280 wide, so shoot a page at double size in four):
  document.documentElement.style.overflow='hidden'; document.body.style.transformOrigin='0 0';
  const v=(x,y)=>document.body.style.transform=`translate(${-x}px,${-y}px) scale(2)`;
  v(0,0)  v(1280,0)  v(0,744)  v(1280,744)          with the viewport at 1280 x 744
A turning 3D canvas: copy one frame to a 2D canvas inside requestAnimationFrame, then shoot the copy.
"""
import sys

import numpy as np
from PIL import Image


def rgb(path):
    return Image.open(path).convert("RGB")


def stitch(files, out, width=2000):
    tiles = [rgb(f) for f in files]
    w, h = tiles[0].size
    page = Image.new("RGB", (w * 2, h * 2))
    for i, t in enumerate(tiles):
        page.paste(t, (i % 2 * w, i // 2 * h))
    page.resize((width, round(page.height * width / page.width)), Image.LANCZOS).save(out, quality=84, method=6)


def cutout(w1, w2, b1, b2, step, out, scrollbar=6):
    def plate(a, b):
        a, b = rgb(a), rgb(b)
        w, h = a.width - scrollbar, a.height
        c = Image.new("RGB", (step + w, h))
        c.paste(b.crop((0, 0, w, h)), (step, 0))
        c.paste(a.crop((0, 0, w, h)), (0, 0))
        return np.asarray(c).astype(float)

    white, black = plate(w1, w2), plate(b1, b2)
    alpha = np.clip(255 - (white - black).mean(2), 0, 255)
    alpha[alpha < 10], alpha[alpha > 240] = 0, 255
    colour = np.clip(black / np.maximum(alpha[..., None] / 255, 0.02), 0, 255)
    im = Image.fromarray(np.dstack([colour, alpha]).astype("uint8"), "RGBA")
    solid = Image.fromarray(((alpha > 120) * 255).astype("uint8")).getbbox()
    im.crop(solid).save(out, quality=88, method=6)


if __name__ == "__main__":
    job, *a = sys.argv[1:] or [""]
    if job == "stitch" and len(a) == 5:
        stitch(a[:4], a[4])
    elif job == "cutout" and len(a) == 6:
        cutout(*a[:4], int(a[4]), a[5])
    else:
        sys.exit(__doc__)
