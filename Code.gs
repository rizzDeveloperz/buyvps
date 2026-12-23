/**
 * RIZZ CELL — Google Apps Script backend
 * Data storage: Google Sheets.
 *
 * Deploy as a web app:
 *  - Execute as: Me
 *  - Who has access: Anyone (public reads) / anyone with the token (admin actions)
 *
 * Main sheets: Paket, Kategori, Halaman, FAQ, Usecase, Pesan, Setelan.
 * Missing sheets/columns are created on first use.
 */

const HEADERS = {
  Paket: [
    "id", "nama", "harga", "badge", "fitur", "urutan", "aktif",
    "kategori", "deskripsi", "vcpu", "ram", "storage", "network", "cocok_for"
  ],
  Kategori: ["id", "nama", "slug", "deskripsi", "urutan", "aktif"],
  Halaman: [
    "id", "slug", "nama", "status", "hero_headline", "hero_subheadline",
    "body_html", "meta_title", "meta_description", "seo_title",
    "seo_description", "urutan", "aktif"
  ],
  FAQ: ["id", "q", "a", "urutan", "aktif"],
  Usecase: ["id", "nama", "deskripsi", "urutan", "aktif"],
  Pesan: ["id", "timestamp", "nama", "telegram", "paket", "pesan", "status", "website"],
  Setelan: ["key", "value"]
};

const SITE_TIMEOUT_MS = 20000;

function doGet(e) {
  const action = String((e && e.parameter && e.parameter.action) || "site");
  try {
    ensureSetup_();
    if (action === "site") return json({ ok: true, data: getSiteData_() });
    if (action === "paket") return json({ ok: true, data: { paket: getPackages_(false) } });
    return json({ ok: false, error: "Action tidak dikenal." });
  } catch (error) {
    return json({ ok: false, error: safeError_(error) });
  }
}

function doPost(e) {
  let payload;
  try {
    payload = JSON.parse((e && e.postData && e.postData.contents) || "{}");
  } catch (error) {
    return json({ ok: false, error: "Payload JSON tidak valid." });
  }

  const action = String(payload.action || "");
  try {
    ensureSetup_();

    switch (action) {
      case "login":
        return json({ ok: true, data: login_(payload) });

      case "list-paket":
        requireAuth_(payload);
        return json({ ok: true, data: { paket: getPackages_(true) } });

      case "create-paket":
        requireAuth_(payload);
        return json({ ok: true, data: savePackage_(payload, null) });

      case "update-paket":
        requireAuth_(payload);
        return json({ ok: true, data: savePackage_(payload, payload.id) });

      case "toggle-paket":
        requireAuth_(payload);
        return json({ ok: true, data: togglePackage_(payload.id) });

      case "delete-paket":
        requireAuth_(payload);
        return json({ ok: true, data: deleteRow_("Paket", payload.id) });

      case "list-kategori":
        requireAuth_(payload);
        return json({ ok: true, data: { kategori: getCategories_(true) } });

      case "create-kategori":
        requireAuth_(payload);
        return json({ ok: true, data: saveCategory_(payload, null) });

      case "update-kategori":
        requireAuth_(payload);
        return json({ ok: true, data: saveCategory_(payload, payload.id) });

      case "delete-kategori":
        requireAuth_(payload);
        return json({ ok: true, data: deleteCategory_(payload.id) });

      case "list-halaman":
        requireAuth_(payload);
        return json({ ok: true, data: { halaman: getPages_(true) } });

      case "create-halaman":
        requireAuth_(payload);
        return json({ ok: true, data: savePage_(payload, null) });

      case "update-halaman":
        requireAuth_(payload);
        return json({ ok: true, data: savePage_(payload, payload.id) });

      case "delete-halaman":
        requireAuth_(payload);
        return json({ ok: true, data: deletePage_(payload) });

      case "list-faq":
        requireAuth_(payload);
        return json({ ok: true, data: { faq: getFaq_(true) } });

      case "create-faq":
        requireAuth_(payload);
        return json({ ok: true, data: saveFaq_(payload, null) });

      case "update-faq":
        requireAuth_(payload);
        return json({ ok: true, data: saveFaq_(payload, payload.id) });

      case "delete-faq":
        requireAuth_(payload);
        return json({ ok: true, data: deleteRow_("FAQ", payload.id) });

      case "list-usecase":
        requireAuth_(payload);
        return json({ ok: true, data: { usecase: getUsecases_(true) } });

      case "create-usecase":
        requireAuth_(payload);
        return json({ ok: true, data: saveUsecase_(payload, null) });

      case "update-usecase":
        requireAuth_(payload);
        return json({ ok: true, data: saveUsecase_(payload, payload.id) });

      case "delete-usecase":
        requireAuth_(payload);
        return json({ ok: true, data: deleteRow_("Usecase", payload.id) });

      case "list-pesan":
        requireAuth_(payload);
        return json({ ok: true, data: { pesan: getMessages_(true) } });

      case "log-pesan":
        return json({ ok: true, data: logMessage_(payload) });

      case "list-setelan":
        requireAuth_(payload);
        return json({ ok: true, data: { setelan: getSettings_() } });

      case "update-setelan":
        requireAuth_(payload);
        return json({ ok: true, data: updateSetting_(payload.key, payload.value) });

      default:
        return json({ ok: false, error: "Action tidak dikenal." });
    }
  } catch (error) {
    return json({ ok: false, error: safeError_(error) });
  }
}

function json(value) {
  return ContentService
    .createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}

function safeError_(error) {
  return error && error.message ? error.message : String(error);
}

/* ------------------------------------------------------------------ Setup */

function ensureSetup_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  ensureSheet_("Paket", HEADERS.Paket);
  ensureSheet_("Kategori", HEADERS.Kategori);
  ensureSheet_("Halaman", HEADERS.Halaman);
  ensureSheet_("FAQ", HEADERS.FAQ);
  ensureSheet_("Usecase", HEADERS.Usecase);
  ensureSheet_("Pesan", HEADERS.Pesan);
  ensureSheet_("Setelan", HEADERS.Setelan);

  if (getRows_("Kategori").length === 0) seedCategories_();
  if (getRows_("Paket").length === 0) seedPackages_(getRows_("Kategori"));
  if (getRows_("Halaman").length === 0) seedPages_();
  if (getRows_("FAQ").length === 0) seedFaq_();
  if (getRows_("Usecase").length === 0) seedUsecases_();
  if (getRows_("Setelan").length === 0) seedSettings_();
}

function ensureSheet_(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);

  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    return sheet;
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    return sheet;
  }

  const existing = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const missing = headers.filter((header) => existing.indexOf(header) === -1);

  if (missing.length) {
    const start = sheet.getLastColumn() + 1;
    sheet.getRange(1, start, 1, missing.length).setValues(missing.map((header) => [header]));
  }

  return sheet;
}

function getRows_(name) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sheet || sheet.getLastRow() === 0) return [];

  const values = sheet.getDataRange().getValues();
  if (!values.length) return [];

  const headers = values[0];
  return values.slice(1)
    .filter((row) => row.some((cell) => cell !== "" && cell !== null))
    .map((row) => {
      const item = {};
      headers.forEach((header, index) => {
        item[header] = row[index];
      });
      return item;
    });
}

function headers_(name) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sheet || sheet.getLastRow() === 0) return [];
  return sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
}

function appendRow_(name, item) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  const headers = headers_(name);
  sheet.appendRow(headers.map((header) => item[header] == null ? "" : item[header]));
}

function updateRowById_(name, id, updates) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sheet || sheet.getLastRow() === 0) return false;

  const values = sheet.getDataRange().getValues();
  const headers = values[0];
  const idIndex = headers.indexOf("id");

  for (let rowIndex = 1; rowIndex < values.length; rowIndex++) {
    if (String(values[rowIndex][idIndex]) === String(id)) {
      headers.forEach((header, columnIndex) => {
        if (updates[header] !== undefined) values[rowIndex][columnIndex] = updates[header];
      });
      sheet.getRange(rowIndex + 1, 1, 1, headers.length).setValues(values[rowIndex]);
      return true;
    }
  }

  return false;
}

function deleteRowById_(name, id) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sheet || sheet.getLastRow() === 0) return { deleted: false };

  const values = sheet.getDataRange().getValues();
  const headers = values[0];
  const idIndex = headers.indexOf("id");
  const kept = values.filter((row, index) => index === 0 || String(row[idIndex]) !== String(id));

  if (kept.length === values.length) return { deleted: false };

  sheet.getRange(1, 1, kept.length, headers.length).setValues(kept);
  return { deleted: true };
}

function deleteRow_(name, id) {
  return deleteRowById_(name, id);
}

function nextOrder_(name) {
  const rows = getRows_(name);
  return rows.reduce((max, row) => Math.max(max, Number(row.urutan) || 0), 0) + 1;
}

function uuid_() {
  return Utilities.getUuid();
}

function parseBool_(value) {
  return value === true || ["true", "TRUE", "1", "yes", "YES", "aktif", "ACTIVE"].indexOf(String(value)) !== -1;
}

function parseList_(value) {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
  if (value == null) return [];
  return String(value)
    .split(/[|,]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function listValue_(value) {
  if (Array.isArray(value)) return value.join("|");
  if (value == null) return "";
  return String(value);
}

function slugify_(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function uniqueSlug_(rows, base) {
  const cleaned = slugify_(base) || "halaman";
  const taken = new Set(rows.map((row) => String(row.slug || "")));
  if (!taken.has(cleaned)) return cleaned;
  let index = 2;
  while (taken.has(cleaned + "-" + index)) index++;
  return cleaned + "-" + index;
}

function findCategoryById_(categories, id) {
  if (!id) return null;
  return categories.find((category) => String(category.id) === String(id)) || null;
}

/* ------------------------------------------------------------------ Normalizers */

function getCategories_(includeInactive) {
  const rows = getRows_("Kategori");
  return rows.map((row) => ({
    id: row.id || uuid_(),
    nama: row.nama || "",
    slug: row.slug || slugify_(row.nama),
    deskripsi: row.deskripsi || "",
    urutan: Number(row.urutan || 0),
    aktif: parseBool_(row.aktif)
  })).filter((category) => includeInactive || category.aktif)
    .sort((a, b) => a.urutan - b.urutan);
}

function getPackages_(includeInactive) {
  const categories = getCategories_(true);
  const rows = getRows_("Paket");

  return rows.map((row) => {
    const category = findCategoryById_(categories, row.kategori || row.kategori_id);
    return {
      id: row.id || uuid_(),
      nama: row.nama || "",
      harga: row.harga == null ? "" : String(row.harga),
      badge: row.badge || "",
      fitur: parseList_(row.fitur),
      urutan: Number(row.urutan || 0),
      aktif: parseBool_(row.aktif),
      kategori: category || {
        id: row.kategori || "",
        nama: row.kategori || "Umum",
        slug: row.kategori || "umum",
        deskripsi: "",
        urutan: 0,
        aktif: true
      },
      deskripsi: row.deskripsi || "",
      vcpu: row.vcpu || "",
      ram: row.ram || "",
      storage: row.storage || "",
      network: row.network || "",
      cocok_for: parseList_(row.cocok_for)
    };
  }).filter((package_) => includeInactive || package_.aktif)
    .sort((a, b) => a.urutan - b.urutan);
}

function getPages_(includeInactive) {
  return getRows_("Halaman").map((row) => ({
    id: row.id || row.slug || uuid_(),
    slug: row.slug || "",
    nama: row.nama || "",
    status: row.status || "active",
    hero_headline: row.hero_headline || "",
    hero_subheadline: row.hero_subheadline || "",
    body_html: row.body_html || "",
    meta_title: row.meta_title || "",
    meta_description: row.meta_description || "",
    seo_title: row.seo_title || "",
    seo_description: row.seo_description || "",
    urutan: Number(row.urutan || 0),
    aktif: parseBool_(row.aktif) && row.status !== "draft"
  })).filter((page) => includeInactive || page.aktif)
    .sort((a, b) => a.urutan - b.urutan);
}

function getFaq_(includeInactive) {
  return getRows_("FAQ").map((row) => ({
    id: row.id || uuid_(),
    q: row.q || "",
    a: row.a || "",
    urutan: Number(row.urutan || 0),
    aktif: parseBool_(row.aktif)
  })).filter((item) => includeInactive || item.aktif)
    .sort((a, b) => a.urutan - b.urutan);
}

function getUsecases_(includeInactive) {
  return getRows_("Usecase").map((row) => ({
    id: row.id || uuid_(),
    nama: row.nama || "",
    deskripsi: row.deskripsi || "",
    urutan: Number(row.urutan || 0),
    aktif: parseBool_(row.aktif)
  })).filter((item) => includeInactive || item.aktif)
    .sort((a, b) => a.urutan - b.urutan);
}

function getMessages_(includeInactive) {
  return getRows_("Pesan").map((row) => ({
    id: row.id || uuid_(),
    timestamp: row.timestamp || "",
    nama: row.nama || "",
    telegram: row.telegram || "",
    paket: row.paket || "",
    pesan: row.pesan || "",
    status: row.status || "baru",
    website: row.website || ""
  })).sort((a, b) => String(b.timestamp).localeCompare(String(a.timestamp)));
}

function getSettings_() {
  const settings = {};
  getRows_("Setelan").forEach((row) => {
    if (row.key) settings[row.key] = row.value;
  });
  return settings;
}

function publicSettings_(settings) {
  const publicSettings = {};
  Object.keys(settings).forEach((key) => {
    if (key === "admin_username" || key === "admin_password") return;
    publicSettings[key] = settings[key];
  });
  return publicSettings;
}

function getSiteData_() {
  const packages = getPackages_(false);
  const categories = getCategories_(true);
  const pages = getPages_(true);
  const faq = getFaq_(true);
  const usecases = getUsecases_(true);
  const settings = getSettings_();

  return {
    setelan: publicSettings_(settings),
    paket: packages.filter((package_) => package_.aktif),
    kategori: categories.filter((category) => category.aktif),
    halaman: pages.filter((page) => page.aktif),
    faq: faq.filter((item) => item.aktif),
    usecase: usecases.filter((item) => item.aktif)
  };
}

/* ------------------------------------------------------------------ Auth */

function authVersion_() {
  return PropertiesService.getScriptProperties().getProperty("auth_version") || "1";
}

function incrementAuthVersion_() {
  const props = PropertiesService.getScriptProperties();
  props.setProperty("auth_version", String(Number(authVersion_()) + 1));
}

function login_(payload) {
  const settings = getSettings_();
  const expectedUser = String(settings.admin_username || "");
  const expectedPassword = String(settings.admin_password || "");

  if (!expectedUser || !expectedPassword) {
    throw new Error("Kredensial admin belum diisi di sheet Setelan.");
  }

  const cache = CacheService.getScriptCache();
  const attemptKey = "login_attempts_" + String(payload.username || "");
  const attempts = Number(cache.get(attemptKey) || 0);

  if (attempts >= 8) {
    throw new Error("Terlalu banyak percobaan login. Coba lagi beberapa menit.");
  }

  const username = String(payload.username || "");
  const password = String(payload.password || "");

  if (username !== expectedUser || password !== expectedPassword) {
    cache.put(attemptKey, String(attempts + 1), 600);
    throw new Error("Username atau password salah.");
  }

  const token = Utilities.getUuid();
  cache.put(
    "auth_" + token,
    JSON.stringify({ username: username, version: authVersion_() }),
    3600
  );

  return { token: token, expires_in: 3600 };
}

function requireAuth_(payload) {
  const token = String(payload.token || "");
  if (!token) throw new Error("Token admin tidak ada.");

  const cache = CacheService.getScriptCache();
  const raw = cache.get("auth_" + token);
  if (!raw) throw new Error("Sesi admin tidak valid atau sudah berakhir.");

  let session;
  try {
    session = JSON.parse(raw);
  } catch (error) {
    throw new Error("Sesi admin tidak valid.");
  }

  if (String(session.version) !== authVersion_()) {
    throw new Error("Sesi admin berakhir karena password berubah. Masuk lagi.");
  }

  return session.username;
}

/* ------------------------------------------------------------------ Paket */

function savePackage_(payload, id) {
  const sheet = ensureSheet_("Paket", HEADERS.Paket);
  const headers = headers_("Paket");
  const existing = id ? getRows_("Paket").find((row) => String(row.id) === String(id)) : null;
  const row = {};

  headers.forEach((header) => { row[header] = ""; });
  if (existing) Object.assign(row, existing);

  row.id = id || uuid_();
  row.nama = payload.nama != null ? payload.nama : row.nama || "";
  row.harga = payload.harga != null ? payload.harga : row.harga || "";
  row.badge = payload.badge != null ? payload.badge : row.badge || "";
  row.fitur = payload.fitur != null ? listValue_(payload.fitur) : row.fitur || "";
  row.cocok_for = payload.cocok_for != null ? listValue_(payload.cocok_for) : row.cocok_for || "";
  row.urutan = payload.urutan != null ? Number(payload.urutan || 0) : Number(row.urutan || 0);
  row.aktif = payload.aktif !== false;
  row.kategori = payload.kategori != null
    ? (payload.kategori && payload.kategori.id ? payload.kategori.id : payload.kategori)
    : row.kategori || "";
  row.deskripsi = payload.deskripsi != null ? payload.deskripsi : row.deskripsi || "";
  row.vcpu = payload.vcpu != null ? payload.vcpu : row.vcpu || "";
  row.ram = payload.ram != null ? payload.ram : row.ram || "";
  row.storage = payload.storage != null ? payload.storage : row.storage || "";
  row.network = payload.network != null ? payload.network : row.network || "";

  if (existing) {
    updateRowById_("Paket", row.id, row);
  } else {
    appendRow_("Paket", row);
  }

  return { id: row.id };
}

function togglePackage_(id) {
  const rows = getRows_("Paket");
  const row = rows.find((entry) => String(entry.id) === String(id));
  if (!row) throw new Error("Paket tidak ditemukan.");
  updateRowById_("Paket", id, { aktif: !parseBool_(row.aktif) });
  return { id: id };
}

function deleteCategory_(id) {
  const categories = getCategories_(true);
  const target = categories.find((category) => String(category.id) === String(id));
  if (!target) throw new Error("Kategori tidak ditemukan.");

  let fallback = categories.find((category) => category.nama === "Umum" && category.aktif);
  if (!fallback) {
    fallback = { id: uuid_(), nama: "Umum", slug: "umum", deskripsi: "", urutan: 0, aktif: true };
    appendRow_("Kategori", fallback);
  }

  const packages = getRows_("Paket");
  packages.forEach((package_) => {
    if (String(package_.kategori || package_.kategori_id) === String(id)) {
      updateRowById_("Paket", package_.id, { kategori: fallback.id });
    }
  });

  return deleteRowById_("Kategori", id);
}

/* ------------------------------------------------------------------ Kategori */

function saveCategory_(payload, id) {
  const existing = id ? getRows_("Kategori").find((row) => String(row.id) === String(id)) : null;
  const row = {};
  headers_("Kategori").forEach((header) => { row[header] = ""; });
  if (existing) Object.assign(row, existing);

  row.id = id || uuid_();
  row.nama = payload.nama != null ? payload.nama : row.nama || "";
  row.slug = payload.slug != null ? payload.slug : row.slug || slugify_(row.nama);
  row.deskripsi = payload.deskripsi != null ? payload.deskripsi : row.deskripsi || "";
  row.urutan = payload.urutan != null ? Number(payload.urutan || 0) : Number(row.urutan || 0);
  row.aktif = payload.aktif !== false;

  if (existing) updateRowById_("Kategori", row.id, row);
  else appendRow_("Kategori", row);

  return { id: row.id };
}

/* ------------------------------------------------------------------ Halaman */

function savePage_(payload, id) {
  const rows = getRows_("Halaman");
  const existing = id
    ? rows.find((row) => String(row.id) === String(id))
    : rows.find((row) => String(row.slug) === String(payload.slug));

  const row = {};
  headers_("Halaman").forEach((header) => { row[header] = ""; });
  if (existing) Object.assign(row, existing);

  row.id = id || existing?.id || uuid_();
  row.slug = payload.slug != null ? payload.slug : row.slug || slugify_(payload.nama);
  row.nama = payload.nama != null ? payload.nama : row.nama || "";
  row.status = payload.status != null ? payload.status : row.status || "active";
  row.hero_headline = payload.hero_headline != null ? payload.hero_headline : row.hero_headline || "";
  row.hero_subheadline = payload.hero_subheadline != null ? payload.hero_subheadline : row.hero_subheadline || "";
  row.body_html = payload.body_html != null ? payload.body_html : row.body_html || "";
  row.meta_title = payload.meta_title != null ? payload.meta_title : row.meta_title || "";
  row.meta_description = payload.meta_description != null ? payload.meta_description : row.meta_description || "";
  row.seo_title = payload.seo_title != null ? payload.seo_title : row.seo_title || "";
  row.seo_description = payload.seo_description != null ? payload.seo_description : row.seo_description || "";
  row.urutan = payload.urutan != null ? Number(payload.urutan || 0) : Number(row.urutan || 0);
  row.aktif = payload.aktif !== false;

  if (existing) updateRowById_("Halaman", row.id, row);
  else appendRow_("Halaman", row);

  return { id: row.id, slug: row.slug };
}

function deletePage_(payload) {
  const rows = getRows_("Halaman");
  const target = rows.find((row) =>
    (payload.id && String(row.id) === String(payload.id)) ||
    (payload.slug && String(row.slug) === String(payload.slug))
  );
  if (!target) throw new Error("Halaman tidak ditemukan.");
  return deleteRowById_("Halaman", target.id);
}

/* ------------------------------------------------------------------ FAQ / Usecase */

function saveFaq_(payload, id) {
  const existing = id ? getRows_("FAQ").find((row) => String(row.id) === String(id)) : null;
  const row = {};
  headers_("FAQ").forEach((header) => { row[header] = ""; });
  if (existing) Object.assign(row, existing);

  row.id = id || uuid_();
  row.q = payload.q != null ? payload.q : row.q || "";
  row.a = payload.a != null ? payload.a : row.a || "";
  row.urutan = payload.urutan != null ? Number(payload.urutan || 0) : Number(row.urutan || 0);
  row.aktif = payload.aktif !== false;

  if (existing) updateRowById_("FAQ", row.id, row);
  else appendRow_("FAQ", row);

  return { id: row.id };
}

function saveUsecase_(payload, id) {
  const existing = id ? getRows_("Usecase").find((row) => String(row.id) === String(id)) : null;
  const row = {};
  headers_("Usecase").forEach((header) => { row[header] = ""; });
  if (existing) Object.assign(row, existing);

  row.id = id || uuid_();
  row.nama = payload.nama != null ? payload.nama : row.nama || "";
  row.deskripsi = payload.deskripsi != null ? payload.deskripsi : row.deskripsi || "";
  row.urutan = payload.urutan != null ? Number(payload.urutan || 0) : Number(row.urutan || 0);
  row.aktif = payload.aktif !== false;

  if (existing) updateRowById_("Usecase", row.id, row);
  else appendRow_("Usecase", row);

  return { id: row.id };
}

/* ------------------------------------------------------------------ Pesan */

function logMessage_(payload) {
  const row = {
    id: uuid_(),
    timestamp: new Date().toISOString(),
    nama: payload.nama || "",
    telegram: payload.telegram || "",
    paket: payload.paket || "",
    pesan: payload.pesan || "",
    status: "baru",
    website: payload.website || ""
  };
  appendRow_("Pesan", row);
  return { id: row.id };
}

/* ------------------------------------------------------------------ Setelan */

function updateSetting_(key, value) {
  if (!key) throw new Error("Key setelan wajib diisi.");

  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Setelan");
  const values = sheet.getDataRange().getValues();
  const headers = values[0];
  const keyIndex = headers.indexOf("key");
  const valueIndex = headers.indexOf("value");

  let found = false;
  for (let rowIndex = 1; rowIndex < values.length; rowIndex++) {
    if (String(values[rowIndex][keyIndex]) === String(key)) {
      values[rowIndex][valueIndex] = value;
      sheet.getRange(rowIndex + 1, 1, 1, headers.length).setValues(values[rowIndex]);
      found = true;
      break;
    }
  }

  if (!found) appendRow_("Setelan", { key: key, value: value });

  if (String(key) === "admin_password" || String(key) === "admin_username") incrementAuthVersion_();

  return { key: key, value: value };
}

/* ------------------------------------------------------------------ Seed data */

function seedCategories_() {
  const defaults = [
    { nama: "Umum", slug: "umum", deskripsi: "Kebutuhan umum dan lab ringan." },
    { nama: "Developer", slug: "developer", deskripsi: "API, backend, database, dan aplikasi." },
    { nama: "Kreatif", slug: "kreatif", deskripsi: "Media, creative, dan produksi." }
  ];
  defaults.forEach((item, index) => {
    appendRow_("Kategori", Object.assign({
      id: uuid_(),
      urutan: index + 1,
      aktif: true
    }, item));
  });
}

function seedPackages_(categories) {
  const umum = categories.find((category) => category.nama === "Umum") || categories[0] || { id: "", nama: "Umum", slug: "umum" };
  const developer = categories.find((category) => category.nama === "Developer") || categories[1] || umum;

  const defaults = [
    {
      nama: "Beginner",
      harga: "40000",
      badge: "Paling hemat",
      fitur: ["IPv4 publik", "DDoS protection", "NVMe enterprise"],
      cocok_for: ["Website & blog", "Lab & belajar"],
      kategori: umum.id,
      deskripsi: "Untuk website, blog, dan lab ringan.",
      vcpu: "1", ram: "2 GB", storage: "20 GB NVMe", network: "10 Gbps"
    },
    {
      nama: "Medium",
      harga: "60000",
      badge: "",
      fitur: ["IPv4 publik", "DDoS protection", "NVMe enterprise"],
      cocok_for: ["API & backend", "Database"],
      kategori: developer.id,
      deskripsi: "Untuk API, backend, dan database dengan beban sedang.",
      vcpu: "2", ram: "4 GB", storage: "40 GB NVMe", network: "10 Gbps"
    },
    {
      nama: "Developer",
      harga: "75000",
      badge: "Terlaris",
      fitur: ["IPv4 publik", "DDoS protection", "NVMe enterprise"],
      cocok_for: ["Bot & otomasi", "Media & creative"],
      kategori: developer.id,
      deskripsi: "Untuk bot, otomasi, dan aplikasi yang butuh headroom.",
      vcpu: "4", ram: "8 GB", storage: "80 GB NVMe", network: "10 Gbps"
    }
  ];

  defaults.forEach((item, index) => {
    appendRow_("Paket", Object.assign({
      id: uuid_(),
      urutan: index + 1,
      aktif: true
    }, item));
  });
}

function seedPages_() {
  const defaults = [
    {
      slug: "home",
      nama: "Beranda",
      status: "active",
      hero_headline: "VPS untuk yang butuh server yang cukup kuat.",
      hero_subheadline: "Montréal, NVMe enterprise, dan koneksi 10 Gbps untuk website, API, bot, dan database.",
      urutan: 1
    },
    {
      slug: "paket",
      nama: "Paket",
      status: "active",
      hero_headline: "Tiga paket, satu standar.",
      hero_subheadline: "RAM, vCPU, dan storage bisa Anda sesuaikan. Infrastrukturnya sama.",
      urutan: 2
    },
    {
      slug: "datacenter",
      nama: "Datacenter",
      status: "active",
      hero_headline: "Di Montréal, dengan standar serius.",
      hero_subheadline: "Lokasi, spesifikasi, dan proteksi yang dipakai untuk semua paket.",
      urutan: 3
    },
    {
      slug: "tentang",
      nama: "Tentang",
      status: "active",
      hero_headline: "Tentang RIZZ CELL.",
      hero_subheadline: "Semua paket pakai infrastruktur yang sama; yang berubah adalah kebutuhan Anda.",
      urutan: 4
    },
    {
      slug: "faq",
      nama: "FAQ",
      status: "active",
      hero_headline: "Pertanyaan yang sering muncul.",
      hero_subheadline: "Kalau jawabannya belum ada, kirim ke Telegram.",
      urutan: 5
    },
    {
      slug: "kontak",
      nama: "Kontak",
      status: "active",
      hero_headline: "Konsultasi sebelum memilih paket.",
      hero_subheadline: "Sebutkan kebutuhan Anda: kebutuhan utama, RAM/storage, dan jumlah container/session.",
      urutan: 6
    }
  ];

  defaults.forEach((item, index) => {
    appendRow_("Halaman", Object.assign({
      id: uuid_(),
      body_html: "",
      meta_title: "",
      meta_description: "",
      seo_title: "",
      seo_description: "",
      aktif: true
    }, item, { urutan: index + 1 }));
  });
}

function seedFaq_() {
  const defaults = [
    { q: "Apakah ada minimum langganan?", a: "Tidak. Semua paket bisa dihentikan kapan saja." },
    { q: "Apakah bisa beli tanpa kontrak?", a: "Ya. Tidak ada biaya kontrak tersembunyi." },
    { q: "Apa bedanya paket?", a: "RAM, vCPU, dan storage. Jaringan dan proteksi sama." },
    { q: "Apakah bisa upgrade?", a: "Bisa. Konsultasikan kebutuhan Anda sebelum memilih." }
  ];
  defaults.forEach((item, index) => {
    appendRow_("FAQ", { id: uuid_(), q: item.q, a: item.a, urutan: index + 1, aktif: true });
  });
}

function seedUsecases_() {
  const defaults = [
    { nama: "Website & blog", deskripsi: "Situs statis, CMS, atau blog dengan trafik sedang." },
    { nama: "API & backend", deskripsi: "Rest API, microservice, dan backend yang butuh stabil." },
    { nama: "Bot & otomasi", deskripsi: "Bot Telegram, otomasi, dan job yang berjalan terus." },
    { nama: "Database", deskripsi: "PostgreSQL, MySQL, atau database lain untuk aplikasi." },
    { nama: "Media & creative", deskripsi: "Processing media, rendering, dan produksi." },
    { nama: "Lab & belajar", deskripsi: "Eksperimen, belajar, dan proyek pribadi." }
  ];
  defaults.forEach((item, index) => {
    appendRow_("Usecase", Object.assign({
      id: uuid_(),
      urutan: index + 1,
      aktif: true
    }, item));
  });
}

function seedSettings_() {
  const defaults = {
    site_name: "RIZZ CELL",
    site_tagline: "VPS di Montréal",
    telegram_url: "https://t.me/seiiz_1",
    telegram_label: "Konsultasi",
    admin_username: "admin",
    admin_password: "ganti-password-ini"
  };

  Object.keys(defaults).forEach((key) => {
    appendRow_("Setelan", { key: key, value: defaults[key] });
  });

  Logger.log("RIZZ CELL: admin username/password default: admin / ganti-password-ini. Ganti lewat /admin sebelum dipakai.");
}