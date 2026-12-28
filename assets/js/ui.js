/* ==========================================================================
   FADIRA HOST — UI layer (rev 2)
   Hero banner carousel (auto slide ke kanan), marquee ticker, mobile sticky
   CTA, back-to-top. Public pages only.
   ========================================================================== */

(function () {
  "use strict";

  var DEFAULT_TELEGRAM = "https://t.me/seiiz_1";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function byId(id) {
    return document.getElementById(id);
  }

  function telegramUrl(settings) {
    var url = settings && settings.telegram_url ? String(settings.telegram_url) : "";
    return url || DEFAULT_TELEGRAM;
  }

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
     1. Hero banner carousel — slide otomatis ke kanan
     -------------------------------------------------------------------- */
  function buildCarousel(app) {
    var host = byId("banner-carousel");
    if (!host || host.dataset.ready === "true") return;

    var slides = [
      {
        img: "/assets/img/banner/banner-1.jpg",
        alt: "10 Gbps unmetered bandwidth — FADIRA HOST Montréal",
        cta: "10 Gbps — UNMETERED"
      },
      {
        img: "/assets/img/banner/banner-2.jpg",
        alt: "AMD EPYC 7551 / 7551P enterprise processor",
        cta: "AMD EPYC 7551 / 7551P"
      },
      {
        img: "/assets/img/banner/banner-3.jpg",
        alt: "DDoS protection aktif 24/7",
        cta: "DDoS PROTECTION 24/7"
      },
      {
        img: "/assets/img/banner/banner-4.jpg",
        alt: "Enterprise NVMe SSD dengan DDR4 ECC",
        cta: "NVMe ENTERPRISE + DDR4 ECC"
      }
    ];

    var viewport = el("div", "carousel__viewport");
    var track = el("div", "carousel__track");

    slides.forEach(function (slide, index) {
      var item = el("div", "carousel__slide");
      item.setAttribute("role", "group");
      item.setAttribute("aria-roledescription", "slide");
      item.setAttribute("aria-label", (index + 1) + " dari " + slides.length);

      var img = document.createElement("img");
      img.src = slide.img;
      img.alt = slide.alt;
      img.loading = index === 0 ? "eager" : "lazy";
      img.decoding = "async";
      item.appendChild(img);

      track.appendChild(item);
    });

    // strip kontrol di bawah gambar: label kiri, nav + dots kanan
    var bar = el("div", "carousel__bar");

    var label = el("div", "carousel__label");
    label.appendChild(el("b", null, "Slide "));
    label.appendChild(el("span", "carousel__index", "1 / " + slides.length));
    label.appendChild(
      el("span", null, " · " + slides[0].cta)
    );

    var controls = el("div", "carousel__controls");

    var prev = el("button", "carousel__nav", "‹");
    prev.type = "button";
    prev.setAttribute("aria-label", "Banner sebelumnya");

    var next = el("button", "carousel__nav", "›");
    next.type = "button";
    next.setAttribute("aria-label", "Banner berikutnya");

    var dots = el("div", "carousel__dots");
    var dotButtons = [];
    slides.forEach(function (slide, index) {
      var dot = el("button", "carousel__dot", String(index + 1));
      dot.type = "button";
      dot.setAttribute("aria-label", "Banner " + (index + 1));
      dot.addEventListener("click", function () {
        go(index, true);
        restart();
      });
      dotButtons.push(dot);
      dots.appendChild(dot);
    });

    controls.appendChild(prev);
    controls.appendChild(dots);
    controls.appendChild(next);

    bar.appendChild(label);
    bar.appendChild(controls);

    var progress = el("div", "carousel__progress");

    viewport.appendChild(track);
    viewport.appendChild(progress);

    host.appendChild(viewport);
    host.appendChild(bar);

    var index = 0;
    var DURATION = 5200;
    var tickId = null;
    var hovering = false;

    host.style.setProperty("--carousel-dur", DURATION + "ms");

    function render() {
      // geser track ke kiri → banner berikutnya masuk dari kanan
      track.style.transform = "translate3d(-" + index * 100 + "%, 0, 0)";
      dotButtons.forEach(function (dot, i) {
        dot.setAttribute("aria-current", i === index ? "true" : "false");
      });
      label.querySelector(".carousel__index").textContent =
        (index + 1) + " / " + slides.length;
      label.lastChild.textContent = " · " + slides[index].cta;
    }

    function go(nextIndex, manual) {
      index = (nextIndex + slides.length) % slides.length;
      render();
      if (manual) restartTicker();
    }

    // ulangi animasi progress (class toggle + reflow)
    function restartProgress() {
      progress.classList.remove("is-running");
      void progress.offsetWidth; // force reflow agar animasi mulai ulang
      progress.classList.add("is-running");
    }

    function startTicker() {
      if (reduceMotion || hovering) return;
      restartProgress();
      window.clearInterval(tickId);
      tickId = window.setInterval(function () {
        go(index + 1, false);
      }, DURATION);
    }

    function stopTicker() {
      window.clearInterval(tickId);
      tickId = null;
    }

    function restartTicker() {
      stopTicker();
      startTicker();
    }

    prev.addEventListener("click", function () {
      go(index - 1, true);
    });

    next.addEventListener("click", function () {
      go(index + 1, true);
    });

    // swipe di perangkat sentuh
    var startX = 0;
    var dragging = false;

    viewport.addEventListener(
      "touchstart",
      function (event) {
        startX = event.touches[0].clientX;
        dragging = true;
      },
      { passive: true }
    );

    viewport.addEventListener(
      "touchend",
      function (event) {
        if (!dragging) return;
        dragging = false;
        var delta = event.changedTouches[0].clientX - startX;
        if (Math.abs(delta) < 45) return;
        if (delta < 0) go(index + 1, true);
        else go(index - 1, true);
      },
      { passive: true }
    );

    // keyboard
    host.setAttribute("tabindex", "0");
    host.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") go(index + 1, true);
      else if (event.key === "ArrowLeft") go(index - 1, true);
    });

    // jeda saat hover/focus, lanjut setelah lewat
    host.addEventListener("mouseenter", function () {
      hovering = true;
      stopTicker();
    });

    host.addEventListener("mouseleave", function () {
      hovering = false;
      restartTicker();
    });

    host.addEventListener("focusin", function () {
      hovering = true;
      stopTicker();
    });

    host.addEventListener("focusout", function () {
      hovering = false;
      restartTicker();
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopTicker();
      else restartTicker();
    });

    render();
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
      "Montréal, Canada",
      "10 Gbps Premium Network",
      "AMD EPYC 7551 / 7551P",
      "DDR4 ECC",
      "Enterprise NVMe SSD",
      "DDoS Protection",
      "Public IPv4",
      "24/7 Ticket Support",
      "Uptime Target 99.9%",
      "SSH / SFTP",
      "Tanpa Kontrak Minimum"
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
