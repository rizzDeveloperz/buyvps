#!/usr/bin/env python3
"""Patch public HTML pages for the modern redesign."""
import re
import sys

BASE = "/root/buyvps"

PAGES = [
    "index.html",
    "paket/index.html",
    "datacenter/index.html",
    "tentang/index.html",
    "faq/index.html",
    "kontak/index.html",
]

OLD_FONTS = (
    '<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600'
    "&family=Instrument+Serif:ital@0;1&family=Instrument+Sans:wght@400;500;600"
    '&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">'
)

NEW_FONTS = (
    '<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700;800;900'
    "&family=Instrument+Serif:ital@0;1"
    "&family=Plus+Jakarta+Sans:wght@400;500;600;700;800"
    "&family=JetBrains+Mono:wght@400;500;700&display=swap\" rel=\"stylesheet\">"
)

MARQUEE = """  <div class="marquee" id="marquee" aria-hidden="true"></div>

"""

BENTO = """    <section class="section" id="kenapa">
      <div class="container">
        <header class="section-head" data-reveal>
          <div>
            <p class="eyebrow"><span class="eyebrow-line" aria-hidden="true"></span>04 — Kenapa sini</p>
            <h2>Yang bikin<br><em>server terasa enak.</em></h2>
          </div>
          <p class="section-aside">Empat hal yang paling sering jadi alasan orang pindah ke sini — dan tetap bertahan.</p>
        </header>

        <div class="bento">
          <article class="bento__card bento__card--wide" data-reveal>
            <span class="bento__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l3 8 4-16 3 8h4"/></svg>
            </span>
            <h3>10 Gbps, unmetered</h3>
            <p>Jalur premium dengan bandwidth unmetered dan fair usage. Upload besar, streaming, dan traffic spike bukan masalah harian.</p>
          </article>

          <article class="bento__card" data-reveal style="--reveal-delay: 60ms">
            <span class="bento__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>
            </span>
            <h3>DDoS protection</h3>
            <p>Lapis proteksi enterprise aktif, jadi traffic membanjir tidak langsung menjatuhkan server.</p>
          </article>

          <article class="bento__card" data-reveal style="--reveal-delay: 120ms">
            <span class="bento__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="7" rx="2"/><rect x="2" y="13" width="20" height="7" rx="2"/><path d="M6 7.5h.01M6 16.5h.01"/></svg>
            </span>
            <h3>ECC + NVMe enterprise</h3>
            <p>RAM DDR4 ECC dan storage NVMe enterprise. Konsisten di bawah beban, bukan cuma di demo.</p>
          </article>

          <article class="bento__card bento__card--accent" data-reveal style="--reveal-delay: 180ms">
            <span class="bento__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 4 6v6c0 5 3.4 8.7 8 10 4.6-1.3 8-5 8-10V6z"/><path d="m9 12 2 2 4-4"/></svg>
            </span>
            <h3>Support 24/7</h3>
            <p>Tiket terbuka sepanjang waktu, diurus manusia — bukan bot yang cuma balas template.</p>
          </article>

          <article class="bento__card bento__card--wide" data-reveal style="--reveal-delay: 240ms">
            <span class="bento__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>
            </span>
            <h3>Aktif dalam hitungan menit</h3>
            <p>Tidak ada proses berbelit. Konsultasi, konfirmasi, aktivasi, detail akses langsung masuk ke Telegram kamu.</p>
          </article>
        </div>
      </div>
    </section>

"""


def patch(path, add_bento=False):
    full = f"{BASE}/{path}"
    with open(full, encoding="utf-8") as fh:
        html = fh.read()
    original = html

    # 1. fonts
    if OLD_FONTS in html:
        html = html.replace(OLD_FONTS, NEW_FONTS)
    else:
        print(f"  ! fonts pattern not found in {path}")

    # 2. theme color
    html = html.replace(
        '<meta name="theme-color" content="#0a0a0b">',
        '<meta name="theme-color" content="#08080c">',
    )

    # 3. cache bust stylesheet
    html = html.replace('/assets/css/styles.css?v=3', '/assets/css/styles.css?v=4')

    # 4. marquee right after </header>
    if 'id="marquee"' not in html:
        html = html.replace("  </header>\n", "  </header>\n\n" + MARQUEE, 1)

    # 5. ui.js before site.js
    if 'ui.js' not in html:
        html = html.replace(
            '<script src="/assets/js/site.js?v=3"></script>',
            '<script src="/assets/js/site.js?v=3"></script>\n  <script src="/assets/js/ui.js?v=4"></script>',
        )

    # 6. bento section on homepage (insert before the specs section)
    if add_bento and 'id="kenapa"' not in html:
        html = html.replace(
            '    <section class="section" id="spesifikasi">',
            BENTO + '    <section class="section" id="spesifikasi">',
            1,
        )

    if html != original:
        with open(full, "w", encoding="utf-8") as fh:
            fh.write(html)
        print(f"  ✓ {path}")
    else:
        print(f"  = {path} (no change)")


if __name__ == "__main__":
    for page in PAGES:
        patch(page, add_bento=(page == "index.html"))
