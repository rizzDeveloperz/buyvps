/* ==========================================================================
   FADIRA HOST — motion layer (rev 4)
   Scroll choreography, kinetic headline, magnetic buttons, card tilt,
   parallax details, marquee scroll-skew. Progressive enhancement only:
   content stays fully visible without JS and with reduced-motion.
   ========================================================================== */

(function () {
  "use strict";

  var root = document.documentElement;
  var body = document.body;
  var isAdmin = body.classList.contains("admin-body");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  window.__rizzMotionStarted = true;
  if (window.__rizzMotionFallback) {
    window.clearTimeout(window.__rizzMotionFallback);
  }

  var revealObserver = null;
  var scanQueued = false;
  var startQueued = false;

  /* --------------------------------------------------------------------
     Helpers
     -------------------------------------------------------------------- */
  function revealAll() {
    document.querySelectorAll("[data-reveal]").forEach(function (element) {
      element.classList.add("is-visible");
    });
    document.querySelectorAll(".is-split").forEach(function (element) {
      element.classList.add("is-revealed");
    });
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function setDelayOnce(element, ms) {
    if (!element || element.getAttribute("data-motion-delay") === "true") {
      return;
    }
    element.setAttribute("data-motion-delay", "true");
    if (!element.style.getPropertyValue("--reveal-delay")) {
      element.style.setProperty("--reveal-delay", ms + "ms");
    }
  }

  function observeReveal(element) {
    if (!revealObserver || !element || element.getAttribute("data-reveal-bound") === "true") {
      return;
    }
    element.setAttribute("data-reveal-bound", "true");
    revealObserver.observe(element);
  }

  function markReveal(element, variant, delayMs) {
    if (!element) {
      return;
    }
    if (!element.hasAttribute("data-reveal")) {
      element.setAttribute("data-reveal", variant || "up");
    } else if (variant && !element.getAttribute("data-reveal")) {
      element.setAttribute("data-reveal", variant);
    }
    if (delayMs != null) {
      setDelayOnce(element, delayMs);
    }
    observeReveal(element);
  }

  /* --------------------------------------------------------------------
     1. Kinetic word-split for main headlines
     -------------------------------------------------------------------- */
  function splitKinetic(element) {
    if (!element || element.getAttribute("data-kinetic") === "done") {
      return;
    }
    var text = (element.textContent || "").replace(/\s+/g, " ").trim();
    if (!text) {
      return;
    }

    element.setAttribute("data-kinetic", "done");
    element.removeAttribute("data-reveal");
    element.removeAttribute("data-reveal-bound");
    element.classList.add("is-split");
    element.textContent = "";

    var words = text.split(" ");
    words.forEach(function (word, index) {
      var wrap = document.createElement("span");
      wrap.className = "kinetic-word";
      var inner = document.createElement("span");
      inner.className = "kinetic-word__in";
      inner.textContent = word;
      inner.style.setProperty("--i", String(index));
      wrap.appendChild(inner);
      element.appendChild(wrap);
      if (index < words.length - 1) {
        element.appendChild(document.createTextNode(" "));
      }
    });

    window.setTimeout(function () {
      element.classList.add("is-revealed");
    }, 180);
  }

  function initKinetic() {
    if (isAdmin || reduceMotion) {
      return;
    }
    ["hero-headline", "page-title"].forEach(function (id) {
      splitKinetic(document.getElementById(id));
    });
  }

  /* --------------------------------------------------------------------
     2. Reveal engine + auto stagger
     -------------------------------------------------------------------- */
  var revealGroups = [
    { selector: ".trust-grid > div", variant: "pop", step: 70 },
    { selector: ".faq-item", variant: "up", step: 55 },
    { selector: ".spec-table > div", variant: "left", step: 40 },
    { selector: ".compare-wrap", variant: "scale" },
    { selector: ".compare-table tbody tr", variant: "left", step: 35 },
    { selector: ".dc-specs > div", variant: "pop", step: 65 },
    { selector: ".dc-points > li", variant: "left", step: 55 },
    { selector: ".about-values > div", variant: "pop", step: 80 },
    { selector: ".about-process > div", variant: "pop", step: 80 },
    { selector: ".contact-grid .contact-panel", variant: "up", step: 110 },
    { selector: ".canada__copy > [data-reveal]", variant: null, step: 65 },
    { selector: ".faq-head", variant: "left" },
    { selector: ".about-story > div:nth-child(2)", variant: "right" }
  ];

  var variantMap = {
    ".dossier": "pop",
    ".canada__visual": "scale",
    ".usecase": "pop"
  };

  function prepareReveals() {
    if (isAdmin) {
      document.querySelectorAll("[data-reveal]").forEach(observeReveal);
      return;
    }

    // These wrappers contain individually staggered children; let the
    // children handle the entrance so the stagger is actually visible.
    document.querySelectorAll(".trust-grid[data-reveal], .faq-list[data-reveal]").forEach(function (node) {
      node.removeAttribute("data-reveal");
    });

    Object.keys(variantMap).forEach(function (selector) {
      document.querySelectorAll(selector).forEach(function (node) {
        if (node.hasAttribute("data-reveal")) {
          node.setAttribute("data-reveal", variantMap[selector]);
        }
      });
    });

    revealGroups.forEach(function (group) {
      var nodes = document.querySelectorAll(group.selector);
      nodes.forEach(function (node, index) {
        if (!node.hasAttribute("data-reveal")) {
          node.setAttribute("data-reveal", group.variant || "up");
        } else if (group.variant && !node.getAttribute("data-reveal")) {
          node.setAttribute("data-reveal", group.variant);
        }
        if (group.step != null) {
          var offset = Math.min(index, 8) * group.step;
          setDelayOnce(node, offset);
        }
      });
    });

    document.querySelectorAll("[data-reveal]").forEach(observeReveal);
  }

  /* --------------------------------------------------------------------
     3. Magnetic buttons & card tilt
     -------------------------------------------------------------------- */
  function bindMagnetic(element) {
    if (!element || element.getAttribute("data-magnetic-bound") === "true") {
      return;
    }
    element.setAttribute("data-magnetic-bound", "true");

    var frame = null;
    var targetX = 0;
    var targetY = 0;

    function apply() {
      frame = null;
      element.style.setProperty("--mag-x", targetX.toFixed(1) + "px");
      element.style.setProperty("--mag-y", targetY.toFixed(1) + "px");
    }

    function onMove(event) {
      if (event.pointerType === "touch") {
        return;
      }
      var rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height) {
        return;
      }
      var dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      var dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      targetX = clamp(dx * 6, -6, 6);
      targetY = clamp(dy * 4, -4, 4);
      if (!frame) {
        frame = window.requestAnimationFrame(apply);
      }
    }

    function onLeave() {
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = null;
      }
      element.style.setProperty("--mag-x", "0px");
      element.style.setProperty("--mag-y", "0px");
    }

    element.addEventListener("pointermove", onMove, { passive: true });
    element.addEventListener("pointerleave", onLeave, { passive: true });
    element.addEventListener("pointercancel", onLeave, { passive: true });
    element.addEventListener("blur", onLeave);
  }

  function bindTilt(element) {
    if (!element || element.getAttribute("data-tilt-bound") === "true") {
      return;
    }
    element.setAttribute("data-tilt-bound", "true");

    var frame = null;
    var tiltX = 0;
    var tiltY = 0;

    function apply() {
      frame = null;
      element.style.setProperty("--tilt-x", tiltX.toFixed(2) + "deg");
      element.style.setProperty("--tilt-y", tiltY.toFixed(2) + "deg");
    }

    function onMove(event) {
      if (event.pointerType === "touch") {
        return;
      }
      var rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height) {
        return;
      }
      var nx = (event.clientX - rect.left) / rect.width - 0.5;
      var ny = (event.clientY - rect.top) / rect.height - 0.5;
      tiltX = clamp(-ny * 5, -5, 5);
      tiltY = clamp(nx * 6, -6, 6);
      element.classList.add("is-tilting");
      if (!frame) {
        frame = window.requestAnimationFrame(apply);
      }
    }

    function onLeave() {
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = null;
      }
      element.classList.remove("is-tilting");
      element.style.setProperty("--tilt-x", "0deg");
      element.style.setProperty("--tilt-y", "0deg");
    }

    element.addEventListener("pointermove", onMove, { passive: true });
    element.addEventListener("pointerleave", onLeave, { passive: true });
    element.addEventListener("pointercancel", onLeave, { passive: true });
  }

  function bindInteractions() {
    if (isAdmin || reduceMotion || !finePointer) {
      return;
    }
    document.querySelectorAll("a.btn, button.btn, .filter-chip").forEach(bindMagnetic);
    document.querySelectorAll(".plan, .usecase, .canada__visual").forEach(bindTilt);
  }

  /* --------------------------------------------------------------------
     4. Scroll choreography (progress, header, parallax, marquee skew)
     -------------------------------------------------------------------- */
  function initScrollFx() {
    var bar = document.querySelector(".progress-bar");
    var header = document.querySelector(".site-header");
    var marquee = document.getElementById("marquee");
    var hero = document.querySelector(".page-hero");
    var footer = document.querySelector(".site-footer");
    var lastY = window.scrollY || root.scrollTop || 0;
    var skewTimer = null;
    var ticking = false;

    function update() {
      ticking = false;
      var y = window.scrollY || root.scrollTop || 0;
      var height = root.scrollHeight - window.innerHeight;

      if (bar) {
        var progress = height > 0 ? Math.min(y / height, 1) : 0;
        bar.style.transform = "scaleX(" + progress + ")";
      }

      if (header) {
        header.classList.toggle("is-scrolled", y > 24);
      }

      if (reduceMotion) {
        lastY = y;
        return;
      }

      if (hero) {
        var heroRect = hero.getBoundingClientRect();
        if (heroRect.bottom > -120 && heroRect.top < window.innerHeight) {
          hero.style.setProperty("--decor-y", (Math.max(0, -heroRect.top) * 0.16).toFixed(1) + "px");
        }
      }

      if (footer) {
        var footerRect = footer.getBoundingClientRect();
        if (footerRect.top < window.innerHeight && footerRect.bottom > 0) {
          var p = clamp((window.innerHeight - footerRect.top) / (window.innerHeight + footerRect.height), 0, 1);
          footer.style.setProperty("--footer-shift", (-(1 - p) * 140).toFixed(1) + "px");
        }
      }

      if (marquee && !isAdmin) {
        var delta = y - lastY;
        if (delta !== 0) {
          var skew = clamp(delta * 0.22, -4.5, 4.5);
          marquee.style.setProperty("--marquee-skew", skew.toFixed(2));
          window.clearTimeout(skewTimer);
          skewTimer = window.setTimeout(function () {
            marquee.style.setProperty("--marquee-skew", "0");
          }, 120);
        }
      }

      lastY = y;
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

  /* --------------------------------------------------------------------
     5. Scan loop for dynamically rendered content
     -------------------------------------------------------------------- */
  function scan() {
    if (scanQueued) {
      return;
    }
    scanQueued = true;
    window.requestAnimationFrame(function () {
      scanQueued = false;
      prepareReveals();
      bindInteractions();
    });
  }

  /* --------------------------------------------------------------------
     Boot
     -------------------------------------------------------------------- */
  function initObserver() {
    if (!("IntersectionObserver" in window)) {
      revealAll();
      return false;
    }

    revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 }
    );

    return true;
  }

  function start() {
    if (startQueued) {
      return;
    }
    startQueued = true;

    if (reduceMotion) {
      root.classList.remove("motion-ready");
      revealAll();
      initScrollFx();
      return;
    }

    initKinetic();

    var hasObserver = initObserver();
    if (hasObserver) {
      prepareReveals();
      bindInteractions();

      new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i += 1) {
          if (mutations[i].addedNodes.length) {
            scan();
            break;
          }
        }
      }).observe(body, { childList: true, subtree: true });
    } else {
      bindInteractions();
    }

    initScrollFx();
  }

  function whenSiteReady(callback) {
    var gate = document.getElementById("site-gate");
    if (
      isAdmin ||
      !gate ||
      root.getAttribute("data-ready") === "true" ||
      root.getAttribute("data-error") === "true"
    ) {
      callback();
      return;
    }

    var done = false;
    var timer = null;
    var observer = new MutationObserver(function () {
      if (root.getAttribute("data-ready") === "true" || root.getAttribute("data-error") === "true") {
        finish();
      }
    });

    function finish() {
      if (done) {
        return;
      }
      done = true;
      observer.disconnect();
      window.clearTimeout(timer);
      callback();
    }

    observer.observe(root, { attributes: true, attributeFilter: ["data-ready", "data-error"] });
    timer = window.setTimeout(finish, 12000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      whenSiteReady(start);
    });
  } else {
    whenSiteReady(start);
  }
})();
