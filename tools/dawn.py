"""The curve behind the team: first light on the edge of the world, drawn from scratch.

python3 tools/dawn.py public/hero

Units match the crowd's own drawing, so the horizon bends exactly as the rows do (see BEND in components/Agents.tsx).
One constellation up there is ours.
"""
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

out = sys.argv[1]
NIGHT = np.array([11, 21, 36.0])


def ramp(v, *stops):
    xs, ys = zip(*stops)
    return np.interp(v, xs, ys)


def cloud(rng, h, w, cells, stretch):
    a = np.zeros((h, w))
    for o in range(4):
        n = cells * 2**o
        g = Image.fromarray((rng.random((max(2, round(n * stretch * h / w)), n)) * 255).astype("uint8"))
        a += np.asarray(g.resize((w, h), Image.BICUBIC)).astype(float) / 255 / 2**o
    return (a - a.min()) / (a.max() - a.min())


def dawn(name, crowd, span, up, down, bend, px, logo, size, seed, words):
    """crowd: its width in units. span, up, down: how far the photo reaches around the top middle of the horizon. words: a box to keep clear of stars."""
    rng = np.random.default_rng(seed)
    s = px / span
    w, h = px, round((up + down) * s)
    x = (np.arange(w) / s - span / 2)[None, :]
    y = (np.arange(h) / s - up)[:, None]
    k = bend / (crowd / 2) ** 2
    d = y - k * x**2  # above the horizon is negative
    sky, land = np.maximum(-d, 0), np.maximum(d, 0)
    near = np.exp(-((x / (crowd * 0.42)) ** 2))
    core = np.exp(-((x / (crowd * 0.15)) ** 2))
    haze = 0.72 + 0.5 * cloud(rng, h, w, 7, 9)
    over = d <= 0
    a = np.zeros((h, w, 3)) + NIGHT
    for reach, colour, power in ((150, (18, 46, 66), 0.6), (52, (30, 88, 82), 0.62), (17, (78, 146, 108), 0.62), (5, (196, 200, 158), 0.6)):
        glow = np.where(over, np.exp(-sky / reach), np.exp(-land / (reach * 0.09))) * (0.16 + 0.84 * near) * power
        a += (glow * np.where(sky > 3, haze, 1))[..., None] * np.array(colour)
    warm = np.where(over, np.exp(-sky / 13), np.exp(-land / 1.4)) * core
    a += warm[..., None] * np.array([128, 74, 22])
    # The land: nearly black, with mist lying in it.
    mist = np.clip(cloud(rng, h, w, 12, 14) - 0.5, 0, 1) * np.exp(-land / 90) * near
    a = np.where(over[..., None], a, a * ramp(land, (0, 1), (10, 0.82), (60, 0.86), (200, 1))[..., None] + mist[..., None] * np.array([18, 40, 52]))

    lights = Image.new("RGB", (w, h))
    p = ImageDraw.Draw(lights)
    for _ in range(int(span * 0.07)):
        cx, depth = rng.uniform(-span / 2, span / 2), 6 + 110 * rng.random() ** 1.7
        for _ in range(rng.integers(3, 16)):
            lx = cx + rng.normal(0, 9 + depth * 0.13)
            ly = depth + rng.normal(0, 0.8 + depth * 0.035) + k * lx**2
            if ly - k * lx**2 < 4 or abs(lx) < crowd / 2 + 8:  # none behind the team
                continue
            X, Y, r = (lx + span / 2) * s, (ly + up) * s, rng.choice([0.6, 0.9, 1.3])
            b = rng.uniform(0.35, 0.95)
            p.ellipse((X - r, Y - r, X + r, Y + r), fill=tuple(int(c * b) for c in (255, 196, 120)))
    L = np.asarray(lights).astype(float)
    a += L * 0.8 + np.asarray(lights.filter(ImageFilter.GaussianBlur(3 * s))).astype(float) * 1.6

    stars = Image.new("L", (w, h))
    p = ImageDraw.Draw(stars)
    for _ in range(int(span * up / 700)):
        X, Y = rng.uniform(0, w), rng.uniform(0, h)
        if words[0] < X / s - span / 2 < words[2] and words[1] < Y / s - up < words[3]:
            continue
        r = rng.choice([0.55, 0.85, 1.35], p=[0.68, 0.26, 0.06]) * max(1, s * 0.75)
        p.ellipse((X - r, Y - r, X + r, Y + r), fill=int(rng.uniform(60, 215)))
    # Ours: two feet, a peak, and a crossbar with a green one in the middle.
    lx, ly = logo
    pts = [(lx - size * 0.42, ly + size), (lx - size * 0.2, ly + size * 0.42), (lx, ly), (lx + size * 0.2, ly + size * 0.42), (lx + size * 0.42, ly + size)]
    P = [((X + span / 2) * s, (Y + up) * s) for X, Y in pts]
    lines = Image.new("L", (w, h))
    ImageDraw.Draw(lines).line(P, fill=62, width=max(1, round(s * 0.7)))
    for X, Y in P:
        r = 1.5 * max(1, s * 0.8)
        p.ellipse((X - r, Y - r, X + r, Y + r), fill=245)
    S = np.asarray(stars.filter(ImageFilter.GaussianBlur(0.5))).astype(float) + np.asarray(lines).astype(float)
    a += (S * np.clip((sky - 26) / 90, 0, 1))[..., None] * np.array([0.92, 0.97, 1.0])
    gx, gy, r = (lx + span / 2) * s, (ly + size * 0.62 + up) * s, 2.6 * max(1, s * 0.9)
    gem = Image.new("RGB", (w, h))
    ImageDraw.Draw(gem).polygon([(gx, gy - r * 1.35), (gx + r, gy), (gx, gy + r * 1.35), (gx - r, gy)], fill=(120, 226, 180))
    a += np.asarray(gem).astype(float) + np.asarray(gem.filter(ImageFilter.GaussianBlur(4 * s))).astype(float) * 2

    v = (np.arange(h) / h)[:, None, None]
    fade = ramp(v, (0, 0), (0.22, 1), (up / (up + down) + 0.2 * down / (up + down), 1), (1, 0))
    side = ramp(np.abs(x) / (span / 2), (0, 1), (0.8, 1), (1, 0))[..., None]
    a = NIGHT + (a - NIGHT) * fade * side + rng.normal(0, 1.1, (h, w, 1)) * fade * side
    Image.fromarray(np.clip(a, 0, 255).astype("uint8")).save(f"{out}/{name}.webp", quality=80, method=6)


dawn("dawn", 1010, 1900, 420, 330, 52, 2400, (-15, -205), 74, 11, (-520, -210, -130, -40))
dawn("dawn-phone", 510, 600, 700, 330, 30, 1200, (175, -520), 56, 5, (-300, -440, 300, -340))
