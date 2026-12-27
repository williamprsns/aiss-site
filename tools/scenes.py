"""The faint photos behind three sections, graded into the page so they read as places, not pictures.

python3 tools/scenes.py folder-with-photos Caveat.ttf public/hero

Takes hall.png, mars.png and town.png. Each hides one small joke or one green diamond.
The -phone versions are cut for a narrow screen, where each photo gets a gap of its own.
"""
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

src, font, out = sys.argv[1:4]
NIGHT, CREAM = np.array([11, 21, 36.0]), np.array([244, 239, 230.0])
WIDE = 1920


def load(name):
    im = Image.open(f"{src}/{name}.png").convert("RGB")
    return im


def save(a, name, q, wide=WIDE):
    im = Image.fromarray(np.clip(a, 0, 255).astype("uint8"))
    im.resize((wide, round(im.height * wide / im.width)), Image.LANCZOS).save(f"{out}/{name}.webp", quality=q, method=6)


def ramp(h, *stops):
    ys, vs = zip(*stops)
    return np.interp(np.arange(h) / h, ys, vs)[:, None, None]


def diamond(d, x, y, r, fill):
    d.polygon([(x, y - r * 1.28), (x + r, y), (x, y + r * 1.28), (x - r, y)], fill=fill)


# 1. The hall where the same jobs get filed for ever. Somebody has been counting the days on the end cabinet.
hall = load("hall")
scratch = Image.new("L", hall.size)
d = ImageDraw.Draw(scratch)
rng = np.random.default_rng(3)
for row in range(7):
    for gate in range(2 if row < 6 else 1):
        x0, y0 = 2292 + gate * 50, 560 + row * 62
        for i in range(4):
            j = rng.integers(-2, 3, 4)
            d.line((x0 + i * 9 + j[0], y0 + j[1], x0 + i * 9 + j[2], y0 + 38 + j[3]), fill=235, width=3)
        d.line((x0 - 6, y0 + 32, x0 + 34, y0 + 6), fill=235, width=3)
scratch = np.asarray(scratch.filter(ImageFilter.GaussianBlur(0.7))).astype(float)[..., None] / 255
a = np.asarray(hall).astype(float)
a = a * (1 - 0.55 * scratch)
grey = a.mean(2, keepdims=True)
tint = CREAM * (grey / 232)  # its whites become the page's cream
h = a.shape[0]
save(CREAM + (np.minimum(tint, 252) - CREAM) * 0.46 * ramp(h, (0, 0), (0.12, 0.8), (0.3, 1), (0.85, 1), (1, 0)), "hall", 78)
# On a phone it closes the section, looking down the aisle with the counted cabinet on the right.
save((CREAM + (np.minimum(tint, 252) - CREAM) * 0.62 * ramp(h, (0, 0), (0.08, 0.06), (0.16, 0.25), (0.28, 0.7), (0.42, 1), (1, 1)))[:, 900:], "hall-phone", 80, 1100)

# 2. A factory on Mars. The beacon on its mast is ours.
mars = load("mars")
d = ImageDraw.Draw(mars)
d.ellipse((438, 622, 476, 664), fill=(33, 27, 34))
glow = Image.new("RGB", mars.size)
diamond(ImageDraw.Draw(glow), 457, 645, 26, (30, 74, 56))
mars = Image.fromarray(np.clip(np.asarray(mars).astype(int) + np.asarray(glow.filter(ImageFilter.GaussianBlur(16))), 0, 255).astype("uint8"))
diamond(ImageDraw.Draw(mars), 457, 645, 10, (120, 226, 180))
a = np.asarray(mars).astype(float)
h = a.shape[0]
save(NIGHT + np.maximum(a * np.array([0.86, 0.86, 0.92]) - np.array([4, 6, 10]), -6) * ramp(h, (0, 0), (0.1, 0.5), (0.3, 0.8), (0.5, 1), (0.8, 1), (0.98, 0), (1, 0)), "mars", 74)
# On a phone the factory fills the width, under a taller sky with more stars.
more = 760
x0, x1 = 300, 1520
sky = np.repeat(np.asarray(mars.filter(ImageFilter.GaussianBlur(20))).astype(float)[4:5, x0:x1], more, 0)
stars = Image.new("L", (x1 - x0, more))
d = ImageDraw.Draw(stars)
for _ in range(150):
    x, y, r = rng.uniform(0, x1 - x0), rng.uniform(0, more), rng.choice([1.2, 1.7, 2.6], p=[0.6, 0.32, 0.08])
    d.ellipse((x - r, y - r, x + r, y + r), fill=int(rng.uniform(70, 190)))
sky = sky + np.asarray(stars.filter(ImageFilter.GaussianBlur(0.8))).astype(float)[..., None] + rng.normal(0, 1.2, (more, x1 - x0, 1))
tall = np.concatenate([sky, a[:, x0:x1]])
h = tall.shape[0]
save(NIGHT + np.maximum(tall * np.array([0.86, 0.86, 0.92]) - np.array([4, 6, 10]), -6) * 0.9 * ramp(h, (0, 0), (0.35, 0.7), (0.62, 1), (0.86, 1), (0.99, 0), (1, 0)), "mars-phone", 74, 1100)

# 3. Every trade on one street. Upstairs, somebody has left a green light on.
town = load("town")
d = ImageDraw.Draw(town)
w = (1987, 570, 2027, 640)  # the dark window over the kitchen
pane = Image.new("RGB", (w[2] - w[0], w[3] - w[1]), (52, 116, 88))
diamond(ImageDraw.Draw(pane), pane.width / 2, pane.height / 2, 9, (190, 246, 219))
frame = np.asarray(town.crop(w)).astype(float)
bars = np.clip(frame.mean(2, keepdims=True) / 60, 0, 1)
town.paste(Image.fromarray((np.asarray(pane) * (1 - bars) + frame * bars).astype("uint8")), w[:2])
a = np.asarray(town).astype(float)
h = a.shape[0]
sky = np.array([0.62, 0.72, 0.6])
warm = np.clip((a[..., :1] - a[..., 2:]) / 50, 0, 1)
a = a * sky * (1 - warm) + a * np.array([0.8, 0.78, 0.76]) * warm
save(NIGHT + (a - NIGHT * np.array([0.2, 0.5, 1.0])) * ramp(h, (0, 0), (0.18, 0.25), (0.34, 0.75), (0.5, 0.95), (0.72, 0.85), (0.92, 0), (1, 0)), "town", 74)
# On a phone, from the greenhouse to the party tent.
save((NIGHT + (a - NIGHT * np.array([0.2, 0.5, 1.0])) * ramp(h, (0, 0), (0.18, 0.2), (0.34, 0.75), (0.5, 0.95), (0.72, 0.85), (0.96, 0), (1, 0)))[:, 880:], "town-phone", 76, 1100)
