/* ==========================================================================
   FADIRA HOST — motion layer (rev 5)
   Full-site choreography: ambient canvas backdrop, trailing cursor, page
   curtains, kinetic headlines, count-ups, reveal staging, magnetic buttons,
   card tilt, scroll parallax, marquee skew. Progressive enhancement only:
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
  var started = false;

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

  function wrapUnit(value) {
    var span = 1.16;
    return ((value % span) + span) % span - 0.08;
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

  function splitWords(root) {
    if (!root || root.getAttribute("data-word-split") === "done") {
      return;
    }
    if (!(root.textContent || "").trim()) {
      return;
    }
    root.setAttribute("data-word-split", "done");
    root.classList.add("is-word-split");
    var index = 0;

    function walk(node, target) {
      var child = node.firstChild;
      while (child) {
        var next = child.nextSibling;
        if (child.nodeType === 3) {
          var parts = child.nodeValue.split(/(\s+)/);
          parts.forEach(function (part) {
            if (!part) {
              return;
            }
            if (/^\s+$/.test(part)) {
              target.appendChild(document.createTextNode(part));
              return;
            }
            var wrap = document.createElement("span");
            wrap.className = "kinetic-word";
            var inner = document.createElement("span");
            inner.className = "kinetic-word__in";
            inner.textContent = part;
            inner.style.setProperty("--i", String(Math.min(index, 16)));
            index += 1;
            wrap.appendChild(inner);
            target.appendChild(wrap);
          });
          node.removeChild(child);
        } else if (child.nodeType === 1) {
          if (child.tagName === "BR") {
            target.appendChild(child.cloneNode(false));
            node.removeChild(child);
          } else {
            var clone = child.cloneNode(false);
            walk(child, clone);
            target.appendChild(clone);
            node.removeChild(child);
          }
        } else {
          node.removeChild(child);
        }
        child = next;
      }
    }

    var fragment = document.createDocumentFragment();
    walk(root, fragment);
    root.appendChild(fragment);
  }

  function initKinetic() {
    if (isAdmin || reduceMotion) {
      return;
    }
    ["hero-headline", "page-title"].forEach(function (id) {
      splitKinetic(document.getElementById(id));
    });
    document
      .querySelectorAll(".section-head > div:first-child > h2, .spec-copy h2, .faq-head h2, .about-story h2, .canada__copy h2, .contact-panel h2, .manifesto__title")
      .forEach(splitWords);
  }

  function initManifesto() {
    if (isAdmin || reduceMotion) {
      return;
    }
    if (document.getElementById("manifesto")) {
      root.classList.add("pin-ready");
    }
  }

  function initUseCaseRail() {
    if (isAdmin || reduceMotion) {
      return;
    }
    var grid = document.getElementById("usecase-grid");
    if (!grid || grid.getAttribute("data-rail-bound") === "true") {
      return;
    }
    if (grid.querySelectorAll(".usecase").length < 4) {
      return;
    }
    grid.setAttribute("data-rail-bound", "true");
    grid.classList.add("is-rail");
    grid.setAttribute("tabindex", "0");
    grid.setAttribute("aria-label", "Cocok untuk — geser atau pakai tombol panah untuk melihat lainnya");
    grid.setAttribute("data-reveal", "up");
    grid.querySelectorAll(".usecase").forEach(function (card, index) {
      card.removeAttribute("data-reveal");
      card.removeAttribute("data-reveal-bound");
      card.style.setProperty("--rail-i", String(index));
    });

    var wrap = document.createElement("div");
    wrap.className = "usecase-rail";
    var prev = document.createElement("button");
    prev.type = "button";
    prev.className = "rail-btn";
    prev.setAttribute("aria-label", "Lihat usecase sebelumnya");
    prev.textContent = "←";
    var next = document.createElement("button");
    next.type = "button";
    next.className = "rail-btn";
    next.setAttribute("aria-label", "Lihat usecase berikutnya");
    next.textContent = "→";
    var track = document.createElement("div");
    track.className = "rail-progress";
    track.setAttribute("aria-hidden", "true");
    var fill = document.createElement("i");
    track.appendChild(fill);
    wrap.appendChild(prev);
    wrap.appendChild(track);
    wrap.appendChild(next);
    grid.parentNode.insertBefore(wrap, grid.nextSibling);

    function step() {
      var card = grid.querySelector(".usecase");
      return card ? card.getBoundingClientRect().width + 16 : 320;
    }

    function go(direction) {
      grid.scrollBy({ left: direction * step(), behavior: "smooth" });
    }

    prev.addEventListener("click", function () { go(-1); });
    next.addEventListener("click", function () { go(1); });

    function update() {
      var max = grid.scrollWidth - grid.clientWidth;
      var progress = max > 0 ? clamp(grid.scrollLeft / max, 0, 1) : 0;
      fill.style.width = (8 + progress * 92).toFixed(1) + "%";
      prev.disabled = grid.scrollLeft <= 2;
      next.disabled = grid.scrollLeft >= max - 2;
      wrap.classList.toggle("is-static", max <= 0);
    }

    grid.addEventListener("scroll", function () {
      window.requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener("resize", update);

    grid.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        go(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(-1);
      }
    });

    var dragging = false;
    var moved = false;
    var startX = 0;
    var startLeft = 0;
    grid.addEventListener("pointerdown", function (event) {
      if (event.pointerType !== "mouse" || event.button !== 0) {
        return;
      }
      dragging = true;
      moved = false;
      startX = event.clientX;
      startLeft = grid.scrollLeft;
      grid.classList.add("is-dragging");
    });
    window.addEventListener("pointermove", function (event) {
      if (!dragging) {
        return;
      }
      var delta = event.clientX - startX;
      if (Math.abs(delta) > 4) {
        moved = true;
      }
      if (moved) {
        grid.scrollLeft = startLeft - delta;
      }
    });
    window.addEventListener("pointerup", function () {
      if (!dragging) {
        return;
      }
      dragging = false;
      grid.classList.remove("is-dragging");
    });

    update();
    window.requestAnimationFrame(update);
    window.setTimeout(update, 400);
  }

  /* --------------------------------------------------------------------
     2. Count-up numbers
     -------------------------------------------------------------------- */
  function tagCounters() {
    if (isAdmin) {
      return;
    }
    document.querySelectorAll(".trust-grid strong, .dossier-list dd, .canada__data dd").forEach(function (element) {
      if (element.getAttribute("data-count-tagged") === "true") {
        return;
      }
      var text = (element.textContent || "").trim();
      var match = /^(\d+(?:\.\d+)?)([^\d/]*)$/.exec(text);
      if (!match) {
        return;
      }
      var value = parseFloat(match[1]);
      if (!isFinite(value) || value <= 0) {
        return;
      }
      element.setAttribute("data-count-tagged", "true");
      element.setAttribute("data-count", "true");
      element.setAttribute("data-count-to", match[1]);
      element.setAttribute("data-count-suffix", match[2] || "");
    });
  }

  function runCounter(element) {
    if (element.getAttribute("data-count-done") === "true" || element.getAttribute("data-count-started") === "true") {
      return;
    }
    element.setAttribute("data-count-started", "true");
    var targetText = element.getAttribute("data-count-to") || "0";
    var suffix = element.getAttribute("data-count-suffix") || "";
    var target = parseFloat(targetText);
    var dot = targetText.indexOf(".");
    var decimals = dot >= 0 ? targetText.length - dot - 1 : 0;
    var duration = 950;
    var startTime = null;

    function tick(now) {
      if (startTime === null) {
        startTime = now;
      }
      var progress = Math.min(1, (now - startTime) / duration);
      var eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = (target * eased).toFixed(decimals) + suffix;
      if (progress < 1) {
        window.requestAnimationFrame(tick);
      } else {
        element.textContent = targetText + suffix;
        element.setAttribute("data-count-done", "true");
      }
    }

    window.requestAnimationFrame(tick);
  }

  function startCounters(scope) {
    if (!scope || !scope.querySelectorAll) {
      return;
    }
    var nodes = [];
    if (scope.matches && scope.matches("[data-count]")) {
      nodes.push(scope);
    }
    scope.querySelectorAll("[data-count]").forEach(function (node) {
      nodes.push(node);
    });
    nodes.forEach(runCounter);
  }

  /* --------------------------------------------------------------------
     3. Reveal engine + auto stagger + structure staging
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
    { selector: ".faq-head", variant: "left" }
  ];

  var variantMap = {
    ".dossier": "pop",
    ".canada__visual": "scale",
    ".canada__copy h2": "left",
    ".usecase": "pop"
  };

  function prepareReveals() {
    if (isAdmin) {
      document.querySelectorAll("[data-reveal]").forEach(observeReveal);
      return;
    }

    // Reveal wrappers that hide children; let the children stage themselves.
    document.querySelectorAll(".trust-grid[data-reveal], .faq-list[data-reveal]").forEach(function (node) {
      node.removeAttribute("data-reveal");
    });

    // Rail cards animate as one group when the rail enters the viewport.
    document.querySelectorAll(".usecase-grid.is-rail .usecase[data-reveal]").forEach(function (card) {
      card.removeAttribute("data-reveal");
      card.removeAttribute("data-reveal-bound");
    });

    // Spec block: copy slides from the left, table rows cascade on the right.
    document.querySelectorAll(".spec-grid[data-reveal]").forEach(function (grid) {
      grid.removeAttribute("data-reveal");
      var copy = grid.querySelector(".spec-copy");
      if (copy) {
        if (!copy.hasAttribute("data-reveal")) {
          copy.setAttribute("data-reveal", "left");
        }
        observeReveal(copy);
      }
    });

    // Section headers: copy slides from the left, aside from the right.
    document.querySelectorAll(".section-head[data-reveal]").forEach(function (head) {
      head.removeAttribute("data-reveal");
      var copy = head.firstElementChild;
      if (copy) {
        if (!copy.hasAttribute("data-reveal")) {
          copy.setAttribute("data-reveal", "left");
        }
        observeReveal(copy);
      }
      var aside = null;
      [].forEach.call(head.children, function (child) {
        if (child.classList && child.classList.contains("section-aside")) {
          aside = child;
        }
      });
      if (aside) {
        aside.setAttribute("data-reveal", "right");
        setDelayOnce(aside, 70);
        observeReveal(aside);
      }
    });

    // CTA band: copy left, button pops.
    document.querySelectorAll(".cta-inner[data-reveal]").forEach(function (inner) {
      inner.removeAttribute("data-reveal");
      var copy = inner.firstElementChild;
      if (copy) {
        if (!copy.hasAttribute("data-reveal")) {
          copy.setAttribute("data-reveal", "left");
        }
        observeReveal(copy);
      }
      var button = inner.querySelector(".btn");
      if (button) {
        if (!button.hasAttribute("data-reveal")) {
          button.setAttribute("data-reveal", "pop");
        }
        setDelayOnce(button, 120);
        observeReveal(button);
      }
    });

    // Footer columns stagger; the links inside get their own cascade.
    document.querySelectorAll(".footer-grid[data-reveal]").forEach(function (grid) {
      grid.removeAttribute("data-reveal");
      [].forEach.call(grid.children, function (child, index) {
        if (!child.hasAttribute("data-reveal")) {
          child.setAttribute("data-reveal", "up");
        }
        setDelayOnce(child, index * 90);
        observeReveal(child);
      });
    });

    // About story: headline column left, story column right.
    var story = document.querySelector(".about-story");
    if (story) {
      var storyCols = story.children;
      if (storyCols[0]) {
        var storyHeading = storyCols[0].querySelector("h2[data-reveal]");
        if (storyHeading) {
          storyHeading.removeAttribute("data-reveal");
        }
        if (!storyCols[0].hasAttribute("data-reveal")) {
          storyCols[0].setAttribute("data-reveal", "left");
        }
        observeReveal(storyCols[0]);
      }
      if (storyCols[1]) {
        if (!storyCols[1].hasAttribute("data-reveal")) {
          storyCols[1].setAttribute("data-reveal", "right");
        }
        setDelayOnce(storyCols[1], 110);
        observeReveal(storyCols[1]);
      }
    }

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

    tagCounters();
    document.querySelectorAll("[data-reveal]").forEach(observeReveal);
  }

  /* --------------------------------------------------------------------
     4. Magnetic buttons & card tilt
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
      targetX = clamp(dx * 8, -8, 8);
      targetY = clamp(dy * 6, -6, 6);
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
      tiltX = clamp(-ny * 8, -8, 8);
      tiltY = clamp(nx * 10, -10, 10);
      element.style.setProperty("--pointer-x", (nx + 0.5) * 100 + "%");
      element.style.setProperty("--pointer-y", (ny + 0.5) * 100 + "%");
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
    document
      .querySelectorAll("a.btn, button.btn, .rail-btn, .filter-chip, .detail-option, .detail-close")
      .forEach(bindMagnetic);
    document
      .querySelectorAll(".plan, .usecase, .canada__visual, .trust-grid > div, .about-values > div, .dc-specs > div")
      .forEach(bindTilt);
  }

  /* --------------------------------------------------------------------
     4b. Hero parallax — pointer-driven layers with rAF-batched transforms
     -------------------------------------------------------------------- */
  function initHeroMotion() {
    if (isAdmin || reduceMotion) return;
    var hero = document.querySelector(".hero");
    var visual = hero && hero.querySelector(".hero-visual");
    if (!hero || !visual) return;

    visual.classList.add("is-motion-live");
    if (!finePointer) return;

    var photoA = visual.querySelector(".hero-photo--a");
    var photoB = visual.querySelector(".hero-photo--b");
    var dossier = visual.querySelector(".dossier");
    var sticker = visual.querySelector(".dossier-sticker");
    var stamp = visual.querySelector(".spin-stamp");
    var pointerX = 0;
    var pointerY = 0;
    var frameId = null;

    function layer(node, x, y) {
      if (!node) return;
      node.style.setProperty("--parallax-x", x.toFixed(1) + "px");
      node.style.setProperty("--parallax-y", y.toFixed(1) + "px");
    }

    function apply() {
      frameId = null;
      layer(photoA, pointerX * -14, pointerY * -11);
      layer(photoB, pointerX * 17, pointerY * 13);
      layer(sticker, pointerX * 8, pointerY * 7);
      layer(stamp, pointerX * -7, pointerY * -6);
      if (dossier) {
        dossier.style.setProperty("--hero-rotate-x", (pointerY * -5).toFixed(2) + "deg");
        dossier.style.setProperty("--hero-rotate-y", (pointerX * 6).toFixed(2) + "deg");
      }
    }

    hero.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch") return;
      var rect = hero.getBoundingClientRect();
      pointerX = clamp((event.clientX - rect.left - rect.width / 2) / Math.max(rect.width / 2, 1), -1, 1);
      pointerY = clamp((event.clientY - rect.top - rect.height / 2) / Math.max(rect.height / 2, 1), -1, 1);
      if (frameId === null) frameId = window.requestAnimationFrame(apply);
    }, { passive: true });

    hero.addEventListener("pointerleave", function () {
      pointerX = 0;
      pointerY = 0;
      if (frameId === null) frameId = window.requestAnimationFrame(apply);
    }, { passive: true });
  }

  /* --------------------------------------------------------------------
     5. Scroll choreography (progress, header, parallax, marquee skew)
     -------------------------------------------------------------------- */
  function initScrollFx() {
    var bar = document.querySelector(".progress-bar");
    var header = document.querySelector(".site-header");
    var marquee = document.getElementById("marquee");
    var hero = document.querySelector(".hero") || document.querySelector(".page-hero");
    var footer = document.querySelector(".site-footer");
    var manifesto = document.querySelector(".manifesto");
    var manifestoLines = manifesto ? manifesto.querySelectorAll(".manifesto__line") : [];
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

      if (manifesto) {
        var manifestoRect = manifesto.getBoundingClientRect();
        var total = manifestoRect.height - window.innerHeight;
        var pin = total > 0 ? clamp(-manifestoRect.top / total, 0, 1) : 0;
        manifesto.style.setProperty("--pin-p", pin.toFixed(3));
        if (root.classList.contains("pin-ready") && manifestoLines.length) {
          var onCount = Math.min(manifestoLines.length, Math.floor(pin * manifestoLines.length * 0.999) + 1);
          manifestoLines.forEach(function (line, i) {
            line.classList.toggle("is-on", i < onCount);
          });
        }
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
          var skew = clamp(delta * 0.3, -7, 7);
          marquee.style.setProperty("--marquee-skew", skew.toFixed(2));
          window.clearTimeout(skewTimer);
          skewTimer = window.setTimeout(function () {
            marquee.style.setProperty("--marquee-skew", "0");
          }, 150);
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
     6. Scroll cue
     -------------------------------------------------------------------- */
  function initScrollCue() {
    if (isAdmin || reduceMotion) {
      return;
    }
    var host = document.querySelector(".hero") || document.querySelector(".page-hero");
    if (!host || host.querySelector(".scroll-cue")) {
      return;
    }
    var cue = document.createElement("div");
    cue.className = "scroll-cue";
    cue.setAttribute("aria-hidden", "true");
    cue.innerHTML = '<span class="scroll-cue__label">Scroll</span><span class="scroll-cue__track"></span>';
    host.appendChild(cue);
  }

  /* --------------------------------------------------------------------
     7. Page transition curtain
     -------------------------------------------------------------------- */
  function initPageTransitions() {
    if (isAdmin || reduceMotion) {
      return;
    }
    var overlay = document.createElement("div");
    overlay.className = "page-transition";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = '<div class="page-transition__inner"><span class="page-transition__brand">FADIRA HOST</span><span class="page-transition__tag">Bentar, pindah halaman…</span></div>';
    document.body.appendChild(overlay);

    var leaving = false;

    window.addEventListener("pageshow", function () {
      leaving = false;
      overlay.classList.remove("is-active");
    });

    document.addEventListener("click", function (event) {
      if (leaving || event.defaultPrevented) {
        return;
      }
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      var anchor = event.target && event.target.closest ? event.target.closest("a[href]") : null;
      if (!anchor) {
        return;
      }
      if (anchor.hasAttribute("download")) {
        return;
      }
      var target = anchor.getAttribute("target");
      if (target && target !== "_self") {
        return;
      }
      var href = anchor.getAttribute("href");
      if (!href || href.charAt(0) === "#" || /^(mailto:|tel:|javascript:)/i.test(href)) {
        return;
      }
      var url;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch (error) {
        return;
      }
      if (url.origin !== window.location.origin) {
        return;
      }
      if (url.pathname === window.location.pathname && url.search === window.location.search) {
        return;
      }

      event.preventDefault();
      leaving = true;
      overlay.classList.add("is-active");
      window.setTimeout(function () {
        window.location.href = url.href;
      }, 380);
    });
  }

  /* --------------------------------------------------------------------
     8. Ambient canvas backdrop (flat zine geometry, no glow)
     -------------------------------------------------------------------- */
  function initBackdrop() {
    if (isAdmin || reduceMotion) {
      return;
    }
    var canvas = document.createElement("canvas");
    canvas.className = "fx-backdrop";
    canvas.setAttribute("aria-hidden", "true");
    document.body.insertBefore(canvas, document.body.firstChild);
    var ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    var width = 0;
    var height = 0;
    var dpr = 1;
    var shapes = [];
    var pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    var frameId = null;
    var lastFrame = 0;

    function makeShapes() {
      var count = Math.max(12, Math.min(38, Math.round((width * height) / 38000)));
      shapes = [];
      for (var i = 0; i < count; i += 1) {
        var roll = Math.random();
        var type = roll < 0.38 ? "plus" : roll < 0.64 ? "ring" : roll < 0.8 ? "square" : roll < 0.92 ? "asterisk" : "dash";
        var accent = Math.random() < 0.22;
        shapes.push({
          x: Math.random(),
          y: Math.random(),
          type: type,
          size: 3 + Math.random() * 7,
          alpha: accent ? 0.2 + Math.random() * 0.14 : 0.08 + Math.random() * 0.1,
          color: accent ? "rgba(255,74,34," : "rgba(18,17,16,",
          depth: 0.4 + Math.random() * 1.2,
          vx: (Math.random() - 0.5) * 0.008,
          vy: (Math.random() - 0.5) * 0.011,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.25,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      makeShapes();
    }

    function draw(now) {
      frameId = null;
      if (document.hidden) {
        return;
      }
      if (now - lastFrame < 1000 / 30) {
        frameId = window.requestAnimationFrame(draw);
        return;
      }
      lastFrame = now;
      var t = now * 0.001;
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      var scroll = window.scrollY || root.scrollTop || 0;

      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      for (var i = 0; i < shapes.length; i += 1) {
        var s = shapes[i];
        var nx = wrapUnit(s.x + s.vx * t + Math.sin(t * 0.2 + s.phase) * 0.02);
        var ny = wrapUnit(s.y + s.vy * t + Math.cos(t * 0.16 + s.phase) * 0.014 - scroll * 0.000045 * s.depth);
        var px = nx * width + (pointer.x - 0.5) * s.depth * 30;
        var py = ny * height + (pointer.y - 0.5) * s.depth * 20;
        var rot = s.rot + s.vr * t;
        var size = s.size;

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rot);
        ctx.strokeStyle = s.color + s.alpha.toFixed(2) + ")";
        ctx.lineWidth = 1.6;
        ctx.beginPath();

        if (s.type === "plus") {
          ctx.moveTo(-size, 0);
          ctx.lineTo(size, 0);
          ctx.moveTo(0, -size);
          ctx.lineTo(0, size);
        } else if (s.type === "ring") {
          ctx.arc(0, 0, size * 0.78, 0, Math.PI * 2);
        } else if (s.type === "square") {
          ctx.rect(-size * 0.62, -size * 0.62, size * 1.24, size * 1.24);
        } else if (s.type === "asterisk") {
          for (var k = 0; k < 3; k += 1) {
            var angle = (Math.PI / 3) * k;
            ctx.moveTo(Math.cos(angle) * -size, Math.sin(angle) * -size);
            ctx.lineTo(Math.cos(angle) * size, Math.sin(angle) * size);
          }
        } else {
          ctx.moveTo(-size, 0);
          ctx.lineTo(size, 0);
        }

        ctx.stroke();
        ctx.restore();
      }

      frameId = window.requestAnimationFrame(draw);
    }

    function resume() {
      if (!document.hidden && frameId === null) {
        frameId = window.requestAnimationFrame(draw);
      }
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden && frameId !== null) {
        window.cancelAnimationFrame(frameId);
        frameId = null;
      } else {
        resume();
      }
    });

    window.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch") {
        return;
      }
      pointer.tx = event.clientX / Math.max(1, width);
      pointer.ty = event.clientY / Math.max(1, height);
    }, { passive: true });

    window.addEventListener("resize", resize);
    resize();
    resume();
  }

  /* --------------------------------------------------------------------
     9. Trailing cursor ring (native pointer stays visible)
     -------------------------------------------------------------------- */
  function initCursor() {
    if (isAdmin || reduceMotion || !finePointer) {
      return;
    }
    var dot = document.createElement("div");
    var ring = document.createElement("div");
    dot.className = "fx-cursor-dot";
    ring.className = "fx-cursor-ring";
    dot.setAttribute("aria-hidden", "true");
    ring.setAttribute("aria-hidden", "true");
    document.body.appendChild(dot);
    document.body.appendChild(ring);
    root.classList.add("has-custom-cursor");

    var interactive = "a, button, summary, .filter-chip, .detail-option, .detail-close, input, textarea, select, [role='button']";
    var tx = window.innerWidth / 2;
    var ty = window.innerHeight / 2;
    var ringX = tx;
    var ringY = ty;
    var shown = false;

    function show() {
      if (!shown) {
        shown = true;
        dot.classList.add("is-visible");
        ring.classList.add("is-visible");
      }
    }

    function hide() {
      shown = false;
      dot.classList.remove("is-visible");
      ring.classList.remove("is-visible");
      ring.classList.remove("is-hover");
      ring.classList.remove("is-down");
    }

    var frameId = null;
    function frame() {
      frameId = null;
      ringX += (tx - ringX) * 0.18;
      ringY += (ty - ringY) * 0.18;
      dot.style.transform = "translate3d(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px,0)";
      ring.style.transform = "translate3d(" + ringX.toFixed(1) + "px," + ringY.toFixed(1) + "px,0)";
      if (Math.abs(tx - ringX) > 0.35 || Math.abs(ty - ringY) > 0.35) {
        frameId = window.requestAnimationFrame(frame);
      }
    }

    window.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch") {
        return;
      }
      tx = event.clientX;
      ty = event.clientY;
      if (!shown) {
        ringX = tx;
        ringY = ty;
      }
      show();
      dot.style.transform = "translate3d(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px,0)";
      var target = event.target;
      var hot = target && target.closest ? target.closest(interactive) : null;
      ring.classList.toggle("is-hover", !!hot);
      if (frameId === null) frameId = window.requestAnimationFrame(frame);
    }, { passive: true });

    window.addEventListener("pointerdown", function (event) {
      if (event.pointerType === "touch") {
        return;
      }
      ring.classList.add("is-down");
    }, { passive: true });

    window.addEventListener("pointerup", function () {
      ring.classList.remove("is-down");
    }, { passive: true });

    document.addEventListener("pointerout", function (event) {
      if (!event.relatedTarget) {
        hide();
      }
    });

    window.addEventListener("blur", hide);
  }

  /* --------------------------------------------------------------------
     10. Scan loop for dynamically rendered content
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
            startCounters(entry.target);
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -5% 0px", threshold: 0.02 }
    );

    return true;
  }

  function start() {
    if (started) {
      return;
    }
    started = true;

    if (reduceMotion) {
      root.classList.remove("motion-ready");
      revealAll();
      initScrollFx();
      return;
    }

    initKinetic();
    initManifesto();
    initUseCaseRail();
    initScrollCue();
    initHeroMotion();
    initPageTransitions();
    initBackdrop();
    initCursor();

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
