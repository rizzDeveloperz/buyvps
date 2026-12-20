/* RIZZ CELL — landing page data layer
   Data utama dibaca dari Apps Script (action=site). Jika tidak tersedia,
   halaman tetap menampilkan default yang sudah diisi di bawah.
   Tidak ada kredensial di file ini. */

(function () {
  "use strict";

  var CONFIG = window.RIZZ_CELL_CONFIG || {};
  var DEFAULT_TELEGRAM = "https://t.me/seiiz_1";

  var DEFAULT_FAQ = [
    {
      q: "Apakah VPS aktif setelah pembayaran?",
      a: "Setelah pembayaran dan konfirmasi selesai, tim akan mengirim detail akses ke Telegram. Konfigurasi awal bisa diminta saat order."
    },
    {
      q: "Metode pembayaran apa yang diterima?",
      a: "Transfer bank, e-wallet, dan kripto. Detail pembayaran dikirim setelah Anda konsultasi melalui Telegram."
    },
    {
      q: "Apakah bisa pilih datacenter lain?",
      a: "Paket standar menggunakan datacenter Montréal, Canada. Permintaan lokasi lain dikonsultasikan dulu karena ketersediaan tidak selalu pasti."
    },
    {
      q: "Apakah paket bisa diubah atau dikembangkan?",
      a: "Bisa. Sebutkan kebutuhan Anda saat konsultasi; perubahan konfigurasi ditinjau berdasarkan ketersediaan sumber daya."
    },
    {
      q: "Apa yang termasuk dukungan?",
      a: "Semua paket meliputi jalur tiket 24/7. Responsivitas bergantung pada antrean dan kepentingan tiket."
    }
  ];

  var DEFAULT_SETELAN = {
    site_name: "RIZZ CELL",
    site_tagline: "Premium VPS, harga manusiawi.",
    telegram_url: DEFAULT_TELEGRAM,
    telegram_label: "Chat Telegram",
    hero_headline: "Server Anda, siap dalam hitungan menit.",
    hero_subheadline: "VPS di Montréal dengan SSD enterprise, jalur 10 Gbps, dan DDoS protection — tanpa ribet, tanpa negosiasi panjang.",
    faq_json: JSON.stringify(DEFAULT_FAQ),
    footer_note: "Infrastruktur profesional untuk produksi, pengembangan, dan proyek personal."
  };

  var DEFAULT_PACKAGES = [
    {
      id: "beginner",
      nama: "Beginner",
      harga: "40000",
      badge: "",
      fitur: [
        "2 GB DDR4 ECC RAM",
        "1 AMD EPYC 7551 or 7551P vCPU",
        "20 GB Enterprise NVMe SSD",
        "10 Gbps Premium Network",
        "Unmetered Bandwidth (Fair Usage)",
        "IPv4 Public",
        "Montréal, Canada Datacenter",
        "Enterprise DDoS Protection",
        "24/7 Ticket Support"
      ],
      urutan: 1,
      aktif: true
    },
    {
      id: "medium",
      nama: "Medium",
      harga: "60000",
      badge: "",
      fitur: [
        "4 GB DDR4 ECC RAM",
        "2 AMD EPYC 7551 or 7551P vCPU",
        "40 GB Enterprise NVMe SSD",
        "10 Gbps Premium Network",
        "Unmetered Bandwidth (Fair Usage)",
        "IPv4 Public",
        "Montréal, Canada Datacenter",
        "Enterprise DDoS Protection",
        "24/7 Ticket Support"
      ],
      urutan: 2,
      aktif: true
    },
    {
      id: "developer",
      nama: "Developer",
      harga: "75000",
      badge: "",
      fitur: [
        "8 GB DDR4 ECC RAM",
        "4 AMD EPYC 7551 or 7551P vCPU",
        "80 GB Enterprise NVMe SSD",
        "10 Gbps Premium Network",
        "Unmetered Bandwidth (Fair Usage)",
        "IPv4 Public",
        "Montréal, Canada Datacenter",
        "Enterprise DDoS Protection",
        "24/7 Ticket Support"
      ],
      urutan: 3,
      aktif: true
    }
  ];

  function byId(id) {
    return document.getElementById(id);
  }

  function text(id, value) {
    var node = byId(id);
    if (node) {
      node.textContent = value == null ? "" : String(value);
    }
  }

  function formatRp(value) {
    var digits = String(value == null ? "" : value).replace(/[^0-9]/g, "");
    if (!digits) {
      return String(value == null ? "" : value);
    }
    var number = Number(digits);
    if (!Number.isFinite(number)) {
      return String(value);
    }
    return "Rp " + number.toLocaleString("id-ID");
  }

  function telegramUrl(settings) {
    var url = (settings && settings.telegram_url || DEFAULT_TELEGRAM).trim();
    if (/^https?:\/\//i.test(url)) {
      return url;
    }
    return "https://" + url.replace(/^\/+/, "");
  }

  function featureList(packageItem) {
    if (Array.isArray(packageItem.fitur)) {
      return packageItem.fitur;
    }
    return String(packageItem.fitur || "").split("|");
  }

  function renderPlans(packages, telegram) {
    var wrap = byId("plans");
    if (!wrap) {
      return;
    }

    var list = (packages && packages.length ? packages : DEFAULT_PACKAGES).slice();
    list.sort(function (a, b) {
      return Number(a.urutan || 0) - Number(b.urutan || 0);
    });

    wrap.replaceChildren();

    if (!list.length) {
      var empty = document.createElement("p");
      empty.className = "mono-label";
      empty.textContent = "Belum ada paket aktif.";
      wrap.appendChild(empty);
      return;
    }

    list.forEach(function (item, index) {
      var featured = list.length === 3 && index === 1;
      var article = document.createElement("article");
      article.className = "plan" + (featured ? " plan--featured" : "");
      article.setAttribute("data-reveal", "");
      article.style.setProperty("--reveal-delay", (index * 70) + "ms");

      var top = document.createElement("div");
      top.className = "plan-top";

      var indexLabel = document.createElement("span");
      indexLabel.className = "plan-index";
      indexLabel.textContent = String(index + 1).padStart(2, "0");
      top.appendChild(indexLabel);

      if (item.badge) {
        var badge = document.createElement("span");
        badge.className = "plan-badge";
        badge.textContent = item.badge;
        top.appendChild(badge);
      }

      var name = document.createElement("h3");
      name.textContent = item.nama || "Paket";

      var price = document.createElement("p");
      price.className = "plan-price";

      var amount = document.createElement("span");
      amount.className = "plan-amount";
      amount.textContent = formatRp(item.harga);

      var period = document.createElement("span");
      period.className = "plan-period";
      period.textContent = "/ bulan";

      price.appendChild(amount);
      price.appendChild(period);

      var features = document.createElement("ul");
      features.className = "plan-features";

      featureList(item).forEach(function (line) {
        var value = String(line || "").trim();
        if (!value) {
          return;
        }
        var li = document.createElement("li");
        li.textContent = value;
        features.appendChild(li);
      });

      var cta = document.createElement("a");
      cta.className = "btn btn-primary";
      cta.href = telegram;
      cta.target = "_blank";
      cta.rel = "noopener";
      cta.textContent = "Saya mau ini";

      article.appendChild(top);
      article.appendChild(name);
      article.appendChild(price);
      article.appendChild(features);
      article.appendChild(cta);
      wrap.appendChild(article);
    });
  }

  function renderFaq(faq) {
    var wrap = byId("faq-list");
    if (!wrap) {
      return;
    }

    var list = (faq && faq.length ? faq : DEFAULT_FAQ);
    wrap.replaceChildren();

    list.forEach(function (item) {
      var details = document.createElement("details");
      details.className = "faq-item";

      var summary = document.createElement("summary");
      var question = document.createElement("span");
      question.textContent = item.q || "";
      var icon = document.createElement("span");
      icon.className = "faq-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = "+";
      summary.appendChild(question);
      summary.appendChild(icon);

      var answer = document.createElement("div");
      answer.className = "faq-answer";
      var paragraph = document.createElement("p");
      paragraph.textContent = item.a || "";
      answer.appendChild(paragraph);

      details.appendChild(summary);
      details.appendChild(answer);
      wrap.appendChild(details);
    });
  }

  function applyContent(settings, packages, faq) {
    var data = settings || {};

    document.title = (data.site_name || DEFAULT_SETELAN.site_name) + " — Premium VPS";
    text("hero-headline", data.hero_headline || DEFAULT_SETELAN.hero_headline);
    text("hero-subheadline", data.hero_subheadline || DEFAULT_SETELAN.hero_subheadline);
    text("footer-site-name", data.site_name || DEFAULT_SETELAN.site_name);
    text("footer-tagline", data.site_tagline || DEFAULT_SETELAN.site_tagline);
    text("footer-note", data.footer_note || DEFAULT_SETELAN.footer_note);
    text("year", String(new Date().getFullYear()));

    var telegram = telegramUrl(data);
    var links = document.querySelectorAll("[data-telegram]");
    links.forEach(function (link) {
      link.href = telegram;
      link.target = "_blank";
      link.rel = "noopener";
    });

    var labels = document.querySelectorAll("[data-telegram-label]");
    labels.forEach(function (link) {
      link.textContent = data.telegram_label || DEFAULT_SETELAN.telegram_label;
    });

    renderPlans(packages, telegram);
    renderFaq(faq);
  }

  function fetchSite() {
    var url = (CONFIG.APPS_SCRIPT_URL || "").trim();
    if (!url) {
      return Promise.reject(new Error("APPS_SCRIPT_URL kosong di config.js"));
    }

    return fetch(url + "?action=site", {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store"
    }).then(function (response) {
      if (!response.ok) {
        throw new Error("HTTP " + response.status);
      }
      return response.json();
    }).then(function (json) {
      if (!json || json.ok !== true) {
        throw new Error((json && json.error) || "Respons tidak valid");
      }
      return json.data || {};
    });
  }

  function init() {
    applyContent(DEFAULT_SETELAN, DEFAULT_PACKAGES, DEFAULT_FAQ);

    fetchSite().then(function (data) {
      var settings = Object.assign({}, DEFAULT_SETELAN, data.setelan || {});
      var packages = Array.isArray(data.paket) && data.paket.length ? data.paket : DEFAULT_PACKAGES;
      var faq = Array.isArray(data.faq) && data.faq.length ? data.faq : DEFAULT_FAQ;
      applyContent(settings, packages, faq);
    }).catch(function (error) {
      document.documentElement.setAttribute("data-fallback", "true");
      console.warn("[RIZZ CELL] Data dari Apps Script tidak tersedia; menampilkan default.", error);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();