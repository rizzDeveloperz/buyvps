/* ==========================================================================
   FADIRA HOST — UI layer (rev 3)
   Hero banner: auto-slide only (tanpa tombol/dots/label), marquee, mobile
   sticky CTA, back-to-top. Public pages only.
   ========================================================================== */

(function () {
  "use strict";

  var DEFAULT_TELEGRAM = "https://t.me/seiiz_1";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function byId(id) { return document.getElementById(id); }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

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
     1. Hero banner — otomatis slide (tanpa kontrol tampilan)
     -------------------------------------------------------------------- */
  function buildCarousel(app) {
    var host = byId("banner-carousel");
    if (!host || host.dataset.ready === "true") return;

    var slides = [
      { img: "/assets/img/banner/banner-1.jpg", alt: "10 Gbps unmetered bandwidth", caption: "Jaringan 10 Gbps unmetered" },
      { img: "/assets/img/banner/banner-2.jpg", alt: "AMD EPYC 7551 / 7551P enterprise processor", caption: "AMD EPYC 7551 / 7551P" },
      { img: "/assets/img/banner/banner-3.jpg", alt: "DDoS protection aktif 24/7", caption: "DDoS protection 24/7" },
      { img: "/assets/img/banner/banner-4.jpg", alt: "Enterprise NVMe SSD dengan DDR4 ECC", caption: "Enterprise NVMe · DDR4 ECC" }
    ];

    var viewport = el("div", "carousel__viewport");
    var track = el("div", "carousel__track");

    slides.forEach(function (slide, index) {
      var item = el("div", "carousel__slide");
      item.setAttribute("role", "group");
      item.setAttribute("aria-roledescription", "slide");
      item.setAttribute("aria-label", String(index + 1));
      var img = document.createElement("img");
      img.src = slide.img;
      img.alt = slide.alt;
      img.loading = index === 0 ? "eager" : "lazy";
      img.decoding = "async";
      item.appendChild(img);
      var meta = el("div", "carousel__meta");
      meta.appendChild(el("b", null, String(index + 1).padStart(2, "0")));
      meta.appendChild(el("span", null, slide.caption));
      item.appendChild(meta);
      track.appendChild(item);
    });

    var progress = el("div", "carousel__progress");
    viewport.appendChild(track);
    viewport.appendChild(progress);
    host.appendChild(viewport);

    var slidesEls = track.querySelectorAll(".carousel__slide");
    var current = 0;
    var DURATION = 5200;
    var tickId = null;
    var paused = false;

    host.style.setProperty("--carousel-dur", DURATION + "ms");

    function go(idx) {
      current = ((idx % slides.length) + slides.length) % slides.length;
      track.style.transform = "translate3d(-" + current * 100 + "%, 0, 0)";
      slidesEls.forEach(function (slide, i) {
        slide.classList.toggle("is-active", i === current);
      });
    }

    function restartProgress() {
      progress.classList.remove("is-running");
      void progress.offsetWidth;
      progress.classList.add("is-running");
    }

    function startTicker() {
      if (reduceMotion || paused) return;
      restartProgress();
      window.clearInterval(tickId);
      tickId = window.setInterval(function () { go(current + 1); }, DURATION);
    }

    function stopTicker() {
      window.clearInterval(tickId);
      tickId = null;
    }

    function restartTicker() {
      stopTicker();
      startTicker();
    }

    // swipe di perangkat sentuh
    var startX = 0;
    var dragging = false;
    viewport.addEventListener("touchstart", function (e) {
      startX = e.touches[0].clientX;
      dragging = true;
    }, { passive: true });
    viewport.addEventListener("touchend", function (e) {
      if (!dragging) return;
      dragging = false;
      var delta = e.changedTouches[0].clientX - startX;
      if (Math.abs(delta) < 45) return;
      go(current + (delta < 0 ? 1 : -1));
      restartTicker();
    }, { passive: true });

    // keyboard
    host.setAttribute("tabindex", "0");
    host.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { go(current + 1); restartTicker(); }
      else if (e.key === "ArrowLeft") { go(current - 1); restartTicker(); }
    });

    // pause on hover/focus/visibility
    host.addEventListener("mouseenter", function () { paused = true; stopTicker(); });
    host.addEventListener("mouseleave", function () { paused = false; restartTicker(); });
    host.addEventListener("focusin", function () { paused = true; stopTicker(); });
    host.addEventListener("focusout", function () { paused = false; restartTicker(); });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopTicker();
      else restartTicker();
    });

    go(0);
    host.dataset.ready = "true";
    restartTicker();

    void app;
  }

  /* --------------------------------------------------------------------
     2. Marquee ticker
     -------------------------------------------------------------------- */
  function buildMarquee(app) {
    var host = byId("marquee");
    if (!host || host.dataset.ready === "true") return;
    var items = [
      "Montréal, Canada", "10 Gbps Premium Network", "AMD EPYC 7551 / 7551P",
      "DDR4 ECC", "Enterprise NVMe SSD", "DDoS Protection",
      "Public IPv4", "24/7 Ticket Support", "Uptime Target 99.9%",
      "SSH / SFTP", "Tanpa Kontrak Minimum"
    ];
    var track = el("div", "marquee__track");
    items.concat(items).forEach(function (label) {
      var item = el("span", "marquee__item");
      item.appendChild(el("span", "marquee__dot"));
      item.appendChild(el("b", null, label));
      track.appendChild(item);
    });
    host.replaceChildren(track);
    host.setAttribute("aria-hidden", "true");
    host.dataset.ready = "true";
    void app;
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
    var tgUrl = String(settings.telegram_url || DEFAULT_TELEGRAM).trim();
    link.href = /^https?:\/\//i.test(tgUrl) ? tgUrl : "https://" + tgUrl.replace(/^\/+/, "");
    link.target = "_blank";
    link.rel = "noopener";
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
    window.addEventListener("scroll", function () {
      if (!ticking) {
        window.requestAnimationFrame(function () { update(); ticking = false; });
        ticking = true;
      }
    }, { passive: true });
    update();
  }

  /* --------------------------------------------------------------------
     5. Stagger reveal untuk konten yang dirender JS
     -------------------------------------------------------------------- */
  function tagReveals() {
    document
      .querySelectorAll(".plan, .usecase, .about-values > div, .about-process > div")
      .forEach(function (node, index) {
        if (node.hasAttribute("data-reveal")) return;
        node.setAttribute("data-reveal", "");
        node.style.setProperty("--reveal-delay", (index % 9) * 60 + "ms");
      });
  }

  window.__err = (window.__err || []);
  window.addEventListener("error", function (e) {
    window.__err.push(String(e.message || e.error));
  });

  function init() {
    buildToTop();
    tagReveals();
    whenDataReady(function (app) {
      buildMarquee(app);
      buildCarousel(app);
      buildMobileCta(app);
      tagReveals();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();