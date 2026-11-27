"""Real-ESRGAN (ncnn, CPU) upscaler for RGBA game art.

python3 upscale.py MODEL SCALE OUT_SCALE in.webp out.png
  MODEL: realesrgan-x4plus-anime | realesr-animevideov3-x2 ...
  SCALE: the model's native scale; OUT_SCALE: final size factor (Lanczos resample)
Transparent areas are colour-bled before upscaling so edges get no dark halo;
alpha is upscaled with the same model, then cleaned.
"""
import sys

import ncnn
import numpy as np
from PIL import Image, ImageFilter

MODELS = "/home/claude/esr/esrzip/models/"


def load(model):
    net = ncnn.Net()
    net.opt.use_vulkan_compute = False
    net.opt.num_threads = 2
    net.load_param(MODELS + model + ".param")
    net.load_model(MODELS + model + ".bin")
    return net


def run(net, rgb):
    """rgb float32 HxWx3 in 0..1 -> upscaled HxWx3."""
    h, w, _ = rgb.shape
    chw = np.ascontiguousarray(rgb.transpose(2, 0, 1), dtype=np.float32)
    m = ncnn.Mat(chw).clone()
    ex = net.create_extractor()
    ex.input("data", m)
    _, out = ex.extract("output")
    return np.array(out).copy().transpose(1, 2, 0)


def tiled(net, rgb, scale, tile=192, pad=12):
    h, w, _ = rgb.shape
    out = np.zeros((h * scale, w * scale, 3), np.float32)
    for y in range(0, h, tile):
        for x in range(0, w, tile):
            y0, x0 = max(0, y - pad), max(0, x - pad)
            y1, x1 = min(h, y + tile + pad), min(w, x + tile + pad)
            o = run(net, rgb[y0:y1, x0:x1])
            ty, tx = (y - y0) * scale, (x - x0) * scale
            th, tw = min(tile, h - y) * scale, min(tile, w - x) * scale
            out[y * scale:y * scale + th, x * scale:x * scale + tw] = o[ty:ty + th, tx:tx + tw]
    return out


def bleed(rgba):
    """Fill transparent pixels with nearby opaque colours (prevents dark fringes)."""
    a = rgba[..., 3]
    rgb = rgba[..., :3].astype(np.float32)
    known = a > 8
    if known.all() or not known.any():
        return rgb
    filled = rgb * known[..., None]
    weight = known.astype(np.float32)
    acc, wacc = filled.copy(), weight.copy()
    img_f, img_w = Image.fromarray(np.uint8(filled)), None
    for r in (2, 4, 8, 16, 32, 64):
        k = ImageFilter.BoxBlur(r)
        fb = np.stack([np.array(Image.fromarray(np.uint8(np.clip(filled[..., c], 0, 255))).filter(k), np.float32) for c in range(3)], -1)
        wb = np.array(Image.fromarray(np.uint8(weight * 255)).filter(k), np.float32) / 255
        need = (wacc < 0.5) & (wb > 0.01)
        acc[need] = fb[need] / wb[need][..., None]
        wacc[need] = 1
    out = np.where(known[..., None], rgb, acc)
    return out


def upscale(model, scale, out_scale, src, dst):
    net = load(model)
    im = Image.open(src).convert("RGBA")
    arr = np.array(im)
    has_alpha = (arr[..., 3] < 255).any()
    rgb = (bleed(arr) if has_alpha else arr[..., :3].astype(np.float32)) / 255.0
    up = np.clip(tiled(net, rgb.astype(np.float32), scale), 0, 1)
    W, H = round(im.width * out_scale), round(im.height * out_scale)
    rgb_img = Image.fromarray(np.uint8(up * 255 + 0.5))
    if rgb_img.size != (W, H):
        rgb_img = rgb_img.resize((W, H), Image.LANCZOS)
    if has_alpha:
        a = arr[..., 3:4].repeat(3, -1).astype(np.float32) / 255.0
        ua = np.clip(tiled(net, a, scale), 0, 1).mean(-1)
        a_img = Image.fromarray(np.uint8(ua * 255 + 0.5))
        if a_img.size != (W, H):
            a_img = a_img.resize((W, H), Image.LANCZOS)
        av = np.array(a_img).astype(np.float32)
        av = np.clip((av - 10) * 255 / 235, 0, 255)  # crush faint haze to 0
        out = Image.merge("RGBA", (*rgb_img.split(), Image.fromarray(np.uint8(av))))
    else:
        out = rgb_img
    out.save(dst)


if __name__ == "__main__":
    upscale(sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), sys.argv[4], sys.argv[5])
