/* RIZZ CELL — motion pass
   Subtle scroll reveals + reading progress. No parallax, no fake live status.
   Respects prefers-reduced-motion and never leaves content hidden if this
   file fails to load (the inline fallback in each page reveals everything). */

(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function revealAll() {
    document.querySelectorAll("[data-reveal]").forEach(function (element) {
      element.classList.add("is-visible");
    });
  }

  function initProgress() {
    var bar = document.querySelector(".progress-bar");
    if (!bar) {
      return;
    }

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

  if (reduceMotion) {
    root.classList.remove("motion-ready");
    revealAll();
    initProgress();
    return;
  }

  window.__rizzMotionStarted = true;
  if (window.__rizzMotionFallback) {
    window.clearTimeout(window.__rizzMotionFallback);
  }

  if (!("IntersectionObserver" in window)) {
    root.classList.add("motion-ready");
    revealAll();
    initProgress();
    return;
  }

  root.classList.add("motion-ready");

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

  function observe(element) {
    if (!element || element.getAttribute("data-reveal-bound") === "true") {
      return;
    }
    element.setAttribute("data-reveal-bound", "true");
    observer.observe(element);
  }

  function scan(node) {
    if (!node || node.nodeType !== 1) {
      return;
    }
    if (node.matches && node.matches("[data-reveal]")) {
      observe(node);
    }
    if (node.querySelectorAll) {
      node.querySelectorAll("[data-reveal]").forEach(observe);
    }
  }

  document.querySelectorAll("[data-reveal]").forEach(observe);

  // Admin package forms and other async-rendered nodes.
  new MutationObserver(function (mutations) {
    mutations.forEach(function (mutation) {
      mutation.addedNodes.forEach(scan);
    });
  }).observe(document.body, { childList: true, subtree: true });

  initProgress();
})();