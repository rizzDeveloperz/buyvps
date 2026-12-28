# Tools

Skrip pendukung repo `buyvps` (FADIRA HOST).

## `make-brand-assets.py`

Membuat ulang aset brand (favicon + ikon PWA + OG image) dengan wordmark
**FADIRA HOST** sebagai path SVG — bukan `<text>`, sehingga tampil identik di
semua browser tanpa bergantung font sistem.

```bash
pip install fonttools pillow
python3 tools/make-brand-assets.py
```

Output:

| File | Ukuran | Dipakai untuk |
|---|---|---|
| `assets/img/favicon.svg` | 256×64 | Favicon vector (path font) |
| `assets/img/favicon-32.png` | 32×32 | Favicon raster |
| `assets/img/apple-touch-icon.png` | 180×180 | iOS home screen |
| `assets/img/icon-192.png` | 192×192 | PWA manifest |
| `assets/img/icon-512.png` | 512×512 | PWA manifest |
| `assets/img/og-default.png` | 1200×630 | Preview link WhatsApp/Telegram/X |

Font Archivo (variable) otomatis diunduh ke `/tmp/Archivo.ttf` bila belum ada.

## `check-html.py`

Validasi struktur tag HTML semua halaman (tag balance, unclosed element).

```bash
python3 tools/check-html.py
```

## `patch-pages.py`

Helper yang dipakai saat redesign: menyuntik font baru, marquee, `ui.js`,
dan section bento ke semua halaman publik. Sudah dijalankan — script ini
tinggal dipakai bila ada halaman baru yang perlu setup serupa.

```bash
python3 tools/patch-pages.py
```

## `inspect-axes.py`

Utility kecil untuk melihat daftar axis pada variable font (dipakai saat
menelusuri bug variable-font ordering).

```bash
python3 tools/inspect-axes.py
```
