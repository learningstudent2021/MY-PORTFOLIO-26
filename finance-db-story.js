/* Scroll-driven visuals for the finance operations database case study. Each scene gets p (0 to 1, how far through it you are) and t (seconds). */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var V = "#9d6bff", C = "#22e4ff", B = "#4f8bff", G = "#2fe0b0", INK = "#6e6a9c", HOT = "#ff5fa2";
  var PAL = [V, C, B, G];
  var clamp = function (v, a, b) { return Math.max(a == null ? 0 : a, Math.min(b == null ? 1 : b, v)); };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a)); };
  var ease = function (x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
  function mk(tag, attrs, parent, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  var $ = function (s) { return document.querySelector(s); };
  var vis = {};
  // seeded random so the drawings are the same on every visit
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function node(g, x, y, w, label, col, sub) {
    var n = mk("g", {}, g);
    mk("rect", { x: x - w / 2, y: y - 20, width: w, height: 40, rx: 10, fill: "rgba(17,15,31,.96)", stroke: col, "stroke-width": 2, class: "glow-c" }, n);
    mk("text", { x: x, y: y + (sub ? -1 : 5), "text-anchor": "middle", class: "lbl", "font-size": 13.5 }, n, label);
    if (sub) mk("text", { x: x, y: y + 13, "text-anchor": "middle", class: "lbl-s", "font-size": 10.5 }, n, sub);
    return n;
  }

  /* 01 log -> tables */
  (function () {
    var g = $("#v1"), rows = [], tabs = [["supplier", 60], ["purchase_order", 130], ["po_item", 200], ["ledger_event", 270], ["goods_receipt", 340], ["invoice", 410], ["payment", 480]];
    for (var i = 0; i < 14; i++) rows.push({ el: mk("rect", { x: 40, y: 60 + i * 30, width: 170, height: 16, rx: 4, fill: PAL[i % 4], opacity: .5 }, g), i: i });
    var tb = tabs.map(function (t, i) { var n = mk("g", { opacity: 0 }, g); mk("rect", { x: 330, y: t[1] - 20, width: 190, height: 40, rx: 8, fill: "rgba(17,15,31,.96)", stroke: PAL[i % 4], "stroke-width": 2 }, n); mk("text", { x: 425, y: t[1] + 5, "text-anchor": "middle", class: "lbl" }, n, t[0]); return n; });
    mk("text", { x: 125, y: 520, "text-anchor": "middle", class: "lbl-s" }, g, "event log"); mk("text", { x: 425, y: 530, "text-anchor": "middle", class: "lbl-s" }, g, "linked tables");
    vis.s1 = function (p, t) {
      rows.forEach(function (r) { var f = (t * .2 + r.i / 14) % 1; r.el.setAttribute("x", 40 + f * 120 * seg(p, .1, .5)); r.el.setAttribute("opacity", .5 * (1 - .7 * seg(p, .4, .7))); });
      tb.forEach(function (n, i) { n.setAttribute("opacity", seg(p, .15 + i * .05, .25 + i * .05)); });
    };
  })();
  /* 02 layers */
  (function () {
    var g = $("#v2"), L = [["Documents", "goods receipts · invoices · payments", C], ["Ledger (append-only)", "1.6M events, never edited", HOT], ["Orders", "76,349 orders · 251,734 lines", V], ["Reference data", "companies · suppliers · staff · activities", B]], els = [];
    L.forEach(function (l, i) { var y = 70 + i * 110, n = mk("g", { opacity: 0 }, g); mk("rect", { x: 70, y: y, width: 420, height: 80, rx: 12, fill: "rgba(17,15,31,.96)", stroke: l[2], "stroke-width": 2, class: "glow-c" }, n); mk("text", { x: 280, y: y + 34, "text-anchor": "middle", class: "lbl", "font-size": 16 }, n, l[0]); mk("text", { x: 280, y: y + 56, "text-anchor": "middle", class: "lbl-s" }, n, l[1]); els.push(n); });
    vis.s2 = function (p) { els.forEach(function (n, i) { var k = ease(seg(p, .05 + (3 - i) * .1, .2 + (3 - i) * .1)); n.setAttribute("opacity", k); n.setAttribute("transform", "translate(0," + (1 - k) * -40 + ")"); }); };
  })();
  /* 03 gate + quarantine */
  (function () {
    var g = $("#v3"), dots = [];
    mk("rect", { x: 260, y: 80, width: 14, height: 300, rx: 7, fill: V, class: "glow-v" }, g);
    mk("text", { x: 267, y: 66, "text-anchor": "middle", class: "lbl" }, g, "rules");
    mk("rect", { x: 330, y: 420, width: 190, height: 70, rx: 12, fill: "rgba(255,95,162,.08)", stroke: HOT, "stroke-width": 2 }, g);
    var qn = mk("text", { x: 425, y: 462, "text-anchor": "middle", fill: "#ff8fc0", "font-size": 18, "font-weight": 800 }, g, "quarantine 0");
    mk("text", { x: 470, y: 240, "text-anchor": "middle", class: "lbl" }, g, "accepted");
    for (var i = 0; i < 40; i++) dots.push({ el: mk("circle", { r: 4, fill: C, opacity: 0 }, g), y: 100 + (i * 37) % 260, o: i / 40, bad: i % 9 === 4 });
    vis.s3 = function (p, t) {
      var k = seg(p, .05, .2);
      dots.forEach(function (d) { var f = (t * .18 + d.o) % 1, x = 40 + f * 480, y = d.y;
        if (d.bad && x > 267) { x = 267 + (x - 267) * .6; y = d.y + (455 - d.y) * clamp((f - .47) / .4); d.el.setAttribute("fill", HOT); } else d.el.setAttribute("fill", C);
        d.el.setAttribute("cx", x); d.el.setAttribute("cy", y); d.el.setAttribute("opacity", k * Math.sin(f * Math.PI)); });
      qn.textContent = "quarantine " + Math.round(2212 * ease(seg(p, .2, .6))).toLocaleString("en-GB");
    };
  })();
  /* 04 roles */
  (function () {
    var g = $("#v4"), R = [["Buyer", "orders", V], ["AP clerk", "receipts · invoices · payments", C], ["Auditor", "reads all · changes nothing", G], ["Analyst", "pseudonymised views", B]], els = [];
    R.forEach(function (r, i) { var y = 70 + i * 95, n = mk("g", { opacity: 0 }, g); mk("rect", { x: 60, y: y, width: 440, height: 70, rx: 12, fill: "rgba(17,15,31,.96)", stroke: r[2], "stroke-width": 2 }, n); mk("text", { x: 90, y: y + 30, class: "lbl", "font-size": 16 }, n, r[0]); mk("text", { x: 90, y: y + 52, class: "lbl-s" }, n, r[1]); els.push(n); });
    var pass = mk("text", { x: 280, y: 490, "text-anchor": "middle", fill: "#2fe0b0", "font-size": 22, "font-weight": 800, class: "glow-c" }, g, "");
    vis.s4 = function (p) { els.forEach(function (n, i) { n.setAttribute("opacity", seg(p, .05 + i * .08, .15 + i * .08)); }); var k = seg(p, .45, .7); pass.textContent = k > 0 ? Math.round(17 * k) + " / 17 tests pass" : ""; };
  })();
  /* 05 tuning bars (log scale) */
  (function () {
    var g = $("#v5"), Q = [["Order line history", 55.24, .04], ["AP worklist", 34.15, 1.9], ["User's changes", 67.87, 12.34], ["Supplier statement", 4.78, .94]], els = [];
    var sx = function (ms) { return 40 + (Math.log10(ms) + 2) / 4 * 440; };
    [0.01, 0.1, 1, 10, 100].forEach(function (v) { mk("line", { x1: sx(v), x2: sx(v), y1: 80, y2: 470, stroke: "#2b2548" }, g); mk("text", { x: sx(v), y: 490, "text-anchor": "middle", class: "lbl-s" }, g, v + " ms"); });
    Q.forEach(function (q, i) { var y = 100 + i * 95; mk("text", { x: 40, y: y - 6, class: "lbl" }, g, q[0]);
      els.push({ a: mk("rect", { x: 40, y: y, width: 0, height: 20, rx: 4, fill: HOT, opacity: .8 }, g), b: mk("rect", { x: 40, y: y + 26, width: 0, height: 20, rx: 4, fill: C, class: "glow-c" }, g), wa: sx(q[1]) - 40, wb: sx(q[2]) - 40 }); });
    mk("text", { x: 280, y: 520, "text-anchor": "middle", class: "lbl-s" }, g, "pink before · blue after · log scale");
    vis.s5 = function (p) { els.forEach(function (e, i) { e.a.setAttribute("width", e.wa * ease(seg(p, .05 + i * .06, .2 + i * .06))); e.b.setAttribute("width", e.wb * ease(seg(p, .35 + i * .06, .5 + i * .06))); }); };
  })();
  /* 06 storage + duplicates */
  (function () {
    var g = $("#v6"), a = mk("rect", { x: 90, y: 380, width: 110, height: 0, rx: 6, fill: B }, g), b = mk("rect", { x: 240, y: 380, width: 110, height: 0, rx: 6, fill: G, class: "glow-c" }, g);
    mk("text", { x: 145, y: 402, "text-anchor": "middle", class: "lbl" }, g, "Postgres"); mk("text", { x: 295, y: 402, "text-anchor": "middle", class: "lbl" }, g, "Parquet");
    var ta = mk("text", { x: 145, y: 0, "text-anchor": "middle", class: "lbl", opacity: 0 }, g, "410 MB"), tb = mk("text", { x: 295, y: 0, "text-anchor": "middle", class: "lbl", opacity: 0 }, g, "11.8 MB");
    var dup = mk("g", { opacity: 0 }, g); mk("text", { x: 455, y: 120, "text-anchor": "middle", class: "lbl-s" }, dup, "one supplier name");
    node(dup, 455, 150, 150, "vendor_0143", HOT);
    for (var i = 0; i < 11; i++) { var y = 200 + i * 22; mk("line", { x1: 455, y1: 170, x2: 420 + (i % 2) * 70, y2: y, stroke: HOT, "stroke-opacity": .4 }, dup); mk("rect", { x: 395 + (i % 2) * 70, y: y - 7, width: 50, height: 14, rx: 3, fill: "rgba(255,95,162,.2)", stroke: HOT }, dup); }
    mk("text", { x: 455, y: 460, "text-anchor": "middle", fill: "#ff8fc0", "font-size": 14, "font-weight": 700 }, dup, "11 vendor IDs");
    vis.s6 = function (p) { var k = ease(seg(p, .05, .3)), ha = 300 * k, hb = Math.max(2, 300 * 11.8 / 410 * k);
      a.setAttribute("y", 380 - ha); a.setAttribute("height", ha); b.setAttribute("y", 380 - hb); b.setAttribute("height", hb);
      ta.setAttribute("y", 370 - ha); tb.setAttribute("y", 370 - hb); ta.setAttribute("opacity", k); tb.setAttribute("opacity", k); dup.setAttribute("opacity", seg(p, .45, .6)); };
  })();
  /* 07 pipeline */
  (function () {
    var g = $("#v7"), st = [["BPI 2019 event log", "4TU · checksum verified"], ["Postgres 16", "rules · roles · audit · indexes"], ["Analyst view", "pseudonymised"], ["Parquet + DuckDB", "11.8 MB"], ["SQL playground", "in your browser"]], els = [];
    st.forEach(function (s, i) { var y = 60 + i * 95, n = mk("g", { opacity: 0 }, g); mk("rect", { x: 110, y: y, width: 340, height: 60, rx: 12, fill: "rgba(17,15,31,.95)", stroke: PAL[i % 4], "stroke-width": 2 }, n); mk("text", { x: 280, y: y + 27, "text-anchor": "middle", class: "lbl" }, n, s[0]); mk("text", { x: 280, y: y + 46, "text-anchor": "middle", class: "lbl-s" }, n, s[1]); if (i) mk("line", { x1: 280, y1: y - 33, x2: 280, y2: y - 3, stroke: C, "stroke-width": 2, "marker-end": "url(#ar)" }, n); els.push(n); });
    vis.s7 = function (p) { els.forEach(function (n, i) { n.setAttribute("opacity", seg(p, .05 + i * .08, .14 + i * .08)); }); };
  })();

  /* ---------- hero: documents flowing through the process ---------- */
  var hero = $("#heroFx"), hctx = hero.getContext("2d"), frags = ["SELECT", "JOIN", "INDEX", "PRIMARY KEY", "CHECK", "ROLE", "AUDIT", "TRIGGER", "1.6M", "COMMIT", "GRANT", "Parquet", "RLS", "EXPLAIN"], chips = [];
  function sizeHero() { var r = hero.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); hero.width = r.width * d; hero.height = r.height * d; hctx.setTransform(d, 0, 0, d, 0, 0); hero.w = r.width; hero.h = r.height; }
  sizeHero();
  for (var i = 0; i < 60; i++) chips.push({ x: Math.random() * hero.w, y: Math.random() * hero.h, z: Math.random() * .8 + .2, s: frags[i % frags.length], c: PAL[i % 4] });
  function drawHero(t) {
    hctx.clearRect(0, 0, hero.w, hero.h);
    hctx.font = "600 13px system-ui, sans-serif";
    // faint lanes
    hctx.globalAlpha = .12; hctx.strokeStyle = C;
    for (var l = 1; l < 5; l++) { hctx.beginPath(); var yy = hero.h * l / 5; hctx.moveTo(0, yy); for (var x = 0; x <= hero.w; x += 40) hctx.lineTo(x, yy + Math.sin(x / 140 + t * .4 + l) * 18); hctx.stroke(); }
    chips.forEach(function (k) {
      if (!reduce) k.x += k.z * 0.9; if (k.x > hero.w + 80) { k.x = -60; k.y = Math.random() * hero.h; }
      var w = hctx.measureText(k.s).width + 14, h = 22;
      hctx.globalAlpha = .18 + k.z * .45; hctx.strokeStyle = k.c; hctx.lineWidth = 1;
      hctx.beginPath(); hctx.roundRect ? hctx.roundRect(k.x, k.y, w, h, 5) : hctx.rect(k.x, k.y, w, h); hctx.stroke();
      hctx.fillStyle = k.c; hctx.fillText(k.s, k.x + 7, k.y + h * .72);
    });
    hctx.globalAlpha = 1;
  }

  /* ---------- scroll engine ---------- */
  var scenes = Array.prototype.slice.call(document.querySelectorAll(".scene"));
  var dots = $("#dots"), counter = $("#counter b"), prog = $("#prog");
  scenes.forEach(function (s, i) {
    var a = document.createElement("a"); a.href = "#" + s.id; a.innerHTML = "<span>" + String(i + 1).padStart(2, "0") + " · " + s.dataset.title + "</span>";
    a.setAttribute("aria-label", "Go to section " + (i + 1) + ": " + s.dataset.title); dots.appendChild(a);
  });
  var dotEls = dots.querySelectorAll("a");
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -12% 0px", threshold: .12 });
  document.querySelectorAll(".reveal").forEach(function (el) { if (reduce) el.classList.add("in"); else io.observe(el); });

  var t0 = performance.now();
  function frame(now) {
    var t = reduce ? 2 : (now - t0) / 1000, vh = window.innerHeight, current = -1;
    var doc = document.documentElement, max = doc.scrollHeight - vh;
    prog.style.width = (max > 0 ? window.scrollY / max * 100 : 0) + "%";
    if (hero.getBoundingClientRect().bottom > 0) drawHero(t);
    scenes.forEach(function (s, i) {
      var r = s.getBoundingClientRect();
      if (r.top < vh * .5 && r.bottom > vh * .5) current = i;
      if (r.bottom < -50 || r.top > vh + 50) return;
      var p = reduce ? 1 : clamp((vh * .5 - r.top) / r.height);
      var z = reduce ? 1 : ease(seg(p, 0, .08)) * (1 - .5 * seg(p, .94, 1));
      s.querySelector(".frame").style.setProperty("--z", z.toFixed(3));
      if (vis[s.id]) vis[s.id](p, t);
    });
    counter.textContent = String(current + 1).padStart(2, "0");
    dotEls.forEach(function (d, i) { d.classList.toggle("on", i === current); });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.addEventListener("resize", sizeHero);
})();

/* Click ripple: neon rings and sparks wherever the visitor left-clicks */
(function () {
  "use strict";
  if (window.__ripple) return; window.__ripple = true;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var css = document.createElement("style");
  css.textContent =
    ".rp{position:fixed;left:0;top:0;width:0;height:0;pointer-events:none;z-index:9999}" +
    ".rp i{position:absolute;left:0;top:0;border-radius:50%;transform:translate(-50%,-50%) scale(0);}" +
    ".rp .r1{width:120px;height:120px;border:2px solid #22e4ff;box-shadow:0 0 18px #22e4ff,inset 0 0 12px rgba(34,228,255,.5);animation:rpRing .65s cubic-bezier(.2,.7,.3,1) forwards}" +
    ".rp .r2{width:120px;height:120px;border:1.5px solid #9d6bff;box-shadow:0 0 14px #9d6bff;animation:rpRing .8s .08s cubic-bezier(.2,.7,.3,1) forwards}" +
    ".rp .dot{width:10px;height:10px;background:radial-gradient(circle,#fff,#9d6bff 60%,transparent 70%);animation:rpDot .45s ease-out forwards}" +
    ".rp .s{width:4px;height:4px;background:#fff;box-shadow:0 0 6px var(--c);animation:rpSpark .55s ease-out forwards}" +
    "@keyframes rpRing{0%{transform:translate(-50%,-50%) scale(0);opacity:1}100%{transform:translate(-50%,-50%) scale(1);opacity:0}}" +
    "@keyframes rpDot{0%{transform:translate(-50%,-50%) scale(.4);opacity:1}100%{transform:translate(-50%,-50%) scale(2.4);opacity:0}}" +
    "@keyframes rpSpark{0%{transform:translate(-50%,-50%);opacity:1}100%{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(.3);opacity:0}}";
  document.head.appendChild(css);
  document.addEventListener("pointerdown", function (e) {
    if (e.button !== 0) return;
    var w = document.createElement("div");
    w.className = "rp"; w.setAttribute("aria-hidden", "true");
    w.style.left = e.clientX + "px"; w.style.top = e.clientY + "px";
    var html = "<i class='r1'></i><i class='r2'></i><i class='dot'></i>";
    for (var k = 0; k < 8; k++) {
      var a = k / 8 * Math.PI * 2 + Math.random() * .4, d = 26 + Math.random() * 22;
      html += "<i class='s' style='--dx:" + (Math.cos(a) * d).toFixed(1) + "px;--dy:" + (Math.sin(a) * d).toFixed(1) + "px;--c:" + (k % 2 ? "#9d6bff" : "#22e4ff") + "'></i>";
    }
    w.innerHTML = html;
    document.body.appendChild(w);
    setTimeout(function () { w.remove(); }, 950);
  }, { passive: true });
})();
