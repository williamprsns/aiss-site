"""The curve behind the team: William's photo of first light, bent so the horizon matches the rows.

python3 tools/dawn.py tools/photos/dawn.jpg public/hero

Units match the crowd's own drawing (see BEND in components/Agents.tsx). One constellation up there is ours.
The version drawn entirely in code is in git, at a9ff0b6.
"""
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

src, out = sys.argv[1:3]
NIGHT = np.array([11, 21, 36.0])
photo = Image.open(src).convert("RGB")
raw = np.asarray(photo).astype(float)
H, W = raw.shape[:2]

# Where the light meets the land, column by column, then the smooth curve through it.
grey = raw.mean(2)
fall = grey[:-6] - grey[6:]
fall[: H // 3] = 0
edge = fall[: int(H * 0.68)].argmax(0) + 3
cols = np.arange(W)
curve = np.polyfit(cols, edge, 2)
good = np.abs(edge - np.polyval(curve, cols)) < 12
curve = np.polyfit(cols[good], edge[good], 2)
mid = -curve[1] / (2 * curve[0])
top = np.polyval(curve, mid)
print(f"horizon peaks at {mid:.0f}, {top:.0f} of {W}x{H}; off by {np.abs(edge - np.polyval(curve, cols))[good].max():.1f}px at most")

# The same sky with its stars lifted out, for behind the words and for the phone.
bare = np.asarray(photo.filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(7))).astype(float)


def ramp(v, *stops):
    xs, ys = zip(*stops)
    return np.interp(v, xs, ys)


def sample(a, x, y):
    x, y = np.clip(x, 0, W - 1.001), np.clip(y, 0, H - 1.001)
    i, j = x.astype(int), y.astype(int)
    u, v = (x - i)[..., None], (y - j)[..., None]
    return (a[j, i] * (1 - u) + a[j, i + 1] * u) * (1 - v) + (a[j + 1, i] * (1 - u) + a[j + 1, i + 1] * u) * v


def dawn(name, crowd, span, up, down, bend, px, scale, thin, logo, size, words, own_stars):
    """crowd: its width in units. scale: photo pixels in one unit. thin: how much to slim the band of light. words: a box to keep clear of stars."""
    rng = np.random.default_rng(5)
    s = px / span
    w, h = px, round((up + down) * s)
    x = np.broadcast_to((np.arange(w) / s - span / 2)[None, :], (h, w))
    y = np.broadcast_to((np.arange(h) / s - up)[:, None], (h, w))
    d = y - bend / (crowd / 2) ** 2 * x**2
    X = mid + x * scale
    Y = np.polyval(curve, X) + d * scale * np.where(d < 0, thin, 1)
    a, clear = sample(raw, X, Y), sample(bare, X, Y)
    a += (clear - a) * np.clip((-d * thin * scale - 45) / 25, 0, 1)[..., None]  # past the light, a clean sky
    a = NIGHT + (a - NIGHT) * ramp(Y, (0, 0), (40, 0), (230, 1))[..., None]
    # The white-blue band becomes our cream, going to leaf green.
    lum = a.mean(2, keepdims=True)
    blue = np.clip((a[..., 2:] - a[..., :1]) / 90, 0, 1) * np.clip((lum - 60) / 90, 0, 1)
    a = a * (1 - 0.5 * blue) + lum * np.array([0.8, 1.06, 0.88]) * 0.5 * blue
    a *= ramp(lum[..., 0], (0, 1), (90, 0.92), (170, 0.9), (255, 0.98))[..., None]

    stars = Image.new("L", (w, h))
    p = ImageDraw.Draw(stars)
    for _ in range(own_stars):
        u, v = rng.uniform(-span / 2, span / 2), rng.uniform(-up, 0)
        r = rng.choice([0.9, 1.4, 2.1], p=[0.7, 0.25, 0.05]) * min(1, 0.36 * s + 0.28)
        if not -165 < v < -40 and not (words[0] < u < words[2] and words[1] < v < words[3]) and not (abs(u - logo[0]) < size * 0.6 and -6 < v - logo[1] < size + 6):
            q, t = (u + span / 2) * s, (v + up) * s
            p.ellipse((q - r, t - r, q + r, t + r), fill=int(rng.uniform(60, 215)))
    lx, ly = logo
    pts = [(lx - size * 0.42, ly + size), (lx - size * 0.2, ly + size * 0.42), (lx, ly), (lx + size * 0.2, ly + size * 0.42), (lx + size * 0.42, ly + size)]
    P = [((q + span / 2) * s, (t + up) * s) for q, t in pts]
    lines = Image.new("L", (w, h))
    ImageDraw.Draw(lines).line(P, fill=62, width=max(1, round(s * 0.7)))
    r = 1.5 * max(1, s * 0.8)
    for q, t in P:
        p.ellipse((q - r, t - r, q + r, t + r), fill=245)
    S = np.asarray(stars.filter(ImageFilter.GaussianBlur(0.5))).astype(float) + np.asarray(lines).astype(float)
    a += (S * np.clip((-d - 40) / 70, 0, 1))[..., None] * np.array([0.92, 0.97, 1.0])
    gx, gy, r = (lx + span / 2) * s, (ly + size * 0.62 + up) * s, 2.6 * max(1, s * 0.9)
    gem = Image.new("RGB", (w, h))
    ImageDraw.Draw(gem).polygon([(gx, gy - r * 1.35), (gx + r, gy), (gx, gy + r * 1.35), (gx - r, gy)], fill=(120, 226, 180))
    a += np.asarray(gem).astype(float) + np.asarray(gem.filter(ImageFilter.GaussianBlur(4 * s))).astype(float) * 2

    v = (np.arange(h) / h)[:, None, None]
    fade = ramp(v, (0, 0), (0.22, 1), (up / (up + down) + 0.25 * down / (up + down), 1), (1, 0))
    side = ramp(np.abs(x) / (span / 2), (0, 1), (0.8, 1), (1, 0))[..., None]
    a = NIGHT + (a - NIGHT + rng.normal(0, 1.1, (h, w, 1))) * fade * side
    Image.fromarray(np.clip(a, 0, 255).astype("uint8")).save(f"{out}/{name}.webp", quality=82, method=6)


dawn("dawn", 1010, 1900, 420, 330, 52, 2400, W / 1900, 1.9, (330, -300), 74, (-520, -400, -25, -40), 620)
dawn("dawn-phone", 510, 600, 700, 330, 30, 1200, 1.5, 1.15, (175, -520), 56, (-300, -440, 300, -340), 420)
