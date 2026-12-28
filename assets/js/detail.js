/* FADIRA HOST — Rincian biaya modal + PDF (hitam/putih).
 * Dipakai halaman yang menampilkan kartu paket (Beranda & Paket).
 * Tidak ada fitur "Tersimpan"/favorit. */
(function () {
  "use strict";

  var SITE_URL = "https://buyvps.vercel.app";
  var DURASI = [1, 3, 6, 12];
  var current = { package: null, bulan: 1 };

  function byId(id) { return document.getElementById(id); }
  function asArray(value) { return Array.isArray(value) ? value : []; }

  function formatRp(value) {
    var digits = String(value == null ? "" : value).replace(/[^0-9]/g, "");
    if (!digits) return String(value == null ? "" : value);
    var number = Number(digits);
    if (!Number.isFinite(number)) return String(value);
    return "Rp " + number.toLocaleString("id-ID");
  }

  function telegramUrl(settings) {
    var url = String((settings && settings.telegram_url) || "https://t.me/seiiz_1").trim();
    if (/^https?:\/\//i.test(url)) return url;
    return "https://" + url.replace(/^\/+/, "");
  }

  function telegramChat(settings, text) {
    var base = telegramUrl(settings);
    return base + (base.indexOf("?") === -1 ? "?" : "&") + "text=" + encodeURIComponent(text || "");
  }

  function telegramLabel(settings) {
    return telegramUrl(settings).replace(/^https?:\/\//, "").replace(/\/$/, "");
  }

  function packageName(item) {
    return item && item.nama ? String(item.nama) : "Paket";
  }

  function categoryName(item) {
    var k = item && item.kategori;
    if (!k) return "Umum";
    if (typeof k === "string") return k;
    return k.nama || k.nama_lengkap || "Umum";
  }

  function slugify(text) {
    return String(text || "paket")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "paket";
  }

  function refNumber() {
    var d = new Date();
    var pad = function (n) { return String(n).padStart(2, "0"); };
    var stamp = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
    var rand = Math.floor(Math.random() * 9000 + 1000);
    return "FH-" + stamp + "-" + rand;
  }

  function todayStr() {
    return new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" });
  }

  /* ---------- Modal DOM ---------- */

  function buildModal() {
    if (byId("detail-modal")) return;
    var overlay = document.createElement("div");
    overlay.id = "detail-modal";
    overlay.className = "detail-overlay";
    overlay.setAttribute("hidden", "");
    overlay.innerHTML =
      '<div class="detail-dialog" role="dialog" aria-modal="true" aria-labelledby="detail-title">' +
        '<div class="detail-head">' +
          '<div>' +
            '<p class="detail-eyebrow">Rincian biaya</p>' +
            '<h2 class="detail-title" id="detail-title">Paket</h2>' +
          '</div>' +
          '<button class="detail-close" type="button" aria-label="Tutup" data-detail-close>&times;</button>' +
        '</div>' +
        '<div class="detail-body">' +
          '<div class="detail-specs" id="detail-specs"></div>' +
          '<div class="detail-duration">' +
            '<p class="detail-label">Durasi</p>' +
            '<div class="detail-options" id="detail-options" role="group" aria-label="Pilih durasi"></div>' +
          '</div>' +
          '<div class="detail-breakdown" id="detail-breakdown"></div>' +
          '<p class="detail-notes">Estimasi harga, bukan tagihan. Server belum aktif sampai konfirmasi dan pembayaran diselesaikan. Konfigurasi final dan metode pembayaran dikonfirmasi di Telegram.</p>' +
        '</div>' +
        '<div class="detail-foot">' +
          '<button class="btn btn-primary" type="button" data-detail-pdf>Unduh PDF</button>' +
          '<a class="btn btn-ghost" type="button" data-detail-telegram target="_blank" rel="noopener">Chat di Telegram</a>' +
        '</div>' +
      '</div>';
    document.body.appendChild(overlay);

    overlay.addEventListener("click", function (event) {
      if (event.target === overlay || event.target.closest("[data-detail-close]")) close();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !byId("detail-modal").hidden) close();
    });
  }

  function buildOptions() {
    var wrap = byId("detail-options");
    if (!wrap) return;
    wrap.textContent = "";
    DURASI.forEach(function (bulan) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "detail-option";
      btn.setAttribute("data-bulan", String(bulan));
      btn.setAttribute("aria-pressed", bulan === current.bulan ? "true" : "false");
      btn.textContent = bulan + " bulan";
      wrap.appendChild(btn);
    });
  }

  function renderSpecs(item) {
    var box = byId("detail-specs");
    if (!box) return;
    var rows = [
      ["vCPU", item.vcpu],
      ["RAM", item.ram],
      ["Storage", item.storage],
      ["Network", item.network]
    ];
    box.textContent = "";
    rows.forEach(function (row) {
      var cell = document.createElement("div");
      cell.className = "detail-spec";
      var label = document.createElement("span");
      label.textContent = row[0];
      var value = document.createElement("strong");
      value.textContent = row[1] || "—";
      cell.appendChild(label);
      cell.appendChild(value);
      box.appendChild(cell);
    });
  }

  function renderBreakdown() {
    var box = byId("detail-breakdown");
    if (!box) return;
    var item = current.package;
    if (!item) { box.textContent = ""; return; }
    var harga = Number(item.harga) || 0;
    var subtotal = harga * current.bulan;
    var rows = [
      ["Harga per bulan", formatRp(harga)],
      ["Durasi", current.bulan + " bulan"],
      ["Subtotal", formatRp(subtotal)],
      ["TOTAL", formatRp(subtotal)]
    ];
    box.textContent = "";
    rows.forEach(function (row, index) {
      var line = document.createElement("div");
      line.className = "detail-row" + (index === rows.length - 1 ? " detail-row--total" : "");
      var label = document.createElement("span");
      label.textContent = row[0];
      var value = document.createElement("strong");
      value.textContent = row[1];
      line.appendChild(label);
      line.appendChild(value);
      box.appendChild(line);
    });
  }

  function selectBulan(bulan) {
    current.bulan = bulan;
    var options = document.querySelectorAll("[data-bulan]");
    asArray(options).forEach(function (btn) {
      var active = Number(btn.getAttribute("data-bulan")) === bulan;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    renderBreakdown();
  }

  function open(packageId) {
    var app = window.__rizzApp;
    var list = app && asArray(app.packages);
    var item = null;
    if (list.length) {
      for (var i = 0; i < list.length; i++) {
        if (String(list[i].id) === String(packageId)) { item = list[i]; break; }
      }
    }
    if (!item) return;

    current.package = item;
    current.bulan = 1;
    buildModal();
    buildOptions();

    byId("detail-title").textContent = packageName(item);
    renderSpecs(item);
    selectBulan(1);

    var overlay = byId("detail-modal");
    overlay.hidden = false;
    document.body.classList.add("detail-open");
    var closeBtn = overlay.querySelector("[data-detail-close]");
    if (closeBtn) closeBtn.focus();
  }

  function close() {
    var overlay = byId("detail-modal");
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    document.body.classList.remove("detail-open");
  }

  /* ---------- PDF (hitam/putih) ---------- */

  function buildPdf(item, bulan, total) {
    if (!window.jspdf || !window.jspdf.jsPDF) return null;
    var doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
    var W = 210, M = 18, CW = W - M * 2;
    function black() { doc.setDrawColor(0); doc.setFillColor(0); doc.setTextColor(0); }
    function white() { doc.setTextColor(255); }

    // Header band
    doc.setFillColor(0);
    doc.rect(0, 0, W, 54, "F");
    white();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("FADIRA HOST", M, 26);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text("VPS - MONTREAL", M, 36);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("RINCIAN BIAYA", W - M, 24, { align: "right" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text("DOKUMEN ESTIMASI", W - M, 34, { align: "right" });

    // Meta
    var y = 66;
    doc.setTextColor(0);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.text("WEBSITE", M, y);
    doc.text("TELEGRAM", M + 92, y);
    doc.text("TANGGAL", M, y + 14);
    doc.text("NO. REFERENSI", M + 92, y + 14);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.text(SITE_URL, M, y + 5);
    doc.text(telegramLabel(window.__rizzApp && window.__rizzApp.settings), M + 92, y + 5);
    doc.text(todayStr(), M, y + 19);
    doc.text(refNumber(), M + 92, y + 19);

    // Garis
    black();
    doc.setLineWidth(0.6);
    doc.line(M, 104, W - M, 104);

    // Paket
    var y2 = 114;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text("PAKET", M, y2);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    var nameLines = doc.splitTextToSize(packageName(item), CW);
    doc.text(nameLines, M, y2 + 9);
    var afterName = y2 + 9 + nameLines.length * 7;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text("Kategori: " + categoryName(item), M, afterName + 4);

    // Spesifikasi
    var specStart = afterName + 14;
    var specs = [
      ["vCPU", item.vcpu],
      ["RAM", item.ram],
      ["Storage", item.storage],
      ["Network", item.network]
    ];
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text("SPESIFIKASI", M, specStart);
    var sy = specStart + 8;
    specs.forEach(function (row) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.text(String(row[0]).toUpperCase(), M, sy);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(String(row[1] || "-"), M + 45, sy);
      black();
      doc.setLineWidth(0.3);
      doc.line(M, sy + 4, W - M, sy + 4);
      sy += 11;
    });

    // Biaya
    var by = sy + 6;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text("RENTANG WAKTU & BIAYA", M, by);
    var rows = [
      ["Harga per bulan", formatRp(item.harga)],
      ["Durasi", bulan + " bulan"],
      ["Subtotal", formatRp(total)]
    ];
    var ry = by + 7;
    rows.forEach(function (row) {
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(row[0], M, ry);
      doc.setFont("helvetica", "bold");
      doc.text(row[1], W - M, ry, { align: "right" });
      black();
      doc.setLineWidth(0.3);
      doc.line(M, ry + 4, W - M, ry + 4);
      ry += 11;
    });

    // Total box
    var boxH = 16;
    var boxY = ry + 2;
    doc.setFillColor(0);
    doc.rect(M, boxY, CW, boxH, "F");
    white();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("TOTAL", M + 6, boxY + 10);
    doc.setFontSize(13);
    doc.text(formatRp(total), W - M - 6, boxY + 11, { align: "right" });

    // Catatan
    var noteY = boxY + boxH + 10;
    doc.setTextColor(0);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text("CATATAN", M, noteY);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    var notes = [
      "Rincian ini adalah estimasi dan bukan tagihan atau invoice pembayaran.",
      "Server belum aktif sampai konfirmasi dan pembayaran diselesaikan.",
      "Konfigurasi final, ketersediaan, dan metode pembayaran dikonfirmasi di Telegram.",
      "Harga dalam Rupiah (IDR) per periode yang dipilih."
    ];
    var ny = noteY + 6;
    notes.forEach(function (line) {
      var parts = doc.splitTextToSize("- " + line, CW);
      doc.text(parts, M, ny);
      ny += parts.length * 5.5 + 1;
    });

    // Footer
    var fy = Math.max(ny + 6, 282);
    doc.setDrawColor(0);
    doc.setLineWidth(0.6);
    doc.line(M, fy - 8, W - M, fy - 8);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(SITE_URL + " - " + telegramLabel(window.__rizzApp && window.__rizzApp.settings), M, fy);
    doc.text("FADIRA HOST", W - M, fy, { align: "right" });

    return doc;
  }

  var jsPdfReady = null;

  function ensureJsPDF() {
    if (window.jspdf && window.jspdf.jsPDF) return Promise.resolve();
    if (jsPdfReady) return jsPdfReady;
    jsPdfReady = new Promise(function (resolve, reject) {
      var script = document.createElement("script");
      script.src = "/assets/js/jspdf.umd.min.js?v=1";
      script.onload = function () { resolve(); };
      script.onerror = function () { reject(new Error("Gagal memuat jsPDF")); };
      document.body.appendChild(script);
    });
    return jsPdfReady;
  }

  function downloadPdf() {
    var item = current.package;
    if (!item) return;
    ensureJsPDF()
      .then(function () {
        var harga = Number(item.harga) || 0;
        var total = harga * current.bulan;
        var doc = buildPdf(item, current.bulan, total);
        if (!doc) {
          window.alert("Gagal membuat PDF. Coba muat ulang halaman.");
          return;
        }
        var filename = "rincian-biaya-" + slugify(item.nama) + "-" + current.bulan + "-bulan.pdf";
        doc.save(filename);
      })
      .catch(function () {
        window.alert("Generator PDF gagal dimuat. Periksa koneksi lalu coba lagi.");
      });
  }

  /* ---------- Events ---------- */

  function init() {
    document.addEventListener("click", function (event) {
      var target = event.target;
      if (!target || typeof target.closest !== "function") return;
      var detailBtn = target.closest("[data-detail-id]");
      if (detailBtn) {
        event.preventDefault();
        open(detailBtn.getAttribute("data-detail-id"));
        return;
      }
      if (target.closest("[data-detail-pdf]")) {
        downloadPdf();
        return;
      }
      if (target.closest("[data-detail-telegram]")) {
        if (!current.package) return;
        var harga = Number(current.package.harga) || 0;
        var total = harga * current.bulan;
        var text = "Halo FADIRA HOST, saya ingin paket " + packageName(current.package) +
          " (" + current.bulan + " bulan) — estimasi " + formatRp(total) +
          ". Mohon konfirmasi ketersediaan dan metode pembayaran.";
        window.location.href = telegramChat(window.__rizzApp && window.__rizzApp.settings, text);
        return;
      }
      var option = target.closest("[data-bulan]");
      if (option) {
        var overlay = byId("detail-modal");
        if (overlay && !overlay.hidden) selectBulan(Number(option.getAttribute("data-bulan")));
      }
    });
  }

  function boot() {
    buildModal();
    init();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();