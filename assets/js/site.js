/* RIZZ CELL — public data layer
   Data: Apps Script (action=site). Static defaults keep the page usable
   when the API is unavailable. No credentials in this file.
   Pages: home, paket, datacenter, tentang, faq, kontak. */

(function () {
  "use strict";

  var CONFIG = window.RIZZ_CELL_CONFIG || {};
  var DEFAULT_TELEGRAM = "https://t.me/seiiz_1";
  var PAGE = document.body.getAttribute("data-page") || "home";

  var DEFAULT_SETELAN = {
    site_name: "RIZZ CELL",
    site_tagline: "Premium VPS, harga manusiawi.",
    telegram_url: DEFAULT_TELEGRAM,
    telegram_label: "Chat Telegram",
    hero_headline: "Server Anda, siap dalam hitungan menit.",
    hero_subheadline: "VPS di Montréal dengan SSD enterprise, jalur 10 Gbps, dan DDoS protection — tanpa ribet, tanpa negosiasi panjang.",
    hero_note: "Tanpa kontrak minimum · Akses SSH/SFTP · Respons melalui Telegram",
    footer_note: "Infrastruktur profesional untuk produksi, pengembangan, dan proyek personal.",
    footer_tagline: "Premium VPS, harga manusiawi.",
    plans_intro: "Tiga konsentrasi performa. Semua paket memakai jaringan dan proteksi yang sama; yang berubah adalah RAM, vCPU, dan storage.",
    specs_intro: "Setiap paket dirancang untuk bekerja dengan tenang: prosesor yang mapan, RAM ECC, dan storage NVMe enterprise — bukan spesifikasi yang terasa kurang saat Anda butuh.",
    faq_intro: "Temukan jawaban untuk pembayaran, aktivasi, datacenter, dan perubahan paket.",
    usecase_intro: "VPS yang sama, kebutuhan berbeda. Pilih kategori yang paling mendekati pekerjaan Anda.",
    datacenter_intro: "Server kami berjalan di Montréal, Québec, Canada. Lokasi ini dipilih untuk konektivitas dan ketersediaan, bukan untuk klaim yang belum terverifikasi.",
    about_intro: "RIZZ CELL adalah layanan VPS untuk kebutuhan pribadi dan kecil. Kami fokus pada infrastruktur yang terang-terangan dan pengelolaan yang tidak berbelit.",
    about_story: "Dimulai dari keinginan sederhana: server yang cepat, jelas spesifikasinya, dan bisa dibeli tanpa proses berbelit. Sejak itu kami mempertahankan hal yang sama: konfigurasi benar, dukungan responsif, dan tanpa biaya tersembunyi.",
    about_values_json: JSON.stringify([
      { nama: "Spesifikasi jujur", deskripsi: "Yang tercantum adalah yang dikonfigurasi. Tanpa klaim umum tanpa dasar." },
      { nama: "Proses ringkas", deskripsi: "Konsultasi, konfirmasi, aktivasi, dan dukungan. Tidak ada lapisan yang hanya memperlambat Anda." },
      { nama: "Dukungan manusia", deskripsi: "Tiket 24/7 ditangani oleh manusia, bukan hanya otomatisasi." }
    ]),
    about_process_json: JSON.stringify([
      { nama: "Konsultasi", deskripsi: "Sebutkan kebutuhan, trafik, dan aplikasi Anda." },
      { nama: "Konfigurasi", deskripsi: "Kami tetapkan paket dan konfigurasi yang pas." },
      { nama: "Aktivasi", deskripsi: "Detail akses dikirim setelah pembayaran konfirmasi." },
      { nama: "Dukungan", deskripsi: "Pantau, ubah, atau perluas kapan pun Anda butuh." }
    ]),
    datacenter_story: "Montréal dipilih karena posisi jaringan dan infrastrukturnya, bukan karena klaim pemasaran. Server kami berjalan di Québec, Canada, dengan akses ke jaringan nasional dan internasional yang mapan.",
    datacenter_specs_json: JSON.stringify([
      { label: "Lokasi", value: "Montréal, Québec, Canada" },
      { label: "Jaringan", value: "10 Gbps premium" },
      { label: "Storage", value: "Enterprise NVMe SSD" },
      { label: "Proteksi", value: "Enterprise DDoS Protection" },
      { label: "Dukungan", value: "24/7 via tiket" }
    ]),
    datacenter_points_json: JSON.stringify([
      "Konektivitas ke jaringan utama Amerika dan Eropa melalui jalur mapan.",
      "Infrastruktur enterprise: RAM ECC, SSD NVMe, dan proteksi DDoS.",
      "Lokasi yang jelas dan konsisten untuk semua paket standar.",
      "Dukungan 24/7 untuk masalah konektivitas dan konfigurasi."
    ]),
    contact_intro: "Sampaikan kebutuhan Anda; kami bantu pilih paket dan konfigurasi yang pas.",
    contact_response: "Respons biasanya dalam hitungan menit pada jam kerja; tiket 24/7 tetap aktif.",
    contact_hours: "Senin – Sabtu, 08.00 – 22.00 WIB (UTC+7). Di luar jam itu, tiket tetap terbuka.",
    contact_note: "Untuk order dan pertanyaan teknis, kanal tercepat adalah Telegram. Sertakan nama, kebutuhan, dan ukuran trafik/bandwidth bila ada.",
    cta_headline: "Butuh spesifikasi lain?",
    cta_text: "Sampaikan kebutuhan Anda, kami bantu pilih konfigurasi yang pas.",
    cta_label: "Chat sekarang",
    seo_title: "RIZZ CELL — Premium VPS di Montréal",
    seo_description: "VPS premium di Montréal untuk website, API, bot, dan database. RAM, vCPU, dan NVMe sesuai kebutuhan, jaringan 10 Gbps, DDoS protection.",
    seo_og_image: "assets/img/og-default.png",
    seo_site_url: "https://rizzcellvps.vercel.app/",
    admin_username: "",
    admin_password: ""
  };

  var DEFAULT_CATEGORIES = [
    { id: "umum", nama: "Umum", slug: "umum", urutan: 1, aktif: true },
    { id: "developer", nama: "Developer", slug: "developer", urutan: 2, aktif: true },
    { id: "kreatif", nama: "Kreatif", slug: "kreatif", urutan: 3, aktif: true }
  ];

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
      aktif: true,
      kategori: { id: "umum", nama: "Umum", slug: "umum" },
      cocok_for: ["website & blog", "api & backend", "lab & belajar"],
      deskripsi: "Site blog, landing page, atau proyek pribadi yang perlu cepat dan ramah biaya.",
      vcpu: "1",
      ram: "2 GB",
      storage: "20 GB",
      network: "10 Gbps"
    },
    {
      id: "medium",
      nama: "Medium",
      harga: "60000",
      badge: "PALING LENGKAP",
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
      aktif: true,
      kategori: { id: "developer", nama: "Developer", slug: "developer" },
      cocok_for: ["api & backend", "bot & otomasi", "database"],
      deskripsi: "API, backend, bot, dan aplikasi kecil yang butuh headroom untuk tumbuh.",
      vcpu: "2",
      ram: "4 GB",
      storage: "40 GB",
      network: "10 Gbps"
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
      aktif: true,
      kategori: { id: "developer", nama: "Developer", slug: "developer" },
      cocok_for: ["database", "api & backend", "bot & otomasi"],
      deskripsi: "Kontainer, database, dan layanan dev yang masih butuh RAM dan storage.",
      vcpu: "4",
      ram: "8 GB",
      storage: "80 GB",
      network: "10 Gbps"
    }
  ];

  var DEFAULT_FAQ = [
    { q: "Apakah VPS aktif setelah pembayaran?", a: "Setelah pembayaran dan konfirmasi selesai, tim akan mengirim detail akses ke Telegram. Konfigurasi awal bisa diminta saat order.", urutan: 1, aktif: true },
    { q: "Metode pembayaran apa yang diterima?", a: "Transfer bank, e-wallet, dan kripto. Detail pembayaran dikirim setelah Anda konsultasi melalui Telegram.", urutan: 2, aktif: true },
    { q: "Apakah bisa pilih datacenter lain?", a: "Paket standar menggunakan datacenter Montréal, Canada. Permintaan lokasi lain dikonsultasikan dulu karena ketersediaan tidak selalu pasti.", urutan: 3, aktif: true },
    { q: "Apakah paket bisa diubah atau dinaikkan?", a: "Bisa. Sebutkan kebutuhan Anda saat konsultasi; perubahan konfigurasi ditinjau berdasarkan ketersediaan sumber daya.", urutan: 4, aktif: true },
    { q: "Apa yang termasuk dukungan?", a: "Semua paket meliputi jalur tiket 24/7. Responsivitas bergantung pada antrean dan kepentingan tiket.", urutan: 5, aktif: true },
    { q: "Apakah cocok untuk aplikasi produksi?", a: "Untuk aplikasi kecil dan proses dengan lalu lintas wajar, paket ini bisa menjadi titik awal. Untuk beban besar atau kebutuhan SLA khusus, konsultasikan dulu.", urutan: 6, aktif: true }
  ];

  var DEFAULT_USECASES = [
    { id: "use-1", nama: "Website & blog", deskripsi: "Situs statis, blog, atau landing page yang perlu cepat dan ramah biaya.", urutan: 1, aktif: true },
    { id: "use-2", nama: "API & backend", deskripsi: "REST/JSON, proxy, dan layanan backend untuk produksi kecil.", urutan: 2, aktif: true },
    { id: "use-3", nama: "Bot & otomasi", deskripsi: "Telegram bot, script otomasi, dan pekerjaan berkala.", urutan: 3, aktif: true },
    { id: "use-4", nama: "Database", deskripsi: "PostgreSQL/MySQL untuk aplikasi dan laporan.", urutan: 4, aktif: true },
    { id: "use-5", nama: "Media & creative", deskripsi: "Situs kreatif, demo, dan proses rendering ringan.", urutan: 5, aktif: true },
    { id: "use-6", nama: "Lab & belajar", deskripsi: "Eksperimen, sandbox, dan projek belajar.", urutan: 6, aktif: true }
  ];

  var DEFAULT_PAGES = {
    home: {
      slug: "home", nama: "Beranda", status: "active",
      hero_headline: "Server Anda, siap dalam hitungan menit.",
      hero_subheadline: "VPS di Montréal dengan SSD enterprise, jalur 10 Gbps, dan DDoS protection — tanpa ribet, tanpa negosiasi panjang.",
      body_html: "",
      meta_title: "RIZZ CELL — Premium VPS di Montréal",
      meta_description: "VPS premium di Montréal untuk website, API, bot, dan database.",
      seo_title: "RIZZ CELL — Premium VPS di Montréal",
      seo_description: "VPS premium di Montréal untuk website, API, bot, dan database. RAM, vCPU, dan NVMe sesuai kebutuhan, jaringan 10 Gbps, DDoS protection.",
      urutan: 1, aktif: true
    },
    paket: {
      slug: "paket", nama: "Paket", status: "active",
      hero_headline: "Pilih konfigurasi yang pas.",
      hero_subheadline: "RAM, vCPU, dan storage menentukan kerja server. Mulai dari yang ringan, naikkan saat kebutuhan meningkat.",
      body_html: "<p>Paket dapat dikombinasikan dengan layanan tambahan melalui konsultasi. Ketersediaan dan konfigurasi final dikonfirmasi sebelum order.</p>",
      meta_title: "Paket VPS — RIZZ CELL",
      meta_description: "Bandingkan paket VPS RIZZ CELL: RAM, vCPU, NVMe, jaringan 10 Gbps, dan DDoS protection.",
      seo_title: "Paket VPS — RIZZ CELL",
      seo_description: "Bandikan paket VPS RIZZ CELL untuk website, API, dan aplikasi.",
      urutan: 2, aktif: true
    },
    datacenter: {
      slug: "datacenter", nama: "Datacenter", status: "active",
      hero_headline: "Datacenter Montréal, Canada.",
      hero_subheadline: "Lokasi dipilih untuk jalur jaringan premium, latensi wajar, dan infrastruktur enterprise.",
      body_html: "<p>Server kami berjalan di Montréal, Québec, Canada. Lokasi ini dipilih untuk konektivitas dan ketersediaan, bukan untuk klaim yang belum terverifikasi.</p>",
      meta_title: "Datacenter Montréal, Canada — RIZZ CELL",
      meta_description: "Infrastruktur VPS di Montréal, Canada: datacenter, jaringan 10 Gbps, NVMe enterprise, dan proteksi DDoS.",
      seo_title: "Datacenter Montréal — RIZZ CELL",
      seo_description: "Infrastruktur VPS di Montréal, Canada.",
      urutan: 3, aktif: true
    },
    tentang: {
      slug: "tentang", nama: "Tentang", status: "active",
      hero_headline: "Tentang RIZZ CELL.",
      hero_subheadline: "Kami terjaga praktis: spesifikasi jelas, proses order sederhana, dan dukungan yang bisa dihubungi.",
      body_html: "<p>RIZZ CELL adalah layanan VPS untuk kebutuhan pribadi dan kecil. Kami fokus pada infrastruktur yang terang-terangan dan pengelolaan yang tidak berbelit.</p>",
      meta_title: "Tentang RIZZ CELL — Premium VPS",
      meta_description: "Tentang RIZZ CELL: layanan VPS Montréal untuk website, aplikasi, dan pengembangan dengan dukungan 24/7.",
      seo_title: "Tentang RIZZ CELL",
      seo_description: "Tentang layanan VPS RIZZ CELL.",
      urutan: 4, aktif: true
    },
    faq: {
      slug: "faq", nama: "FAQ", status: "active",
      hero_headline: "Pertanyaan yang sering muncul.",
      hero_subheadline: "Temukan jawaban untuk pembayaran, aktivasi, datacenter, dan perubahan paket.",
      body_html: "<p>Belum menemukan jawabannya? Kirim pertanyaan melalui Telegram; tim akan membantu.</p>",
      meta_title: "FAQ — RIZZ CELL",
      meta_description: "Pertanyaan umum tentang VPS RIZZ CELL: pembayaran, aktivasi, datacenter Montréal, paket, dan dukungan 24/7.",
      seo_title: "FAQ — RIZZ CELL",
      seo_description: "Pertanyaan umum tentang VPS RIZZ CELL.",
      urutan: 5, aktif: true
    },
    kontak: {
      slug: "kontak", nama: "Kontak", status: "active",
      hero_headline: "Bicara dengan kami.",
      hero_subheadline: "Sampaikan kebutuhan Anda; kami bantu pilih paket dan konfigurasi yang pas.",
      body_html: "<p>Untuk order dan pertanyaan teknis, kanal tercepat adalah Telegram. Sertakan nama, kebutuhan, dan ukuran trafik/bandwidth bila ada.</p>",
      meta_title: "Kontak — RIZZ CELL",
      meta_description: "Kontak RIZZ CELL untuk konsultasi VPS, order, dan dukungan melalui Telegram.",
      seo_title: "Kontak — RIZZ CELL",
      seo_description: "Kontak RIZZ CELL untuk konsultasi VPS dan dukungan.",
      urutan: 6, aktif: true
    }
  };

  var APP = {
    page: PAGE,
    settings: Object.assign({}, DEFAULT_SETELAN),
    packages: DEFAULT_PACKAGES.slice(),
    categories: DEFAULT_CATEGORIES.slice(),
    faq: DEFAULT_FAQ.slice(),
    usecases: DEFAULT_USECASES.slice(),
    pages: Object.keys(DEFAULT_PAGES).map(function (key) { return DEFAULT_PAGES[key]; }),
    filter: "all"
  };

  function byId(id) {
    return document.getElementById(id);
  }

  function asArray(value) {
    return Array.isArray(value) ? value : [];
  }

  function text(id, value) {
    var node = byId(id);
    if (node) {
      node.textContent = value == null ? "" : String(value);
    }
  }

  function html(id, value) {
    var node = byId(id);
    if (node && typeof value === "string") {
      node.innerHTML = value;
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
    var url = String((settings && settings.telegram_url) || DEFAULT_TELEGRAM).trim();
    if (/^https?:\/\//i.test(url)) {
      return url;
    }
    return "https://" + url.replace(/^\/+/, "");
  }

  function telegramChat(settings, packageName) {
    var base = telegramUrl(settings);
    if (!packageName) {
      return base;
    }
    return base + (base.indexOf("?") === -1 ? "?" : "&") + "text=" + encodeURIComponent("Saya tertarik pada paket " + packageName);
  }

  function parseJson(value, fallback) {
    if (!value) return fallback;
    if (Array.isArray(value)) return value;
    try {
      var parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function setMeta(name, content, attr) {
    var selector = attr === "property"
      ? 'meta[property="' + name + '"]'
      : 'meta[name="' + name + '"]';
    var node = document.querySelector(selector);
    if (!node) {
      node = document.createElement("meta");
      node.setAttribute(attr || "name", name);
      document.head.appendChild(node);
    }
    node.setAttribute("content", content == null ? "" : String(content));
  }

  function setLink(rel, href) {
    var node = document.querySelector('link[rel="' + rel + '"]');
    if (!node) {
      node = document.createElement("link");
      node.setAttribute("rel", rel);
      document.head.appendChild(node);
    }
    node.setAttribute("href", href);
  }

  function absoluteUrl(path) {
    if (!path) return "";
    if (/^https?:\/\//i.test(path)) return path;
    return new URL(path, window.location.href).href;
  }

  function canonicalUrl(slug) {
    var base = String((APP.settings.seo_site_url || window.location.origin)).replace(/\/+$/, "");
    if (slug === "home" || slug === "") return base + "/";
    return base + "/" + encodeURIComponent(slug) + ".html";
  }

  function findPage(pages, slug) {
    return pages.filter(function (page) { return page.slug === slug; })[0] || null;
  }

  function applySettings(settings) {
    var data = settings || {};
    var name = data.site_name || DEFAULT_SETELAN.site_name;

    text("footer-site-name", name);
    text("footer-tagline", data.site_tagline || DEFAULT_SETELAN.site_tagline);
    text("footer-note", data.footer_note || DEFAULT_SETELAN.footer_note);
    text("hero-note", data.hero_note || DEFAULT_SETELAN.hero_note);
    text("plans-intro", data.plans_intro || DEFAULT_SETELAN.plans_intro);
    text("specs-intro", data.specs_intro || DEFAULT_SETELAN.specs_intro);
    text("faq-intro", data.faq_intro || DEFAULT_SETELAN.faq_intro);
    text("usecase-intro", data.usecase_intro || DEFAULT_SETELAN.usecase_intro);
    text("datacenter-intro", data.datacenter_intro || DEFAULT_SETELAN.datacenter_intro);
    text("about-intro", data.about_intro || DEFAULT_SETELAN.about_intro);
    text("contact-intro", data.contact_intro || DEFAULT_SETELAN.contact_intro);
    text("cta-headline", data.cta_headline || DEFAULT_SETELAN.cta_headline);
    text("cta-text", data.cta_text || DEFAULT_SETELAN.cta_text);
    text("cta-label", data.cta_label || DEFAULT_SETELAN.cta_label);
    text("contact-response", data.contact_response || DEFAULT_SETELAN.contact_response);
    text("contact-hours", data.contact_hours || DEFAULT_SETELAN.contact_hours);
    text("contact-note", data.contact_note || DEFAULT_SETELAN.contact_note);
    text("dc-story", data.datacenter_story || DEFAULT_SETELAN.datacenter_story);
    text("about-story-text", data.about_story || DEFAULT_SETELAN.about_story);

    text("year", String(new Date().getFullYear()));

    var telegram = telegramUrl(data);
    document.querySelectorAll("[data-telegram]").forEach(function (link) {
      link.href = telegram;
      link.target = "_blank";
      link.rel = "noopener";
    });
    document.querySelectorAll("[data-telegram-label]").forEach(function (link) {
      link.textContent = data.telegram_label || DEFAULT_SETELAN.telegram_label;
    });

    document.querySelectorAll("[data-site-name]").forEach(function (node) {
      node.textContent = name;
    });
  }

  function applyPage(page, settings, data) {
    var current = page || APP.pages.find(function (item) { return item.slug === APP.page; }) || DEFAULT_PAGES[APP.page] || DEFAULT_PAGES.home;
    var isHome = APP.page === "home";
    var siteName = (settings && settings.site_name) || DEFAULT_SETELAN.site_name;

    text(isHome ? "hero-headline" : "page-title",
      current.hero_headline || (isHome ? DEFAULT_SETELAN.hero_headline : current.nama));
    text(isHome ? "hero-subheadline" : "page-sub",
      current.hero_subheadline || (isHome ? DEFAULT_SETELAN.hero_subheadline : ""));

    if (!isHome) {
      var body = byId("page-body");
      if (body && String(current.body_html || "").trim()) {
        body.innerHTML = current.body_html;
      }
    }

    var title = current.seo_title || current.meta_title || current.nama + " — " + siteName;
    var description = current.seo_description || current.meta_description || (settings && settings.seo_description) || DEFAULT_SETELAN.seo_description;
    var canonical = canonicalUrl(current.slug || APP.page);
    var ogImage = absoluteUrl((settings && settings.seo_og_image) || DEFAULT_SETELAN.seo_og_image);

    document.title = title;
    setMeta("description", description, "name");
    setMeta("og:title", title, "property");
    setMeta("og:description", description, "property");
    setMeta("og:type", "website", "property");
    setMeta("og:url", canonical, "property");
    setMeta("og:image", ogImage, "property");
    setMeta("twitter:card", "summary_large_image", "name");
    setMeta("twitter:title", title, "name");
    setMeta("twitter:description", description, "name");
    setMeta("twitter:image", ogImage, "name");
    setLink("canonical", canonical);

    document.querySelectorAll("[data-nav]").forEach(function (link) {
      if (link.getAttribute("data-nav") === APP.page) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    updateJsonLd(current, data || APP, title, description, canonical, ogImage);
  }

  function updateJsonLd(page, data, title, description, canonical, ogImage) {
    var old = document.querySelectorAll("script[data-jsonld]");
    old.forEach(function (node) { node.remove(); });

    var siteName = (APP.settings.site_name || DEFAULT_SETELAN.site_name);
    var telegram = telegramUrl(APP.settings);
    var organization = {
      "@type": "Organization",
      name: siteName,
      url: canonical,
      description: APP.settings.seo_description || DEFAULT_SETELAN.seo_description,
      sameAs: [telegram]
    };

    var webPage = {
      "@type": "WebPage",
      "@id": canonical,
      url: canonical,
      name: title,
      description: description,
      isPartOf: { "@id": canonical }
    };

    var nodes = [organization, webPage];

    if (APP.page === "faq") {
      var faq = asArray(data.faq).filter(function (item) { return item.aktif !== false; });
      if (faq.length) {
        nodes.push({
          "@type": "FAQPage",
          "@id": canonical + "#faq",
          mainEntity: faq.slice(0, 20).map(function (item) {
            return {
              "@type": "Question",
              name: item.q,
              acceptedAnswer: { "@type": "Answer", text: item.a }
            };
          })
        });
      }
    }

    if (APP.page === "paket") {
      var packages = asArray(data.paket).filter(function (item) { return item.aktif !== false; });
      if (packages.length) {
        nodes.push({
          "@type": "ItemList",
          "@id": canonical + "#packages",
          name: "Paket VPS " + siteName,
          itemListElement: packages.slice(0, 20).map(function (item, index) {
            return {
              "@type": "ListItem",
              position: index + 1,
              name: item.nama,
              url: canonical + "#paket-" + item.id
            };
          })
        });
      }
    }

    var script = document.createElement("script");
    script.type = "application/ld+json";
    script.setAttribute("data-jsonld", "true");
    script.textContent = JSON.stringify({ "@context": "https://schema.org", "@graph": nodes });
    document.head.appendChild(script);
  }

  function planSpecs(item) {
    return [
      ["vCPU", item.vcpu || "—"],
      ["RAM", item.ram || "—"],
      ["Storage", item.storage || "—"],
      ["Network", item.network || "—"]
    ];
  }

  function planCard(item, index, telegram) {
    var article = document.createElement("article");
    article.className = "plan";
    if (item.featured) article.classList.add("plan--featured");
    article.setAttribute("data-reveal", "");
    article.style.setProperty("--reveal-delay", (index * 70) + "ms");
    article.id = "paket-" + item.id;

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

    var category = item.kategori && item.kategori.nama ? item.kategori.nama : "Umum";
    var categoryLabel = document.createElement("span");
    categoryLabel.className = "plan-category";
    categoryLabel.textContent = category;
    top.appendChild(categoryLabel);

    var name = document.createElement("h3");
    name.textContent = item.nama || "Paket";
    article.appendChild(name);

    if (item.deskripsi) {
      var description = document.createElement("p");
      description.className = "plan-description";
      description.textContent = item.deskripsi;
      article.appendChild(description);
    }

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
    article.appendChild(price);

    var specs = planSpecs(item);
    if (specs.some(function (row) { return row[1] !== "—"; })) {
      var specGrid = document.createElement("div");
      specGrid.className = "plan-specs";
      specs.forEach(function (row) {
        var box = document.createElement("div");
        box.className = "plan-spec";
        var label = document.createElement("span");
        label.textContent = row[0];
        var value = document.createElement("strong");
        value.textContent = row[1];
        box.appendChild(label);
        box.appendChild(value);
        specGrid.appendChild(box);
      });
      article.appendChild(specGrid);
    }

    var features = document.createElement("ul");
    features.className = "plan-features";
    asArray(item.fitur).forEach(function (line) {
      var value = String(line || "").trim();
      if (!value) return;
      var li = document.createElement("li");
      li.textContent = value;
      features.appendChild(li);
    });
    article.appendChild(features);

    if (asArray(item.cocok_for).length) {
      var fitsLabel = document.createElement("p");
      fitsLabel.className = "mono-label";
      fitsLabel.textContent = "Cocok untuk:";
      article.appendChild(fitsLabel);

      var fits = document.createElement("ul");
      fits.className = "plan-fits";
      asArray(item.cocok_for).forEach(function (tag) {
        var li = document.createElement("li");
        li.textContent = tag;
        fits.appendChild(li);
      });
      article.appendChild(fits);
    }

    var cta = document.createElement("a");
    cta.className = "btn btn-primary";
    cta.href = telegramChat(APP.settings, item.nama);
    cta.target = "_blank";
    cta.rel = "noopener";
    cta.textContent = "Saya mau ini";
    article.appendChild(cta);

    return article;
  }

  function renderPlans() {
    var wrap = byId("plans") || byId("package-grid");
    if (!wrap) return;

    var list = asArray(APP.packages).filter(function (item) {
      return item.aktif !== false;
    }).slice().sort(function (a, b) {
      return Number(a.urutan || 0) - Number(b.urutan || 0);
    });

    if (APP.page === "paket" && APP.filter !== "all") {
      list = list.filter(function (item) {
        var category = item.kategori || {};
        return category.id === APP.filter || category.slug === APP.filter;
      });
    }

    var featuredId = list.filter(function (item) {
      return String(item.badge || "").toUpperCase().indexOf("LENGKAP") !== -1;
    })[0];
    if (!featuredId && list.length === 3) featuredId = list[1];
    list.forEach(function (item) {
      item.featured = !!(featuredId && item.id === featuredId.id);
    });

    wrap.replaceChildren();

    if (!list.length) {
      var empty = document.createElement("p");
      empty.className = "plans-empty";
      empty.textContent = APP.page === "paket"
        ? "Belum ada paket di kategori ini. Pilih kategori lain atau tambahkan paket di panel admin."
        : "Belum ada paket aktif.";
      wrap.appendChild(empty);
      return;
    }

    list.forEach(function (item, index) {
      wrap.appendChild(planCard(item, index, telegramUrl(APP.settings)));
    });
  }

  function renderCategoryFilter() {
    var wrap = byId("category-filter");
    if (!wrap) return;

    var packages = asArray(APP.packages).filter(function (item) { return item.aktif !== false; });
    var categories = asArray(APP.categories).slice().sort(function (a, b) {
      return Number(a.urutan || 0) - Number(b.urutan || 0);
    });

    wrap.replaceChildren();

    function button(label, value, count) {
      var chip = document.createElement("button");
      chip.type = "button";
      chip.className = "filter-chip";
      chip.setAttribute("aria-pressed", String(value === APP.filter));
      chip.textContent = label;
      var small = document.createElement("small");
      small.textContent = String(count);
      chip.appendChild(small);
      chip.setAttribute("data-category", value);
      chip.addEventListener("click", function () {
        APP.filter = value;
        wrap.querySelectorAll(".filter-chip").forEach(function (node) {
          node.setAttribute("aria-pressed", String(node.getAttribute("data-category") === value));
        });
        renderPlans();
      });
      return chip;
    }

    wrap.appendChild(button("Semua", "all", packages.length));
    categories.forEach(function (category) {
      var count = packages.filter(function (item) {
        var itemCategory = item.kategori || {};
        return itemCategory.id === category.id || itemCategory.slug === category.slug;
      }).length;
      if (count > 0 || APP.filter === category.id) {
        wrap.appendChild(button(category.nama, category.id, count));
      }
    });
  }

  function renderFaq(containerId, limit) {
    var wrap = byId(containerId);
    if (!wrap) return;

    var list = asArray(APP.faq).slice().sort(function (a, b) {
      return Number(a.urutan || 0) - Number(b.urutan || 0);
    });
    if (limit) list = list.slice(0, limit);

    wrap.replaceChildren();

    if (!list.length) {
      var empty = document.createElement("p");
      empty.className = "plans-empty";
      empty.textContent = "Belum ada pertanyaan.";
      wrap.appendChild(empty);
      return;
    }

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

  function renderUseCases() {
    var wrap = byId("usecase-grid");
    if (!wrap) return;

    var list = asArray(APP.usecases).slice().sort(function (a, b) {
      return Number(a.urutan || 0) - Number(b.urutan || 0);
    });

    wrap.replaceChildren();

    if (!list.length) {
      var empty = document.createElement("p");
      empty.className = "plans-empty";
      empty.textContent = "Belum ada kebutuhan yang terdaftar.";
      wrap.appendChild(empty);
      return;
    }

    list.forEach(function (item, index) {
      var article = document.createElement("article");
      article.className = "usecase";
      article.setAttribute("data-reveal", "");
      article.style.setProperty("--reveal-delay", (index * 60) + "ms");

      var indexLabel = document.createElement("span");
      indexLabel.className = "usecase__index";
      indexLabel.textContent = String(index + 1).padStart(2, "0");

      var title = document.createElement("h3");
      title.textContent = item.nama || "Kebutuhan";

      var description = document.createElement("p");
      description.textContent = item.deskripsi || "";

      article.appendChild(indexLabel);
      article.appendChild(title);
      article.appendChild(description);
      wrap.appendChild(article);
    });
  }

  function renderSpecs() {
    text("specs-intro", APP.settings.specs_intro || DEFAULT_SETELAN.specs_intro);

    var table = byId("spec-table");
    if (!table) return;

    var rows = [
      ["Prosesor", APP.settings.spec_processor || "AMD EPYC 7551 / 7551P"],
      ["RAM", APP.settings.spec_ram || "DDR4 ECC · 2 / 4 / 8 GB"],
      ["Storage", APP.settings.spec_storage || "Enterprise NVMe SSD · 20 / 40 / 80 GB"],
      ["Jaringan", APP.settings.spec_network || "10 Gbps premium · unmetered (fair usage)"],
      ["IPv4", APP.settings.spec_ipv4 || "Public IPv4"],
      ["Proteksi", APP.settings.spec_ddos || "Enterprise DDoS Protection"],
      ["Dukungan", APP.settings.spec_support || "24/7 ticket support"]
    ];

    table.replaceChildren();
    rows.forEach(function (row) {
      var line = document.createElement("div");
      var label = document.createElement("dt");
      label.textContent = row[0];
      var value = document.createElement("dd");
      value.textContent = row[1];
      line.appendChild(label);
      line.appendChild(value);
      table.appendChild(line);
    });
  }

  function renderDatacenter() {
    text("datacenter-intro", APP.settings.datacenter_intro || DEFAULT_SETELAN.datacenter_intro);
    text("dc-story", APP.settings.datacenter_story || DEFAULT_SETELAN.datacenter_story);

    var specs = byId("dc-specs");
    if (specs) {
      var items = parseJson(APP.settings.datacenter_specs_json, [
        { label: "Lokasi", value: "Montréal, Québec, Canada" },
        { label: "Jaringan", value: "10 Gbps premium" },
        { label: "Storage", value: "Enterprise NVMe SSD" },
        { label: "Proteksi", value: "Enterprise DDoS Protection" },
        { label: "Dukungan", value: "24/7 via tiket" }
      ]);
      specs.replaceChildren();
      items.forEach(function (item) {
        var line = document.createElement("div");
        var label = document.createElement("dt");
        label.textContent = item.label || "";
        var value = document.createElement("dd");
        value.textContent = item.value || "";
        line.appendChild(label);
        line.appendChild(value);
        specs.appendChild(line);
      });
    }

    var points = byId("dc-points");
    if (points) {
      var list = parseJson(APP.settings.datacenter_points_json, [
        "Konektivitas ke jaringan utama Amerika dan Eropa melalui jalur mapan.",
        "Infrastruktur enterprise: RAM ECC, SSD NVMe, dan proteksi DDoS.",
        "Lokasi yang jelas dan konsisten untuk semua paket standar.",
        "Dukungan 24/7 untuk masalah konektivitas dan konfigurasi."
      ]);
      points.replaceChildren();
      list.forEach(function (item) {
        var li = document.createElement("li");
        li.textContent = item;
        points.appendChild(li);
      });
    }
  }

  function renderAbout() {
    text("about-intro", APP.settings.about_intro || DEFAULT_SETELAN.about_intro);
    text("about-story-text", APP.settings.about_story || DEFAULT_SETELAN.about_story);

    var values = byId("about-values");
    if (values) {
      var list = parseJson(APP.settings.about_values_json, [
        { nama: "Spesifikasi jujur", deskripsi: "Yang tercantum adalah yang dikonfigurasi." },
        { nama: "Proses ringkas", deskripsi: "Konsultasi, konfirmasi, aktivasi, dan dukungan." },
        { nama: "Dukungan manusia", deskripsi: "Tiket 24/7 ditangani oleh manusia." }
      ]);
      values.replaceChildren();
      list.forEach(function (item) {
        var row = document.createElement("div");
        var title = document.createElement("h3");
        title.textContent = item.nama || "";
        var description = document.createElement("p");
        description.textContent = item.deskripsi || "";
        row.appendChild(title);
        row.appendChild(description);
        values.appendChild(row);
      });
    }

    var process = byId("about-process");
    if (process) {
      var steps = parseJson(APP.settings.about_process_json, [
        { nama: "Konsultasi", deskripsi: "Sebutkan kebutuhan Anda." },
        { nama: "Konfigurasi", deskripsi: "Kami tetapkan paket yang pas." },
        { nama: "Aktivasi", deskripsi: "Detail akses dikirim setelah konfirmasi." },
        { nama: "Dukungan", deskripsi: "Pantau atau perluas kapan pun." }
      ]);
      process.replaceChildren();
      steps.forEach(function (item) {
        var box = document.createElement("div");
        var span = document.createElement("span");
        span.textContent = "0" + (process.children.length + 1);
        var title = document.createElement("h3");
        title.textContent = item.nama || "";
        var description = document.createElement("p");
        description.textContent = item.deskripsi || "";
        box.appendChild(span);
        box.appendChild(title);
        box.appendChild(description);
        process.appendChild(box);
      });
    }
  }

  function populateContactPackages() {
    var select = byId("contact-paket");
    if (!select) return;
    var current = select.value;
    select.replaceChildren();

    var placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Belum tahu / konsultasi";
    select.appendChild(placeholder);

    asArray(APP.packages).filter(function (item) { return item.aktif !== false; }).forEach(function (item) {
      var option = document.createElement("option");
      option.value = item.nama || item.id;
      option.textContent = (item.nama || "Paket") + " — " + formatRp(item.harga) + "/bulan";
      select.appendChild(option);
    });

    if (current) select.value = current;
  }

  function bindContactForm() {
    var form = byId("contact-form");
    if (!form || form.getAttribute("data-bound") === "true") return;
    form.setAttribute("data-bound", "true");

    populateContactPackages();

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var status = byId("contact-status");
      var url = String(CONFIG.APPS_SCRIPT_URL || "").trim();

      if (!url) {
        status.textContent = "Form belum terhubung ke server. Silakan chat langsung di Telegram.";
        status.className = "form-status is-error";
        return;
      }

      var payload = Object.fromEntries(new FormData(form).entries());
      if (!payload.nama || !payload.telegram || !payload.pesan || String(payload.pesan).trim().length < 10) {
        status.textContent = "Lengkapi nama, kontak, dan pesan (minimal 10 karakter).";
        status.className = "form-status is-error";
        return;
      }

      status.textContent = "Mengirim…";
      status.className = "form-status";

      fetch(url, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "log-pesan",
          nama: payload.nama,
          telegram: payload.telegram,
          paket: payload.paket || "",
          pesan: payload.pesan,
          website: payload.website || ""
        })
      }).then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (json) {
          if (!json.ok) throw new Error((json && json.error) || "Gagal mengirim");
          form.reset();
          populateContactPackages();
          status.textContent = "Pesan terkirim. Kami akan membalas melalui Telegram.";
          status.className = "form-status is-success";
        });
      }).catch(function (error) {
        status.textContent = "Gagal mengirim: " + (error && error.message ? error.message : "periksa koneksi lalu coba lagi.");
        status.className = "form-status is-error";
      });
    });
  }

  function renderCompare() {
    var table = byId("compare-table");
    if (!table) return;

    var packages = asArray(APP.packages).filter(function (item) { return item.aktif !== false; })
      .slice().sort(function (a, b) { return Number(a.urutan || 0) - Number(b.urutan || 0); });

    table.replaceChildren();

    var caption = document.createElement("caption");
    caption.textContent = "Perbandingan ringkas paket aktif";
    table.appendChild(caption);

    if (!packages.length) {
      var row = document.createElement("tr");
      var cell = document.createElement("td");
      cell.colSpan = 2;
      cell.textContent = "Belum ada paket aktif.";
      row.appendChild(cell);
      table.appendChild(row);
      return;
    }

    var thead = document.createElement("thead");
    var headRow = document.createElement("tr");
    var headLabel = document.createElement("th");
    headLabel.scope = "col";
    headLabel.textContent = "Spesifikasi";
    headRow.appendChild(headLabel);
    packages.forEach(function (item) {
      var th = document.createElement("th");
      th.scope = "col";
      th.textContent = item.nama || "Paket";
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    var rows = [
      ["vCPU", function (item) { return item.vcpu || "—"; }],
      ["RAM", function (item) { return item.ram || "—"; }],
      ["Storage", function (item) { return item.storage || "—"; }],
      ["Network", function (item) { return item.network || "—"; }],
      ["Harga", function (item) { return formatRp(item.harga); }],
      ["Cocok untuk", function (item) {
        return asArray(item.cocok_for).slice(0, 3).join(" · ") || "—";
      }]
    ];

    var tbody = document.createElement("tbody");
    rows.forEach(function (row) {
      var tr = document.createElement("tr");
      var th = document.createElement("th");
      th.scope = "row";
      th.textContent = row[0];
      tr.appendChild(th);
      packages.forEach(function (item) {
        var td = document.createElement("td");
        td.textContent = row[1](item);
        if (item.featured) td.classList.add("is-featured");
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
  }

  function renderAll() {
    renderPlans();
    renderCompare();
    renderCategoryFilter();
    renderFaq("faq-list", APP.page === "home" ? 4 : 4);
    renderFaq("faq-all");
    renderUseCases();
    renderSpecs();
    renderDatacenter();
    renderAbout();
    bindContactForm();
  }

  function fetchSite() {
    var url = String(CONFIG.APPS_SCRIPT_URL || "").trim();
    if (!url) {
      return Promise.reject(new Error("APPS_SCRIPT_URL kosong di config.js"));
    }

    return fetch(url + "?action=site", {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store"
    }).then(function (response) {
      if (!response.ok) throw new Error("HTTP " + response.status);
      return response.json();
    }).then(function (json) {
      if (!json || json.ok !== true) throw new Error((json && json.error) || "Respons tidak valid");
      return json.data || {};
    });
  }

  function init() {
    APP.settings = Object.assign({}, DEFAULT_SETELAN);
    APP.page = PAGE;
    APP.currentPage = findPage(APP.pages, PAGE) || DEFAULT_PAGES[PAGE] || DEFAULT_PAGES.home;
    APP.packages = DEFAULT_PACKAGES.slice();
    APP.categories = DEFAULT_CATEGORIES.slice();
    APP.faq = DEFAULT_FAQ.slice();
    APP.usecases = DEFAULT_USECASES.slice();

    applySettings(APP.settings);
    applyPage(APP.currentPage, APP.settings, { paket: APP.packages, faq: APP.faq });
    renderAll();

    fetchSite().then(function (data) {
      APP.pages = asArray(data.halaman);
      APP.page = PAGE;
      APP.currentPage = findPage(APP.pages, PAGE) || DEFAULT_PAGES[PAGE] || DEFAULT_PAGES.home;
      APP.settings = Object.assign({}, DEFAULT_SETELAN, data.setelan || {});
      APP.packages = asArray(data.paket);
      APP.categories = asArray(data.kategori);
      APP.faq = asArray(data.faq);
      APP.usecases = asArray(data.usecase);
      APP.filter = "all";

      applySettings(APP.settings);
      applyPage(APP.currentPage, APP.settings, data);
      renderAll();

      document.documentElement.setAttribute("data-ready", "true");
      window.__rizzSiteReady = true;
    }).catch(function (error) {
      document.documentElement.setAttribute("data-fallback", "true");
      document.documentElement.setAttribute("data-ready", "true");
      window.__rizzSiteReady = true;
      console.warn("[RIZZ CELL] Data dari Apps Script tidak tersedia; menampilkan default.", error);
    });
  }

  window.__rizzApp = APP;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();