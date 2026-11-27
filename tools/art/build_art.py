"""Build shipped art from 2x upscaled masters.

Masters: tools/art/upscale.py (Real-ESRGAN realesr-animevideov3-x2, ncnn CPU) run on the
v11 images, written to a folder of <key>.png. Then:

    python3 tools/art/build_art.py /path/to/masters

- Outlaws and bosses: every frame on one 520x440 canvas, feet on a shared baseline,
  anchored at the feet so poses no longer grow, shrink or slide. Idle frame _1 reuses _0
  (the old _1 frames were off-model). Cattle Rustler and Card Sharp fire frames are
  mirrored to shoot at the hero; the Coyote is mirrored to face the hero.
- Hero looks keep their 600x420 canvas (2x of 300x210) so MUZ and the recolor bands hold.
- Icons: square 256x256, centered, stray specks removed. The saddlebag currency icon
  (crate) now uses the saddlebag art.
- Backgrounds: 1600x1200.
"""
import os
import sys

import numpy as np
from PIL import Image

SRC = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "assets", "img")
CW, CH, AX, BASE = 520, 440, 300, 436
CHARS = [f"e{i}" for i in range(5)] + [f"f{i}" for i in range(10)] + ["boss"] + [f"b{i}" for i in range(5)]
MIRROR_ALL = {"e3"}
MIRROR_FRAMES = {("e2", 2), ("e4", 2)}
ICONS = ["avatar", "bench", "cash", "crate", "crown", "dia", "i_badge", "i_bat", "i_dyn", "i_gloves", "i_hat", "i_pistol",
         "i_rifle", "i_shoes", "i_shotgun", "i_suit", "i_tommy", "i_watch", "n_case", "n_city", "n_fam", "n_fist", "n_shop", "n_town"]


def load(k):
    return Image.open(os.path.join(SRC, k + ".png")).convert("RGBA")


def save(im, k, q=86):
    im.save(os.path.join(OUT, k + ".webp"), "WEBP", quality=q, alpha_quality=92, method=6)


def feet_anchor(im):
    a = np.array(im)[..., 3] > 60
    ys, xs = np.where(a)
    top, bot = ys.min(), ys.max()
    band = a[bot - max(2, int((bot - top) * 0.08)):bot + 1]
    return float(np.where(band)[1].mean()), int(bot)


def place(im, anchor_x, bottom):
    c = Image.new("RGBA", (CW, CH))
    x, y = int(round(AX - anchor_x)), BASE - bottom
    c.alpha_composite(im, (max(0, x), max(0, y)), (max(0, -x), max(0, -y)))
    lost = (x < 0) or (y < 0) or (x + im.width > CW)
    return c, lost


def characters():
    for c in CHARS:
        frames = {}
        for f in range(5):
            im = load(f"{c}_{f}")
            if c in MIRROR_ALL or (c, f) in MIRROR_FRAMES:
                im = im.transpose(Image.FLIP_LEFT_RIGHT)
            frames[f] = im
        for f in (0, 2, 3):
            ax, bot = feet_anchor(frames[f])
            out, lost = place(frames[f], ax, bot)
            if lost:
                print("WARN clipped", c, f)
            save(out, f"{c}_{f}")
        d = frames[4]
        a = np.array(d)[..., 3] > 60
        ys, xs = np.where(a)
        out, lost = place(d, (xs.min() + xs.max()) / 2, int(ys.max()))
        save(out, f"{c}_4")
        base = load(c)
        if c in MIRROR_ALL:
            base = base.transpose(Image.FLIP_LEFT_RIGHT)
        save(base, c)


def hero():
    for w in ("pistol", "dual", "rifle", "shotgun", "lasso"):
        for f in (0, 2, 3):
            save(load(f"h{w}_{f}"), f"h{w}_{f}")
    save(load("hdeath"), "hdeath")
    for f in (0, 2, 3, 4):
        save(load(f"hero_{f}"), f"hero_{f}")
    save(load("hero"), "hero")


def despeckle(im, min_px=90):
    a = np.array(im)
    m = a[..., 3] > 30
    h, w = m.shape
    seen = np.zeros_like(m)
    for y0 in range(h):
        for x0 in range(w):
            if m[y0, x0] and not seen[y0, x0]:
                stack, comp = [(y0, x0)], []
                seen[y0, x0] = True
                while stack:
                    y, x = stack.pop()
                    comp.append((y, x))
                    for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                        if 0 <= yy < h and 0 <= xx < w and m[yy, xx] and not seen[yy, xx]:
                            seen[yy, xx] = True
                            stack.append((yy, xx))
                if len(comp) < min_px:
                    for y, x in comp:
                        a[y, x, 3] = 0
    return Image.fromarray(a)


def icon(k, src_key=None, size=256, pad=0.07):
    im = despeckle(load(src_key or k))
    bb = im.getbbox()
    im = im.crop(bb)
    inner = int(size * (1 - 2 * pad))
    s = min(inner / im.width, inner / im.height)
    im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    c = Image.new("RGBA", (size, size))
    c.alpha_composite(im, ((size - im.width) // 2, (size - im.height) // 2))
    save(c, k, q=90)


def icons():
    for k in ICONS:
        if k == "avatar":
            im = load(k)
            save(im.resize((192, round(192 * im.height / im.width)), Image.LANCZOS), k, q=90)
        elif k == "crate":
            icon(k, "n_case")
        else:
            icon(k)


def backgrounds():
    for k in ("bg", "bg0", "bg1", "bg2", "bg3", "bg4"):
        im = load(k).convert("RGB").resize((1600, 1200), Image.LANCZOS)
        im.save(os.path.join(OUT, k + ".webp"), "WEBP", quality=80, method=6)


if __name__ == "__main__":
    characters()
    hero()
    icons()
    backgrounds()
    print("ok")
