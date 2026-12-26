"""The photo behind the hero: a night window with a line written in the condensation by a finger.

python3 tools/hero.py photo.png Caveat.ttf public/hero

Writes glass.webp for wide screens and glass-phone.webp, a tall crop around the lit window, for phones.
"""
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

LINE, AT, SIZE, TILT = ["night", "shift"], (1716, 584), 68, -4  # in a 2400-wide photo, just left of the lit window

src, font, out = sys.argv[1:4]
photo = Image.open(src).convert("RGB")
W, H = photo.size
glass = np.asarray(photo).astype(float)
clear = np.asarray(photo.filter(ImageFilter.GaussianBlur(16))).astype(float)

# Breath on the glass around the words, so a finger has something to wipe away.
breath = Image.new("L", (W, H))
ImageDraw.Draw(breath).ellipse((AT[0] - 110, AT[1] - 50, AT[0] + 240, AT[1] + 170), fill=255)
breath = np.asarray(breath.filter(ImageFilter.GaussianBlur(55))).astype(float)[..., None] / 255
rng = np.random.default_rng(4)
mist = np.asarray(Image.fromarray((rng.random((H, W)) * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(1.6))).astype(float)[..., None]
fogged = glass * (1 - 0.66 * breath) + (np.array([134, 160, 194]) + (mist - 127) * 1.3) * 0.66 * breath

ink = Image.new("L", (W, H))
draw = ImageDraw.Draw(ink)
face = ImageFont.truetype(font, SIZE)
for i, words in enumerate(LINE):
    draw.text((AT[0] + i * 34, AT[1] + i * SIZE * 0.82), words, font=face, fill=255, stroke_width=1, stroke_fill=255)
tick = [(AT[0] + 44, AT[1] + 160), (AT[0] + 60, AT[1] + 180), (AT[0] + 98, AT[1] + 142)]  # job done, under the words
draw.line(tick, fill=255, width=7, joint="curve")
for x, y in tick:
    draw.ellipse((x - 3, y - 3, x + 3, y + 3), fill=255)
for x, y, n in ((AT[0] + 16, AT[1] + 62, 40),):  # where the water ran
    draw.line((x, y, x + 1, y + n), fill=255, width=4)
    draw.ellipse((x - 4, y + n - 3, x + 5, y + n + 8), fill=255)
ink = ink.rotate(-TILT, center=AT, resample=Image.BICUBIC)
wiped = np.asarray(ink.filter(ImageFilter.GaussianBlur(1.3))).astype(float)[..., None] / 255
rim = np.clip(np.asarray(ink.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.2))).astype(float)[..., None] / 255 - wiped, 0, 1)
lit = fogged * (1 - wiped) + clear * 0.42 * wiped + rim * 70

# Grade: cooler, darker, and lifted to the page's own navy so there is no edge between them.
grey = lit.mean(2, keepdims=True)
night = np.array([11, 21, 36])
graded = night + (grey * 0.35 + lit * 0.65) * np.array([0.5, 0.52, 0.52])
warm = np.clip((lit[..., :1] - lit[..., 2:]) / 90, 0, 1)
graded = graded * (1 - warm) + (night + lit * 0.82) * warm
lamp = np.clip((np.asarray(photo.filter(ImageFilter.GaussianBlur(2))).astype(float).mean(2, keepdims=True) - 170) / 70, 0, 1)
lamp[: 640], lamp[840:], lamp[:, :1880], lamp[:, 2060:] = 0, 0, 0, 0  # the one light left on
graded = graded * (1 - lamp) + np.array([255, 226, 168]) * lamp
done = np.clip(graded, 0, 255).astype("uint8")
# The words sit at a fixed spot under the card, so wide screens need more glass on the right: the plain strip, mirrored on and on.
plain = done[:, 2090:]
done = np.hstack([done, plain[:, ::-1], plain, plain[:, ::-1]])
Image.fromarray(done).save(f"{out}/glass.webp", quality=72, method=6)
# On a phone the wet glass above the skyline carries on upwards, mirrored, behind the headline.
SKY, LEFT = 480, 1664
Image.fromarray(np.vstack([done[:SKY][::-1], done[:1030]])[:, LEFT:]).save(f"{out}/glass-phone.webp", quality=74, method=6)
print(done.shape)
