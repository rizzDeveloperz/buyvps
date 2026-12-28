#!/usr/bin/env python3
"""Generate FADIRA HOST wordmark assets (SVG path-based + PNG icons)."""
import os
import urllib.request

from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image, ImageDraw, ImageFont

OUT = "/root/buyvps/assets/img"
FONT_PATH = "/tmp/Archivo.ttf"
FONT_URL = "https://github.com/google/fonts/raw/main/ofl/archivo/Archivo%5Bwdth%2Cwght%5D.ttf"


def ensure_font():
    """Download Archivo variable font if not cached locally."""
    if os.path.exists(FONT_PATH) and os.path.getsize(FONT_PATH) > 100_000:
        return
    os.makedirs(os.path.dirname(FONT_PATH), exist_ok=True)
    print(f"downloading font -> {FONT_PATH}")
    urllib.request.urlretrieve(FONT_URL, FONT_PATH)

BG = (10, 10, 11)
AMBER = (245, 166, 35)
AMBER_BRIGHT = (255, 184, 77)
RED = (212, 0, 39)
INK = (237, 237, 233)


def load_font(weight=800, width=100):
    font = TTFont(FONT_PATH)
    loc = {}
    for axis in font["fvar"].axes:
        if axis.axisTag == "wght":
            loc["wght"] = weight
        elif axis.axisTag == "wdth":
            loc["wdth"] = width
    return instantiateVariableFont(font, loc, inplace=True, updateFontNames=False)


def measure(font, text, size):
    """Advance width of text in output units."""
    upem = font["head"].unitsPerEm
    scale = size / upem
    gs = font.getGlyphSet()
    cmap = font.getBestCmap()
    total = 0
    for ch in text:
        gname = cmap.get(ord(ch))
        if gname:
            total += gs[gname].width * scale
    return total


def text_to_path(font, text, size, x, baseline):
    """SVG path for text with baseline at `baseline`, left edge at `x`."""
    upem = font["head"].unitsPerEm
    scale = size / upem
    gs = font.getGlyphSet()
    cmap = font.getBestCmap()
    pen = SVGPathPen(gs)
    x_cursor = x
    for ch in text:
        gname = cmap.get(ord(ch))
        if gname is None:
            x_cursor += size * 0.3
            continue
        glyph = gs[gname]
        # scale to output units + flip Y (font is Y-up, SVG is Y-down)
        tpen = TransformPen(pen, (scale, 0, 0, -scale, x_cursor, baseline))
        glyph.draw(tpen)
        x_cursor += glyph.width * scale
    return pen.getCommands()


def svg_wordmark(width=256, height=64, text="FADIRA HOST", size=27, fill="#f5a623"):
    font = load_font(weight=800, width=100)
    text_w = measure(font, text, size)
    start_x = (width - text_w) / 2
    baseline = height / 2 + size * 0.35
    d = text_to_path(font, text, size, start_x, baseline)
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" '
        f'role="img" aria-label="FADIRA HOST">\n'
        f'  <title>FADIRA HOST</title>\n'
        f'  <rect width="{width}" height="{height}" rx="14" fill="#0a0a0b"/>\n'
        f'  <path d="{d}" fill="{fill}"/>\n'
        f'</svg>\n'
    )


def pil_font(size, weight=800):
    """Archivo variable font. Axis order is [wght, wdth]."""
    f = ImageFont.truetype(FONT_PATH, size)
    try:
        f.set_variation_by_axes([weight, 100])  # wght, wdth
    except Exception:
        try:
            f.set_variation_by_name("ExtraBold")
        except Exception:
            pass
    return f


def fit_font(draw, txt, max_width, start_size, weight=800):
    """Return a font whose rendered width fits max_width."""
    size = max(6, int(start_size))
    font = pil_font(size, weight)
    while size > 6:
        bbox = draw.textbbox((0, 0), txt, font=font)
        if (bbox[2] - bbox[0]) <= max_width:
            break
        size -= 1
        font = pil_font(size, weight)
    return font


def png_wordmark(size, main="FADIRA", sub="HOST"):
    img = Image.new("RGBA", (size, size), BG + (255,))
    d = ImageDraw.Draw(img)

    pad = max(4, int(size * 0.08))
    avail = size - pad * 2

    f_main = fit_font(d, main, avail, size * 0.36, weight=800)
    f_sub = fit_font(d, sub, avail, size * 0.22, weight=500)

    def draw_centered(txt, font, top, fill):
        bbox = d.textbbox((0, 0), txt, font=font)
        w = bbox[2] - bbox[0]
        h = bbox[3] - bbox[1]
        d.text(((size - w) / 2 - bbox[0], top - bbox[1]), txt, font=font, fill=fill)
        return h

    main_h = draw_centered(main, f_main, size * 0.24, AMBER_BRIGHT + (255,))
    draw_centered(sub, f_sub, size * 0.24 + main_h + size * 0.04, INK + (255,))

    bar_h = max(2, size // 28)
    d.rectangle([0, size - bar_h, size, size], fill=RED + (255,))
    return img


def make_og():
    w, h = 1200, 630
    img = Image.new("RGBA", (w, h), BG + (255,))
    for cx, cy, r, col in [(1010, 60, 380, AMBER), (120, 600, 340, RED), (620, 120, 260, (90, 90, 220))]:
        for i in range(r, 0, -8):
            a = int(80 * (1 - i / r))
            layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
            ImageDraw.Draw(layer).ellipse(
                [cx - i, cy - i, cx + i, cy + i], fill=col + (a,)
            )
            img = Image.alpha_composite(img, layer)
    d = ImageDraw.Draw(img)
    f1 = pil_font(128, weight=800)
    f2 = pil_font(46, weight=500)
    f3 = pil_font(28, weight=500)
    d.text((80, 186), "FADIRA HOST", font=f1, fill=AMBER_BRIGHT)
    d.text((84, 348), "Premium VPS di Montreal", font=f2, fill=INK)
    d.text((84, 424), "10 Gbps  ·  AMD EPYC  ·  DDR4 ECC  ·  NVMe  ·  DDoS", font=f3, fill=(161, 161, 155))
    d.rectangle([80, 500, 320, 508], fill=RED)
    d.text((84, 534), "buyvps.vercel.app", font=f3, fill=(138, 138, 131))
    img.convert("RGB").save(os.path.join(OUT, "og-default.png"))
    print("og-default.png OK (1200x630)")


def main():
    os.makedirs(OUT, exist_ok=True)
    ensure_font()

    with open(os.path.join(OUT, "favicon.svg"), "w") as fh:
        fh.write(svg_wordmark())
    print("favicon.svg OK")

    for size, name in [
        (32, "favicon-32.png"),
        (180, "apple-touch-icon.png"),
        (192, "icon-192.png"),
        (512, "icon-512.png"),
    ]:
        png_wordmark(size).save(os.path.join(OUT, name))
        print(f"{name} OK ({size}x{size})")

    make_og()


if __name__ == "__main__":
    main()
