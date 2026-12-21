/* Scroll-driven visuals for the purchase-to-pay process-mining case study. Each scene gets p (0 to 1, how far through it you are) and t (seconds). */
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

  /* 01 event log rows flow into the process */
  (function () {
    var g = $("#v1"), steps = [["Create Purchase Order Item", "PO"], ["Record Goods Receipt", "Goods"], ["Record Invoice Receipt", "Invoice"], ["Clear Invoice", "Paid"]];
    var ny = [130, 230, 330, 430], nodes = [], rows = [];
    steps.forEach(function (s, i) { nodes.push(node(g, 440, ny[i], 150, s[1], PAL[i % 4])); if (i) mk("line", { x1: 440, y1: ny[i - 1] + 20, x2: 440, y2: ny[i] - 22, stroke: C, "stroke-width": 2, "marker-end": "url(#ar)" }, g); });
    var ids = ["4507004931_00010", "4507010437_00020", "2000000003_00001", "4508076254_00010", "4507029415_00030", "4507001852_00010"];
    for (var i = 0; i < 9; i++) {
      var si = i % 4, r = mk("g", {}, g);
      mk("rect", { x: 0, y: -12, width: 250, height: 24, rx: 6, fill: "rgba(34,228,255,.06)", stroke: PAL[si], "stroke-opacity": .5 }, r);
      mk("text", { x: 8, y: 4, class: "lbl-s", "font-size": 10.5 }, r, ids[i % ids.length] + " · " + steps[si][0]);
      rows.push({ el: r, si: si, off: i / 9 });
    }
    mk("text", { x: 40, y: 520, class: "lbl-s" }, g, "event log: item · activity · time");
    mk("text", { x: 440, y: 520, "text-anchor": "middle", class: "lbl-s" }, g, "rebuilt process");
    vis.s1 = function (p, t) {
      nodes.forEach(function (n, i) { n.setAttribute("opacity", seg(p, .08 + i * .06, .16 + i * .06)); });
      rows.forEach(function (r) {
        var f = (t * .12 + r.off) % 1, x = 20 + f * 300, y = 90 + r.off * 380 + (ny[r.si] - (90 + r.off * 380)) * ease(clamp((f - .45) / .55));
        r.el.setAttribute("transform", "translate(" + x + "," + y + ") scale(" + (1 - .55 * clamp((f - .6) / .4)) + ")");
        r.el.setAttribute("opacity", seg(p, .05, .2) * Math.sin(f * Math.PI) * (1 - clamp((f - .7) / .2)));
      });
    };
  })();

  /* 02 the drawing vs the spaghetti */
  (function () {
    var g = $("#v2"), xs = [80, 200, 320, 440], lab = ["Order", "Goods", "Invoice", "Paid"], paths = [];
    var pts = []; for (var i = 0; i < 24; i++) pts.push([60 + rnd() * 440, 120 + rnd() * 330]);
    for (var j = 0; j < 140; j++) {
      var a = pts[Math.floor(rnd() * pts.length)], b = pts[Math.floor(rnd() * pts.length)], c1 = [rnd() * 560, rnd() * 560], c2 = [rnd() * 560, rnd() * 560];
      paths.push(mk("path", { d: "M" + a + " C" + c1 + " " + c2 + " " + b, fill: "none", stroke: PAL[j % 4], "stroke-width": .8 + rnd() * 1.2, opacity: 0 }, g));
    }
    var line = mk("line", { x1: 80, y1: 280, x2: 440, y2: 280, stroke: "#fff", "stroke-width": 4, class: "glow-v" }, g);
    var nd = xs.map(function (x, i) { var n = mk("g", {}, g); mk("circle", { cx: x, cy: 280, r: 24, fill: "#0b0916", stroke: PAL[i], "stroke-width": 3, class: "glow-c" }, n); mk("text", { x: x, y: 330, "text-anchor": "middle", class: "lbl" }, n, lab[i]); return n; });
    var big = mk("text", { x: 280, y: 90, "text-anchor": "middle", fill: "#fff", "font-size": 46, "font-weight": 800, class: "glow-v" }, g, "1");
    var cap = mk("text", { x: 280, y: 118, "text-anchor": "middle", class: "lbl-s" }, g, "path through the process");
    var share = mk("text", { x: 280, y: 520, "text-anchor": "middle", class: "lbl" }, g, "");
    vis.s2 = function (p) {
      var k = ease(seg(p, .15, .7)), n = Math.round(1 + 11937 * Math.pow(k, 2.2));
      big.textContent = n.toLocaleString("en-GB"); cap.textContent = n === 1 ? "path, as drawn" : "different paths, as recorded";
      paths.forEach(function (q, i) { q.setAttribute("opacity", clamp(k * paths.length - i) * .55); });
      line.setAttribute("opacity", 1 - .55 * k);
      share.textContent = k > .9 ? "The drawn path: 20% of items" : "";
    };
  })();

  /* 03 four flows */
  (function () {
    var g = $("#v3"), f = [["3-way, invoice before goods", .879, C], ["3-way, invoice after goods", .060, V], ["Consignment", .058, G], ["2-way match", .003, HOT]];
    var y = 70, bands = [];
    f.forEach(function (r, i) {
      var h = Math.max(6, r[1] * 330), band = mk("rect", { x: 40, y: y, width: 0, height: h, rx: 6, fill: r[2], opacity: .85 }, g);
      var tl = mk("text", { x: 50, y: y + (h > 40 ? h / 2 + 6 : h + 16), class: "lbl", fill: h > 40 ? "#07070d" : "#e9e5ff", "font-size": h > 40 ? 16 : 13.5, opacity: 0 }, g, r[0] + " · " + (r[1] * 100).toFixed(r[1] < .01 ? 1 : 0) + "%");
      if (h > 40) tl.setAttribute("fill", "#07070d");
      bands.push({ el: band, tl: tl, i: i, dots: [] });
      for (var d = 0; d < (i ? 3 : 10); d++) bands[i].dots.push({ el: mk("circle", { r: 3, fill: "#fff", opacity: 0, class: "glow-c" }, g), y: y + 4 + rnd() * (h - 8), o: rnd() });
      y += h + (h > 40 ? 12 : 26);
    });
    vis.s3 = function (p, t) {
      bands.forEach(function (b) {
        var k = ease(seg(p, .08 + b.i * .08, .3 + b.i * .08));
        b.el.setAttribute("width", 480 * k); b.tl.setAttribute("opacity", seg(p, .25 + b.i * .08, .35 + b.i * .08));
        b.dots.forEach(function (d) { var fr = (t * .15 + d.o) % 1; d.el.setAttribute("cx", 40 + fr * 480 * k); d.el.setAttribute("cy", d.y); d.el.setAttribute("opacity", k * .8 * Math.sin(fr * Math.PI)); });
      });
    };
  })();

  /* 04 gantt of a typical item */
  (function () {
    var g = $("#v4"), sx = 5.6, x0 = 60, rows = [["Order → goods", 0, 10, C], ["Goods → invoice booked", 10, 21, B], ["Invoice booked → paid", 21, 63, HOT]], els = [];
    for (var d = 0; d <= 80; d += 20) { mk("line", { x1: x0 + d * sx, x2: x0 + d * sx, y1: 110, y2: 420, stroke: "#2b2548" }, g); mk("text", { x: x0 + d * sx, y: 440, "text-anchor": "middle", class: "lbl-s" }, g, d + " d"); }
    rows.forEach(function (r, i) {
      var y = 130 + i * 70;
      mk("text", { x: x0, y: y - 6, class: "lbl", "font-size": 13.5 }, g, r[0]);
      els.push({ bar: mk("rect", { x: x0 + r[1] * sx, y: y, width: 0, height: 26, rx: 6, fill: r[3], class: i === 2 ? "glow-v" : null }, g), w: (r[2] - r[1]) * sx, lab: mk("text", { x: x0 + r[2] * sx + 8, y: y + 19, class: "lbl", opacity: 0 }, g, (r[2] - r[1]) + " days") });
    });
    var tot = mk("rect", { x: x0, y: 350, width: 0, height: 30, rx: 6, fill: V, class: "glow-v" }, g);
    mk("text", { x: x0, y: 342, class: "lbl", "font-size": 13.5 }, g, "Order → first payment");
    var tl = mk("text", { x: x0 + 77 * sx - 8, y: 371, "text-anchor": "end", fill: "#fff", "font-size": 16, "font-weight": 800, opacity: 0 }, g, "77 days");
    mk("text", { x: 280, y: 500, "text-anchor": "middle", class: "lbl-s" }, g, "Medians, so the steps don't add up exactly to the total");
    vis.s4 = function (p) {
      els.forEach(function (e, i) { var k = ease(seg(p, .08 + i * .12, .25 + i * .12)); e.bar.setAttribute("width", e.w * k); e.lab.setAttribute("opacity", k); });
      var k = ease(seg(p, .5, .7)); tot.setAttribute("width", 77 * sx * k); tl.setAttribute("opacity", k);
    };
  })();

  /* 05 payments by weekday */
  (function () {
    var g = $("#v5"), d = [["Mon", .006], ["Tue", .014], ["Wed", .037], ["Thu", .751], ["Fri", .191], ["Sat", .001], ["Sun", .001]], els = [];
    d.forEach(function (r, i) {
      var x = 50 + i * 68, hot = r[0] === "Thu";
      mk("text", { x: x + 24, y: 470, "text-anchor": "middle", class: "lbl" }, g, r[0]);
      els.push({ bar: mk("rect", { x: x, y: 450, width: 48, height: 0, rx: 6, fill: hot ? HOT : B, class: hot ? "glow-v" : null }, g), h: r[1] * 380, lab: mk("text", { x: x + 24, y: 440, "text-anchor": "middle", class: "lbl", opacity: 0 }, g, Math.round(r[1] * 100) + "%") });
    });
    mk("text", { x: 280, y: 515, "text-anchor": "middle", class: "lbl-s" }, g, "Share of 2018 payments by weekday");
    vis.s5 = function (p) {
      els.forEach(function (e, i) { var k = ease(seg(p, .06 + i * .04, .3 + i * .04)), h = Math.max(2, e.h * k); e.bar.setAttribute("y", 450 - h); e.bar.setAttribute("height", h); e.lab.setAttribute("y", 442 - h); e.lab.setAttribute("opacity", k); });
    };
  })();

  /* 06 blocks and rework: paired bars */
  (function () {
    var g = $("#v6"), sx = 4.2, x0 = 70, sets = [["Invoice booked → paid", [["no block", 38, B], ["block released by hand", 52, HOT]]], ["First step → last payment", [["no rework", 75, B], ["reworked", 94, V]]]], els = [];
    sets.forEach(function (s, si) {
      var y = 120 + si * 190;
      mk("text", { x: x0, y: y - 16, class: "lbl" }, g, s[0]);
      s[1].forEach(function (r, i) {
        var yy = y + i * 54;
        mk("text", { x: x0, y: yy + 12, class: "lbl-s" }, g, r[0]);
        els.push({ bar: mk("rect", { x: x0, y: yy + 18, width: 0, height: 22, rx: 6, fill: r[2], class: i ? "glow-v" : null }, g), w: r[1] * sx, lab: mk("text", { x: x0 + r[1] * sx + 8, y: yy + 35, class: "lbl", opacity: 0 }, g, r[1] + " days"), k: si * 2 + i });
      });
    });
    mk("text", { x: 280, y: 520, "text-anchor": "middle", class: "lbl-s" }, g, "Medians · main flow for blocks, all items for rework");
    vis.s6 = function (p) { els.forEach(function (e) { var k = ease(seg(p, .08 + e.k * .1, .26 + e.k * .1)); e.bar.setAttribute("width", e.w * k); e.lab.setAttribute("opacity", k); }); };
  })();

  /* 07 the 3-way match triangle */
  (function () {
    var g = $("#v7"), P = [[280, 90, "Purchase order", V], [90, 420, "Goods receipt", C], [470, 420, "Invoice", B]], sides = [];
    [[0, 1], [1, 2], [2, 0]].forEach(function (s) { var a = P[s[0]], b = P[s[1]]; sides.push(mk("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: G, "stroke-width": 3, "stroke-dasharray": 500, "stroke-dashoffset": 500, class: "glow-c" }, g)); });
    var nodes = P.map(function (q) { return node(g, q[0], q[1], 150, q[2], q[3]); });
    var ring = mk("circle", { cx: 280, cy: 310, r: 62, fill: "none", stroke: "#2b2548", "stroke-width": 10 }, g);
    var arc = mk("circle", { cx: 280, cy: 310, r: 62, fill: "none", stroke: G, "stroke-width": 10, "stroke-dasharray": 2 * Math.PI * 62, "stroke-dashoffset": 2 * Math.PI * 62, transform: "rotate(-90 280 310)", "stroke-linecap": "round", class: "glow-c" }, g);
    var pc = mk("text", { x: 280, y: 318, "text-anchor": "middle", fill: "#fff", "font-size": 26, "font-weight": 800 }, g, "0%");
    mk("text", { x: 280, y: 400, "text-anchor": "middle", class: "lbl-s" }, g, "pass every check");
    var flag = mk("text", { x: 280, y: 500, "text-anchor": "middle", fill: "#ff8fc0", "font-size": 15, "font-weight": 700, opacity: 0 }, g, "7,632 items flagged for review");
    vis.s7 = function (p) {
      nodes.forEach(function (n, i) { n.setAttribute("opacity", seg(p, .05 + i * .05, .12 + i * .05)); });
      sides.forEach(function (s, i) { s.setAttribute("stroke-dashoffset", 500 * (1 - ease(seg(p, .15 + i * .07, .3 + i * .07)))); });
      var k = ease(seg(p, .35, .6)), v = .966 * k; arc.setAttribute("stroke-dashoffset", 2 * Math.PI * 62 * (1 - v)); pc.textContent = (v * 100).toFixed(1) + "%";
      flag.setAttribute("opacity", seg(p, .6, .7));
    };
  })();

  /* 08 cost of delay: stacked bar + term sensitivity */
  (function () {
    var g = $("#v8"), parts = [["Interest", 1.82, B], ["Fixed €40 fees", 3.87, V], ["Staff time", .59, G]], sy = 44, x = 80, base = 380, els = [], acc = 0;
    parts.forEach(function (r, i) {
      els.push({ rect: mk("rect", { x: x, y: base, width: 110, height: 0, rx: 4, fill: r[2] }, g), y0: acc, h: r[1] * sy, lab: mk("text", { x: x + 124, y: base - (acc + r[1] / 2) * sy + 5, class: "lbl", opacity: 0 }, g, r[0] + " €" + r[1].toFixed(2) + "M") });
      acc += r[1];
    });
    var tot = mk("text", { x: x + 55, y: base - acc * sy - 14, "text-anchor": "middle", fill: "#ff7ab8", "font-size": 26, "font-weight": 800, opacity: 0, class: "glow-v" }, g, "€6.28M");
    mk("text", { x: x + 55, y: base + 22, "text-anchor": "middle", class: "lbl-s" }, g, "60-day term");
    // sensitivity: claimable interest + fees by term
    var tx = [30, 45, 60, 90], tv = [11.79, 8.87, 5.69, 1.95], gx = function (t) { return 330 + (t - 30) / 60 * 180; }, gy = function (v) { return 500 - v * 6; };
    mk("text", { x: 330, y: 392, class: "lbl-s" }, g, "Claimable €M by payment term");
    mk("line", { x1: 330, x2: 510, y1: 500, y2: 500, stroke: "#2b2548" }, g);
    var d = tx.map(function (t, i) { return (i ? "L" : "M") + gx(t) + "," + gy(tv[i]); }).join(" ");
    var path = mk("path", { d: d, fill: "none", stroke: HOT, "stroke-width": 2.5, "stroke-dasharray": 400, "stroke-dashoffset": 400 }, g);
    var dots = tx.map(function (t, i) { var gg = mk("g", { opacity: 0 }, g); mk("circle", { cx: gx(t), cy: gy(tv[i]), r: 4, fill: HOT }, gg); mk("text", { x: gx(t), y: 518, "text-anchor": "middle", class: "lbl-s", "font-size": 10.5 }, gg, t + "d"); mk("text", { x: gx(t), y: gy(tv[i]) - 9, "text-anchor": "middle", class: "lbl-s", "font-size": 10.5 }, gg, tv[i].toFixed(1)); return gg; });
    vis.s8 = function (p) {
      els.forEach(function (e, i) { var k = ease(seg(p, .1 + i * .1, .25 + i * .1)), h = e.h * k; e.rect.setAttribute("y", base - e.y0 * sy - h); e.rect.setAttribute("height", Math.max(0, h - 2)); e.lab.setAttribute("opacity", k); });
      tot.setAttribute("opacity", seg(p, .42, .5));
      path.setAttribute("stroke-dashoffset", 400 * (1 - ease(seg(p, .55, .75)))); dots.forEach(function (q, i) { q.setAttribute("opacity", seg(p, .55 + i * .05, .62 + i * .05)); });
    };
  })();

  /* 09 recommendation cards */
  (function () {
    var g = $("#v9"), r = ["Pay to due date", "Fix payment blocks", "Right first time", "Review 7,632 flags", "Monitor monthly"], els = [];
    r.forEach(function (s, i) {
      var y = 70 + i * 88, c = mk("g", { opacity: .15 }, g);
      mk("rect", { x: 90, y: y, width: 380, height: 64, rx: 14, fill: "rgba(17,15,31,.95)", stroke: PAL[i % 4], "stroke-width": 2, class: "glow-c" }, c);
      mk("text", { x: 122, y: y + 40, fill: PAL[i % 4], "font-size": 22, "font-weight": 800 }, c, "0" + (i + 1));
      mk("text", { x: 170, y: y + 39, class: "lbl", "font-size": 17 }, c, s);
      els.push(c);
    });
    vis.s9 = function (p) { els.forEach(function (c, i) { var k = seg(p, .08 + i * .1, .18 + i * .1); c.setAttribute("opacity", .15 + .85 * k); c.setAttribute("transform", "translate(" + (1 - k) * 30 + ",0)"); }); };
  })();

  /* 10 pipeline */
  (function () {
    var g = $("#v10"), st = [["BPI 2019 XES · 730 MB", "4TU, checksum verified"], ["Stream parse", "Python, lxml"], ["Event + case tables", "1.59M events · 251k items"], ["Process mining", "graph · variants · checks · costs"], ["CSV results", "in the GitHub repo"], ["Live process map", "JavaScript"]], els = [];
    st.forEach(function (s, i) {
      var y = 50 + i * 82, n = mk("g", { opacity: 0 }, g);
      mk("rect", { x: 110, y: y, width: 340, height: 56, rx: 12, fill: "rgba(17,15,31,.95)", stroke: PAL[i % 4], "stroke-width": 2 }, n);
      mk("text", { x: 280, y: y + 25, "text-anchor": "middle", class: "lbl" }, n, s[0]);
      mk("text", { x: 280, y: y + 43, "text-anchor": "middle", class: "lbl-s", "font-size": 11 }, n, s[1]);
      if (i) mk("line", { x1: 280, y1: y - 24, x2: 280, y2: y - 3, stroke: C, "stroke-width": 2, "marker-end": "url(#ar)" }, n);
      els.push(n);
    });
    vis.s10 = function (p) { els.forEach(function (n, i) { n.setAttribute("opacity", seg(p, .05 + i * .07, .12 + i * .07)); }); };
  })();

  /* ---------- hero: documents flowing through the process ---------- */
  var hero = $("#heroFx"), hctx = hero.getContext("2d"), frags = ["PO", "GR", "INV", "€", "Clear", "3-way", "Block", "Paid", "Thu", "Δ qty", "Δ price", "77 d", "251k", "Match"], chips = [];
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
