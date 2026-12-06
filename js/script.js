(function () {
  "use strict";

  var root = document.documentElement;
  var themeToggle = document.getElementById("themeToggle");
  var STORAGE_KEY = "theme";

  function applyTheme(theme) {
    if (theme === "light" || theme === "dark") {
      root.setAttribute("data-theme", theme);
    } else {
      root.removeAttribute("data-theme");
    }
  }

  var savedTheme = localStorage.getItem(STORAGE_KEY);
  applyTheme(savedTheme);

  themeToggle.addEventListener("click", function () {
    var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    var current = root.getAttribute("data-theme") || (prefersDark ? "dark" : "light");
    var next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem(STORAGE_KEY, next);
  });

  // Mobile nav toggle
  var navToggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");

  navToggle.addEventListener("click", function () {
    var isOpen = navLinks.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });

  navLinks.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      navLinks.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });

  // Scroll reveal animation
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // Active nav link highlighting
  var navAnchors = document.querySelectorAll("[data-nav]");
  var sections = Array.prototype.map.call(navAnchors, function (a) {
    return document.getElementById(a.getAttribute("href").slice(1));
  }).filter(Boolean);

  function setActiveNav() {
    var scrollPos = window.scrollY + 120;
    var current = sections[0];
    sections.forEach(function (section) {
      if (section.offsetTop <= scrollPos) current = section;
    });
    navAnchors.forEach(function (a) {
      a.classList.toggle("is-active", a.getAttribute("href") === "#" + current.id);
    });
  }
  window.addEventListener("scroll", setActiveNav, { passive: true });
  setActiveNav();

  // Project filter
  var filterButtons = document.querySelectorAll(".filter-chip");
  var projectCards = document.querySelectorAll(".project-card");

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterButtons.forEach(function (b) { b.classList.remove("is-active"); });
      btn.classList.add("is-active");
      var filter = btn.getAttribute("data-filter");
      projectCards.forEach(function (card) {
        var tags = card.getAttribute("data-tags") || "";
        var match = filter === "all" || tags.indexOf(filter) !== -1;
        card.classList.toggle("is-hidden", !match);
      });
    });
  });

  // Pointer-driven ReactBits-inspired card spotlight
  document.querySelectorAll("[data-spotlight]").forEach(function (card) {
    card.addEventListener("pointermove", function (event) {
      var bounds = card.getBoundingClientRect();
      card.style.setProperty("--pointer-x", (event.clientX - bounds.left) + "px");
      card.style.setProperty("--pointer-y", (event.clientY - bounds.top) + "px");
    });
  });

  // Subtle magnetic pull for primary hero actions
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (canHover && !prefersReducedMotion) {
    document.querySelectorAll(".hero-actions .btn").forEach(function (button) {
      button.classList.add("magnetic");
      button.addEventListener("pointermove", function (event) {
        var bounds = button.getBoundingClientRect();
        var offsetX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 8;
        var offsetY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 8;
        button.style.setProperty("--magnetic-x", offsetX + "px");
        button.style.setProperty("--magnetic-y", offsetY + "px");
      });
      button.addEventListener("pointerleave", function () {
        button.style.setProperty("--magnetic-x", "0px");
        button.style.setProperty("--magnetic-y", "0px");
      });
    });
  }

  // ---------------------------------------------------------
  // ReactBits-inspired effects (vanilla ports)
  // ---------------------------------------------------------

  // BlurText + GradientText: split hero heading into staggered words
  document.querySelectorAll("[data-blur-text]").forEach(function (el) {
    var text = el.textContent.trim();
    var accentWord = el.getAttribute("data-gradient-word");
    el.setAttribute("aria-label", text);
    el.textContent = "";
    var words = text.split(/\s+/);
    words.forEach(function (word, i) {
      var span = document.createElement("span");
      span.className = "bt-word" + (word === accentWord ? " gradient-text" : "");
      span.style.setProperty("--i", i);
      span.setAttribute("aria-hidden", "true");
      span.textContent = word;
      el.appendChild(span);
      if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
  });

  // DecryptedText: section titles scramble, then resolve left to right
  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    var SCRAMBLE = "!<>-_\\/[]{}=+*^?#ABCDEFGHJKLMNPQRSTUVWXYZ0123456789";

    var decrypt = function (el) {
      var original = el.getAttribute("data-original");
      var revealed = 0;
      var tick = 0;
      var render = function () {
        var out = "";
        for (var i = 0; i < original.length; i++) {
          var ch = original.charAt(i);
          out += (i < revealed || ch === " ")
            ? ch
            : SCRAMBLE.charAt(Math.floor(Math.random() * SCRAMBLE.length));
        }
        el.textContent = out;
      };
      render();
      var timer = setInterval(function () {
        tick++;
        if (tick % 2 === 0) revealed++;
        if (revealed >= original.length) {
          clearInterval(timer);
          el.textContent = original;
        } else {
          render();
        }
      }, 35);
    };

    var decryptObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          decrypt(entry.target);
          decryptObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });

    document.querySelectorAll(".section-title").forEach(function (title) {
      title.setAttribute("data-original", title.textContent);
      title.setAttribute("aria-label", title.textContent);
      decryptObserver.observe(title);
    });
  }

  // DotGrid: dots in the hero swell and glow near the pointer
  var heroEl = document.getElementById("home");
  if (heroEl && canHover && !prefersReducedMotion) {
    var dotCanvas = document.createElement("canvas");
    dotCanvas.className = "dot-grid";
    dotCanvas.setAttribute("aria-hidden", "true");
    heroEl.insertBefore(dotCanvas, heroEl.firstChild);
    var dctx = dotCanvas.getContext("2d");

    var GAP = 28, BASE_R = 1.4, MAX_R = 4, REACH = 150;
    var dotW = 0, dotH = 0, running = false;
    var mouse = { x: -9999, y: -9999, level: 0, target: 0 };

    var drawDots = function () {
      var cs = getComputedStyle(root);
      var base = cs.getPropertyValue("--text-muted").trim();
      var hot = cs.getPropertyValue("--brand").trim();
      dctx.clearRect(0, 0, dotW, dotH);
      for (var x = GAP / 2; x < dotW; x += GAP) {
        for (var y = GAP / 2; y < dotH; y += GAP) {
          var dx = x - mouse.x, dy = y - mouse.y;
          var t = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / REACH) * mouse.level;
          dctx.globalAlpha = 0.22 + 0.78 * t;
          dctx.fillStyle = t > 0.02 ? hot : base;
          dctx.beginPath();
          dctx.arc(x, y, BASE_R + (MAX_R - BASE_R) * t, 0, Math.PI * 2);
          dctx.fill();
        }
      }
      dctx.globalAlpha = 1;
    };

    var loop = function () {
      mouse.level += (mouse.target - mouse.level) * 0.12;
      drawDots();
      if (mouse.target === 1 || Math.abs(mouse.level) > 0.01) {
        requestAnimationFrame(loop);
      } else {
        running = false;
        mouse.level = 0;
        drawDots();
      }
    };
    var kick = function () {
      if (!running) { running = true; requestAnimationFrame(loop); }
    };

    var resizeDots = function () {
      var rect = heroEl.getBoundingClientRect();
      var dpr = window.devicePixelRatio || 1;
      dotW = rect.width; dotH = rect.height;
      dotCanvas.width = dotW * dpr;
      dotCanvas.height = dotH * dpr;
      dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawDots();
    };
    if ("ResizeObserver" in window) new ResizeObserver(resizeDots).observe(heroEl);
    else window.addEventListener("resize", resizeDots);
    resizeDots();

    heroEl.addEventListener("pointermove", function (event) {
      var rect = heroEl.getBoundingClientRect();
      mouse.x = event.clientX - rect.left;
      mouse.y = event.clientY - rect.top;
      mouse.target = 1;
      kick();
    });
    heroEl.addEventListener("pointerleave", function () {
      mouse.target = 0;
      kick();
    });
    // Repaint with the right colors when the theme changes
    new MutationObserver(drawDots).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  }

  // ClickSpark: radial sparks burst from every click
  if (!prefersReducedMotion) {
    var sparkCanvas = document.createElement("canvas");
    sparkCanvas.className = "click-spark";
    sparkCanvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(sparkCanvas);
    var sctx = sparkCanvas.getContext("2d");
    var sparks = [];
    var sparkRaf = null;
    var SPARK_MS = 450, SPARK_COUNT = 8, SPARK_RADIUS = 32;

    var sizeSparkCanvas = function () {
      var dpr = window.devicePixelRatio || 1;
      sparkCanvas.width = window.innerWidth * dpr;
      sparkCanvas.height = window.innerHeight * dpr;
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    sizeSparkCanvas();
    window.addEventListener("resize", sizeSparkCanvas);

    var sparkTick = function (now) {
      sctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      sparks = sparks.filter(function (s) { return now - s.start < SPARK_MS; });
      sparks.forEach(function (s) {
        var p = (now - s.start) / SPARK_MS;
        var eased = 1 - Math.pow(1 - p, 3);
        var from = eased * SPARK_RADIUS;
        var to = from + 10 * (1 - eased);
        sctx.globalAlpha = 1 - p;
        sctx.strokeStyle = s.color;
        sctx.lineWidth = 2;
        sctx.lineCap = "round";
        sctx.beginPath();
        sctx.moveTo(s.x + from * Math.cos(s.angle), s.y + from * Math.sin(s.angle));
        sctx.lineTo(s.x + to * Math.cos(s.angle), s.y + to * Math.sin(s.angle));
        sctx.stroke();
      });
      sctx.globalAlpha = 1;
      sparkRaf = sparks.length ? requestAnimationFrame(sparkTick) : null;
    };

    document.addEventListener("click", function (event) {
      var color = getComputedStyle(root).getPropertyValue("--accent").trim();
      var now = performance.now();
      for (var i = 0; i < SPARK_COUNT; i++) {
        sparks.push({
          x: event.clientX, y: event.clientY,
          angle: (Math.PI * 2 * i) / SPARK_COUNT,
          start: now, color: color
        });
      }
      if (!sparkRaf) sparkRaf = requestAnimationFrame(sparkTick);
    });
  }

  // ---------------------------------------------------------
  // Motion (motion.dev) animations
  // ---------------------------------------------------------
  if (window.Motion && !prefersReducedMotion) {
    var animate = window.Motion.animate;
    var inView = window.Motion.inView;
    var scrollLink = window.Motion.scroll;
    var stagger = window.Motion.stagger;
    root.classList.add("motion-ready");

    var once = function (el) {
      if (el.getAttribute("data-motion-done")) return false;
      el.setAttribute("data-motion-done", "1");
      return true;
    };

    // 1. Scroll progress bar, linked to page scroll
    var progress = document.createElement("div");
    progress.className = "scroll-progress";
    progress.setAttribute("aria-hidden", "true");
    document.body.appendChild(progress);
    scrollLink(animate(progress, { scaleX: [0, 1] }, { ease: "linear" }));

    // Runs `play` when an element scrolls into view. Uses a native observer, and a
    // safety timer un-hides the content even if the animation never runs.
    var revealOnView = function (selector, play, safetyMs) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          io.unobserve(el);
          try { play(el); } catch (err) { /* fall through to the safety timer */ }
          setTimeout(function () { el.classList.add("motion-in"); }, safetyMs);
        });
      }, { threshold: 0.1 });
      document.querySelectorAll(selector).forEach(function (el) { io.observe(el); });
    };

    // 2. Tech tags spring in with a stagger when their card scrolls into view
    revealOnView(".tech-tags", function (el) {
      animate(
        Array.prototype.slice.call(el.children),
        { opacity: [0, 1], scale: [0.7, 1] },
        { delay: stagger(0.045), type: "spring", duration: 0.5, bounce: 0.35 }
      );
    }, 2000);

    // 3. "Now" list slides in, then the dots gently pulse
    revealOnView(".now-list", function (el) {
      animate(
        Array.prototype.slice.call(el.querySelectorAll("li")),
        { opacity: [0, 1], x: [-24, 0] },
        { delay: stagger(0.12), type: "spring", duration: 0.7, bounce: 0.2 }
      );
      animate(
        Array.prototype.slice.call(el.querySelectorAll(".now-dot")),
        { scale: [1, 1.5, 1] },
        { duration: 2.4, repeat: Infinity, ease: "easeInOut", delay: stagger(0.35, { startDelay: 1 }) }
      );
    }, 2500);

    // 4. Project cards re-enter with a spring stagger when the filter changes.
    //    Uses the CSS `translate` property so it never fights the cards' hover transform.
    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        animate(
          document.querySelectorAll(".project-card:not(.is-hidden)"),
          { opacity: [0, 1], translate: ["0px 18px", "0px 0px"] },
          { delay: stagger(0.07), type: "spring", duration: 0.6, bounce: 0.2 }
        );
      });
    });

    // 5. Theme toggle icon spins in on click
    themeToggle.addEventListener("click", function () {
      animate(
        themeToggle.querySelectorAll("svg"),
        { rotate: [-120, 0], scale: [0.4, 1] },
        { type: "spring", stiffness: 260, damping: 16 }
      );
    });

    // 6. Project thumbnail glyphs drift (parallax) as each card scrolls through the viewport
    projectCards.forEach(function (card) {
      var glyph = card.querySelector(".thumb-glyph");
      if (!glyph) return;
      scrollLink(animate(glyph, { y: [-16, 16] }, { ease: "linear" }), {
        target: card,
        offset: ["start end", "end start"]
      });
    });

    // 7. Experience timeline line draws itself as you scroll
    var timeline = document.querySelector(".timeline");
    if (timeline) {
      var track = document.createElement("div");
      track.className = "timeline-line";
      track.setAttribute("aria-hidden", "true");
      var fill = document.createElement("div");
      fill.className = "timeline-line-fill";
      track.appendChild(fill);
      timeline.appendChild(track);
      scrollLink(animate(fill, { scaleY: [0, 1] }, { ease: "linear" }), {
        target: timeline,
        offset: ["start 75%", "end 55%"]
      });
    }

    // 8. Nav underline glides between links on a spring
    var indicator = document.createElement("span");
    indicator.className = "nav-indicator";
    indicator.setAttribute("aria-hidden", "true");
    navLinks.appendChild(indicator);
    var indicatorPlaced = false;

    var moveIndicator = function () {
      var active = navLinks.querySelector("a.is-active");
      if (!active || window.innerWidth <= 700) return;
      animate(
        indicator,
        { x: active.offsetLeft, y: active.offsetTop + active.offsetHeight - 2, width: active.offsetWidth },
        indicatorPlaced ? { type: "spring", stiffness: 420, damping: 34 } : { duration: 0 }
      );
      indicatorPlaced = true;
    };
    new MutationObserver(moveIndicator).observe(navLinks, {
      attributes: true, attributeFilter: ["class"], subtree: true
    });
    window.addEventListener("resize", function () { indicatorPlaced = false; moveIndicator(); });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { indicatorPlaced = false; moveIndicator(); });
    }
    moveIndicator();
  }

  // Footer year
  document.getElementById("year").textContent = new Date().getFullYear();
})();