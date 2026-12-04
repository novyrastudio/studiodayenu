(function () {
  var C = window.SITE_CONFIG || {};
  var wa = function (msg) {
    return "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(msg || C.mensagem);
  };
  document.querySelectorAll("[data-wa]").forEach(function (a) {
    a.href = wa(a.getAttribute("data-msg"));
    a.target = "_blank";
    a.rel = "noopener";
  });

  var b = document.querySelector(".burger"), p = document.querySelector(".pills");
  if (b && p) b.addEventListener("click", function () {
    var o = p.classList.toggle("open");
    b.setAttribute("aria-expanded", o);
  });

  var fb = document.querySelectorAll("[data-f]");
  fb.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.getAttribute("data-f");
      fb.forEach(function (x) { x.setAttribute("aria-pressed", x === btn); });
      document.querySelectorAll("[data-c]").forEach(function (it) {
        it.hidden = !(f === "todos" || it.getAttribute("data-c") === f);
      });
    });
  });

  /* mockups do portfólio: captura real (se existir) ou prévia ao vivo do próprio site */
  var scrs = document.querySelectorAll("[data-mk]");
  if (scrs.length) {
    var base = (function () {
      var sc = document.querySelector('script[src*="assets/main.js"]');
      return sc ? sc.src.replace(/main\.js.*$/, "") : "assets/";
    })();
    var fill = function (scr) {
      if (scr.__done) return; scr.__done = true;
      var inner = scr.querySelector(".mk-in"), kind = scr.getAttribute("data-kind"), url = scr.getAttribute("data-url"), name = scr.getAttribute("data-name");
      var ok = function () { var l = scr.querySelector(".mk-load"); if (l) { l.style.transition = "opacity .6s"; l.style.opacity = 0; setTimeout(function () { l.remove(); }, 700); } };
      if (C.capturas) {
        var img = new Image();
        img.alt = "Captura da primeira dobra do site " + name + (kind === "phone" ? " no celular" : " no computador");
        img.decoding = "async"; img.loading = "lazy";
        img.onload = ok;
        img.onerror = function () { img.remove(); C.capturas = false; scr.__done = false; fill(scr); };
        img.src = base + "projetos/" + scr.getAttribute("data-slug") + "-" + kind + ".jpg";
        inner.appendChild(img);
      } else {
        var f = document.createElement("iframe");
        f.loading = "lazy"; f.setAttribute("fetchpriority", "low"); f.src = url; f.tabIndex = -1; f.setAttribute("aria-hidden", "true");
        f.title = "Prévia ao vivo do site " + name; f.referrerPolicy = "no-referrer";
        f.setAttribute("sandbox", "allow-scripts allow-same-origin");
        f.onload = function () { f.classList.add("ok"); ok(); };
        inner.appendChild(f);
      }
    };
    var size = function (scr) { scr.style.setProperty("--k", (scr.clientWidth / (scr.getAttribute("data-kind") === "phone" ? 390 : 1440)).toFixed(4)); };
    var ro = window.ResizeObserver ? new ResizeObserver(function (es) { es.forEach(function (e) { size(e.target); }); }) : null;
    /* fila: carrega uma prévia por vez (evita travar a página com vários sites carregando juntos) */
    var queue = [], busy = false;
    var next = function () {
      if (busy) return;
      var scr = queue.shift();
      if (!scr) return;
      busy = true;
      var done = function () { if (!busy) return; busy = false; setTimeout(next, 150); };
      fill(scr);
      var fr = scr.querySelector("iframe"), im = scr.querySelector("img");
      if (fr) fr.addEventListener("load", done, { once: true });
      else if (im) { im.addEventListener("load", done, { once: true }); im.addEventListener("error", done, { once: true }); }
      else done();
      setTimeout(done, 3500);
    };
    var enqueue = function (scr) {
      queue.push(scr);
      var go = function () { next(); };
      if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 1500 }); else setTimeout(go, 200);
    };
    var io = window.IntersectionObserver ? new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { enqueue(e.target); io.unobserve(e.target); } });
    }, { rootMargin: "120px 0px" }) : null;
    scrs.forEach(function (scr) { size(scr); if (ro) ro.observe(scr); if (io) io.observe(scr); else fill(scr); });
  }

  var form = document.getElementById("orcamento");
  if (!form) return;
  var st = document.getElementById("status");
  var rules = {
    nome: function (v) { return v.trim().length >= 2 || "Informe seu nome."; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "Informe um e-mail válido."; },
    whatsapp: function (v) { return v.replace(/\D/g, "").length >= 10 || "Informe o WhatsApp com DDD."; },
    segmento: function (v) { return !!v || "Escolha o segmento."; },
    servico: function (v) { return !!v || "Escolha o serviço."; },
    descricao: function (v) { return v.trim().length >= 10 || "Conte um pouco sobre o projeto (mín. 10 caracteres)."; }
  };
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    st.className = ""; st.textContent = "";
    var ok = true;
    Object.keys(rules).forEach(function (k) {
      var el = form.elements[k], r = rules[k](el.value), er = document.getElementById("e-" + k);
      el.setAttribute("aria-invalid", r !== true);
      er.textContent = r === true ? "" : r;
      if (r !== true) ok = false;
    });
    if (!ok) { st.className = "bad"; st.textContent = "Revise os campos destacados e tente de novo."; return; }
    var f = function (k) { return form.elements[k].value.trim(); };
    var msg = "Olá! Quero solicitar um orçamento.\n\nNome: " + f("nome") + "\nE-mail: " + f("email") +
      "\nWhatsApp: " + f("whatsapp") + "\nEmpresa: " + (f("empresa") || "não informado") +
      "\nSegmento: " + f("segmento") + "\nServiço: " + f("servico") +
      "\nInvestimento: " + (f("faixa") || "não informado") + "\n\nProjeto: " + f("descricao");
    var w = window.open(wa(msg), "_blank");
    if (w) w.opener = null;
    st.className = "ok";
    st.textContent = w ? "Pronto! Abrimos o WhatsApp com sua mensagem preenchida. É só enviar." :
      "Seu navegador bloqueou a janela. Use o botão “Abrir no WhatsApp” abaixo.";
    var l = document.getElementById("wa-fallback"); l.href = wa(msg); l.hidden = false;
  });
})();
