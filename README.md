# FADIRA HOST — Premium VPS

Landing page + admin panel untuk **FADIRA HOST**, deploy statis ke GitHub → Vercel, dengan data VPS dan setelan situs disimpan di Google Spreadsheet dan dibaca lewat Google Apps Script Web App.

- Situs: `index.html` (statis, tanpa build)
- Admin: `/admin`
- API: `Code.gs` (Google Apps Script)
- Animasi: `assets/js/motion.js` (kinetic headline, parallax hero, orbital decor, pointer tilt, scroll choreography; tanpa library)
- UI layer: `assets/js/ui.js` (marquee, promo rail, mobile CTA, back-to-top)
- Paket: pencari paket di `/paket` memakai budget bulanan dan tag kecocokan dari katalog
- Data publik: cache lokal untuk render cepat; data tersimpan tetap tampil jika API gagal, dengan peringatan harga/ketersediaan
- Auto-setup: `Code.gs` membuat sheet/header/defaults/kredensial di request pertama (lihat bagian 3)
- Tidak ada `.env`, tidak ada kredensial di frontend.

---

## 0. Design system (redesign 2026-12)

Situs publik memakai design system baru di `assets/css/styles.css`:

- **Gradient mesh + grain** di background, glass surface, kartu rounded, glow amber→violet.
- **Font**: Archivo (display, weight sampai 900) + Plus Jakarta Sans (body) + Instrument Serif italic untuk aksen + JetBrains Mono (label).
- **Promo rail**: strip vertikal di sisi kanan yang slide otomatis (gaya marketplace). Hover expands jadi kartu paket lengkap. Di bawah 1280px rail disembunyikan dan digantikan **mobile sticky CTA**.
- **Marquee ticker** di bawah header berisi claim infrastruktur (10 Gbps, ECC, NVMe, DDoS, dst).
- **Bento grid** "Kenapa sini" di homepage, plus scroll reveal, back-to-top, dan grain overlay.
- **Pencari paket** di `/paket`: rekomendasi berdasarkan kebutuhan/tag katalog dan batas budget bulanan, dengan tautan langsung ke detail atau konsultasi.
- **Ketahanan data**: katalog tersimpan dirender langsung lalu diperbarui dari API; jika API gagal, data terakhir tetap terbaca dengan peringatan agar harga/ketersediaan dikonfirmasi.
- **Favicon/ikon**: wordmark **FADIRA HOST** dibuat sebagai path SVG (font-independent) + PNG 32/180/192/512 + OG image 1200×630.
- Halaman `/admin` sengaja memakai `assets/css/admin.css` (CSS lama, terisolasi) agar panel admin tidak ikut berubah.

Tidak ada dependensi runtime baru: semua murni HTML/CSS/JS.

---

## 1. Struktur file

```
.
├── index.html                  # landing page
├── config.js                   # URL Web App Apps Script (satu nilai statik/publik)
├── assets/
│   ├── css/styles.css          # design system situs publik
│   ├── css/admin.css           # style panel /admin (terisolasi dari redesign)
│   ├── img/                    # favicon wordmark FADIRA HOST + ikon PWA + OG image
│   └── js/
│       ├── site.js             # fetch data, render paket/FAQ, CTA Telegram
│       ├── admin.js            # login, kelola paket, ubah setelan
│       ├── motion.js           # scroll reveal + progress bar
│       └── ui.js               # marquee, promo rail, mobile CTA, back-to-top
├── admin/
│   └── index.html              # /admin
├── Code.gs                     # API Google Apps Script
└── README.md
```

Tidak ada build step. Semua file di root/`admin/` langsung bisa dilayani Vercel.

---

## 2. Prasyarat

- Akun Google (untuk Spreadsheet + Apps Script)
- Akun GitHub dan Vercel
- Perangkat/laptop untuk deploy (tidak perlu Node.js karena tidak ada build)

---

## 3. Siapkan Google Spreadsheet (boleh dikosongkan)

1. Buat Spreadsheet baru: **FADIRA HOST VPS**.
2. **Tidak perlu membuat sheet atau header manual.** Setiap request pertama (`?action=site` atau login admin) memicu auto-setup di `Code.gs`:
   - membuat sheet `Paket`, `Setelan`, `Pesan` kalau belum ada;
   - menambahkan kolom header yang hilang di baris 1;
   - mengisi 3 paket default + key setelan default kalau sheet kosong;
   - membuat `admin_username` (`rfn`) dan `admin_password` acak kalau kosong, lalu mencantumkannya di log execution.
3. Setelah deploy dan buka situs sekali, buka **Executions** di editor Apps Script (menu **View > Executions** / log) dan cari password acak. Login `/admin` dengan `rfn` + password itu, lalu ganti password di sheet `Setelan` (lihat bagian 8).
4. Kalau kamu mau isi manual lebih dulu, lihat 3.1/3.2. Data lama tidak ditimpa: hanya header yang hilang yang ditambahkan, dan sheet yang sudah berisi data tidak di-seed ulang.

Penting:

- Sheet yang sudah ada harus punya header di **baris 1** dengan nama yang dikenali (`id`, `nama`, `harga`, `badge`, `fitur`, `urutan`, `aktif`, `key`, `value`, `timestamp`, `nama`, `telegram`, `paket`, `pesan`). Auto-setup menambahkan kolom yang hilang, bukan menebak isi.
- Script harus **terikat (bound)** ke spreadsheet; kalau standalone, `getActiveSpreadsheet()` null dan auto-setup gagal (lihat catatan di bagian 4).
- Sheet `Pesan` sengaja disediakan untuk log form di masa depan; tidak ada form yang memakainya di versi ini.

### 3.1 Isi sheet `Paket` (opsional)

Contoh data opsional (baris 2–4). Kalau sheet kosong, auto-setup sudah mengisi data serupa; isi manual hanya kalau ingin mengubah default. `fitur` digabung dengan pipe `|`, tidak ada pipe di dalam teks fitur.

| id | nama | harga | badge | fitur | urutan | aktif |
|---|---|---|---|---|---|---|
| `beginner` | Beginner | 40000 |  | `2 GB DDR4 ECC RAM\|1 AMD EPYC 7551 or 7551P vCPU\|20 GB Enterprise NVMe SSD\|10 Gbps Premium Network\|Unmetered Bandwidth (Fair Usage)\|IPv4 Public\|Montréal, Canada Datacenter\|Enterprise DDoS Protection\|24/7 Ticket Support` | 1 | TRUE |
| `medium` | Medium | 60000 |  | `4 GB DDR4 ECC RAM\|2 AMD EPYC 7551 or 7551P vCPU\|40 GB Enterprise NVMe SSD\|10 Gbps Premium Network\|Unmetered Bandwidth (Fair Usage)\|IPv4 Public\|Montréal, Canada Datacenter\|Enterprise DDoS Protection\|24/7 Ticket Support` | 2 | TRUE |
| `developer` | Developer | 75000 |  | `8 GB DDR4 ECC RAM\|4 AMD EPYC 7551 or 7551P vCPU\|80 GB Enterprise NVMe SSD\|10 Gbps Premium Network\|Unmetered Bandwidth (Fair Usage)\|IPv4 Public\|Montréal, Canada Datacenter\|Enterprise DDoS Protection\|24/7 Ticket Support` | 3 | TRUE |

Catatan:

- `harga` disimpan angka (`40000`), frontend memformat jadi `Rp 40.000`.
- `aktif` menerima `TRUE/FALSE`, `true/false`, `1/0`.
- `urutan` menentukan urutan kartu.
- Baris dengan `aktif=FALSE` tidak tampil di situs, tapi masih bisa diedit di admin.

### 3.2 Isi sheet `Setelan` (opsional)

| key | value |
|---|---|
| `site_name` | `FADIRA HOST` |
| `site_tagline` | `Premium VPS, harga manusiawi.` |
| `telegram_url` | `https://t.me/seiiz_1` |
| `telegram_label` | `Chat Telegram` |
| `admin_username` | *isi username admin Anda* |
| `admin_password` | *isi password admin Anda* |
| `hero_headline` | `Server Anda, siap dalam hitungan menit.` |
| `hero_subheadline` | `VPS di Montréal dengan SSD enterprise, jalur 10 Gbps, dan DDoS protection — tanpa ribet, tanpa negosiasi panjang.` |
| `faq_json` | `[{"q":"Apakah VPS aktif setelah pembayaran?","a":"Setelah pembayaran dan konfirmasi selesai, tim mengirim detail akses ke Telegram."},{"q":"Metode pembayaran apa yang diterima?","a":"Transfer bank, e-wallet, dan kripto. Detail pembayaran dikirim setelah konsultasi."},{"q":"Apakah bisa pilih datacenter lain?","a":"Paket standar memakai Montréal, Canada. Permintaan lain dikonsultasikan dulu."},{"q":"Apakah paket bisa diubah?","a":"Bisa, sesuaikan kebutuhan melalui konsultasi."},{"q":"Apa yang termasuk dukungan?","a":"Tiket 24/7 untuk semua paket."}]` |
| `footer_note` | `Infrastruktur profesional untuk produksi, pengembangan, dan proyek personal.` |

Aturan:

- `faq_json` harus JSON array valid: `[{"q":"...","a":"..."}, ...]`.
- `admin_username` dan `admin_password` **tidak wajib** diisi manual: kalau kosong, auto-setup membuat `rfn` + password acak dan mencantumkannya di log execution. Kalau sudah terisi, nilai tersebut dipakai dan tidak ditimpa.
- Hanya `admin_username`/`admin_password` yang disaring dari respons publik. Key lain di `Setelan` ikut dikirim ke siapa pun yang memakai URL web app. Jangan simpan rahasia di key lain; sheet-nya terlindungi akses Google, tetapi API-nya publik.
- `apps_script_url` sengaja tidak dipakai: frontend butuh URL untuk membaca sheet, jadi URL tidak bisa berasal dari sheet (circular). Itu satu-satunya nilai statik di repo, dan memang publik.

---

## 4. Deploy Apps Script sebagai Web App

1. Buka spreadsheet → **Extensions > Apps Script**.
2. Ganti isi `Code.gs` dengan isi file `Code.gs` di repo ini.
3. Simpan (`Ctrl/Cmd + S`).
4. Klik **Deploy > New deployment**.
5. Klik ikon pengaturan (kode deployment):
   - **Type**: Web app
   - **Description**: `FADIRA HOST API`
   - **Execute as**: `Me`
   - **Who has access**: `Anyone` (even anonymous)
6. **Deploy**, lalu izinkan permission yang diminta.
7. Salin URL yang berakhir dengan `/exec`, misalnya:
   `https://script.google.com/macros/s/AKfy.../exec`

   Jangan pakai URL `/dev`.

8. Isi URL tersebut di `config.js`:

```js
window.RIZZ_CELL_CONFIG = {
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfy.../exec"
};
```

9. Commit dan push.

**Auto-setup pertama:** request pertama ke `?action=site` atau login admin akan membuat sheet/header/defaults/kredensial kalau belum ada (lihat bagian 3). Kalau spreadsheet baru saja dibuat, buka situs sekali, lalu cek **Executions** untuk password admin acak.

**Setelah `Code.gs` diubah:** `Deploy > Manage deployments > ikon pensil > New version > Deploy`. URL deployment tetap sama (kalau Anda mengubah deployment yang sama). Kalau membuat deployment baru, URL berubah dan `config.js` harus diperbarui.

Catatan:

- Script harus **terikat (bound)** ke spreadsheet, bukan standalone, supaya `getActiveSpreadsheet()` berfungsi. Jika memakai standalone, ganti dengan `SpreadsheetApp.openById("...")` dan simpan spreadsheet ID di konstanta script (bukan di frontend).
- Auto-setup hanya berjalan di server (Apps Script), bukan di browser. Kalau spreadsheet tidak punya izin baca/tulis atau script tidak terikat, request pertama gagal dan frontend jatuh ke data default; cek **Executions** untuk error.
- Perubahan sheet langsung terlihat saat halaman dimuat ulang. Frontend memakai `cache: "no-store"`.
- Apps Script punya kuota waktu/kuota kombinasi. Untuk katalog paket seperti ini sangat cukup; jangan dipakai untuk traffic sangat besar.

---

## 5. Deploy ke Vercel

1. Push repo ke GitHub (jangan lupa `.gitignore` untuk `.DS_Store`; tidak ada `.env`).
2. Vercel → **Add New > Project** → import repository GitHub.
3. Konfigurasi:
   - **Framework Preset**: `Other` (statis)
   - **Build Command**: kosong
   - **Output Directory**: `.` atau biarkan default
   - **Root Directory**: `./`
   - **Environment Variables**: **tidak ada** (intinya tidak memakai env)
4. **Deploy**. Situs muncul di `https://<nama-project>.vercel.app`.
5. Kalau domain `buyvps.vercel.app` diinginkan, atur **Settings > Domains** dengan nama project/domain tersebut (Vercel memberi subdomain `*.vercel.app` berdasarkan nama project).
6. `/admin` langsung tersedia di `https://<domain>/admin` (file `admin/index.html`).

`vercel.json` **tidak diperlukan** untuk site statis ini. Jangan menambahkan build step Next.js/whatever — ini murni statis. Kalau Anda tetap ingin menambahkan `vercel.json`, cukup untuk opsi lain, bukan untuk deploy dasar.

### Contoh perintah push

```bash
cd buyvps
git init
git add .
git commit -m "Initial FADIRA HOST site"
git branch -M main
git remote add origin https://github.com/<username>/<repo>.git
git push -u origin main
```

Lalu import repo tersebut di Vercel.

---

## 6. Preview lokal (opsional)

```bash
cd buyvps
python3 -m http.server 8080
```

Buka `http://localhost:8080/`. Kalau `config.js` masih kosong, situs memakai data default dan admin menampilkan perintah untuk mengisi URL Apps Script — ini normal.

### 6.1 Animasi, scroll reveal & progress bar

- `assets/js/motion.js` menangani animasi; tidak ada library tambahan.
- Hero dan elemen awal muncul saat load; kartu paket, daftar FAQ, toolbar admin, dan form paket muncul saat masuk viewport (scroll reveal 24px, durasi 0.75s, stagger 60–70ms).
- Progress bar amber di atas halaman menampilkan posisi scroll. Hover plan/nav dan toast punya micro-interaksi halus.
- Semua mengikuti `prefers-reduced-motion: reduce`: animasi dimatikan dan konten langsung tampil.
- Progressive enhancement: kalau JS mati, kelas `motion-ready` tidak dipasang dan konten tetap terlihat. Kalau `motion.js` gagal dimuat, fallback inline menampilkan semua konten setelah 4 detik — konten tidak pernah tertahan permanen.
- Animasi berjalan murni di sisi klien; tidak ada request/data tambahan.

---

## 7. API

Base URL: URL Web App `/exec`.

Semua respons: `{ "ok": true, "data": ... }` atau `{ "ok": false, "error": "..." }`.

### Publik (GET)

| Endpoint | Response |
|---|---|
| `GET <url>?action=site` | `{ setelan: {...}, paket: [...], faq: [...] }` — `setelan` publik tanpa `admin_username`/`admin_password` |
| `GET <url>?action=paket` | `{ data: [paket aktif] }` |

### Admin (POST)

Kirim body JSON dengan `Content-Type: text/plain;charset=utf-8` (bukan `application/json`, agar tidak memicu preflight CORS).

```json
{ "action": "login", "username": "...", "password": "..." }
```

Respons login:

```json
{ "ok": true, "data": { "token": "...", "expires_in": 3600 } }
```

Lalu sertakan `token` di body operasi:

| action | Body | Fungsi |
|---|---|---|
| `login` | `username`, `password` | Verifikasi ke sheet `Setelan`, ambil token |
| `list-paket` | `token` | Semua paket, termasuk nonaktif |
| `update-paket` | `token`, `id`, `nama`, `harga`, `badge`, `fitur`, `urutan`, `aktif` | Update satu paket (field yang dikirim yang berubah) |
| `toggle-paket` | `token`, `id`, `aktif` | Aktif/nonaktif paket |
| `update-setelan` | `token`, `key`, `value` | Update satu key di sheet `Setelan` |

Token: SHA-256 hash `username|password|timestamp`, disimpan di CacheService selama 1 jam. Ganti password membuat token lama otomatis tidak valid. Login dibatasi 8 percobaan per 10 menit per username.

---

## 7. Alur admin (`/admin`)

1. Buka `/admin`, masuk username/password. Keduanya diverifikasi Apps Script lewat sheet `Setelan` — tidak ada kredensial di JavaScript.
2. Token disimpan di `sessionStorage` (hilang saat tab/klik close, bukan localStorage).
3. Tab **Paket**: edit nama, harga, badge, fitur, urutan, status aktif; tombol simpan per baris; toggle aktif/nonaktif.
4. Tab **Setelan**: ubah site name, tagline, URL Telegram, label, hero headline/subheadline, footer note, dan FAQ JSON. Validasi `faq_json` sebelum simpan.
5. Logout menghapus token dari `sessionStorage`.

Jika `APPS_SCRIPT_URL` belum diisi, admin menampilkan error konfigurasi — situs landing tetap menampilkan data default agar tidak kosong.

---

## 8. Keamanan & catatan penting

- **Web App "Anyone" memang publik.** Siapa pun yang punya URL bisa memanggil API, termasuk mencoba login. Mitigasi yang dipasang: pembatasan percobaan login dan token singkat. Ini bukan pengganti autentikasi yang kuat seperti Google Identity. Untuk kebutuhan produksi yang lebih ketat, ganti backend dengan service yang punya rate limiting/session server-side.
- **Hanya dua key yang disaring.** `action=site` menyembunyikan `admin_username` dan `admin_password`; key lain di sheet `Setelan` ikut dikirim ke publik. Jangan simpan rahasia di key lain.
- **Jangan commit secret.** Repo tidak berisi username/password admin. Kredensial hanya di sheet `Setelan`.
- **Token di `sessionStorage`** rentan XSS. Proyek ini tidak memuat tag manager/analytics/pihak ketiga; jangan menambahkan script pihak ketiga sembarangan di HTML.
- **CORS:** Apps Script menanganinya untuk request sederhana; frontend memakai POST `text/plain` untuk menghindari preflight. Jangan ganti jadi `application/json` tanpa menangani preflight — itu akan gagal di browser. Class `TextOutput` Apps Script tidak punya `setHeader`, jadi header CORS manual tidak dipaksakan.
- **Google Sheets = database kecil.** Cocok untuk katalog/setelan; bukan untuk transaksi/berat besar. Untuk scale, pindahkan ke database proper dan pertahankan API yang sama.
- **Tanpa integrasi pembayaran.** CTA mengarah ke Telegram; pembayaran/pesanan dikonfirmasi manual. Kalau nanti perlu checkout, tambahkan backend/payment gateway dan jangan simpan data kartu di sheet.
- **Rotasi kredensial:** kalau password dibuat otomatis, ganti `admin_password` di sheet `Setelan` (dan `admin_username` bila perlu), lalu login ulang. Token lama langsung mati. Password acak hanya tercantum di log execution sekali; jangan bagikan log. Beralih ke password manager.
- Aktifkan 2FA di akun Google yang memegang spreadsheet/script.

---

## 9. Troubleshooting

| Gejala | Cek |
|---|---|
| Situs memakai data default, tidak ada error terlihat | Buka console browser. `APPS_SCRIPT_URL` kosong/salah, URL `/dev` bukan `/exec`, deployment belum active, atau akses web app bukan "Anyone". |
| Admin: "APPS_SCRIPT_URL kosong di config.js" | Isi `config.js` di root; untuk `/admin` file yang dibaca adalah `../config.js`. |
| Login: "Kredensial tidak valid" | Cek nama sheet `Setelan`, header `key`/`value`, dan nilai `admin_username`/`admin_password` (spasi/minus). |
| Login: "Terlalu banyak percobaan" | Tunggu ~10 menit (CacheService). |
| Admin: "Token tidak valid atau kedaluwarsa" | Login ulang (token 1 jam). |
| "Sheet 'Paket' tidak ditemukan" | Nama sheet harus persis `Paket` (huruf besar/kecil sheet di Google Sheets signifikan untuk `getSheetByName`). Dengan auto-setup, sheet biasanya dibuat otomatis; kalau tetap error, cek izin script/spreadsheet dan **Executions**. |
| Auto-setup tidak jalan / sheet tetap kosong | Pastikan script terikat (bukan standalone), punya izin baca/tulis spreadsheet, dan lihat **Executions** untuk error. Request pertama bisa memakan beberapa detik untuk membuat sheet. |
| Kredensial admin acak | Cari log `FADIRA HOST SETUP: kredensial admin dibuat otomatis` di **Executions**; username default `rfn`. Ganti password setelah login pertama. |
| Konten tampak tertahan saat scroll | Pastikan `motion.js` dimuat (Network tab) dan JS aktif; fallback inline membuka semua konten setelah 4 detik. Cek juga `prefers-reduced-motion` tidak teraktivasi secara tak sengaja. |
| Perubahan tidak muncul di situs | Unload/hard reload; pastikan Code.gs di-deploy sebagai **New version**; cek URL `/exec` masih deployment yang sama. |
| CORS/preflight error | Pastikan request POST memakai `text/plain` (frontend sudah). Jangan tambah header `Content-Type: application/json` manual. |
| `/admin` 404 | Pastikan `admin/index.html` ada di repo dan root deployment benar. |

---

## 10. Checklist deploy

- [ ] Spreadsheet siap (boleh kosong); auto-setup membuat sheet/header/defaults/kredensial di request pertama
- [ ] Kalau kredensial otomatis: login `/admin` dengan `rfn` + password dari log, lalu ganti `admin_password`
- [ ] `Code.gs` terdeploy sebagai Web app, Execute as **Me**, access **Anyone**, URL `/exec`
- [ ] `config.js` diisi URL `/exec`
- [ ] Push GitHub
- [ ] Vercel import, tanpa build/env, deploy sukses
- [ ] Buka `/` — 3 paket tampil, semua CTA ke `https://t.me/seiiz_1`
- [ ] Buka `/admin` — login berhasil, ubah satu setelan, cek berubah di situs
- [ ] Cek animasi: scroll reveal, progress bar, `prefers-reduced-motion`, dan JS mati (konten tetap tampil)
- [ ] Cek mobile dan fokus keyboard/tab
- [ ] Pastikan tidak ada `.env`, password, atau token admin di repo

---

## 11. Batasan / lanjutan

- Form kontak tidak ada; semua CTA ke Telegram. Kalau butuh form, tambah sheet `Pesan` dan endpoint `log-pesan`, plus captcha/spam protection.
- Harga/fitur di `site.js` adalah **default fallback** saat sheet tidak bisa diakses; sumber tetap sheet.
- Tidak ada backend pembayaran, panel klien, atau dashboard pelanggan.
- Domain produksi `buyvps.vercel.app` perlu disetel di Vercel Domains; nama project Vercel menentukan subdomain `*.vercel.app`.
