/*
 * Motion layer — Etapa 2
 * GSAP + ScrollTrigger (+ Lenis em desktop). Toda a camada é progressiva:
 * sem JS, com prefers-reduced-motion ou se as bibliotecas falharem,
 * o site permanece 100% legível (a classe html.js simplesmente não existe).
 */
(function () {
  var html = document.documentElement;
  if (!html.classList.contains("js")) return;
  if (!window.gsap || !window.ScrollTrigger) { html.classList.remove("js", "pt-in"); return; }

  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);
  ST.config({ limitCallbacks: true, ignoreMobileResize: true });

  /* cache de getBoundingClientRect: só recalcula depois de rolagem/resize */
  var epoch = 0, rcache = new WeakMap();
  var bump = function () { epoch++; };
  window.addEventListener("scroll", bump, { passive: true });
  window.addEventListener("resize", bump, { passive: true });
  function R(el) {
    var c = rcache.get(el);
    if (!c || c.e !== epoch) { c = { e: epoch, r: el.getBoundingClientRect() }; rcache.set(el, c); }
    return c.r;
  }

  var fine = matchMedia("(pointer: fine)").matches;
  var wide = function () { return innerWidth >= 1024; };
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var EASE = "expo.out", EASE_IO = "expo.inOut";

  /* ---------- 0. animações CSS infinitas só rodam quando a seção está visível ---------- */
  if (window.IntersectionObserver) {
    var offIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle("is-off", !e.isIntersecting); });
    }, { rootMargin: "80px 0px" });
    $$("header.hero, header.band, .mq, .sec, .pf-card, footer").forEach(function (el) { offIO.observe(el); });
  }

  /* ---------- 1. rolagem suave (somente mouse) ---------- */
  var lenis = null;
  if (fine && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.1, wheelMultiplier: 0.95, smoothWheel: true });
    lenis.on("scroll", ST.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute("href").length < 2) return;
      var t = document.getElementById(a.getAttribute("href").slice(1));
      if (!t) return;
      e.preventDefault();
      lenis.scrollTo(t, { offset: -90, duration: 1.4 });
    });
  }

  /* ---------- 2. transição entre páginas ---------- */
  var pt = $(".pt");
  function revealPage(done) {
    if (!pt || !html.classList.contains("pt-in")) { done(0); return; }
    gsap.set(pt, { clipPath: "inset(0% 0% 0% 0%)" });
    gsap.to(pt, {
      clipPath: "inset(0% 0% 100% 0%)", duration: 1, ease: EASE_IO, delay: 0.08,
      onComplete: function () { html.classList.remove("pt-in"); gsap.set(pt, { clipPath: "inset(100% 0% 0% 0%)" }); }
    });
    done(0.5);
  }
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || !pt) return;
    var h = a.getAttribute("href");
    if (a.target === "_blank" || a.hasAttribute("download") || /^(#|mailto:|tel:|javascript:)/.test(h) || a.hasAttribute("data-wa")) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
    if (/\.(txt|xml|webmanifest|pdf|zip)$/i.test(u.pathname)) return;
    e.preventDefault();
    var label = pt.querySelector("span");
    gsap.set(pt, { clipPath: "inset(100% 0% 0% 0%)" });
    gsap.timeline({ onComplete: function () { location.href = a.href; } })
      .to(pt, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: EASE_IO })
      .to(label, { opacity: 1, y: 0, duration: 0.3 }, 0.35);
    setTimeout(function () { location.href = a.href; }, 1600);
  });
  window.addEventListener("pageshow", function (e) {
    if (e.persisted && pt) { html.classList.remove("pt-in"); gsap.set(pt, { clipPath: "inset(100% 0% 0% 0%)" }); }
  });

  /* ---------- 3. divisão de texto em palavras ---------- */
  function split(el) {
    if (!el || el.classList.contains("is-split")) return $$(".wi", el);
    var label = el.textContent.replace(/\s+/g, " ").trim();
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/), f = document.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { f.appendChild(document.createTextNode(" ")); return; }
            var w = document.createElement("span"), i = document.createElement("span");
            w.className = "wd"; w.setAttribute("aria-hidden", "true");
            i.className = "wi"; i.textContent = p; w.appendChild(i); f.appendChild(w);
          });
          node.replaceChild(f, n);
        } else if (n.nodeType === 1 && n.tagName !== "BR") {
          if (n.classList.contains("hl")) {
            var w = document.createElement("span"), i = document.createElement("span");
            w.className = "wd"; w.setAttribute("aria-hidden", "true"); i.className = "wi";
            node.replaceChild(w, n); w.appendChild(i); i.appendChild(n);
          } else walk(n);
        }
      });
    })(el);
    el.setAttribute("aria-label", label);
    el.classList.add("is-split");
    return $$(".wi", el);
  }
  window.__split = split;

  var heroEl = $(".hero"), bandEl = $(".band");

  /* ---------- 4. intro do hero / cabeçalho das páginas ---------- */
  revealPage(function (base) {
    base = base + 0.1;
    var tl = gsap.timeline({ defaults: { ease: EASE }, delay: base });
    if (heroEl) {
      var h1w = split($("h1", heroEl)), bigw = split($(".big", heroEl));
      tl.fromTo($$("nav.top > *", heroEl), { y: -30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.07 }, 0)
        .fromTo(h1w, { yPercent: 118, rotate: 5 }, { yPercent: 0, rotate: 0, duration: 1.4, stagger: 0.08 }, 0.1)
        .fromTo($(".sub", heroEl), { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1 }, 0.65)
        .fromTo($(".orb", heroEl), { opacity: 0, scale: 0.3 }, { opacity: 0.95, scale: 1, duration: 1.8, ease: "elastic.out(1,.6)" }, 0.7)
        .fromTo($$(".m", heroEl), { y: 90, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, stagger: 0.12, clearProps: "transform" }, 0.8)
        .fromTo(bigw, { yPercent: 115 }, { yPercent: 0, duration: 1.3, stagger: 0.06 }, 0.95);
      $$("[data-count]", heroEl).forEach(function (el) { count(el, 0.9 + base); });
    } else if (bandEl) {
      var bw = split($("h1", bandEl));
      tl.fromTo($$("nav.top > *", bandEl), { y: -30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.07 }, 0)
        .fromTo($(".crumbs", bandEl), { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.9 }, 0.2)
        .fromTo(bw, { yPercent: 118, rotate: 4 }, { yPercent: 0, rotate: 0, duration: 1.3, stagger: 0.07 }, 0.2)
        .fromTo($(".sub", bandEl), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, 0.7);
    }
  });

  /* contador animado */
  function count(el, delay, trigger) {
    var end = parseFloat(el.getAttribute("data-count")), o = { v: 0 };
    if (isNaN(end)) return;
    el.textContent = "0";
    var run = function () {
      gsap.to(o, { v: end, duration: 2.2, delay: delay || 0, ease: "power3.out", onUpdate: function () { el.textContent = Math.round(o.v); }, onComplete: function () { el.textContent = end; } });
    };
    if (trigger) ST.create({ trigger: el, start: "top 88%", once: true, onEnter: run }); else run();
  }
  $$("[data-count]").forEach(function (el) { if (!heroEl || !heroEl.contains(el)) count(el, 0, true); });

  /* ---------- 5. hero: scroll + mouse ---------- */
  if (heroEl) {
    var tr = { trigger: heroEl, start: "top top", end: "bottom top", scrub: true };
    gsap.to($(".trails", heroEl), { yPercent: 18, ease: "none", scrollTrigger: tr });
    gsap.to($("h1", heroEl), { yPercent: -16, opacity: 0.2, ease: "none", scrollTrigger: tr });
    gsap.to($(".hero .bottom", heroEl), { yPercent: -22, ease: "none", scrollTrigger: tr });
    if (fine) {
      var layers = [[".orb", -38], [".s1", -16], [".s3", 20]].map(function (d) {
        var el = $(d[0], heroEl); if (!el) return null;
        return { qx: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3.out" }), qy: gsap.quickTo(el, "y", { duration: 1.2, ease: "power3.out" }), d: d[1] };
      }).filter(Boolean);
      heroEl.addEventListener("pointermove", function (e) {
        var x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
        layers.forEach(function (l) { l.qx(x * l.d * 2); l.qy(y * l.d); });
      });
    }
  }
  if (bandEl) {
    $$(".deco", bandEl).forEach(function (d, i) {
      gsap.to(d, { yPercent: i ? -40 : 30, ease: "none", scrollTrigger: { trigger: bandEl, start: "top top", end: "bottom top", scrub: true } });
    });
  }

  /* ---------- 6. revelações genéricas ---------- */
  $$("[data-split]").forEach(function (el) {
    if (heroEl && heroEl.contains(el)) return;
    var words = split(el);
    if (el.getAttribute("data-split") === "scrub") {
      el.classList.add("sc");
      gsap.to(words, { opacity: 1, stagger: 0.12, ease: "none", scrollTrigger: { trigger: el, start: "top 78%", end: "bottom 48%", scrub: 0.6 } });
    } else {
      gsap.fromTo(words, { yPercent: 118, rotate: 3 }, { yPercent: 0, rotate: 0, duration: 1.2, stagger: 0.055, ease: EASE, scrollTrigger: { trigger: el, start: "top 86%", once: true } });
    }
  });
  // títulos de seção que ainda não foram divididos
  $$(".sec h2:not([data-split]):not(.is-split), .prose h2").forEach(function (el) {
    var words = split(el);
    gsap.fromTo(words, { yPercent: 118, rotate: 3 }, { yPercent: 0, rotate: 0, duration: 1.1, stagger: 0.05, ease: EASE, scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  });

  $$("[data-r]").forEach(function (el) {
    if (heroEl && heroEl.contains(el)) return;
    var kind = el.getAttribute("data-r") || "up", from = { opacity: 0 };
    if (kind === "up") from.y = 50;
    if (kind === "left") from.x = -90;
    if (kind === "right") from.x = 90;
    if (kind === "scale") { from.scale = 0.85; from.y = 30; }
    if (kind === "mask") { from.clipPath = "inset(0 0 100% 0)"; from.opacity = 1; from.scale = 1.12; }
    var to = { opacity: 1, y: 0, x: 0, scale: 1, duration: 1.3, ease: EASE, delay: parseFloat(el.getAttribute("data-d")) || 0, scrollTrigger: { trigger: el, start: "top 88%", once: true } };
    if (kind === "mask") to.clipPath = "inset(0 0 0% 0)";
    gsap.fromTo(el, from, to);
  });

  var batchSel = ".sec .tile:not(.nb), .sec .steps:not(.tl) li, .sec .chips a, .sec .list li, .prose > *:not(h2), .shot, footer .cols > div";
  ST.batch(batchSel, {
    start: "top 92%", once: true,
    onEnter: function (els) {
      gsap.fromTo(els, { y: 70, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 1.2, ease: EASE, stagger: 0.1, overwrite: "auto", clearProps: "transform" });
    }
  });
  ST.batch(".sec .pain li", {
    start: "top 92%", once: true,
    onEnter: function (els) {
      gsap.fromTo(els, { opacity: 0, x: 40, "--ln": 0 }, { opacity: 1, x: 0, "--ln": 1, duration: 1.2, ease: EASE, stagger: 0.12, clearProps: "transform" });
    }
  });
  ST.batch(".sec details", {
    start: "top 94%", once: true,
    onEnter: function (els) { gsap.fromTo(els, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, ease: EASE, stagger: 0.08, clearProps: "transform" }); }
  });
  $$(".steps.tl li").forEach(function (li) {
    gsap.fromTo(li, { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 1.1, ease: EASE, clearProps: "transform", scrollTrigger: { trigger: li, start: "top 88%", once: true } });
  });
  $$(".stack .tile").forEach(function (t, i, all) {
    gsap.fromTo(t, { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 1.2, ease: EASE, scrollTrigger: { trigger: t, start: "top 90%", once: true } });
    if (i < all.length - 1 && wide()) {
      gsap.to(t, { scale: 0.93, ease: "none", scrollTrigger: { trigger: all[i + 1], start: "top 80%", end: "top 18%", scrub: true } });
    }
  });

  /* parallax por atributo */
  $$("[data-p]").forEach(function (el) {
    var p = parseFloat(el.getAttribute("data-p")) || 40;
    gsap.fromTo(el, { y: -p }, { y: p, ease: "none", scrollTrigger: { trigger: el.closest("section, header, article") || el, start: "top bottom", end: "bottom top", scrub: true } });
  });
  $$(".intro .float").forEach(function (el, i) {
    gsap.to(el, { y: (i % 2 ? -1 : 1) * 90, rotate: i * 25 + 20, ease: "none", scrollTrigger: { trigger: ".intro", start: "top bottom", end: "bottom top", scrub: true } });
  });

  /* ---------- 7. marquee ---------- */
  var mq = $(".mq");
  if (mq) {
    var rows = $$(".mq-row", mq), tws = rows.map(function (r, i) {
      return gsap.fromTo(r, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: 38 - i * 6, ease: "none", repeat: -1 });
    });
    var mqSpeed = { v: 1 }, mqIn = false;
    var mqApply = function () { tws.forEach(function (t) { t.timeScale(mqSpeed.v); }); };
    ST.create({
      trigger: mq, start: "top bottom", end: "bottom top",
      onToggle: function (self) { mqIn = self.isActive; tws.forEach(function (t) { mqIn ? t.resume() : t.pause(); }); },
      onUpdate: function (s) {
        var v = Math.min(Math.abs(s.getVelocity()), 4000);
        mqSpeed.target = 1 + v / 450;
      }
    });
    gsap.ticker.add(function () {
      if (!mqIn) return;
      var t = mqSpeed.target || 1;
      mqSpeed.v += (t - mqSpeed.v) * 0.12;
      mqSpeed.target = 1 + ((t - 1) * 0.9);
      if (Math.abs(mqSpeed.v - 1) < 0.01 && t < 1.01) mqSpeed.v = 1;
      mqApply();
    });
  }

  /* ---------- 8. segmentos: galeria horizontal fixada ---------- */
  var seg = $(".seg"), rail = seg && $(".rail", seg);
  if (seg && rail) {
    var mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (min-height: 640px) and (pointer: fine)", function () {
      seg.classList.add("pinned");
      var dist = function () { return Math.max(0, rail.scrollWidth - innerWidth + 10); };
      gsap.to(rail, {
        x: function () { return -dist(); }, ease: "none",
        scrollTrigger: { trigger: seg, start: "top top", end: function () { return "+=" + dist(); }, pin: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true,
          onUpdate: function (s) { seg.style.setProperty("--p", s.progress.toFixed(3)); } }
      });
      gsap.fromTo($$(".sc-card", seg), { y: 90, opacity: 0, rotate: 3 }, { y: 0, opacity: 1, rotate: 0, duration: 1.3, ease: EASE, stagger: 0.06, scrollTrigger: { trigger: seg, start: "top 70%", once: true } });
      return function () { seg.classList.remove("pinned"); };
    });
    mm.add("(max-width: 1023px), (max-height: 639px), (pointer: coarse)", function () {
      gsap.fromTo($$(".sc-card", seg), { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 1, ease: EASE, stagger: 0.08, scrollTrigger: { trigger: rail, start: "top 90%", once: true } });
      rail.addEventListener("scroll", function () { seg.style.setProperty("--p", (rail.scrollLeft / Math.max(1, rail.scrollWidth - rail.clientWidth)).toFixed(3)); }, { passive: true });
    });
  }
  $$(".sc-card").forEach(function (c) {
    if (!fine) return;
    c.addEventListener("pointermove", function (e) {
      var r = R(c);
      c.style.setProperty("--px", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
      c.style.setProperty("--py", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
    });
  });

  /* ---------- 9. portfólio ---------- */
  var pfCards = $$(".pf-card");
  pfCards.forEach(function (card, i) {
    var stage = $(".pf-3d", card);
    var info = $$(".pf-top, .pf-info h3, .pf-seg, .pf-desc, .pf-more, .pf-btn", card);
    var dir = i === 2 ? 1 : i === 1 ? -1 : 0;
    gsap.timeline({ scrollTrigger: { trigger: card, start: "top 82%", once: true } })
      .fromTo(card, { y: 120, opacity: 0, scale: 0.94 }, { y: 0, opacity: 1, scale: 1, duration: 1.5, ease: EASE })
      .fromTo(stage, { opacity: 0, x: (dir || -1) * 120, rotationY: (dir || -1) * -30 }, { opacity: 1, x: 0, rotationY: parseFloat(getComputedStyle(stage).getPropertyValue("--ry")) || 0, duration: 1.8, ease: EASE, clearProps: "opacity,x" }, 0.15)
      .fromTo(info, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: EASE, stagger: 0.08, clearProps: "transform" }, 0.35);
    gsap.fromTo($(".pf-bg", card), { yPercent: -7 }, { yPercent: 7, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true } });
    $$(".pf-chip", card).forEach(function (c, k) {
      gsap.fromTo(c, { y: 30 }, { y: -40 - k * 14, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true } });
    });
    var ph = $(".mk-ph", card);
    if (ph) gsap.fromTo(ph, { yPercent: 10 }, { yPercent: -12, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true } });

    if (fine && stage) {
      var bx = parseFloat(getComputedStyle(stage).getPropertyValue("--rx")) || 0, by = parseFloat(getComputedStyle(stage).getPropertyValue("--ry")) || 0;
      stage.style.transition = "none";
      var rx = gsap.quickTo(stage, "rotationX", { duration: 0.9, ease: "power3.out" }), ry = gsap.quickTo(stage, "rotationY", { duration: 0.9, ease: "power3.out" });
      gsap.set(stage, { transformPerspective: 1400, rotationX: bx, rotationY: by });
      card.addEventListener("pointermove", function (e) {
        var r = R(card), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        ry(by + x * 16); rx(bx - y * 12);
      });
      card.addEventListener("pointerleave", function () { ry(by); rx(bx); });
    }
  });
  // linha decorativa do portfólio
  var pl = $(".pf-line .dash");
  if (pl) {
    var dot = $(".pf-line circle"), path = $(".pf-line .bg");
    if (dot && path) {
      var len = path.getTotalLength(), o = { p: 0 };
      var dotTw = gsap.to(o, { p: 1, duration: 9, ease: "none", repeat: -1, paused: true, onUpdate: function () { var pt2 = path.getPointAtLength(o.p * len); dot.setAttribute("cx", pt2.x); dot.setAttribute("cy", pt2.y); } });
      ST.create({ trigger: ".pf-line", start: "top bottom", end: "bottom top", onToggle: function (self) { self.isActive ? dotTw.play() : dotTw.pause(); } });
    }
  }

  /* ---------- 10. linha do tempo ---------- */
  $$(".steps.tl").forEach(function (ol) {
    ST.create({ trigger: ol, start: "top 62%", end: "bottom 62%", scrub: 0.4, onUpdate: function (s) { ol.style.setProperty("--p", s.progress.toFixed(3)); } });
    $$("li", ol).forEach(function (li) {
      ST.create({ trigger: li, start: "top 62%", toggleClass: { targets: li, className: "on" } });
    });
  });

  /* ---------- 11. FAQ suave ---------- */
  $$("details").forEach(function (d) {
    var s = d.querySelector("summary");
    if (!s) return;
    s.addEventListener("click", function (e) {
      e.preventDefault();
      if (d.__busy) return;
      d.__busy = true;
      var h0 = s.offsetHeight;
      if (!d.open) {
        d.open = true;
        gsap.fromTo(d, { height: h0 }, { height: d.scrollHeight, duration: 0.7, ease: EASE, onComplete: function () { d.style.height = ""; d.__busy = false; ST.refresh(); } });
        gsap.fromTo($("p", d), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8, delay: 0.1, ease: EASE });
      } else {
        gsap.to(d, { height: h0, duration: 0.55, ease: EASE_IO, onComplete: function () { d.open = false; d.style.height = ""; d.__busy = false; ST.refresh(); } });
      }
    });
  });

  /* ---------- 12. interações de mouse ---------- */
  if (fine) {
    // spotlight + inclinação 3D
    $$(".fx, .tile:not(.nb)").forEach(function (el) {
      var big = el.classList.contains("fx");
      var rx = gsap.quickTo(el, "rotationX", { duration: 0.6, ease: "power3.out" }), ry = gsap.quickTo(el, "rotationY", { duration: 0.6, ease: "power3.out" }), yy = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" });
      el.addEventListener("pointerenter", function () { gsap.set(el, { transformPerspective: 900 }); });
      el.addEventListener("pointermove", function (e) {
        var r = R(el), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); el.style.setProperty("--my", (y * 100).toFixed(1) + "%");
        ry((x - 0.5) * (big ? 10 : 6)); rx(-(y - 0.5) * (big ? 10 : 6)); yy(-8);
      });
      el.addEventListener("pointerleave", function () { ry(0); rx(0); yy(0); });
    });
    $$(".m").forEach(function (el) {
      var qx = gsap.quickTo(el, "rotationY", { duration: 0.5, ease: "power3.out" }), qr = gsap.quickTo(el, "rotationX", { duration: 0.5, ease: "power3.out" }), qy = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
      gsap.set(el, { transformPerspective: 700 });
      el.addEventListener("pointermove", function (e) {
        var r = R(el), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        qx(x * 10); qr(-y * 10); qy(-6);
      });
      el.addEventListener("pointerleave", function () { qx(0); qr(0); qy(0); });
    });
    // botões magnéticos
    $$(".btn, .contact, .pf-btn, .ic, .totop, .cside .btn").forEach(function (el) {
      var mx = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" }), my = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });
      el.addEventListener("pointermove", function (e) {
        var r = R(el);
        mx((e.clientX - (r.left + r.width / 2)) * 0.28); my((e.clientY - (r.top + r.height / 2)) * 0.38);
      });
      el.addEventListener("pointerleave", function () { mx(0); my(0); });
    });
  }

  /* ---------- 13. rodapé, voltar ao topo, barra de leitura ---------- */
  var fb = $(".fbig span");
  if (fb) {
    gsap.fromTo(fb, { yPercent: 105 }, { yPercent: 0, duration: 1.6, ease: EASE, scrollTrigger: { trigger: ".fbig", start: "top 98%", once: true } });
    gsap.fromTo(".fline", { scaleX: 0 }, { scaleX: 1, duration: 1.8, ease: EASE, scrollTrigger: { trigger: ".fline", start: "top 98%", once: true } });
  }
  var tt = $(".totop");
  if (tt) tt.addEventListener("click", function () { lenis ? lenis.scrollTo(0, { duration: 1.6 }) : window.scrollTo({ top: 0, behavior: "smooth" }); });
  if ($(".prose")) {
    var bar = document.createElement("div"); bar.className = "rbar"; bar.setAttribute("aria-hidden", "true"); document.body.appendChild(bar);
    gsap.to(bar, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".prose", start: "top 20%", end: "bottom 80%", scrub: true } });
  }

  /* filtros do portfólio: animação ao trocar */
  $$("[data-f]").forEach(function (b) {
    b.addEventListener("click", function () {
      setTimeout(function () {
        var vis = $$(".pf-card:not([hidden])");
        gsap.fromTo(vis, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: EASE, stagger: 0.1, overwrite: "auto" });
        var grid = $(".pf-grid"); if (grid) grid.classList.toggle("filtered", vis.length < pfCards.length);
        ST.refresh();
      }, 20);
    });
  });

  /* ---------- 14. atualizações ---------- */
  var refresh = function () { ST.refresh(); };
  window.addEventListener("load", function () { setTimeout(refresh, 150); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(refresh, 50); });
  window.__motion = 1;
  var rz; window.addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(refresh, 250); });
})();
