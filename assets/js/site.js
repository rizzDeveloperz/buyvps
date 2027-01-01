

(function () {
  "use strict";

  var CONFIG = window.RIZZ_CELL_CONFIG || {};
  var DEFAULT_TELEGRAM = "https://t.me/seiiz_1";
  var PAGE = document.body.getAttribute("data-page") || "home";

  var DEFAULT_SETELAN = {
    site_name: "FADIRA HOST",
    site_tagline: "Premium VPS, harga manusiawi.",
    telegram_url: DEFAULT_TELEGRAM,
    telegram_label: "Chat Telegram",
    hero_headline: "Server siap. Tanpa drama.",
    hero_subheadline: "VPS Montréal dengan NVMe enterprise, jalur 10 Gbps, dan DDoS protection. Spek jelas, harga jujur, aktif dalam hitungan menit.",
    hero_note: "Tanpa kontrak minimum · SSH/SFTP · Support 24/7 via Telegram",
    footer_note: "Infrastruktur profesional untuk produksi, pengembangan, dan proyek personal.",
    footer_tagline: "Premium VPS, harga manusiawi.",
    plans_intro: "Tiga konsentrasi performa. Semua paket memakai jaringan dan proteksi yang sama; yang berubah adalah RAM, vCPU, dan storage.",
    specs_intro: "Setiap paket dirancang untuk bekerja dengan tenang: prosesor yang mapan, RAM ECC, dan storage NVMe enterprise — bukan spesifikasi yang terasa kurang saat Anda butuh.",
    faq_intro: "Temukan jawaban untuk pembayaran, aktivasi, datacenter, dan perubahan paket.",
    usecase_intro: "VPS yang sama, kebutuhan bisa beda. Pilih yang paling dekat dengan pekerjaan kamu.",
    datacenter_intro: "Server kami berjalan di Montréal, Québec, Canada. Lokasi ini dipilih untuk konektivitas dan ketersediaan, bukan untuk klaim yang belum terverifikasi.",
    about_intro: "FADIRA HOST adalah layanan VPS untuk kebutuhan pribadi dan kecil. Kami fokus pada infrastruktur yang terang-terangan dan pengelolaan yang tidak berbelit.",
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
    cta_headline: "Butuh spek lain?",
    cta_text: "Sampaikan kebutuhan kamu, kami bantu racik konfigurasi yang pas.",
    cta_label: "Gas chat",
    seo_title: "FADIRA HOST — Premium VPS di Montréal",
    seo_description: "VPS premium di Montréal untuk website, API, bot, dan database. RAM, vCPU, dan NVMe sesuai kebutuhan, jaringan 10 Gbps, DDoS protection.",
    seo_og_image: "assets/img/og-default.png",
    seo_site_url: "https://buyvps.vercel.app/",
    admin_username: "",
    admin_password: ""
  };

  var DATA_CACHE_KEY = "rizz_cell_site_cache_v2";
  var DATA_CACHE_TTL = 5 * 60 * 1000;
  var DATA_REFRESH_INTERVAL = DATA_CACHE_TTL;

  var APP = {
    page: PAGE,
    settings: Object.assign({}, DEFAULT_SETELAN),
    packages: [],
    categories: [],
    faq: [],
    usecases: [],
    pages: [],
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
    return base + "/" + encodeURIComponent(slug);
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

    text("year", "2027");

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
    document.querySelectorAll("[data-brand]").forEach(function (node) {
      node.setAttribute("aria-label", name + ", kembali ke beranda");
    });
  }

  function applyPage(page, settings, data) {
    var current = page || APP.pages.find(function (item) { return item.slug === APP.page; }) || null;
    if (!current) throw new Error("Halaman untuk halaman ini tidak ditemukan di data.");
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
    article.setAttribute("data-plan-id", String(item.id == null ? "" : item.id));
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

    var actions = document.createElement("div");
    actions.className = "plan-actions";

    var detailBtn = document.createElement("button");
    detailBtn.type = "button";
    detailBtn.className = "btn btn-ghost";
    detailBtn.textContent = "Rincian biaya";
    detailBtn.setAttribute("data-detail-id", item.id);
    actions.appendChild(detailBtn);

    var cta = document.createElement("a");
    cta.className = "btn btn-primary";
    cta.href = telegramChat(APP.settings, item.nama);
    cta.target = "_blank";
    cta.rel = "noopener";
    cta.textContent = "Saya mau ini";
    actions.appendChild(cta);

    article.appendChild(actions);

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

  function renderPlanFinder() {
    var finder = byId("plan-finder");
    var usecaseSelect = byId("finder-usecase");
    var budgetInput = byId("finder-budget");
    var budgetValue = byId("finder-budget-value");
    var result = byId("finder-result");
    if (!finder || !usecaseSelect || !budgetInput || !budgetValue || !result) return;

    var packages = asArray(APP.packages).filter(function (item) {
      return item.aktif !== false && packagePrice(item) != null;
    });
    if (!packages.length) return;

    var prices = packages.map(packagePrice);
    var maxPrice = Math.max.apply(Math, prices);
    budgetInput.min = "0";
    budgetInput.max = String(maxPrice);
    budgetInput.step = "any";
    budgetInput.value = String(maxPrice);

    usecaseSelect.replaceChildren();
    var allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "Belum yakin / semua kebutuhan";
    usecaseSelect.appendChild(allOption);
    asArray(APP.usecases).slice().sort(function (a, b) {
      return Number(a.urutan || 0) - Number(b.urutan || 0);
    }).forEach(function (item) {
      if (!item || !item.nama) return;
      var option = document.createElement("option");
      option.value = String(item.id || item.slug || item.nama);
      option.textContent = item.nama;
      usecaseSelect.appendChild(option);
    });

    function update() {
      var budget = Number(budgetInput.value);
      var budgetLabel = formatRp(budget);
      budgetValue.value = budgetLabel;
      budgetValue.textContent = budgetLabel;

      var selectedOption = usecaseSelect.options[usecaseSelect.selectedIndex];
      var targetLabel = usecaseSelect.value === "all" ? "" : (selectedOption && selectedOption.textContent || "");
      var candidates = packages.filter(function (item) {
        return packagePrice(item) <= budget;
      });
      result.replaceChildren();

      if (!candidates.length) {
        var empty = document.createElement("p");
        empty.className = "finder-result__message";
        empty.textContent = "Belum ada paket dalam batas biaya ini. Naikkan batas biaya atau tanyakan konfigurasi khusus kepada tim kami.";
        result.appendChild(empty);
        return;
      }

      var ranked = candidates.map(function (item) {
        return { item: item, score: targetLabel ? packageRelevance(item, targetLabel) : 0 };
      });
      var hasTaggedMatches = !!targetLabel && ranked.some(function (entry) { return entry.score > 0; });
      ranked.sort(function (a, b) {
        if (hasTaggedMatches && a.score !== b.score) return b.score - a.score;
        return packagePrice(a.item) - packagePrice(b.item);
      });
      var recommended = ranked[0].item;

      var copy = document.createElement("div");
      copy.className = "finder-result__copy";
      var eyebrow = document.createElement("p");
      eyebrow.className = "mono-label";
      eyebrow.textContent = "REKOMENDASI";
      var title = document.createElement("h4");
      title.textContent = recommended.nama || "Paket VPS";
      var message = document.createElement("p");
      message.className = "finder-result__message";
      message.textContent = hasTaggedMatches
        ? "Dipilih dari label yang paling sesuai dengan " + targetLabel + "; paket termurah pada tingkat kecocokan itu dan masih dalam budget."
        : (targetLabel
          ? "Tidak ada label paket yang cocok; ini paket termurah dalam budget yang dipilih."
          : "Paket termurah dalam batas biaya bulanan yang dipilih.");
      var price = document.createElement("strong");
      price.className = "finder-result__price";
      price.textContent = formatRp(packagePrice(recommended)) + " / bulan";
      copy.appendChild(eyebrow);
      copy.appendChild(title);
      copy.appendChild(message);
      copy.appendChild(price);

      var actions = document.createElement("div");
      actions.className = "finder-result__actions";
      var viewButton = document.createElement("button");
      viewButton.type = "button";
      viewButton.className = "btn btn-ghost";
      viewButton.textContent = "Lihat paket";
      viewButton.addEventListener("click", function () {
        APP.filter = "all";
        renderCategoryFilter();
        renderPlans();
        var cards = document.querySelectorAll("[data-plan-id]");
        var card = Array.prototype.find.call(cards, function (node) {
          return node.getAttribute("data-plan-id") === String(recommended.id == null ? "" : recommended.id);
        });
        if (card) {
          card.scrollIntoView({
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
            block: "center"
          });
          card.classList.add("is-recommended");
          window.setTimeout(function () { card.classList.remove("is-recommended"); }, 1800);
        }
      });
      var chatLink = document.createElement("a");
      chatLink.className = "btn btn-primary";
      chatLink.href = telegramChat(APP.settings, recommended.nama);
      chatLink.target = "_blank";
      chatLink.rel = "noopener";
      chatLink.textContent = "Tanya paket ini";
      actions.appendChild(viewButton);
      actions.appendChild(chatLink);
      result.appendChild(copy);
      result.appendChild(actions);
    }

    usecaseSelect.onchange = update;
    budgetInput.oninput = update;
    finder.hidden = false;
    update();
  }

  function packagePrice(item) {
    var digits = String(item && item.harga != null ? item.harga : "").replace(/[^0-9]/g, "");
    if (!digits) return null;
    var price = Number(digits);
    return Number.isFinite(price) ? price : null;
  }

  function packageRelevance(item, label) {
    var rawTags = item && item.cocok_for;
    var tags = Array.isArray(rawTags) ? rawTags : String(rawTags || "").split(/[|,;]/);
    var target = normalizeFinderText(label);
    var tagText = normalizeFinderText(tags.map(function (tag) {
      return typeof tag === "string" ? tag : (tag && (tag.nama || tag.label)) || "";
    }).join(" "));
    if (target && tagText.indexOf(target) !== -1) return 100;

    var stopWords = { "dan": true, "atau": true, "untuk": true, "dengan": true, "yang": true, "dari": true, "buat": true, "pada": true };
    var words = target.split(/[^a-z0-9]+/).filter(function (word) {
      return word.length > 2 && !stopWords[word];
    });
    return words.reduce(function (score, word) {
      return score + (tagText.indexOf(word) !== -1 ? 1 : 0);
    }, 0);
  }

  function normalizeFinderText(value) {
    return String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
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
    if (!form) return;
    populateContactPackages();
    if (form.getAttribute("data-bound") === "true") return;
    form.setAttribute("data-bound", "true");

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
    renderPlanFinder();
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

    var controller = new AbortController();
    var timer = setTimeout(function () { controller.abort(); }, 20000);

    var separator = url.indexOf("?") === -1 ? "?" : "&";
    var requestUrl = url + separator + "action=site&_=" + Date.now();

    return fetch(requestUrl, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: controller.signal
    }).then(function (response) {
      if (!response.ok) throw new Error("HTTP " + response.status);
      return response.json();
    }).then(function (json) {
      if (!json || json.ok !== true) throw new Error((json && json.error) || "Respons tidak valid");
      return json.data || {};
    }).finally(function () {
      clearTimeout(timer);
    });
  }

  function isValidSiteData_(data) {
    return !!data
      && !!data.setelan
      && Array.isArray(data.paket)
      && Array.isArray(data.kategori)
      && Array.isArray(data.faq)
      && Array.isArray(data.usecase)
      && Array.isArray(data.halaman)
      && data.halaman.some(function (page) { return page && page.slug === PAGE; });
  }

  function readSiteCache(allowStale) {
    try {
      var raw = null;
      try {
        raw = window.localStorage.getItem(DATA_CACHE_KEY);
      } catch (error) {
        raw = window.sessionStorage.getItem(DATA_CACHE_KEY);
      }
      if (!raw) return null;

      var cached = JSON.parse(raw);
      if (!cached || !cached.data || !Number.isFinite(Number(cached.savedAt))) return null;
      if (!allowStale && Date.now() - Number(cached.savedAt) > DATA_CACHE_TTL) return null;
      if (!isValidSiteData_(cached.data)) return null;

      return cached;
    } catch (error) {
      return null;
    }
  }

  function writeSiteCache(data) {
    var payload = JSON.stringify({
      savedAt: Date.now(),
      data: data
    });

    try {
      window.localStorage.setItem(DATA_CACHE_KEY, payload);
      return;
    } catch (error) {
    }

    try {
      window.sessionStorage.setItem(DATA_CACHE_KEY, payload);
    } catch (error) {
    }
  }

  function applySiteData_(data) {
    var contactForm = byId("contact-form");
    var contactState = null;
    if (contactForm) {
      contactState = {
        values: Object.fromEntries(new FormData(contactForm).entries()),
        status: byId("contact-status") ? byId("contact-status").textContent : "",
        statusClass: byId("contact-status") ? byId("contact-status").className : ""
      };
    }
    var finderUsecase = byId("finder-usecase");
    var finderBudget = byId("finder-budget");
    var finderState = finderUsecase && finderBudget ? {
      usecase: finderUsecase.value,
      budget: finderBudget.value
    } : null;
    var previousFilter = APP.filter;

    APP.pages = asArray(data.halaman);
    APP.page = PAGE;
    APP.currentPage = findPage(APP.pages, PAGE);
    if (!APP.currentPage) throw new Error("Halaman ini belum ada di data.");

    APP.settings = Object.assign({}, DEFAULT_SETELAN, data.setelan || {});
    APP.packages = asArray(data.paket);
    APP.categories = asArray(data.kategori);
    APP.faq = asArray(data.faq);
    APP.usecases = asArray(data.usecase);
    APP.filter = previousFilter || "all";

    applySettings(APP.settings);
    applyPage(APP.currentPage, APP.settings, data);
    renderAll();

    if (contactForm && contactState) {
      Object.keys(contactState.values).forEach(function (name) {
        var field = contactForm.elements.namedItem(name);
        if (!field) return;
        if (field.type === "checkbox") field.checked = contactState.values[name] === "on";
        else field.value = contactState.values[name];
      });
      populateContactPackages(contactState.values.paket);
      var status = byId("contact-status");
      if (status) {
        status.textContent = contactState.status;
        status.className = contactState.statusClass;
      }
    }
    if (finderState && byId("finder-usecase") && byId("finder-budget")) {
      var usecaseSelect = byId("finder-usecase");
      var budgetInput = byId("finder-budget");
      if (Array.from(usecaseSelect.options).some(function (option) { return option.value === finderState.usecase; })) {
        usecaseSelect.value = finderState.usecase;
      }
      budgetInput.value = finderState.budget;
      usecaseSelect.dispatchEvent(new Event("change"));
      budgetInput.dispatchEvent(new Event("input"));
    }
  }

  function bindRefreshData_() {
    var footerBottom = document.querySelector(".footer-bottom");
    if (!footerBottom || footerBottom.querySelector(".footer-refresh")) return;

    var button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-ghost btn-small footer-refresh";
    button.textContent = "Refresh data";
    button.addEventListener("click", function () {
      window.dispatchEvent(new CustomEvent("rizz:refresh-site"));
    });

    footerBottom.appendChild(button);
  }

  function init() {
    APP.page = PAGE;
    APP.settings = Object.assign({}, DEFAULT_SETELAN);
    APP.packages = [];
    APP.categories = [];
    APP.faq = [];
    APP.usecases = [];
    APP.pages = [];
    APP.filter = "all";

    var cached = readSiteCache(true);
    var hasData = false;
    var refreshTimer = 0;
    var refreshInFlight = false;
    var refreshQueued = false;

    if (cached) {
      try {
        applySiteData_(cached.data);
        bindRefreshData_();
        clearGate();
        document.documentElement.setAttribute("data-ready", "true");
        window.__rizzSiteReady = true;
        hasData = true;
        if (Date.now() - Number(cached.savedAt) > DATA_CACHE_TTL) {
          showDataNotice_("Menyambungkan ke data terbaru…");
        }
      } catch (error) {
        cached = null;
      }
    }

    function refreshSite() {
      if (refreshInFlight) {
        refreshQueued = true;
        return Promise.resolve();
      }
      refreshInFlight = true;
      refreshQueued = false;
      window.clearTimeout(refreshTimer);

      return fetchSite().then(function (data) {
        if (!isValidSiteData_(data)) throw new Error("Data situs tidak lengkap.");
        writeSiteCache(data);
        applySiteData_(data);
        bindRefreshData_();
        clearDataNotice_();
        hasData = true;
        clearGate();
        document.documentElement.removeAttribute("data-error");
        document.documentElement.setAttribute("data-ready", "true");
        window.__rizzSiteReady = true;
      }).catch(function (error) {
        if (hasData) {
          showDataNotice_("Koneksi terputus. Data terakhir tetap ditampilkan; mencoba lagi otomatis.");
          console.warn("[FADIRA HOST] Refresh gagal; data terakhir dipertahankan:", error);
        } else {
          showGateError(error);
        }
      }).finally(function () {
        refreshInFlight = false;
        scheduleRefresh();
        if (refreshQueued) refreshSite();
      });
    }

    function scheduleRefresh() {
      window.clearTimeout(refreshTimer);
      if (document.hidden) return;
      refreshTimer = window.setTimeout(refreshSite, DATA_REFRESH_INTERVAL);
    }

    window.addEventListener("rizz:refresh-site", refreshSite);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) refreshSite();
    });
    window.addEventListener("online", refreshSite);
    window.addEventListener("pageshow", function (event) {
      if (event.persisted) refreshSite();
    });

    bindRefreshData_();
    refreshSite();
  }

  function showDataNotice_(message) {
    var main = document.querySelector("main");
    if (!main) return;
    var notice = byId("site-data-notice");
    if (!notice) {
      notice = document.createElement("aside");
      notice.id = "site-data-notice";
      notice.className = "site-data-notice";
      notice.setAttribute("role", "status");
      notice.setAttribute("aria-live", "polite");
      var copy = document.createElement("p");
      copy.setAttribute("data-notice-copy", "");
      notice.appendChild(copy);
      var retry = document.createElement("button");
      retry.type = "button";
      retry.className = "btn btn-ghost btn-small";
      retry.textContent = "Coba lagi";
      retry.addEventListener("click", function () {
        window.dispatchEvent(new CustomEvent("rizz:refresh-site"));
      });
      notice.appendChild(retry);
      main.insertBefore(notice, main.firstChild);
    }
    notice.querySelector("[data-notice-copy]").textContent = message;
  }

  function clearDataNotice_() {
    var notice = byId("site-data-notice");
    if (notice) notice.remove();
  }

  function clearGate() {
    clearTimeout(window.__rizzGateTimer);
    if (window.__rizzGateReady) window.__rizzGateReady();
  }

  function showGateError(error) {
    clearTimeout(window.__rizzGateTimer);
    var message = error && error.name === "AbortError"
      ? "Timeout membuka data. Periksa koneksi lalu coba lagi."
      : (error && error.message ? error.message : "Gagal memuat data dari server.");
    if (window.__rizzGateError) window.__rizzGateError(message);
    else document.documentElement.setAttribute("data-error", "true");
    console.warn("[FADIRA HOST] Gagal memuat data:", error);
  }

  function initMobileSidebar() {
    var nav = document.querySelector(".site-nav");
    var toggle = document.querySelector("[data-nav-toggle]");
    var overlay = document.querySelector("[data-nav-overlay]");
    if (!nav || !toggle || !overlay) return;

    var media = window.matchMedia("(max-width: 900px)");
    var closeButton = nav.querySelector("[data-nav-close]");
    var previousFocus = null;
    var open = false;

    function setOpen(next) {
      if (!media.matches) next = false;
      if (open === next) return;
      open = next;
      if (open) previousFocus = document.activeElement;
      document.body.classList.toggle("nav-sidebar-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      overlay.hidden = !open;
      nav.removeAttribute("inert");
      if (open) {
        window.requestAnimationFrame(function () {
          if (closeButton) closeButton.focus({ preventScroll: true });
        });
      } else {
        if (media.matches) nav.setAttribute("inert", "");
        if (previousFocus && typeof previousFocus.focus === "function") {
          previousFocus.focus({ preventScroll: true });
        }
        previousFocus = null;
      }
    }

    toggle.addEventListener("click", function () { setOpen(!open); });
    overlay.addEventListener("click", function () { setOpen(false); });
    if (closeButton) closeButton.addEventListener("click", function () { setOpen(false); });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setOpen(false); });
    });

    document.addEventListener("keydown", function (event) {
      if (!open) return;
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      var focusable = Array.from(nav.querySelectorAll("a[href], button:not([disabled])"));
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    function syncViewport() {
      setOpen(false);
      if (media.matches) nav.setAttribute("inert", "");
      else nav.removeAttribute("inert");
    }

    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", syncViewport);
    } else {
      media.addListener(syncViewport);
    }
    syncViewport();
  }

  window.__rizzApp = APP;
  initMobileSidebar();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
