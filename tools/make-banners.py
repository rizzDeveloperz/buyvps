#!/usr/bin/env python3
"""Generate editorial poster banners for the FADIRA HOST hero carousel.

Flat 2-colour poster art in a wide 21:8 strip, no gradients/blur — deliberately
graphic so the carousel reads as designed artwork rather than generic hero filler.
"""
import os
import urllib.request

from PIL import Image, ImageDraw, ImageFont

OUT = "/root/buyvps/assets/img/banner"
FONT_PATH = "/tmp/Archivo.ttf"
FONT_URL = "https://github.com/google/fonts/raw/main/ofl/archivo/Archivo%5Bwdth%2Cwght%5D.ttf"

W, H = 2100, 800  # 21:8

PAPER = (244, 241, 234)
INK = (17, 17, 16)
RED = (212, 0, 39)
GREEN = (15, 61, 46)
CREAM = (244, 241, 234)


def ensure_font():
    if os.path.exists(FONT_PATH) and os.path.getsize(FONT_PATH) > 100_000:
        return
    os.makedirs(os.path.dirname(FONT_PATH), exist_ok=True)
    print(f"downloading font -> {FONT_PATH}")
    urllib.request.urlretrieve(FONT_URL, FONT_PATH)


def font(size, weight=900):
    f = ImageFont.truetype(FONT_PATH, size)
    try:
        f.set_variation_by_axes([weight, 100])  # wght, wdth
    except Exception:
        pass
    return f


def text_size(draw, txt, f):
    bbox = draw.textbbox((0, 0), txt, font=f)
    return bbox[2] - bbox[0], bbox[3] - bbox[1]


def put(draw, xy, txt, f, fill, anchor="la"):
    draw.text(xy, txt, font=f, fill=fill, anchor=anchor)


def fit(draw, txt, f, max_w, weight=900):
    """Shrink font until text fits max_w."""
    size = f.size
    while size > 10:
        w, _ = text_size(draw, txt, font(size, weight))
        if w <= max_w:
            break
        size -= 2
    return font(size, weight)


def frame(draw, inset=22, color=INK, width=3):
    draw.rectangle([inset, inset, W - inset, H - inset], outline=color, width=width)


# ---------------------------------------------------------------- banner 1
def banner_network():
    img = Image.new("RGB", (W, H), GREEN)
    d = ImageDraw.Draw(img)

    d.rectangle([0, 0, 80, H], fill=RED)
    d.rectangle([0, H - 110, W, H], fill=INK)

    f_cap = font(30, 600)
    put(d, (150, 96), "UNMETERED BANDWIDTH", f_cap, CREAM)
    put(d, (150, 138), "FAIR USAGE", f_cap, (150, 190, 175))

    # "10" dan "Gbps" satu baris, duduk di baseline yang sama
    f_big = fit(d, "10", font(430), 520)
    f_unit = font(150, 900)
    w10, _ = text_size(d, "10", f_big)
    baseline = 520

    put(d, (150, baseline), "10", f_big, CREAM, anchor="ls")
    put(d, (150 + w10 + 30, baseline), "Gbps", f_unit, CREAM, anchor="ls")

    # garis merah DI BAWAH angka, tidak memotong
    rule_y = baseline + 38
    rule_w = w10 + 30 + text_size(d, "Gbps", f_unit)[0]
    d.rectangle([150, rule_y, 150 + rule_w, rule_y + 11], fill=RED)

    # chip motif di kanan
    cx, cy, s = 1830, 330, 175
    d.rectangle([cx - s, cy - s, cx + s, cy + s], outline=(70, 110, 95), width=5)
    for i in range(-1, 2):
        d.line([cx - s + 28, cy + i * 70, cx + s - 28, cy + i * 70],
               fill=(70, 110, 95), width=3)
    d.rectangle([cx - s + 56, cy - s + 56, cx + s - 56, cy + s - 88],
                fill=(70, 110, 95))

    f_foot = font(38, 800)
    put(d, (150, H - 88), "FADIRA HOST", f_foot, CREAM)
    f_foot2 = font(26, 500)
    put(d, (150 + text_size(d, "FADIRA HOST", f_foot)[0] + 22, H - 82),
        "MONTRÉAL · CANADA", f_foot2, (170, 200, 190))

    frame(d, 22, (70, 110, 95), 3)
    return img


# ---------------------------------------------------------------- banner 2
def banner_cpu():
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)

    d.rectangle([0, 0, W, 92], fill=INK)
    f_cap = font(26, 700)
    put(d, (60, 32), "PROCESSOR", f_cap, CREAM)
    put(d, (W - 60, 32), "FADIRA HOST", f_cap, RED, anchor="ra")

    # motif chip di kanan
    cx, cy, s = 1855, 400, 180
    d.rectangle([cx - s, cy - s, cx + s, cy + s], outline=INK, width=5)
    for i in range(-1, 2):
        d.line([cx - s + 28, cy + i * 72, cx + s - 28, cy + i * 72], fill=INK, width=3)
    d.rectangle([cx - s + 58, cy - s + 58, cx + s - 58, cy + s - 88], fill=GREEN)

    f1 = fit(d, "AMD EPYC", font(250), 1560)
    put(d, (60, 210), "AMD EPYC", f1, INK)

    f2 = fit(d, "7551 / 7551P", font(250), 1560)
    put(d, (60, 440), "7551 / 7551P", f2, RED)

    d.line([60, 690, W - 60, 690], fill=INK, width=4)
    f3 = font(28, 600)
    put(d, (60, 714), "ENTERPRISE PROCESSING", f3, INK)
    return img


# ---------------------------------------------------------------- banner 3
def banner_ddos():
    img = Image.new("RGB", (W, H), RED)
    d = ImageDraw.Draw(img)

    d.ellipse([1560, -260, 2260, 440], fill=INK)
    d.ellipse([1780, 470, 2380, 1070], fill=(120, 0, 22))

    f_cap = font(28, 700)
    put(d, (60, 56), "PROTECTION", f_cap, CREAM)

    f1 = fit(d, "DDoS", font(300), 1300)
    put(d, (60, 150), "DDoS", f1, CREAM)

    f2 = fit(d, "PROTECTED", font(300), 1520)
    put(d, (60, 430), "PROTECTED", f2, CREAM)

    d.rectangle([60, 640, 540, 700], fill=INK)
    put(d, (84, 654), "24/7 MITIGATION", font(28, 800), CREAM)

    frame(d, 22, (255, 140, 155), 3)
    return img


# ---------------------------------------------------------------- banner 4
def banner_storage():
    img = Image.new("RGB", (W, H), INK)
    d = ImageDraw.Draw(img)

    # motif rack di kanan
    x0, y0 = 1560, 110
    for r in range(4):
        for c in range(3):
            x = x0 + c * 168
            y = y0 + r * 145
            d.rectangle([x, y, x + 144, y + 116], outline=(70, 70, 66), width=3)
            d.ellipse([x + 18, y + 50, x + 32, y + 64], fill=RED)
            d.ellipse([x + 46, y + 50, x + 60, y + 64], fill=(120, 120, 112))

    f_cap = font(28, 700)
    put(d, (60, 56), "MEMORY & STORAGE", f_cap, (140, 140, 132))

    f1 = fit(d, "NVMe", font(250), 1300)
    put(d, (60, 180), "NVMe", f1, CREAM)

    f2 = fit(d, "+ ECC", font(250), 1300)
    put(d, (60, 400), "+ ECC", f2, RED)

    d.line([60, 660, 1480, 660], fill=(70, 70, 66), width=3)
    f3 = font(28, 600)
    put(d, (60, 686), "ENTERPRISE NVMe SSD · DDR4 ECC", f3, (170, 170, 162))
    return img


BANNERS = [
    ("banner-1.jpg", banner_network),
    ("banner-2.jpg", banner_cpu),
    ("banner-3.jpg", banner_ddos),
    ("banner-4.jpg", banner_storage),
]


def main():
    ensure_font()
    os.makedirs(OUT, exist_ok=True)
    for name, fn in BANNERS:
        img = fn()
        path = os.path.join(OUT, name)
        img.save(path, "JPEG", quality=86, optimize=True, progressive=True)
        print(f"{name} OK ({os.path.getsize(path) // 1024} KB, {W}x{H})")


if __name__ == "__main__":
    main()
