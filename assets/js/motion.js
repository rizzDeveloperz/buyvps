/* ==========================================================================
   RIZZ CELL — motion pass
   Custom cursor, scroll progress, staggered reveals, magnetic buttons,
   gentle hero parallax, number counters. Vanilla, passive, offline-safe.
   Content is never left hidden if this file fails (inline fallback).
   ========================================================================== */

(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function revealAll() {
    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      el.classList.add("is-visible");
    });
    document.querySelectorAll(".reveal-stagger").forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- Scroll progress ---------- */
  function initProgress() {
    var bar = document.querySelector(".progress-bar");
    if (!bar) return;
    var ticking = false;

    function update() {
      var scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      var height = document.documentElement.scrollHeight - window.innerHeight;
      var progress = height > 0 ? Math.min(scrollTop / height, 1) : 0;
      bar.style.transform = "scaleX(" + progress + ")";
      ticking = false;
    }

    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  }

  /* ---------- Custom cursor ---------- */
  function initCursor() {
    if (!canHover || reduceMotion) return;
    var cursor = document.querySelector(".cursor");
    if (!cursor) {
      cursor = document.createElement("div");
      cursor.className = "cursor";
      cursor.setAttribute("aria-hidden", "true");
      document.body.appendChild(cursor);
    }
    if (!document.documentElement.classList.contains("has-custom-cursor")) {
      document.documentElement.classList.add("has-custom-cursor");
    }
    var label = document.querySelector(".cursor-label");
    if (!label) {
      label = document.createElement("span");
      label.className = "cursor-label";
      label.textContent = "lihat";
      label.setAttribute("aria-hidden", "true");
      cursor.appendChild(label);
    }

    var ox = window.innerWidth / 2;
    var oy = window.innerHeight / 2;
    var x = ox;
    var y = oy;
    var tx = ox;
    var ty = oy;

    function loop() {
      x += (tx - x) * 0.16;
      y += (ty - y) * 0.16;
      cursor.style.transform = "translate3d(" + (x - 14) + "px," + (y - 14) + "px,0)";
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    window.addEventListener("mousemove", function (e) {
      tx = e.clientX;
      ty = e.clientY;
      cursor.classList.add("is-visible");
    }, { passive: true });

    window.addEventListener("mouseleave", function () {
      cursor.classList.remove("is-visible");
    });

    document.addEventListener("mouseover", function (e) {
      var target = e.target;
      if (!target || !target.closest) return;
      var interactive = target.closest("a, button, summary, input, select, textarea, [data-cursor]");
      if (interactive) {
        cursor.classList.add("is-hover");
        label.textContent = "lihat";
      } else {
        cursor.classList.remove("is-hover");
        label.textContent = "lihat";
      }
    });

    document.addEventListener("pointerdown", function () {
      cursor.classList.add("is-down");
    });
    window.addEventListener("pointerup", function () {
      cursor.classList.remove("is-down");
    });
  }

  /* ---------- Staggered reveals ---------- */
  function initReveals() {
    var els = document.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
      revealAll();
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );

    function observe(el) {
      if (!el || el.getAttribute("data-reveal-bound") === "true") return;
      el.setAttribute("data-reveal-bound", "true");
      observer.observe(el);
    }

    els.forEach(observe);

    document.querySelectorAll(".reveal-stagger").forEach(function (el) {
      if (el.getAttribute("data-reveal-bound") === "true") return;
      el.setAttribute("data-reveal-bound", "true");
      observer.observe(el);
    });

    new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        mutation.addedNodes.forEach(function (node) {
          if (!node || node.nodeType !== 1) return;
          if (node.matches && node.matches("[data-reveal]")) observe(node);
          if (node.querySelectorAll) {
            node.querySelectorAll("[data-reveal]").forEach(observe);
          }
        });
      });
    }).observe(document.body, { childList: true, subtree: true });
  }

  /* ---------- Magnetic buttons ---------- */
  function initMagnetic() {
    if (!canHover || reduceMotion) return;
    document.querySelectorAll(".btn").forEach(function (btn) {
      var rect = null;
      btn.addEventListener("mouseenter", function () {
        rect = btn.getBoundingClientRect();
      });
      btn.addEventListener("mousemove", function (e) {
        if (!rect) rect = btn.getBoundingClientRect();
        var dx = e.clientX - (rect.left + rect.width / 2);
        var dy = e.clientY - (rect.top + rect.height / 2);
        btn.style.transform = "translate(" + dx * 0.06 + "px," + dy * 0.06 + "px)";
      });
      btn.addEventListener("mouseleave", function () {
        btn.style.transform = "";
        rect = null;
      });
    });
  }

  /* ---------- Hero parallax ---------- */
  function initParallax() {
    if (!canHover || reduceMotion) return;
    var hero = document.querySelector(".hero");
    if (!hero) return;
    var dossier = document.querySelector(".dossier");
    if (!dossier) return;
    var ticking = false;

    function update() {
      var y = window.scrollY;
      if (y > hero.offsetHeight + window.innerHeight) {
        dossier.style.transform = "";
        ticking = false;
        return;
      }
      var offset = Math.min(y * 0.06, 40);
      dossier.style.transform = "translateY(" + offset + "px)";
      ticking = false;
    }

    window.addEventListener("scroll", function () {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
    update();
  }

  /* ---------- Counters ---------- */
  function initCounters() {
    var counters = document.querySelectorAll("[data-counter]");
    if (!counters.length) return;

    function animate(el) {
      var target = parseFloat(el.getAttribute("data-counter")) || 0;
      var suffix = el.getAttribute("data-suffix") || "";
      var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
      var duration = 1400;
      var start = null;

      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        var value = target * eased;
        el.textContent = value.toFixed(decimals) + suffix;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target.toFixed(decimals) + suffix;
      }
      requestAnimationFrame(step);
    }

    if (!("IntersectionObserver" in window)) {
      counters.forEach(function (el) {
        el.textContent = (el.getAttribute("data-counter") || "0") + (el.getAttribute("data-suffix") || "");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animate(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach(function (el) { observer.observe(el); });
  }

  /* ---------- Boot ---------- */
  if (reduceMotion) {
    root.classList.remove("motion-ready");
    revealAll();
    initProgress();
    initCounters();
    return;
  }

  window.__rizzMotionStarted = true;
  if (window.__rizzMotionFallback) window.clearTimeout(window.__rizzMotionFallback);

  if (!("IntersectionObserver" in window)) {
    root.classList.add("motion-ready");
    revealAll();
    initProgress();
    initCounters();
    return;
  }

  root.classList.add("motion-ready");
  initReveals();
  initProgress();
  initCursor();
  initMagnetic();
  initParallax();
  initCounters();
})();