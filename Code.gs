/**
 * RIZZ CELL — Apps Script web app
 * ------------------------------------------------------------
 * Data: Google Spreadsheet (bound script).
 * Auto-setup: request pertama membuat sheet/header/defaults dan
 * kredensial admin acak (username rfn) bila kosong. Data lama
 * tidak ditimpa; hanya header yang hilang yang ditambahkan.
 *
 * Public: site, paket, kategori, faq, usecase, halaman
 * Admin: login + CRUD/pengelolaan paket, kategori, halaman, FAQ, pengguna
 * ------------------------------------------------------------
 */

var SH_PAKET = "Paket";
var SH_SETELAN = "Setelan";
var SH_KATEGORI = "Kategori";
var SH_HALAMAN = "Halaman";
var SH_FAQ = "FAQ";
var SH_USECASE = "UseCase";
var SH_PESAN = "Pesan";

var PAKET_HEADERS = [
  "id", "nama", "harga", "badge", "fitur", "urutan", "aktif",
  "kategori", "cocok_for", "deskripsi", "vcpu", "ram", "storage", "network"
];

var SETELAN_HEADERS = ["key", "value"];

var KATEGORI_HEADERS = ["id", "nama", "slug", "deskripsi", "urutan", "aktif"];

var HALAMAN_HEADERS = [
  "slug", "nama", "status", "hero_headline", "hero_subheadline", "body_html",
  "meta_title", "meta_description", "seo_title", "seo_description", "urutan", "aktif"
];

var FAQ_HEADERS = ["id", "q", "a", "urutan", "aktif"];

var USECASE_HEADERS = ["id", "nama", "deskripsi", "urutan", "aktif"];

var PESAN_HEADERS = ["timestamp", "nama", "telegram", "paket", "pesan", "id", "status"];

var PUBLIC_SETELAN_DENYLIST = ["admin_username", "admin_password"];

var DEFAULT_TELEGRAM = "https://t.me/seiiz_1";

/* --------------------------------------------------------------------------
   SEED DEFAULTS
   -------------------------------------------------------------------------- */

var SEED_PACKAGES = [
  [
    "beginner", "Beginner", "40000", "",
    "2 GB DDR4 ECC RAM|1 AMD EPYC 7551 or 7551P vCPU|20 GB Enterprise NVMe SSD|10 Gbps Premium Network|Unmetered Bandwidth (Fair Usage)|IPv4 Public|Montréal, Canada Datacenter|Enterprise DDoS Protection|24/7 Ticket Support",
    1, true, "umum", "website & blog|api & backend|lab & belajar",
    "Site blog, landing page, atau proyek pribadi yang perlu cepat dan ramah biaya.",
    "1", "2 GB", "20 GB", "10 Gbps"
  ],
  [
    "medium", "Medium", "60000", "",
    "4 GB DDR4 ECC RAM|2 AMD EPYC 7551 or 7551P vCPU|40 GB Enterprise NVMe SSD|10 Gbps Premium Network|Unmetered Bandwidth (Fair Usage)|IPv4 Public|Montréal, Canada Datacenter|Enterprise DDoS Protection|24/7 Ticket Support",
    2, true, "developer", "api & backend|bot & otomasi|database",
    "API, backend, bot, dan aplikasi kecil yang butuh headroom untuk tumbuh.",
    "2", "4 GB", "40 GB", "10 Gbps"
  ],
  [
    "developer", "Developer", "75000", "",
    "8 GB DDR4 ECC RAM|4 AMD EPYC 7551 or 7551P vCPU|80 GB Enterprise NVMe SSD|10 Gbps Premium Network|Unmetered Bandwidth (Fair Usage)|IPv4 Public|Montréal, Canada Datacenter|Enterprise DDoS Protection|24/7 Ticket Support",
    3, true, "developer", "database|api & backend|bot & otomasi",
    "Kontainer, database, dan layanan dev yang maisuh butuh RAM dan storage.",
    "4", "8 GB", "80 GB", "10 Gbps"
  ]
];

var SEED_CATEGORIES = [
  ["umum", "Umum", "umum", "Website, blog, proyek pribadi, dan kebutuhan umum.", 1, true],
  ["developer", "Developer", "developer", "API, backend, bot, database, dan pipeline pengembangan.", 2, true],
  ["kreatif", "Kreatif", "kreatif", "Situs kreatif, media, dan proyek visual.", 3, true]
];

var SEED_PAGES = [
  [
    "home", "Beranda", "active",
    "Server Anda, siap dalam hitungan menit.",
    "VPS di Montréal dengan SSD enterprise, jalur 10 Gbps, dan DDoS protection — tanpa ribet, tanpa negosiasi panjang.",
    "<p>RIZZ CELL menyediakan VPS untuk website, aplikasi, bot, dan proyek pengembangan. Semua paket berjalan di datacenter Montréal, Canada, dengan dukungan tiket 24/7.</p>",
    "RIZZ CELL — Premium VPS di Montréal",
    "VPS premium di Montréal untuk website, API, bot, dan database. RAM, vCPU, dan NVMe sesuai kebutuhan, dengan jaringan 10 Gbps dan DDoS protection.",
    "RIZZ CELL — Premium VPS",
    "VPS premium di Montréal untuk website, API, bot, dan database.",
    1, true
  ],
  [
    "paket", "Paket", "active",
    "Pilih konfigurasi yang pas.",
    "RAM, vCPU, dan storage menentukan kerja server. Mulai dari yang ringan, naikkan saat kebutuhan meningkat.",
    "<p>Paket dapat dikombinasikan dengan layanan tambahan melalui konsultasi. Ketersediaan dan konfigurasi final dikonfirmasi sebelum order.</p>",
    "Paket VPS — RIZZ CELL",
    "Bandingkan paket VPS RIZZ CELL: RAM, vCPU, NVMe, jaringan 10 Gbps, dan DDoS protection untuk website, API, dan aplikasi.",
    "Paket VPS — RIZZ CELL",
    "Bandikan paket VPS RIZZ CELL untuk website, API, dan aplikasi.",
    2, true
  ],
  [
    "datacenter", "Datacenter", "active",
    "Datacenter Montréal, Canada.",
    "Lokasi dipilih untuk jalur jaringan premium, latensi wajar, dan infrastruktur enterprise.",
    "<p>Server kami berjalan di Montréal, Québec, Canada. Lokasi ini dipilih untuk konektivitas dan ketersediaan, bukan untuk klaim yang belum terverifikasi.</p>",
    "Datacenter Montréal, Canada — RIZZ CELL",
    "Infrastruktur VPS di Montréal, Canada: datacenter, jaringan 10 Gbps, NVMe enterprise, dan proteksi DDoS.",
    "Datacenter Montréal — RIZZ CELL",
    "Infrastruktur VPS di Montréal, Canada.",
    3, true
  ],
  [
    "tentang", "Tentang", "active",
    "Tentang RIZZ CELL.",
    "Kami terjaga praktis: spesifikasi jelas, proses order sederhana, dan dukungan yang bisa dihubungi.",
    "<p>RIZZ CELL adalah layanan VPS untuk kebutuhan pribadi dan kecil. Kami fokus pada infrastruktur yang terang-terangan dan pengelolaan yang tidak berbelit.</p>",
    "Tentang RIZZ CELL — Premium VPS",
    "Tentang RIZZ CELL: layanan VPS Montréal untuk website, aplikasi, dan pengembangan dengan dukungan 24/7.",
    "Tentang RIZZ CELL",
    "Tentang layanan VPS RIZZ CELL.",
    4, true
  ],
  [
    "faq", "FAQ", "active",
    "Pertanyaan yang sering muncul.",
    "Temukan jawaban untuk pembayaran, aktivasi, datacenter, dan perubahan paket.",
    "<p>Belum menemukan jawabannya? Kirim pertanyaan melalui Telegram; tim akan membantu.</p>",
    "FAQ — RIZZ CELL",
    "Pertanyaan umum tentang VPS RIZZ CELL: pembayaran, aktivasi, datacenter Montréal, paket, dan dukungan 24/7.",
    "FAQ — RIZZ CELL",
    "Pertanyaan umum tentang VPS RIZZ CELL.",
    5, true
  ],
  [
    "kontak", "Kontak", "active",
    "Bicara dengan kami.",
    "Sampaikan kebutuhan Anda; kami bantu pilih paket dan konfigurasi yang pas.",
    "<p>Untuk order dan pertanyaan teknis, kanal tercepat adalah Telegram. Sertakan nama, kebutuhan, dan ukuran trafik/bandwidth bila ada.</p>",
    "Kontak — RIZZ CELL",
    "Kontak RIZZ CELL untuk konsultasi VPS, order, dan dukungan melalui Telegram.",
    "Kontak — RIZZ CELL",
    "Kontak RIZZ CELL untuk konsultasi VPS dan dukungan.",
    6, true
  ]
];

var SEED_FAQ = [
  ["faq-1", "Apakah VPS aktif setelah pembayaran?", "Setelah pembayaran dan konfirmasi selesai, tim mengirim detail akses ke Telegram. Konfigurasi awal bisa diminta saat order.", 1, true],
  ["faq-2", "Metode pembayaran apa yang diterima?", "Transfer bank, e-wallet, dan kripto. Detail pembayaran dikirim setelah konsultasi.", 2, true],
  ["faq-3", "Apakah bisa pilih datacenter lain?", "Paket standar memakai Montréal, Canada. Permintaan lain dikonsultasikan dulu karena ketersediaan tidak selalu pasti.", 3, true],
  ["faq-4", "Apakah paket bisa diubah atau dinaikkan?", "Bisa. Sebutkan kebutuhan Anda saat konsultasi; perubahan konfigurasi ditinjau berdasarkan ketersediaan sumber daya.", 4, true],
  ["faq-5", "Apa yang termasuk dukungan?", "Semua paket meliputi jalur tiket 24/7. Responsivitas bergantung pada antrean dan kepentingan tiket.", 5, true],
  ["faq-6", "Apakah cocok untuk aplikasi produksi?", "Untuk aplikasi kecil dan proses dengan lalu lintas wajar, paket ini bisa menjadi titik awal. Untuk beban besar atau kebutuhan SLA khusus, konsultasikan dulu.", 6, true]
];

var SEED_USECASES = [
  ["use-1", "Website & blog", "Situs statis, blog, atau landing page yang perlu cepat dan ramah biaya.", 1, true],
  ["use-2", "API & backend", "REST/JSON, proxy, dan layanan backend untuk produksi kecil.", 2, true],
  ["use-3", "Bot & otomasi", "Telegram bot, script otomasi, dan pekerjaan berkala.", 3, true],
  ["use-4", "Database", "PostgreSQL/MySQL untuk aplikasi dan laporan.", 4, true],
  ["use-5", "Media & creative", "Situs kreatif, demo, dan proses rendering ringan.", 5, true],
  ["use-6", "Lab & belajar", "Eksperimen, sandbox, dan projek belajar.", 6, true]
];

var SEED_SETELAN = [
  ["site_name", "RIZZ CELL"],
  ["site_tagline", "Premium VPS, harga manusiawi."],
  ["telegram_url", DEFAULT_TELEGRAM],
  ["telegram_label", "Chat Telegram"],
  ["hero_headline", "Server Anda, siap dalam hitungan menit."],
  ["hero_subheadline", "VPS di Montréal dengan SSD enterprise, jalur 10 Gbps, dan DDoS protection — tanpa ribet, tanpa negosiasi panjang."],
  ["hero_note", "Tanpa kontrak minimum · Akses SSH/SFTP · Respons melalui Telegram"],
  ["footer_note", "Infrastruktur profesional untuk produksi, pengembangan, dan proyek personal."],
  ["footer_tagline", "Premium VPS, harga manusiawi."],
  ["hero_note", "Tanpa kontrak minimum · Akses SSH/SFTP · Respons melalui Telegram"],
  ["plans_intro", "Tiga konsentrasi performa. Semua paket memakai jaringan dan proteksi yang sama; yang berubah adalah RAM, vCPU, dan storage."],
  ["specs_intro", "Setiap paket dirancang untuk bekerja dengan tenang: prosesor yang mapan, RAM ECC, dan storage NVMe enterprise — bukan spesifikasi yang terasa kurang saat Anda butuh."],
  ["faq_intro", "Temukan jawaban untuk pembayaran, aktivasi, datacenter, dan perubahan paket."],
  ["usecase_intro", "VPS yang sama, kebutuhan berbeda. Pilih kategori yang paling mendekati pekerjaan Anda."],
  ["datacenter_intro", "Server kami berjalan di Montréal, Québec, Canada. Lokasi ini dipilih untuk konektivitas dan ketersediaan, bukan untuk klaim yang belum terverifikasi."],
  ["about_intro", "RIZZ CELL adalah layanan VPS untuk kebutuhan pribadi dan kecil. Kami fokus pada infrastruktur yang terang-terangan dan pengelolaan yang tidak berbelit."],
  ["about_story", "Dimulai dari keinginan sederhana: server yang cepat, jelas spesifikasinya, dan bisa dibeli tanpa proses berbelit. Sejak itu kami mempertahankan hal yang sama: konfigurasi benar, dukungan responsif, dan tanpa biaya tersembunyi."],
  ["about_values_json", JSON.stringify([
    { nama: "Spesifikasi jujur", deskripsi: "Yang tercantum adalah yang dikonfigurasi. Tanpa klaim umum tanpa dasar." },
    { nama: "Proses ringkas", deskripsi: "Konsultasi, konfirmasi, aktivasi, dan dukungan. Tidak ada lapisan yang hanya memperlambat Anda." },
    { nama: "Dukungan manusia", deskripsi: "Tiket 24/7 ditangani oleh manusia, bukan hanya otomatisasi." }
  ])],
  ["about_process_json", JSON.stringify([
    { nama: "Konsultasi", deskripsi: "Sebutkan kebutuhan, trafik, dan aplikasi Anda." },
    { nama: "Konfigurasi", deskripsi: "Kami tetapkan paket dan konfigurasi yang pas." },
    { nama: "Aktivasi", deskripsi: "Detail akses dikirim setelah pembayaran konfirmasi." },
    { nama: "Dukungan", deskripsi: "Pantau, ubah, atau perluas kapan pun Anda butuh." }
  ])],
  ["datacenter_story", "Montréal dipilih karena posisi jaringan dan infrastrukturnya, bukan karena klaim pemasaran. Server kami berjalan di Québec, Canada, dengan akses ke jaringan nasional dan internasional yang mapan."],
  ["datacenter_specs_json", JSON.stringify([
    { label: "Lokasi", value: "Montréal, Québec, Canada" },
    { label: "Jaringan", value: "10 Gbps premium" },
    { label: "Storage", value: "Enterprise NVMe SSD" },
    { label: "Proteksi", value: "Enterprise DDoS Protection" },
    { label: "Dukungan", value: "24/7 via tiket" }
  ])],
  ["datacenter_points_json", JSON.stringify([
    "Konektivitas ke jaringan utama Amerika dan Eropa melalui jalur mapan.",
    "Infrastructure enterprise: RAM ECC, SSD NVMe, dan proteksi DDoS.",
    "Lokasi yang jelas dan konsisten untuk semua paket standar.",
    "Dukungan 24/7 untuk masalah konektivitas dan konfigurasi."
  ])],
  ["contact_intro", "Sampaikan kebutuhan Anda; kami bantu pilih paket dan konfigurasi yang pas."],
  ["contact_response", "Respons biasanya dalam hitungan menit pada jam kerja; tiket 24/7 tetap aktif."],
  ["contact_hours", "Senin – Sabtu, 08.00 – 22.00 WIB (UTC+7). Di luar jam itu, tiket tetap terbuka."],
  ["contact_note", "Untuk order dan pertanyaan teknis, kanal tercepat adalah Telegram. Sertakan nama, kebutuhan, dan ukuran trafik/bandwidth bila ada."],
  ["cta_headline", "Butuh spesifikasi lain?"],
  ["cta_text", "Sampaikan kebutuhan Anda, kami bantu pilih konfigurasi yang pas."],
  ["cta_label", "Chat sekarang"],
  ["seo_title", "RIZZ CELL — Premium VPS di Montréal"],
  ["seo_description", "VPS premium di Montréal untuk website, API, bot, dan database. RAM, vCPU, dan NVMe sesuai kebutuhan, jaringan 10 Gbps, DDoS protection."],
  ["seo_og_image", "assets/img/og-default.png"],
  ["seo_site_url", "https://rizzcellvps.vercel.app/"],
  ["faq_json", JSON.stringify(SEED_FAQ.map(function (item) { return { q: item[1], a: item[2] }; }))],
  ["use_cases_json", JSON.stringify(SEED_USECASES.map(function (item) { return { id: item[0], nama: item[1], deskripsi: item[2] }; }))],
  ["admin_username", ""],
  ["admin_password", ""]
];

/* --------------------------------------------------------------------------
   ENTRY POINTS
   -------------------------------------------------------------------------- */

function doGet(e) {
  try {
    ensureSheets_();
    var action = String((e && e.parameter && e.parameter.action) || "site");

    if (action === "site") {
      return json_(true, buildSiteData_());
    }
    if (action === "paket") {
      return json_(true, { paket: publicPackages_() });
    }
    if (action === "kategori") {
      return json_(true, { kategori: publicCategories_() });
    }
    if (action === "faq") {
      return json_(true, { faq: publicFaq_() });
    }
    if (action === "usecase") {
      return json_(true, { usecase: publicUseCases_() });
    }
    throw new Error("Action tidak dikenal: " + action);
  } catch (error) {
    return json_(false, null, error && error.message ? error.message : "Galat tak dikenal");
  }
}

function doPost(e) {
  try {
    ensureSheets_();
    var payload = parsePayload_(e);
    var action = String(payload.action || "");

    if (action === "login") {
      return json_(true, handleLogin_(payload));
    }
    if (action === "log-pesan") {
      return json_(true, handleLogPesan_(payload));
    }

    requireAuth_(payload);

    if (action === "list-paket") {
      return json_(true, { paket: allPackages_() });
    }
    if (action === "list-kategori") {
      return json_(true, { kategori: allCategories_() });
    }
    if (action === "list-halaman") {
      return json_(true, { halaman: allPages_() });
    }
    if (action === "list-faq") {
      return json_(true, { faq: allFaq_() });
    }
    if (action === "list-usecase") {
      return json_(true, { usecase: allUseCases_() });
    }
    if (action === "list-pesan") {
      return json_(true, { pesan: allMessages_() });
    }
    if (action === "list-setelan") {
      return json_(true, { setelan: getSettingsMap_() });
    }

    if (action === "create-paket") return json_(true, createPaket_(payload));
    if (action === "update-paket") return json_(true, updatePaket_(payload));
    if (action === "delete-paket") return json_(true, deletePaket_(payload));
    if (action === "toggle-paket") return json_(true, togglePaket_(payload));

    if (action === "create-kategori") return json_(true, createKategori_(payload));
    if (action === "update-kategori") return json_(true, updateKategori_(payload));
    if (action === "delete-kategori") return json_(true, deleteKategori_(payload));

    if (action === "create-halaman") return json_(true, createHalaman_(payload));
    if (action === "update-halaman") return json_(true, updateHalaman_(payload));
    if (action === "delete-halaman") return json_(true, deleteHalaman_(payload));

    if (action === "create-faq") return json_(true, createFaq_(payload));
    if (action === "update-faq") return json_(true, updateFaq_(payload));
    if (action === "delete-faq") return json_(true, deleteFaq_(payload));

    if (action === "create-usecase") return json_(true, createUseCase_(payload));
    if (action === "update-usecase") return json_(true, updateUseCase_(payload));
    if (action === "delete-usecase") return json_(true, deleteUseCase_(payload));

    if (action === "update-setelan") return json_(true, updateSetting_(payload));

    throw new Error("Action tidak dikenal: " + action);
  } catch (error) {
    return json_(false, null, error && error.message ? error.message : "Galat tak dikenal");
  }
}

/* --------------------------------------------------------------------------
   AUTO-SETUP
   -------------------------------------------------------------------------- */

function ensureSheets_() {
  var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) {
    throw new Error("Tidak ada spreadsheet aktif. Deploy sebagai bound script.");
  }

  var setelan = getOrCreateSheet_(spreadsheet, SH_SETELAN);
  var kategori = getOrCreateSheet_(spreadsheet, SH_KATEGORI);
  var halaman = getOrCreateSheet_(spreadsheet, SH_HALAMAN);
  var faq = getOrCreateSheet_(spreadsheet, SH_FAQ);
  var usecase = getOrCreateSheet_(spreadsheet, SH_USECASE);
  var paket = getOrCreateSheet_(spreadsheet, SH_PAKET);
  var pesan = getOrCreateSheet_(spreadsheet, SH_PESAN);

  ensureHeaders_(setelan, SETELAN_HEADERS);
  ensureHeaders_(kategori, KATEGORI_HEADERS);
  ensureHeaders_(halaman, HALAMAN_HEADERS);
  ensureHeaders_(faq, FAQ_HEADERS);
  ensureHeaders_(usecase, USECASE_HEADERS);
  ensureHeaders_(paket, PAKET_HEADERS);
  ensureHeaders_(pesan, PESAN_HEADERS);

  seedSettings_(setelan);
  seedCategories_(kategori);
  seedPages_(halaman);
  seedFaq_(faq);
  seedUseCases_(usecase);
  seedPackages_(paket);
  ensurePesananIds_(pesan);
  ensureAdminCredentials_(setelan);
}

function getOrCreateSheet_(spreadsheet, name) {
  return spreadsheet.getSheetByName(name) || spreadsheet.insertSheet(name);
}

function ensureHeaders_(sheet, headers) {
  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();

  if (lastRow === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    return;
  }

  var width = Math.max(lastCol, headers.length);
  var firstRow = sheet.getRange(1, 1, 1, width).getValues()[0];
  var present = {};

  firstRow.forEach(function (value, index) {
    present[String(value || "").trim().toLowerCase()] = index + 1;
  });

  var nextColumn = lastCol + 1;

  headers.forEach(function (header) {
    var key = String(header).trim().toLowerCase();
    if (present[key]) return;

    var column = -1;
    for (var i = 0; i < firstRow.length; i++) {
      if (String(firstRow[i] || "").trim() === "") {
        column = i + 1;
        break;
      }
    }
    if (column === -1) {
      column = nextColumn;
      nextColumn++;
    }

    sheet.getRange(1, column).setValue(header);
    firstRow[column - 1] = header;
    present[key] = column;
  });
}

function sheetHeaders_(sheet) {
  return sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1)).getValues()[0]
    .map(function (cell) { return String(cell || "").trim(); });
}

function sheetObjects_(sheet) {
  var values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];
  var headers = sheetHeaders_(sheet);
  var objects = [];

  for (var row = 1; row < values.length; row++) {
    var line = values[row];
    var hasValue = line.some(function (cell) {
      return cell !== "" && cell !== null && cell !== undefined;
    });
    if (!hasValue) continue;

    var obj = {};
    headers.forEach(function (header, index) {
      obj[header] = line[index];
    });
    objects.push(obj);
  }
  return objects;
}

function findRowBy_(sheet, header, value) {
  var values = sheet.getDataRange().getValues();
  if (values.length < 2) return 0;
  var headers = sheetHeaders_(sheet);
  var index = headers.indexOf(String(header).trim().toLowerCase());
  if (index === -1) return 0;

  for (var row = 1; row < values.length; row++) {
    if (String(values[row][index] || "").trim() === String(value)) return row + 1;
  }
  return 0;
}

function appendSheetRow_(sheet, object) {
  var headers = sheetHeaders_(sheet);
  var row = headers.map(function (header) {
    return object[header] !== undefined && object[header] !== null ? object[header] : "";
  });
  sheet.appendRow(row);
}

function updateSheetObject_(sheet, object, values) {
  var headers = sheetHeaders_(sheet);
  var keyHeader = headers.find(function (header) {
    return ["id", "slug"].indexOf(header.toLowerCase()) !== -1;
  });
  if (!keyHeader) throw new Error("Sheet tanpa kolom id/slug.");

  var row = findRowBy_(sheet, keyHeader, object[keyHeader]);
  if (row === -1) throw new Error("Baris tidak ditemukan: " + object[keyHeader]);

  headers.forEach(function (header, index) {
    if (values[header] !== undefined) {
      sheet.getRange(row, index + 1).setValue(values[header]);
    }
  });
}

/* --------------------------------------------------------------------------
   SEED
   -------------------------------------------------------------------------- */

function seedSettings_(sheet) {
  if (sheet.getLastRow() > 1) return;
  SEED_SETELAN.forEach(function (row) { sheet.appendRow(row); });
}

function seedCategories_(sheet) {
  if (sheet.getLastRow() > 1) return;
  SEED_CATEGORIES.forEach(function (row) { sheet.appendRow(row); });
}

function seedPages_(sheet) {
  if (sheet.getLastRow() > 1) return;
  SEED_PAGES.forEach(function (row) { sheet.appendRow(row); });
}

function seedFaq_(sheet) {
  if (sheet.getLastRow() > 1) return;
  SEED_FAQ.forEach(function (row) { sheet.appendRow(row); });
}

function seedUseCases_(sheet) {
  if (sheet.getLastRow() > 1) return;
  SEED_USECASES.forEach(function (row) { sheet.appendRow(row); });
}

function seedPackages_(sheet) {
  if (sheet.getLastRow() > 1) return;
  SEED_PACKAGES.forEach(function (row) { sheet.appendRow(row); });
}

function ensurePesananIds_(sheet) {
  var values = sheet.getDataRange().getValues();
  if (values.length < 3) return;
  var headers = sheetHeaders_(sheet);
  var idIndex = headers.indexOf("id");
  var statusIndex = headers.indexOf("status");
  if (idIndex === -1) return;

  for (var row = 1; row < values.length; row++) {
    var line = values[row];
    if (String(line[idIndex] || "").trim()) continue;
    var id = "msg-" + Utilities.getUuid() + "-" + (row + 1);
    sheet.getRange(row + 1, idIndex + 1).setValue(id);
    if (statusIndex !== -1 && !String(line[statusIndex] || "").trim()) {
      sheet.getRange(row + 1, statusIndex + 1).setValue("baru");
    }
  }
}

function ensureAdminCredentials_(setelanSheet) {
  var settings = getSettingsMap_();
  var username = String(settings.admin_username || "").trim();
  var password = String(settings.admin_password || "");
  var changed = false;

  if (!username) {
    setSettingValue_(setelanSheet, "admin_username", "rfn");
    username = "rfn";
    changed = true;
  }
  if (!password) {
    password = generatePassword_(24);
    setSettingValue_(setelanSheet, "admin_password", password);
    changed = true;
  }
  if (changed) {
    console.log(
      "RIZZ CELL SETUP: kredensial admin dibuat otomatis. Username: %s | Password: %s. Simpan, lalu ganti setelah login.",
      username,
      password
    );
  }
}

function generatePassword_(length) {
  var uuid = Utilities.getUuid().replace(/-/g, "");
  return ("!" + uuid + Math.random().toString(36).slice(2)).slice(0, length);
}

/* --------------------------------------------------------------------------
   READ / MAPPER
   -------------------------------------------------------------------------- */

function getSettingsMap_() {
  var sheet = getSheet_(SH_SETELAN);
  var objects = sheetObjects_(sheet);
  var map = {};
  objects.forEach(function (obj) {
    var key = String(obj.key || "").trim();
    if (key) map[key] = obj.value === undefined || obj.value === null ? "" : String(obj.value);
  });
  return map;
}

function getSheet_(name) {
  var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  return spreadsheet ? spreadsheet.getSheetByName(name) : null;
}

function publicSettings_() {
  var settings = getSettingsMap_();
  var publicSettings = {};
  Object.keys(settings).forEach(function (key) {
    if (PUBLIC_SETELAN_DENYLIST.indexOf(key) === -1) publicSettings[key] = settings[key];
  });
  return publicSettings;
}

function parseBool_(value) {
  if (value === true) return true;
  if (value === false) return false;
  var text = String(value === undefined || value === null ? "" : value).trim().toLowerCase();
  return text === "true" || text === "1" || text === "yes" || text === "y" || text === "aktif";
}

function splitList_(value) {
  return String(value === undefined || value === null ? "" : value)
    .split("|")
    .map(function (item) { return String(item).trim(); })
    .filter(Boolean);
}

function findCategory_(categories, id) {
  var key = String(id || "").trim();
  if (!key) return null;
  return categories.filter(function (cat) {
    return String(cat.id) === key || String(cat.slug) === key;
  })[0] || null;
}

function paketDTO_(row, categories) {
  var category = findCategory_(categories, row.kategori);
  return {
    id: String(row.id || ""),
    nama: String(row.nama || "Paket"),
    harga: String(row.harga === undefined || row.harga === null ? "" : row.harga),
    badge: String(row.badge || ""),
    fitur: splitList_(row.fitur),
    urutan: Number(row.urutan || 0),
    aktif: parseBool_(row.aktif),
    kategori: category
      ? { id: String(category.id), nama: String(category.nama), slug: String(category.slug) }
      : { id: "", nama: "Umum", slug: "umum" },
    cocok_for: splitList_(row.cocok_for),
    deskripsi: String(row.deskripsi || ""),
    vcpu: String(row.vcpu || ""),
    ram: String(row.ram || ""),
    storage: String(row.storage || ""),
    network: String(row.network || "")
  };
}

function kategorDTO_(row) {
  return {
    id: String(row.id || ""),
    nama: String(row.nama || "Kategori"),
    slug: String(row.slug || ""),
    deskripsi: String(row.deskripsi || ""),
    urutan: Number(row.urutan || 0),
    aktif: parseBool_(row.aktif)
  };
}

function halamanDTO_(row) {
  return {
    slug: String(row.slug || ""),
    nama: String(row.nama || ""),
    status: String(row.status || "active"),
    hero_headline: String(row.hero_headline || ""),
    hero_subheadline: String(row.hero_subheadline || ""),
    body_html: String(row.body_html || ""),
    meta_title: String(row.meta_title || ""),
    meta_description: String(row.meta_description || ""),
    seo_title: String(row.seo_title || ""),
    seo_description: String(row.seo_description || ""),
    urutan: Number(row.urutan || 0),
    aktif: parseBool_(row.aktif)
  };
}

function faqDTO_(row) {
  return {
    id: String(row.id || ""),
    q: String(row.q || ""),
    a: String(row.a || ""),
    urutan: Number(row.urutan || 0),
    aktif: parseBool_(row.aktif)
  };
}

function usecaseDTO_(row) {
  return {
    id: String(row.id || ""),
    nama: String(row.nama || ""),
    deskripsi: String(row.deskripsi || ""),
    urutan: Number(row.urutan || 0),
    aktif: parseBool_(row.aktif)
  };
}

function activeObjects_(sheet, mapper) {
  return sheetObjects_(sheet)
    .filter(function (obj) { return parseBool_(obj.aktif); })
    .map(mapper)
    .sort(function (a, b) { return Number(a.urutan || 0) - Number(b.urutan || 0); });
}

function allObjects_(sheet, mapper) {
  return sheetObjects_(sheet).map(mapper).sort(function (a, b) {
    return Number(a.urutan || 0) - Number(b.urutan || 0);
  });
}

function publicCategories_() {
  return activeObjects_(getSheet_(SH_KATEGORI), kategorDTO_);
}

function publicPackages_() {
  var categories = allObjects_(getSheet_(SH_KATEGORI), kategorDTO_);
  return activeObjects_(getSheet_(SH_PAKET), function (row) {
    return paketDTO_(row, categories);
  });
}

function publicFaq_() {
  return activeObjects_(getSheet_(SH_FAQ), faqDTO_);
}

function publicUseCases_() {
  return activeObjects_(getSheet_(SH_USECASE), usecaseDTO_);
}

function publicPages_() {
  return allObjects_(getSheet_(SH_HALAMAN), halamanDTO_).filter(function (page) {
    return page.status === "active" && page.aktif;
  });
}

function buildSiteData_() {
  var categories = allObjects_(getSheet_(SH_KATEGORI), kategorDTO_);
  var categoriesForPackages = categories;
  var packages = activeObjects_(getSheet_(SH_PAKET), function (row) {
    return paketDTO_(row, categoriesForPackages);
  });

  return {
    setelan: publicSettings_(),
    paket: packages,
    kategori: publicCategories_(),
    faq: publicFaq_(),
    usecase: publicUseCases_(),
    halaman: publicPages_()
  };
}

function allPackages_() {
  var categories = allObjects_(getSheet_(SH_KATEGORI), kategorDTO_);
  return allObjects_(getSheet_(SH_PAKET), function (row) {
    return paketDTO_(row, categories);
  });
}

function allCategories_() {
  return allObjects_(getSheet_(SH_KATEGORI), kategorDTO_);
}

function allPages_() {
  return allObjects_(getSheet_(SH_HALAMAN), halamanDTO_);
}

function allFaq_() {
  return allObjects_(getSheet_(SH_FAQ), faqDTO_);
}

function allUseCases_() {
  return allObjects_(getSheet_(SH_USECASE), usecaseDTO_);
}

function allMessages_() {
  var sheet = getSheet_(SH_PESAN);
  var objects = sheetObjects_(sheet);
  return objects.map(function (obj, index) {
    return {
      timestamp: String(obj.timestamp || ""),
      nama: String(obj.nama || ""),
      telegram: String(obj.telegram || ""),
      paket: String(obj.paket || ""),
      pesan: String(obj.pesan || ""),
      id: String(obj.id || ("row-" + (index + 2))),
      status: String(obj.status || "")
    };
  }).reverse();
}

/* --------------------------------------------------------------------------
   MUTASI ADMIN
   -------------------------------------------------------------------------- */

function createPaket_(payload) {
  var sheet = getSheet_(SH_PAKET);
  var id = String(payload.id || slugify_(payload.nama || "paket") + "-" + Utilities.getUuid());
  var existing = findPaketRow_(sheet, id);
  if (existing > 0) throw new Error("id paket sudah dipakai: " + id);
  var categories = allCategories_();
  var category = findCategory_(categories, payload.kategori) || categories[0] || { id: "umum", nama: "Umum", slug: "umum" };

  var row = {
    id: id,
    nama: String(payload.nama || "Paket"),
    harga: String(payload.harga || "0"),
    badge: String(payload.badge || ""),
    fitur: String(payload.fitur || ""),
    urutan: Number(payload.urutan || 0),
    aktif: payload.aktif === true || String(payload.aktif).toLowerCase() === "true",
    kategori: category.id,
    cocok_for: String(payload.cocok_for || ""),
    deskripsi: String(payload.deskripsi || ""),
    vcpu: String(payload.vcpu || ""),
    ram: String(payload.ram || ""),
    storage: String(payload.storage || ""),
    network: String(payload.network || "")
  };

  appendSheetRow_(sheet, row);
  return paketDTO_(row, categories);
}

function updatePaket_(payload) {
  var sheet = getSheet_(SH_PAKET);
  var id = String(payload.id || "");
  if (!id) throw new Error("id paket wajib diisi.");

  var rowNumber = findPaketRow_(sheet, id);
  if (!rowNumber) throw new Error("Paket tidak ditemukan.");

  var current = readPaketRow_(sheet, id);
  var merged = Object.assign({}, current);
  var allowed = ["nama", "harga", "badge", "fitur", "urutan", "kategori", "cocok_for", "deskripsi", "vcpu", "ram", "storage", "network"];
  allowed.forEach(function (key) {
    if (payload[key] !== undefined) merged[key] = payload[key];
  });
  if (payload.aktif !== undefined) merged.aktif = payload.aktif;
  merged.id = id;

  if (merged.kategori !== undefined) {
    var categories = allCategories_();
    var category = findCategory_(categories, merged.kategori);
    if (category) merged.kategori = category.id;
  }

  var headers = sheetHeaders_(sheet);
  headers.forEach(function (header, index) {
    if (merged[header] !== undefined) {
      sheet.getRange(rowNumber, index + 1).setValue(merged[header]);
    }
  });

  return paketDTO_(merged, allCategories_());
}

function readPaketRow_(sheet, id) {
  var values = sheet.getDataRange().getValues();
  var headers = sheetHeaders_(sheet);
  var idIndex = headers.indexOf("id");
  if (idIndex === -1) return {};
  for (var row = 1; row < values.length; row++) {
    if (String(values[row][idIndex] || "") === id) {
      var obj = {};
      headers.forEach(function (header, index) { obj[header] = values[row][index]; });
      return obj;
    }
  }
  return {};
}

function deletePaket_(payload) {
  var sheet = getSheet_(SH_PAKET);
  var id = String(payload.id || "");
  if (!id) throw new Error("id paket wajib diisi.");
  var row = findPaketRow_(sheet, id);
  if (!row) throw new Error("Paket tidak ditemukan.");
  sheet.deleteRow(row);
  return { deleted: true, id: id };
}

function togglePaket_(payload) {
  var sheet = getSheet_(SH_PAKET);
  var id = String(payload.id || "");
  var row = findPaketRow_(sheet, id);
  if (!row) throw new Error("Paket tidak ditemukan.");

  var headers = sheetHeaders_(sheet);
  var aktifIndex = headers.indexOf("aktif");
  if (aktifIndex === -1) throw new Error("Kolom aktif tidak ditemukan.");
  var current = sheet.getRange(row, aktifIndex + 1).getValue();
  var next = !parseBool_(current);
  sheet.getRange(row, aktifIndex + 1).setValue(next);
  return { id: id, aktif: next };
}

function findPaketRow_(sheet, id) {
  var values = sheet.getDataRange().getValues();
  var headers = sheetHeaders_(sheet);
  var idIndex = headers.indexOf("id");
  if (idIndex === -1) return 0;
  for (var row = 1; row < values.length; row++) {
    if (String(values[row][idIndex] || "") === id) return row + 1;
  }
  return 0;
}

function createKategori_(payload) {
  var sheet = getSheet_(SH_KATEGORI);
  var id = String(payload.id || slugify_(payload.nama || "kategori"));
  var slug = String(payload.slug || slugify_(payload.nama || id));
  if (findKategoriRow_(sheet, id)) throw new Error("id kategori sudah dipakai.");
  var existing = sheetObjects_(sheet).filter(function (row) {
    return String(row.slug || "") === slug;
  })[0];
  if (existing) throw new Error("slug kategori sudah dipakai.");
  var row = {
    id: id,
    nama: String(payload.nama || "Kategori"),
    slug: slug,
    deskripsi: String(payload.deskripsi || ""),
    urutan: Number(payload.urutan || 0),
    aktif: payload.aktif !== false
  };
  appendSheetRow_(sheet, row);
  return kategorDTO_(row);
}

function updateKategori_(payload) {
  var sheet = getSheet_(SH_KATEGORI);
  var id = String(payload.id || "");
  if (!id) throw new Error("id kategori wajib diisi.");
  var row = findKategoriRow_(sheet, id);
  if (!row) throw new Error("Kategori tidak ditemukan.");

  var values = {};
  ["nama", "slug", "deskripsi", "urutan", "aktif"].forEach(function (key) {
    if (payload[key] !== undefined) values[key] = payload[key];
  });
  if (values.slug !== undefined) values.slug = slugify_(values.slug);
  if (values.aktif === undefined) values.aktif = true;

  var headers = sheetHeaders_(sheet);
  headers.forEach(function (header, index) {
    if (values[header] !== undefined) sheet.getRange(row, index + 1).setValue(values[header]);
  });

  var merged = Object.assign({}, readRowByHeader_(sheet, id), values, { id: id });
  return kategorDTO_(merged);
}

function deleteKategori_(payload) {
  var sheet = getSheet_(SH_KATEGORI);
  var id = String(payload.id || "");
  if (!id) throw new Error("id kategori wajib diisi.");

  var all = allCategories_();
  var target = all.filter(function (cat) {
    return String(cat.id) === id || String(cat.slug) === id;
  })[0];
  if (!target) throw new Error("Kategori tidak ditemukan.");

  var paketSheet = getSheet_(SH_PAKET);
  var fallback = all.filter(function (cat) {
    return String(cat.id) !== String(target.id);
  })[0] || { id: "umum", nama: "Umum", slug: "umum" };

  var paketValues = paketSheet.getDataRange().getValues();
  var paketHeaders = sheetHeaders_(paketSheet);
  var catIndex = paketHeaders.indexOf("kategori");
  if (catIndex !== -1) {
    for (var r = 1; r < paketValues.length; r++) {
      var value = String(paketValues[r][catIndex] || "");
      if (value === String(target.id) || value === String(target.slug)) {
        paketSheet.getRange(r + 1, catIndex + 1).setValue(fallback.id);
      }
    }
  }

  var row = findKategoriRow_(sheet, target.id);
  if (!row) throw new Error("Kategori tidak ditemukan.");
  sheet.deleteRow(row);
  return { deleted: true, id: target.id };
}

function findKategoriRow_(sheet, id) {
  var values = sheet.getDataRange().getValues();
  var headers = sheetHeaders_(sheet);
  var idIndex = headers.indexOf("id");
  if (idIndex === -1) return 0;
  for (var row = 1; row < values.length; row++) {
    if (String(values[row][idIndex] || "") === id) return row + 1;
  }
  return 0;
}

function readRowByHeader_(sheet, id) {
  var values = sheet.getDataRange().getValues();
  var headers = sheetHeaders_(sheet);
  var idIndex = headers.indexOf("id");
  if (idIndex === -1) return {};
  for (var row = 1; row < values.length; row++) {
    if (String(values[row][idIndex] || "") === id) {
      var obj = {};
      headers.forEach(function (header, index) { obj[header] = values[row][index]; });
      return obj;
    }
  }
  return {};
}

function createHalaman_(payload) {
  var sheet = getSheet_(SH_HALAMAN);
  var slug = slugify_(payload.slug || payload.nama || "halaman");
  if (findHalamanRow_(sheet, slug)) throw new Error("slug halaman sudah dipakai.");
  var row = {
    slug: slug,
    nama: String(payload.nama || slug),
    status: String(payload.status || "active"),
    hero_headline: String(payload.hero_headline || ""),
    hero_subheadline: String(payload.hero_subheadline || ""),
    body_html: String(payload.body_html || ""),
    meta_title: String(payload.meta_title || ""),
    meta_description: String(payload.meta_description || ""),
    seo_title: String(payload.seo_title || ""),
    seo_description: String(payload.seo_description || ""),
    urutan: Number(payload.urutan || 0),
    aktif: payload.aktif !== false
  };
  appendSheetRow_(sheet, row);
  return halamanDTO_(row);
}

function updateHalaman_(payload) {
  var sheet = getSheet_(SH_HALAMAN);
  var slug = String(payload.slug || "");
  if (!slug) throw new Error("slug halaman wajib diisi.");
  var row = findHalamanRow_(sheet, slug);
  if (!row) throw new Error("Halaman tidak ditemukan.");

  var values = {};
  ["nama", "status", "hero_headline", "hero_subheadline", "body_html", "meta_title", "meta_description", "seo_title", "seo_description", "urutan", "aktif"].forEach(function (key) {
    if (payload[key] !== undefined) values[key] = payload[key];
  });

  var headers = sheetHeaders_(sheet);
  headers.forEach(function (header, index) {
    if (values[header] !== undefined) sheet.getRange(row, index + 1).setValue(values[header]);
  });

  var merged = Object.assign({}, readHalamanRow_(sheet, slug), values, { slug: slug });
  return halamanDTO_(merged);
}

function findHalamanRow_(sheet, slug) {
  var values = sheet.getDataRange().getValues();
  var headers = sheetHeaders_(sheet);
  var slugIndex = headers.indexOf("slug");
  if (slugIndex === -1) return 0;
  for (var row = 1; row < values.length; row++) {
    if (String(values[row][slugIndex] || "") === slug) return row + 1;
  }
  return 0;
}

function readHalamanRow_(sheet, slug) {
  var values = sheet.getDataRange().getValues();
  var headers = sheetHeaders_(sheet);
  var slugIndex = headers.indexOf("slug");
  if (slugIndex === -1) return {};
  for (var row = 1; row < values.length; row++) {
    if (String(values[row][slugIndex] || "") === slug) {
      var obj = {};
      headers.forEach(function (header, index) { obj[header] = values[row][index]; });
      return obj;
    }
  }
  return {};
}

function createFaq_(payload) {
  var sheet = getSheet_(SH_FAQ);
  var row = {
    id: String(payload.id || "faq-" + Utilities.getUuid()),
    q: String(payload.q || ""),
    a: String(payload.a || ""),
    urutan: Number(payload.urutan || 0),
    aktif: payload.aktif !== false
  };
  appendSheetRow_(sheet, row);
  return faqDTO_(row);
}

function updateFaq_(payload) {
  var sheet = getSheet_(SH_FAQ);
  var id = String(payload.id || "");
  if (!id) throw new Error("id FAQ wajib diisi.");
  var row = findFaqRow_(sheet, id);
  if (!row) throw new Error("FAQ tidak ditemukan.");

  var values = {};
  ["q", "a", "urutan", "aktif"].forEach(function (key) {
    if (payload[key] !== undefined) values[key] = payload[key];
  });
  if (values.aktif === undefined) values.aktif = true;

  var headers = sheetHeaders_(sheet);
  headers.forEach(function (header, index) {
    if (values[header] !== undefined) sheet.getRange(row, index + 1).setValue(values[header]);
  });
  return faqDTO_(Object.assign({}, readFaqRow_(sheet, id), values, { id: id }));
}

function deleteFaq_(payload) {
  var sheet = getSheet_(SH_FAQ);
  var id = String(payload.id || "");
  var row = findFaqRow_(sheet, id);
  if (!row) throw new Error("FAQ tidak ditemukan.");
  sheet.deleteRow(row);
  return { deleted: true, id: id };
}

function findFaqRow_(sheet, id) {
  var values = sheet.getDataRange().getValues();
  var headers = sheetHeaders_(sheet);
  var idIndex = headers.indexOf("id");
  if (idIndex === -1) return 0;
  for (var row = 1; row < values.length; row++) {
    if (String(values[row][idIndex] || "") === id) return row + 1;
  }
  return 0;
}

function readFaqRow_(sheet, id) {
  var values = sheet.getDataRange().getValues();
  var headers = sheetHeaders_(sheet);
  var idIndex = headers.indexOf("id");
  if (idIndex === -1) return {};
  for (var row = 1; row < values.length; row++) {
    if (String(values[row][idIndex] || "") === id) {
      var obj = {};
      headers.forEach(function (header, index) { obj[header] = values[row][index]; });
      return obj;
    }
  }
  return {};
}

function createUseCase_(payload) {
  var sheet = getSheet_(SH_USECASE);
  var row = {
    id: String(payload.id || "use-" + Utilities.getUuid()),
    nama: String(payload.nama || ""),
    deskripsi: String(payload.deskripsi || ""),
    urutan: Number(payload.urutan || 0),
    aktif: payload.aktif !== false
  };
  appendSheetRow_(sheet, row);
  return usecaseDTO_(row);
}

function updateUseCase_(payload) {
  var sheet = getSheet_(SH_USECASE);
  var id = String(payload.id || "");
  if (!id) throw new Error("id use case wajib diisi.");
  var row = findUseCaseRow_(sheet, id);
  if (!row) throw new Error("Use case tidak ditemukan.");

  var values = {};
  ["nama", "deskripsi", "urutan", "aktif"].forEach(function (key) {
    if (payload[key] !== undefined) values[key] = payload[key];
  });
  if (values.aktif === undefined) values.aktif = true;

  var headers = sheetHeaders_(sheet);
  headers.forEach(function (header, index) {
    if (values[header] !== undefined) sheet.getRange(row, index + 1).setValue(values[header]);
  });
  return usecaseDTO_(Object.assign({}, readUseCaseRow_(sheet, id), values, { id: id }));
}

function deleteUseCase_(payload) {
  var sheet = getSheet_(SH_USECASE);
  var id = String(payload.id || "");
  var row = findUseCaseRow_(sheet, id);
  if (!row) throw new Error("Use case tidak ditemukan.");
  sheet.deleteRow(row);
  return { deleted: true, id: id };
}

function findUseCaseRow_(sheet, id) {
  var values = sheet.getDataRange().getValues();
  var headers = sheetHeaders_(sheet);
  var idIndex = headers.indexOf("id");
  if (idIndex === -1) return 0;
  for (var row = 1; row < values.length; row++) {
    if (String(values[row][idIndex] || "") === id) return row + 1;
  }
  return 0;
}

function readUseCaseRow_(sheet, id) {
  var values = sheet.getDataRange().getValues();
  var headers = sheetHeaders_(sheet);
  var idIndex = headers.indexOf("id");
  if (idIndex === -1) return {};
  for (var row = 1; row < values.length; row++) {
    if (String(values[row][idIndex] || "") === id) {
      var obj = {};
      headers.forEach(function (header, index) { obj[header] = values[row][index]; });
      return obj;
    }
  }
  return {};
}

function updateSetting_(payload) {
  var key = String(payload.key || "").trim();
  var value = payload.value === undefined || payload.value === null ? "" : String(payload.value);
  if (!key) throw new Error("key setelan wajib diisi.");
  if (key === "admin_username" && value.trim() === "") throw new Error("Username admin tidak boleh kosong.");
  if (key === "admin_password" && value.trim() === "") throw new Error("Password admin tidak boleh kosong.");
  var sheet = getSheet_(SH_SETELAN);
  var created = setSettingValue_(sheet, key, value);
  return { key: key, created: created };
}

function deleteHalaman_(payload) {
  var sheet = getSheet_(SH_HALAMAN);
  var slug = String(payload.slug || "");
  if (!slug) throw new Error("slug halaman wajib diisi.");
  var row = findHalamanRow_(sheet, slug);
  if (!row) throw new Error("Halaman tidak ditemukan.");
  sheet.deleteRow(row);
  return { deleted: true, slug: slug };
}

function setSettingValue_(sheet, key, value) {
  var values = sheet.getDataRange().getValues();
  if (values.length < 2) {
    sheet.appendRow([key, value]);
    return true;
  }
  var headers = sheetHeaders_(sheet);
  var keyIndex = headers.indexOf("key");
  var valueIndex = headers.indexOf("value");
  if (keyIndex === -1 || valueIndex === -1) throw new Error("Header key/value tidak ditemukan.");

  for (var row = 1; row < values.length; row++) {
    if (String(values[row][keyIndex] || "").trim() === key) {
      sheet.getRange(row + 1, valueIndex + 1).setValue(value);
      return false;
    }
  }
  sheet.appendRow([key, value]);
  return true;
}

/* --------------------------------------------------------------------------
   AUTH
   -------------------------------------------------------------------------- */

function handleLogin_(payload) {
  var username = String(payload.username || "").trim();
  var password = String(payload.password || "");
  var settings = getSettingsMap_();
  var expectedUser = String(settings.admin_username || "").trim();
  var expectedPass = String(settings.admin_password || "");

  if (!expectedUser || !expectedPass) {
    throw new Error("Kredensial admin belum diisi.");
  }

  checkLoginThrottle_(username);
  if (username !== expectedUser || password !== expectedPass) {
    registerFailedLogin_(username);
    throw new Error("Kredensial tidak valid.");
  }

  clearLoginThrottle_(username);
  var token = Utilities.getUuid();
  var tokenHash = passwordHash_(password);
  CacheService.getScriptCache().put("rizz_token_" + token, JSON.stringify({
    username: username,
    passwordHash: tokenHash,
    expires: Date.now() + 3600000
  }), 3600);

  return { token: token, expires_in: 3600 };
}

function requireAuth_(payload) {
  var token = String(payload.token || "");
  if (!token) throw new Error("Token wajib diisi.");
  var raw = CacheService.getScriptCache().get("rizz_token_" + token);
  if (!raw) throw new Error("Token tidak valid atau kedaluwarsa.");

  var record;
  try { record = JSON.parse(raw); } catch (e) { throw new Error("Token tidak valid."); }
  if (!record || !record.expires || Date.now() > Number(record.expires)) {
    throw new Error("Token kedaluwarsa.");
  }

  var settings = getSettingsMap_();
  var currentHash = passwordHash_(String(settings.admin_password || ""));
  if (record.passwordHash !== currentHash) {
    throw new Error("Password berubah; login ulang.");
  }
  return record.username;
}

function passwordHash_(password) {
  return Utilities.base64EncodeWebSafe(
    Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(password))
  );
}

function checkLoginThrottle_(username) {
  var key = "rizz_login_" + username;
  var count = Number(CacheService.getScriptCache().get(key) || 0);
  if (count >= 8) {
    throw new Error("Terlalu banyak percobaan. Coba lagi dalam 10 menit.");
  }
}

function registerFailedLogin_(username) {
  var key = "rizz_login_" + username;
  var count = Number(CacheService.getScriptCache().get(key) || 0) + 1;
  CacheService.getScriptCache().put(key, String(count), 600);
}

function clearLoginThrottle_(username) {
  CacheService.getScriptCache().remove("rizz_login_" + username);
}

function handleLogPesan_(payload) {
  if (String(payload.website || "").trim()) {
    return { ok: true, data: { accepted: true } };
  }

  var nama = String(payload.nama || "").trim();
  var telegram = String(payload.telegram || "").trim();
  var paket = String(payload.paket || "").trim();
  var pesan = String(payload.pesan || "").trim();

  if (!nama || !telegram || !pesan) throw new Error("Nama, kontak, dan pesan wajib diisi.");
  if (pesan.length < 10) throw new Error("Pesan terlalu pendek.");

  var cache = CacheService.getScriptCache();
  var count = Number(cache.get("rizz_contact_count") || 0);
  if (count >= 10) throw new Error("Terlalu banyak pesan. Coba lagi sebentar.");
  cache.put("rizz_contact_count", String(count + 1), 60);

  var sheet = getSheet_(SH_PESAN);
  appendSheetRow_(sheet, {
    timestamp: new Date(),
    nama: nama,
    telegram: telegram,
    paket: paket,
    pesan: pesan,
    id: "msg-" + Utilities.getUuid(),
    status: "baru"
  });

  return { ok: true, data: { accepted: true } };
}

/* --------------------------------------------------------------------------
   UTIL
   -------------------------------------------------------------------------- */

function parsePayload_(e) {
  var raw = "";
  if (e && e.postData && e.postData.contents) raw = e.postData.contents;
  else if (e && e.parameter) raw = JSON.stringify(e.parameter);

  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch (err) {
    return Object.assign({}, e.parameter || {});
  }
}

function json_(ok, data, error) {
  var payload = { ok: ok };
  if (data !== undefined && data !== null) payload.data = data;
  if (error) payload.error = error;
  return ContentService.createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function slugify_(value) {
  return String(value || "")
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}