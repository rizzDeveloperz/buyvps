/* ==========================================================================
   FADIRA HOST — UI layer
   Marquee ticker, auto-sliding promo rail (right side), mobile sticky CTA,
   back-to-top, and small niceties. Public pages only.
   ========================================================================== */

(function () {
  "use strict";

  var CONFIG = window.RIZZ_CELL_CONFIG || {};
  var DEFAULT_TELEGRAM = "https://t.me/seiiz_1";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function byId(id) {
    return document.getElementById(id);
  }

  function telegramUrl(settings) {
    var url = settings && settings.telegram_url ? String(settings.telegram_url) : "";
    return url || DEFAULT_TELEGRAM;
  }

  function formatRp(value) {
    var number = Number(value);
    if (!isFinite(number)) return "Rp —";
    return "Rp " + number.toLocaleString("id-ID");
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  /* --------------------------------------------------------------------
     Wait until the Apps Script data has been applied by site.js
     -------------------------------------------------------------------- */
  function whenDataReady(callback) {
    var attempts = 0;

    function check() {
      var app = window.__rizzApp;
      if (window.__rizzSiteReady && app && app.packages) {
        callback(app);
        return;
      }
      attempts += 1;
      if (attempts > 120) return;
      window.setTimeout(check, 150);
    }

    check();
  }

  /* --------------------------------------------------------------------
     1. Marquee ticker
     -------------------------------------------------------------------- */
  function buildMarquee(app) {
    var host = byId("marquee");
    if (!host) return;

    var settings = app.settings || {};
    var items = [
      ["", "Montréal, Canada"],
      ["", "10 Gbps Premium Network"],
      ["", "AMD EPYC 7551 / 7551P"],
      ["", "DDR4 ECC"],
      ["", "Enterprise NVMe"],
      ["", "DDoS Protection"],
      ["", "Public IPv4"],
      ["", "24/7 Ticket Support"],
      ["", "Uptime Target 99.9%"],
      ["", "SSH / SFTP"],
      ["", "Tanpa Kontrak Minimum"]
    ];

    var track = el("div", "marquee__track");
    var list = items.concat(items);

    list.forEach(function (pair) {
      var item = el("span", "marquee__item");
      item.appendChild(el("span", "marquee__dot"));
      var label = el("b", null, pair[1]);
      item.appendChild(label);
      track.appendChild(item);
    });

    host.replaceChildren(track);
    host.setAttribute("aria-hidden", "true");
    void settings;
  }

  /* --------------------------------------------------------------------
     2. Auto-sliding promo rail (right side)
     -------------------------------------------------------------------- */
  function buildPromoRail(app) {
    if (byId("promo-rail")) return;

    var settings = app.settings || {};
    var packages = (app.packages || []).filter(function (item) {
      return item && item.aktif !== false;
    });

    var rail = el("aside", "promo-rail");
    rail.id = "promo-rail";
    rail.setAttribute("aria-label", "Promo paket");

    var close = el("button", "promo-rail__close", "×");
    close.type = "button";
    close.setAttribute("aria-label", "Tutup banner promo");
    rail.appendChild(close);

    rail.appendChild(el("span", "promo-rail__label", "Promo"));

    var viewport = el("div", "promo-rail__viewport");
    var track = el("div", "promo-rail__track");

    var cards = packages.slice(0, 4);
    if (cards.length === 0) {
      cards = [
        {
          nama: "FADIRA HOST",
          harga: "",
          vcpu: "",
          ram: "",
          storage: "",
          _generic: true
        }
      ];
    }

    function cardMarkup(item) {
      var card = el("article", "promo-card");
      card.appendChild(
        el("span", "promo-card__tag", item._generic ? "VPS Montréal" : item.kategori && item.kategori.nama ? item.kategori.nama : "Paket")
      );
      card.appendChild(el("h3", "promo-card__name", item.nama || "Paket"));
      if (!item._generic) {
        card.appendChild(el("p", "promo-card__price", formatRp(item.harga) + " / bulan"));
        var spec = [item.vcpu ? item.vcpu + " vCPU" : "", item.ram || "", item.storage || ""]
          .filter(Boolean)
          .join(" · ");
        if (spec) card.appendChild(el("p", "promo-card__spec", spec));
      } else {
        card.appendChild(el("p", "promo-card__price", "Mulai Rp40.000 / bulan"));
        card.appendChild(el("p", "promo-card__spec", "10 Gbps · NVMe · DDoS"));
      }
      var cta = el("span", "promo-card__cta");
      cta.appendChild(el("span", null, "Konsultasi"));
      cta.appendChild(el("span", null, "→"));
      card.appendChild(cta);
      return card;
    }

    // strip vertikal (keadaan default) — dua salinan agar loop -50% mulus
    var strip = el("div", "promo-rail__strip");
    var stripItems = cards.concat(cards);
    stripItems.forEach(function (item) {
      var span = el("span");
      span.appendChild(el("b", null, item.nama || "Paket"));
      span.appendChild(document.createTextNode(" · "));
      span.appendChild(
        document.createTextNode(item._generic ? "Mulai Rp40.000" : formatRp(item.harga))
      );
      strip.appendChild(span);
    });
    rail.appendChild(strip);

    // kartu besar (saat hover)
    cards.forEach(function (item) {
      track.appendChild(cardMarkup(item));
    });
    cards.forEach(function (item) {
      track.appendChild(cardMarkup(item));
    });

    viewport.appendChild(track);
    rail.appendChild(viewport);
    document.body.appendChild(rail);

    close.addEventListener("click", function () {
      rail.remove();
      try {
        window.sessionStorage.setItem("fadira:promo-closed", "1");
      } catch (error) {
        /* ignore */
      }
    });

    try {
      if (window.sessionStorage.getItem("fadira:promo-closed") === "1") {
        rail.remove();
      }
    } catch (error) {
      /* ignore */
    }

    void settings;
    void telegramUrl;
  }

  /* --------------------------------------------------------------------
     3. Mobile sticky CTA
     -------------------------------------------------------------------- */
  function buildMobileCta(app) {
    if (byId("mobile-cta")) return;

    var settings = app.settings || {};
    var wrap = el("div", "mobile-cta");
    wrap.id = "mobile-cta";

    wrap.appendChild(el("span", null, "Butuh rekomendasi?"));

    var link = el("a", "btn btn-primary", settings.telegram_label || "Chat Telegram");
    link.href = telegramUrl(settings);
    link.target = "_blank";
    link.rel = "noopener";
    link.setAttribute("data-telegram", "");
    wrap.appendChild(link);

    document.body.appendChild(wrap);
  }

  /* --------------------------------------------------------------------
     4. Back to top
     -------------------------------------------------------------------- */
  function buildToTop() {
    if (byId("to-top")) return;

    var button = el("button", "to-top", "↑");
    button.id = "to-top";
    button.type = "button";
    button.setAttribute("aria-label", "Kembali ke atas");

    button.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });

    document.body.appendChild(button);

    var ticking = false;
    function update() {
      var y = window.scrollY || document.documentElement.scrollTop || 0;
      button.classList.toggle("is-visible", y > 700);
      ticking = false;
    }
    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
  }

  /* --------------------------------------------------------------------
     5. Header state — add depth once scrolled
     -------------------------------------------------------------------- */
  function enhanceHeader() {
    var header = document.querySelector(".site-header");
    if (!header) return;

    var ticking = false;
    function update() {
      var y = window.scrollY || 0;
      header.style.boxShadow = y > 12 ? "0 14px 40px rgba(0,0,0,0.45)" : "none";
      ticking = false;
    }
    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
  }

  /* --------------------------------------------------------------------
     6. Stagger reveal for JS-rendered cards (belt & braces)
     -------------------------------------------------------------------- */
  function tagReveals() {
    document.querySelectorAll(".plan, .usecase, .about-values > div, .about-process > div").forEach(function (node, index) {
      if (node.hasAttribute("data-reveal")) return;
      node.setAttribute("data-reveal", "");
      node.style.setProperty("--reveal-delay", (index % 9) * 60 + "ms");
    });
  }

  function init() {
    buildToTop();
    enhanceHeader();
    tagReveals();

    whenDataReady(function (app) {
      buildMarquee(app);
      buildPromoRail(app);
      buildMobileCta(app);
      tagReveals();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  void CONFIG;
})();
