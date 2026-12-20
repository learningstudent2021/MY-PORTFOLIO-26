/* Scroll-driven visuals for "The Hidden Economics of AI". Each scene gets p (0 to 1, how far through it you are) and t (seconds). */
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
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  var $ = function (s) { return document.querySelector(s); };
  var revealed = function (sel) { return document.querySelectorAll(sel + ".in").length; };

  var vis = {};

  /* 01 chat bubbles */
  (function () {
    var g = $("#bubbles"), items = ["Understand something unfamiliar", "Work through an idea", "Analyse information", "Write code", "Get a second opinion"], els = [];
    items.forEach(function (txt, i) {
      var w = txt.length * 9.2 + 44, left = i % 2 === 0, x = left ? 40 : 520 - w, y = 70 + i * 86;
      var b = mk("g", { opacity: 0 }, g);
      mk("rect", { x: x, y: y, width: w, height: 52, rx: 18, fill: "rgba(17,15,31,.9)", stroke: PAL[i % 4], "stroke-width": 1.5, class: "glow-c" }, b);
      mk("path", { d: left ? "M" + (x + 18) + " " + (y + 52) + " l-8 14 l20 -14z" : "M" + (x + w - 18) + " " + (y + 52) + " l8 14 l-20 -14z", fill: PAL[i % 4] }, b);
      mk("text", { x: x + 22, y: y + 32, class: "lbl" }, b, txt);
      els.push(b);
    });
    var day = mk("text", { x: 280, y: 530, "text-anchor": "middle", class: "lbl-s", opacity: 0 }, g, "almost every day");
    vis.s1 = function (p) {
      els.forEach(function (b, i) { var k = ease(seg(p, .06 + i * .1, .16 + i * .1)); b.setAttribute("opacity", k); b.setAttribute("transform", "translate(0 " + (1 - k) * 24 + ")"); });
      day.setAttribute("opacity", seg(p, .6, .7));
    };
  })();

  /* 02 rabbit hole */
  (function () {
    var g = $("#hole"), rings = mk("g", {}, g), terms = ["Input tokens", "Output tokens", "Token limits", "Context windows", "API pricing"], tEls = [];
    for (var i = 0; i < 7; i++) {
      var r = 40 + i * 34;
      mk("circle", { cx: 280, cy: 280, r: r, fill: "none", stroke: i % 2 ? C : V, "stroke-opacity": .55 - i * .05, "stroke-width": 1.4, "stroke-dasharray": (6 + i * 3) + " " + (10 + i * 4), class: "spin" + (i % 2 ? " r" : "") }, rings);
    }
    mk("circle", { cx: 280, cy: 280, r: 34, fill: "url(#core)", opacity: .9 }, g);
    terms.forEach(function (t) { tEls.push(mk("text", { class: "lbl", "text-anchor": "middle" }, g, t)); });
    var word = mk("text", { x: 280, y: 292, "text-anchor": "middle", fill: "#fff", "font-size": 34, "font-weight": 800, class: "glow-v" }, g, "Tokens.");
    vis.s2 = function (p, t) {
      var s = .7 + p * 1.5;
      rings.setAttribute("transform", "translate(280 280) scale(" + s + ") translate(-280 -280)");
      rings.setAttribute("opacity", 1 - p * .55);
      tEls.forEach(function (e, i) {
        var a = t * .25 + i * 2 * Math.PI / terms.length, r = 215 - p * 120;
        e.setAttribute("x", 280 + Math.cos(a) * r); e.setAttribute("y", 284 + Math.sin(a) * r * .8);
        e.setAttribute("opacity", 1 - seg(p, .55, .9) * .8);
      });
      word.setAttribute("font-size", 30 + ease(p) * 34);
    };
  })();

  /* 03 tokenizer */
  (function () {
    var g = $("#tokz"), parts = ["More", " important", "ly", ",", " who", " is", " keeping", " track", "?"], chips = [];
    mk("text", { x: 280, y: 86, "text-anchor": "middle", class: "lbl-s" }, g, "One sentence...");
    var x = 0, packed = [], widths = parts.map(function (s) { return s.length * 11.5 + 14; });
    var total = widths.reduce(function (a, b) { return a + b; }, 0);
    x = 280 - total / 2;
    widths.forEach(function (w) { packed.push([x, 130]); x += w; });
    var rows = [[0, 1, 2], [3, 4, 5, 6], [7, 8]], spread = [];
    rows.forEach(function (row, ri) {
      var rw = row.reduce(function (a, i) { return a + widths[i] + 16; }, -16), xx = 280 - rw / 2;
      row.forEach(function (i) { spread[i] = [xx, 230 + ri * 76]; xx += widths[i] + 16; });
    });
    parts.forEach(function (s, i) {
      var c = mk("g", {}, g);
      var r = mk("rect", { width: widths[i], height: 42, rx: 9, fill: "rgba(17,15,31,.9)", stroke: PAL[i % 4], "stroke-width": 1.6 }, c);
      mk("text", { x: 7, y: 28, fill: "#fff", "font-family": "ui-monospace, Menlo, Consolas, monospace", "font-size": 19 }, c, s.replace(/ /g, "\u2423"));
      chips.push({ g: c, r: r });
    });
    var count = mk("text", { x: 280, y: 505, "text-anchor": "middle", fill: "#fff", "font-size": 26, "font-weight": 800 }, g, "");
    mk("text", { x: 280, y: 532, "text-anchor": "middle", class: "lbl-s" }, g, "...becomes tokens (an illustrative split: each model's tokenizer differs)");
    vis.s3 = function (p) {
      var k = ease(seg(p, .15, .55)), shown = 0;
      chips.forEach(function (c, i) {
        var a = packed[i], b = spread[i];
        c.g.setAttribute("transform", "translate(" + (a[0] + (b[0] - a[0]) * k) + " " + (a[1] + (b[1] - a[1]) * k) + ")");
        c.r.setAttribute("stroke-opacity", .15 + .85 * k);
        if (k > i / parts.length) shown++;
      });
      count.textContent = k > .02 ? shown + (shown === 1 ? " token" : " tokens") : "";
    };
  })();

  /* 04 input -> model -> output */
  (function () {
    var g = $("#flow"), parts = [];
    mk("text", { x: 70, y: 120, "text-anchor": "middle", class: "lbl", fill: C }, g, "INPUT");
    mk("text", { x: 280, y: 120, "text-anchor": "middle", class: "lbl" }, g, "MODEL");
    mk("text", { x: 490, y: 120, "text-anchor": "middle", class: "lbl" }, g, "OUTPUT");
    var core = mk("circle", { cx: 280, cy: 250, r: 70, fill: "url(#core)" }, g);
    mk("polygon", { points: hex(280, 250, 52), fill: "none", stroke: "#fff", "stroke-opacity": .6, "stroke-width": 1.5, class: "spin" }, g);
    for (var i = 0; i < 22; i++) parts.push({ side: i % 2, off: Math.random(), y: Math.random() * 70 - 35, el: mk("rect", { width: 16, height: 10, rx: 3, fill: i % 2 ? V : C }, g) });
    mk("text", { x: 60, y: 395, class: "lbl-s" }, g, "Cost per token (illustrative)");
    mk("text", { x: 60, y: 432, class: "lbl", fill: C }, g, "Input");
    mk("rect", { x: 150, y: 418, width: 330, height: 18, rx: 9, fill: "#1c1834" }, g);
    var bi = mk("rect", { x: 150, y: 418, width: 0, height: 18, rx: 9, fill: C }, g);
    mk("text", { x: 60, y: 480, class: "lbl", fill: V }, g, "Output");
    mk("rect", { x: 150, y: 466, width: 330, height: 18, rx: 9, fill: "#1c1834" }, g);
    var bo = mk("rect", { x: 150, y: 466, width: 0, height: 18, rx: 9, fill: V, class: "glow-c" }, g);
    mk("text", { x: 280, y: 530, "text-anchor": "middle", class: "lbl-s" }, g, "In many cases, generating output costs more than processing input.");
    vis.s4 = function (p, t) {
      core.setAttribute("r", 64 + Math.sin(t * 3) * 6);
      parts.forEach(function (q) {
        var f = (t * .22 + q.off) % 1, x;
        if (!q.side) x = 10 + f * 220; else x = 330 + f * 220;
        var y = 250 + q.y * (q.side ? f : 1 - f) - 5;
        q.el.setAttribute("x", x); q.el.setAttribute("y", y);
        q.el.setAttribute("opacity", Math.sin(f * Math.PI) * (q.side ? seg(p, .1, .3) : 1));
      });
      bi.setAttribute("width", 110 * ease(seg(p, .3, .6))); bo.setAttribute("width", 300 * ease(seg(p, .4, .75)));
    };
    function hex(cx, cy, r) { var s = []; for (var i = 0; i < 6; i++) { var a = Math.PI / 3 * i; s.push((cx + r * Math.cos(a)).toFixed(1) + "," + (cy + r * Math.sin(a)).toFixed(1)); } return s.join(" "); }
  })();

  /* 05 two requests */
  (function () {
    var g = $("#stacks"), A = [], Bk = [];
    mk("line", { x1: 40, y1: 452, x2: 520, y2: 452, stroke: INK }, g);
    for (var i = 0; i < 3; i++) A.push(mk("rect", { x: 100, y: 440 - i * 12, width: 110, height: 10, rx: 3, fill: C }, g));
    for (var j = 0; j < 34; j++) Bk.push(mk("rect", { x: 350, y: 440 - j * 12, width: 110, height: 10, rx: 3, fill: j > 26 ? HOT : j > 14 ? V : B, opacity: 0 }, g));
    var n = mk("text", { x: 405, y: 0, "text-anchor": "middle", fill: "#fff", "font-size": 20, "font-weight": 800 }, g, "");
    [["Summarise a", "short paragraph", 155], ["Analyse a 100-page report,", "compare datasets, recommend", 405]].forEach(function (l) {
      mk("text", { x: l[2], y: 480, "text-anchor": "middle", class: "lbl-s" }, g, l[0]);
      mk("text", { x: l[2], y: 498, "text-anchor": "middle", class: "lbl-s" }, g, l[1]);
      mk("text", { x: l[2], y: 532, "text-anchor": "middle", class: "lbl", fill: C }, g, "= 1 request");
    });
    vis.s5 = function (p) {
      var k = Math.round(ease(seg(p, .2, .7)) * Bk.length);
      Bk.forEach(function (b, i) { b.setAttribute("opacity", i < k ? 1 : 0); });
      n.setAttribute("y", 425 - Math.max(k, 1) * 12); n.textContent = k ? "×" + Math.max(1, Math.round(k / 3 * 10) / 10).toFixed(0) : "";
    };
  })();

  /* 06 small business */
  (function () {
    var g = $("#biz"), depts = ["Customer support", "Marketing content", "Internal reporting", "Document processing", "Sales analysis"], nodes = [];
    var cx = 280, cy = 230;
    depts.forEach(function (d, i) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / 5, x = cx + Math.cos(a) * 185, y = cy + Math.sin(a) * 165;
      var line = mk("line", { x1: cx, y1: cy, x2: x, y2: y, stroke: PAL[i % 4], "stroke-width": 1.5, opacity: .1 }, g);
      var dot = mk("circle", { r: 4, fill: "#fff", opacity: 0 }, g);
      var node = mk("g", { opacity: .25 }, g);
      mk("circle", { cx: x, cy: y, r: 30, fill: "rgba(17,15,31,.95)", stroke: PAL[i % 4], "stroke-width": 2, class: "glow-c" }, node);
      mk("text", { x: x, y: y + 52, "text-anchor": "middle", class: "lbl-s" }, node, d);
      mk("text", { x: x, y: y + 6, "text-anchor": "middle", fill: PAL[i % 4], "font-size": 18, "font-weight": 800 }, node, String(i + 1));
      nodes.push({ line: line, dot: dot, node: node, x: x, y: y });
    });
    mk("circle", { cx: cx, cy: cy, r: 48, fill: "url(#core)" }, g);
    mk("text", { x: cx, y: cy - 4, "text-anchor": "middle", fill: "#fff", "font-size": 13, "font-weight": 700 }, g, "Small");
    mk("text", { x: cx, y: cy + 13, "text-anchor": "middle", fill: "#fff", "font-size": 13, "font-weight": 700 }, g, "business");
    mk("text", { x: 70, y: 500, class: "lbl-s" }, g, "Monthly AI bill");
    mk("rect", { x: 180, y: 488, width: 300, height: 16, rx: 8, fill: "#1c1834" }, g);
    var bill = mk("rect", { x: 180, y: 488, width: 20, height: 16, rx: 8, fill: C }, g);
    var why = mk("text", { x: 280, y: 540, "text-anchor": "middle", class: "lbl", fill: HOT, opacity: 0 }, g, "...but what is driving it?");
    vis.s6 = function (p, t) {
      var on = 0;
      nodes.forEach(function (n, i) {
        var k = seg(p, .15 + i * .1, .22 + i * .1); if (k > .5) on++;
        n.node.setAttribute("opacity", .25 + .75 * k); n.line.setAttribute("opacity", .1 + .8 * k);
        var f = (t * .6 + i * .2) % 1;
        n.dot.setAttribute("cx", cx + (n.x - cx) * f); n.dot.setAttribute("cy", cy + (n.y - cy) * f); n.dot.setAttribute("opacity", k);
      });
      var w = 20 + ease(seg(p, .12, .7)) * 280;
      bill.setAttribute("width", w); bill.setAttribute("fill", w > 220 ? HOT : w > 120 ? V : C);
      why.setAttribute("opacity", seg(p, .72, .82));
    };
  })();

  /* 07 how much vs why */
  (function () {
    var g = $("#why");
    var hm = mk("text", { x: 280, y: 230, "text-anchor": "middle", fill: "#fff", "font-size": 64, "font-weight": 800 }, g, "How much?");
    var words = [["Why?", 330, V], ["Where?", 400, C], ["Worth it?", 470, G]].map(function (w) {
      return mk("text", { x: 280, y: w[1], "text-anchor": "middle", fill: w[2], "font-size": 48, "font-weight": 800, class: "glow-v", opacity: 0 }, g, w[0]);
    });
    vis.s7 = function (p) {
      var k = seg(p, .3, .6);
      hm.setAttribute("opacity", 1 - k * .75); hm.setAttribute("font-size", 64 - k * 22); hm.setAttribute("y", 230 - k * 60);
      words.forEach(function (w, i) { var q = ease(seg(p, .35 + i * .08, .5 + i * .08)); w.setAttribute("opacity", q); w.setAttribute("transform", "translate(0 " + (1 - q) * 30 + ")"); });
    };
  })();

  /* 08 six question cards */
  (function () {
    var g = $("#cards"), labels = ["How many?", "Which workflows?", "Right model?", "Unnecessary info?", "Reusable?", "Worth it?"], cards = [];
    labels.forEach(function (l, i) {
      var x = 70 + (i % 2) * 220, y = 60 + Math.floor(i / 2) * 150;
      var c = mk("g", {}, g);
      var r = mk("rect", { x: x, y: y, width: 200, height: 120, rx: 16, fill: "rgba(17,15,31,.95)", stroke: INK, "stroke-width": 1.5 }, c);
      var q = mk("text", { x: x + 100, y: y + 76, "text-anchor": "middle", fill: INK, "font-size": 48, "font-weight": 800 }, c, "?");
      var t = mk("text", { x: x + 100, y: y + 68, "text-anchor": "middle", fill: "#fff", "font-size": 19, "font-weight": 700, opacity: 0 }, c, l);
      cards.push({ c: c, r: r, q: q, t: t, cx: x + 100, col: PAL[i % 4] });
    });
    vis.s8 = function (p) {
      cards.forEach(function (k, i) {
        var f = seg(p, .3 + i * .07, .36 + i * .07), sx = Math.abs(Math.cos(f * Math.PI)), back = f > .5;
        k.c.setAttribute("transform", "translate(" + k.cx + " 0) scale(" + Math.max(sx, .02) + " 1) translate(" + -k.cx + " 0)");
        k.q.setAttribute("opacity", back ? 0 : 1); k.t.setAttribute("opacity", back ? 1 : 0);
        k.r.setAttribute("stroke", back ? k.col : INK); k.r.setAttribute("class", back ? "glow-c" : "");
      });
    };
  })();

  /* 09 meter + balance */
  (function () {
    var g = $("#meter");
    mk("circle", { cx: 280, cy: 150, r: 100, fill: "rgba(17,15,31,.95)", stroke: C, "stroke-width": 2, class: "glow-c" }, g);
    for (var i = 0; i <= 10; i++) { var a = Math.PI * (.8 + i * .14); mk("line", { x1: 280 + Math.cos(a) * 80, y1: 150 + Math.sin(a) * 80, x2: 280 + Math.cos(a) * 92, y2: 150 + Math.sin(a) * 92, stroke: INK, "stroke-width": 2 }, g); }
    var needle = mk("line", { x1: 280, y1: 150, x2: 280, y2: 80, stroke: "#fff", "stroke-width": 3, "stroke-linecap": "round" }, g);
    mk("circle", { cx: 280, cy: 150, r: 6, fill: "#fff" }, g);
    var digits = mk("text", { x: 280, y: 205, "text-anchor": "middle", fill: C, "font-family": "ui-monospace, Menlo, monospace", "font-size": 17 }, g, "");
    mk("text", { x: 280, y: 280, "text-anchor": "middle", class: "lbl-s" }, g, "Not the fewest tokens: the best outcome for the tokens used");
    mk("polygon", { points: "280,420 262,470 298,470", fill: INK }, g);
    var beam = mk("g", {}, g);
    mk("line", { x1: 120, y1: 420, x2: 440, y2: 420, stroke: "#fff", "stroke-width": 4, "stroke-linecap": "round" }, beam);
    var pans = [[120, "Tokens used", C], [440, "Outcome", V]].map(function (d) {
      var pg = mk("g", {}, beam);
      mk("line", { x1: d[0], y1: 420, x2: d[0], y2: 455, stroke: INK }, pg);
      mk("path", { d: "M" + (d[0] - 55) + " 455 h110 a55 22 0 0 1 -110 0z", fill: "rgba(17,15,31,.95)", stroke: d[2], "stroke-width": 2 }, pg);
      mk("text", { x: d[0], y: 505, "text-anchor": "middle", class: "lbl", fill: d[2] }, pg, d[1]);
      return pg;
    });
    vis.s9 = function (p, t) {
      var a = -110 + ((t * 18) % 220);
      needle.setAttribute("transform", "rotate(" + (reduce ? 20 : Math.sin(t * .8) * 60 + 10) + " 280 150)");
      digits.textContent = String(Math.floor(1048576 + t * 3137)).padStart(8, "0");
      var tilt = -12 + ease(seg(p, .4, .85)) * 24;
      beam.setAttribute("transform", "rotate(" + tilt + " 280 420)");
      pans.forEach(function (pg, i) { var x = i ? 440 : 120; pg.setAttribute("transform", "rotate(" + -tilt + " " + x + " 420)"); });
    };
  })();

  /* 10 nested rings, zooming out */
  (function () {
    var g = $("#rings"), world = mk("g", {}, g), radii = [52, 112, 178, 250], labels = ["Individuals", "Students & researchers", "Small & medium businesses", "Large corporations"], counts = [1, 9, 26, 90], ringEls = [], cur = 2.6;
    radii.slice().reverse().forEach(function (r, ri) {
      var i = 3 - ri;
      ringEls[i] = mk("circle", { cx: 280, cy: 280, r: r, fill: i === 0 ? "rgba(157,107,255,.08)" : "none", stroke: PAL[i], "stroke-width": 1.5, "stroke-opacity": .35 }, world);
    });
    var seed = 7, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    radii.forEach(function (r, i) {
      var inner = i ? radii[i - 1] + 8 : 0;
      for (var k = 0; k < counts[i]; k++) {
        var a = rnd() * Math.PI * 2, rr = i ? inner + rnd() * (r - inner - 10) : 0;
        mk("circle", { cx: 280 + Math.cos(a) * rr, cy: 280 + Math.sin(a) * rr, r: i ? 3 : 7, fill: PAL[i], opacity: .8 }, world);
      }
      mk("text", { x: 280, y: 280 - r - 8, "text-anchor": "middle", class: "lbl", fill: PAL[i], "font-size": 14 }, world, labels[i]);
    });
    var heads = document.querySelectorAll("#s10 h3[data-ring]");
    vis.s10 = function (p) {
      var k = -1, mid = window.innerHeight * .55;
      heads.forEach(function (h, i) { if (h.getBoundingClientRect().top < mid) k = i; });
      var target = [2.4, 1.6, 1.22, 1][Math.max(0, k)];
      if (k < 0) target = 1;
      cur += (target - cur) * (reduce ? 1 : .08);
      world.setAttribute("transform", "translate(280 280) scale(" + cur.toFixed(3) + ") translate(-280 -280)");
      ringEls.forEach(function (r, i) { r.setAttribute("stroke-opacity", i === k ? 1 : .3); r.setAttribute("stroke-width", i === k ? 2.5 / cur : 1.5 / cur); r.setAttribute("class", i === k ? "glow-c" : ""); });
    };
  })();

  /* 11 dashboard */
  (function () {
    var g = $("#dash"), names = ["Monitor", "Control", "Optimise", "Reduce", "Allocate", "Return"], panels = [];
    mk("rect", { x: 30, y: 40, width: 500, height: 330, rx: 16, fill: "rgba(14,12,28,.95)", stroke: "#2b2548", "stroke-width": 1.5 }, g);
    mk("rect", { x: 30, y: 40, width: 500, height: 36, rx: 16, fill: "#17142c" }, g);
    [V, C, G].forEach(function (c, i) { mk("circle", { cx: 54 + i * 18, cy: 58, r: 5, fill: c }, g); });
    mk("text", { x: 280, y: 63, "text-anchor": "middle", class: "lbl-s" }, g, "token management platform");
    names.forEach(function (n, i) {
      var x = 48 + (i % 3) * 160, y = 92 + Math.floor(i / 3) * 136, pg = mk("g", { opacity: .2 }, g);
      mk("rect", { x: x, y: y, width: 146, height: 120, rx: 10, fill: "#110f1f", stroke: PAL[i % 4], "stroke-width": 1.5 }, pg);
      mk("text", { x: x + 12, y: y + 24, class: "lbl", "font-size": 14 }, pg, (i + 1) + "  " + n);
      for (var k = 0; k < 6; k++) { var h = 12 + ((i * 7 + k * 13) % 40); mk("rect", { x: x + 14 + k * 21, y: y + 106 - h, width: 13, height: h, rx: 2, fill: PAL[i % 4], opacity: .75 }, pg); }
      panels.push(pg);
    });
    var card = mk("g", {}, g), front = mk("g", {}, card), back = mk("g", { opacity: 0 }, card);
    mk("rect", { x: 90, y: 400, width: 380, height: 110, rx: 16, fill: "rgba(17,15,31,.95)", stroke: INK, "stroke-width": 1.5 }, front);
    mk("text", { x: 280, y: 458, "text-anchor": "middle", fill: "#fff", "font-size": 34, "font-weight": 800 }, front, "10,000,000 tokens");
    mk("text", { x: 280, y: 488, "text-anchor": "middle", class: "lbl-s" }, front, "...on its own, says very little");
    mk("rect", { x: 90, y: 400, width: 380, height: 110, rx: 16, fill: "rgba(17,15,31,.95)", stroke: G, "stroke-width": 2, class: "glow-c" }, back);
    mk("text", { x: 280, y: 450, "text-anchor": "middle", fill: G, "font-size": 26, "font-weight": 800 }, back, "5,000 enquiries processed");
    mk("text", { x: 280, y: 482, "text-anchor": "middle", class: "lbl-s" }, back, "less manual work · faster responses");
    var flipP = document.querySelector("#s11 [data-flip]");
    var flip = 0;
    vis.s11 = function () {
      var lit = revealed("#s11 .caps li");
      panels.forEach(function (pg, i) { pg.setAttribute("opacity", i < lit ? 1 : .2); });
      var target = flipP && flipP.nextElementSibling.classList.contains("in") ? 1 : 0;
      flip += (target - flip) * (reduce ? 1 : .1);
      var sx = Math.abs(Math.cos(flip * Math.PI));
      card.setAttribute("transform", "translate(280 0) scale(" + Math.max(sx, .02) + " 1) translate(-280 0)");
      front.setAttribute("opacity", flip < .5 ? 1 : 0); back.setAttribute("opacity", flip >= .5 ? 1 : 0);
    };
  })();

  /* 12 agent loop */
  (function () {
    var g = $("#loop"), steps = ["Retrieve", "Analyse", "Use tools", "Report", "Review", "Repeat"], cx = 280, cy = 255, R = 170, nodes = [];
    mk("circle", { cx: cx, cy: cy, r: R, fill: "none", stroke: "#2b2548", "stroke-width": 2, "stroke-dasharray": "4 8" }, g);
    steps.forEach(function (s, i) {
      var a = -Math.PI / 2 + i * Math.PI / 3, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
      var c = mk("circle", { cx: x, cy: y, r: 30, fill: "rgba(17,15,31,.95)", stroke: PAL[i % 4], "stroke-width": 2 }, g);
      mk("text", { x: x, y: y + 4, "text-anchor": "middle", fill: "#fff", "font-size": 12, "font-weight": 700 }, g, s);
      nodes.push(c);
    });
    var dot = mk("circle", { r: 9, fill: "#fff", class: "glow-v" }, g);
    mk("text", { x: cx, y: cy - 16, "text-anchor": "middle", class: "lbl-s" }, g, "tokens used");
    var tok = mk("text", { x: cx, y: cy + 18, "text-anchor": "middle", fill: "#fff", "font-size": 30, "font-weight": 800, "font-variant-numeric": "tabular-nums" }, g, "0");
    var laps = mk("text", { x: cx, y: cy + 44, "text-anchor": "middle", class: "lbl-s" }, g, "");
    var tags = [["AI FinOps", 170], ["TokenOps", 390]].map(function (d) { return mk("text", { x: d[1], y: 500, "text-anchor": "middle", fill: C, "font-size": 22, "font-weight": 800, class: "glow-c", opacity: 0 }, g, d[0]); });
    vis.s12 = function (p, t) {
      var pos = reduce ? p * 18 : t * .9 + p * 6, a = -Math.PI / 2 + pos * Math.PI / 3, step = Math.floor(pos) % 6;
      dot.setAttribute("cx", cx + Math.cos(a) * R); dot.setAttribute("cy", cy + Math.sin(a) * R);
      nodes.forEach(function (n, i) { n.setAttribute("class", i === step ? "glow-c" : ""); n.setAttribute("stroke-width", i === step ? 4 : 2); });
      var n = Math.floor(pos);
      tok.textContent = (n * 1850 + Math.floor((n * n) % 997) * 7).toLocaleString("en-GB");
      laps.textContent = "lap " + (Math.floor(n / 6) + 1);
      tags.forEach(function (e, i) { e.setAttribute("opacity", seg(p, .75 + i * .05, .85 + i * .05)); });
    };
  })();

  /* 13 question cloud */
  (function () {
    var g = $("#qcloud"), qs = ["A standard platform feature?", "Cross-provider monitoring?", "Token budgets per team?", "Productivity per token?", "A skill employers want?"], els = [];
    mk("text", { x: 280, y: 330, "text-anchor": "middle", fill: V, "font-size": 220, "font-weight": 800, opacity: .25, class: "glow-v" }, g, "?");
    qs.forEach(function (q, i) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / 5, w = q.length * 8.4 + 28;
      var e = mk("g", { opacity: 0 }, g);
      mk("rect", { x: -w / 2, y: -20, width: w, height: 40, rx: 20, fill: "rgba(17,15,31,.95)", stroke: PAL[i % 4], "stroke-width": 1.5 }, e);
      mk("text", { x: 0, y: 5, "text-anchor": "middle", class: "lbl", "font-size": 14 }, e, q);
      els.push({ e: e, a: a, w: w });
    });
    vis.s13 = function (p, t) {
      els.forEach(function (o, i) {
        var r = 195 + Math.sin(t * .5 + i) * 10, x = 280 + Math.cos(o.a + t * .05) * r * .82, y = 280 + Math.sin(o.a + t * .05) * r;
        x = clamp(x, o.w / 2 + 4, 556 - o.w / 2);
        o.e.setAttribute("transform", "translate(" + x + " " + y + ")");
        o.e.setAttribute("opacity", seg(p, .15 + i * .09, .25 + i * .09));
      });
    };
  })();

  /* 14 four lanes */
  (function () {
    var g = $("#lanes"), rows = [["Individuals", "more conscious of usage"], ["Students", "better use of limited resources"], ["Small businesses", "control an emerging expense"], ["Large organisations", "a new layer of oversight"]], els = [];
    rows.forEach(function (r, i) {
      var y = 90 + i * 115, e = mk("g", { opacity: .2 }, g);
      mk("circle", { cx: 60, cy: y, r: 22, fill: "rgba(17,15,31,.95)", stroke: PAL[i], "stroke-width": 2, class: "glow-c" }, e);
      mk("text", { x: 60, y: y + 6, "text-anchor": "middle", fill: PAL[i], "font-size": 17, "font-weight": 800 }, e, String(i + 1));
      mk("text", { x: 100, y: y - 6, class: "lbl" }, e, r[0]);
      mk("text", { x: 100, y: y + 18, class: "lbl-s", "font-size": 14 }, e, r[1]);
      var bar = mk("rect", { x: 100, y: y + 30, width: 0, height: 4, rx: 2, fill: PAL[i] }, e);
      els.push({ e: e, bar: bar });
    });
    vis.s14 = function () {
      els.forEach(function (o, i) {
        var on = document.querySelector('#s14 [data-lane="' + i + '"]').classList.contains("in");
        o.e.setAttribute("opacity", on ? 1 : .2); o.bar.setAttribute("width", on ? 420 : 0);
      });
    };
  })();

  /* ---------- hero: streaming token chips ---------- */
  var hero = $("#heroFx"), hctx = hero.getContext("2d"), frags = ["tok", "en", "s", " the", " cost", "ing", "AI", "?", " input", " output", " who", " track", ".", " model", "ise"], chips = [];
  function sizeHero() { var r = hero.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); hero.width = r.width * d; hero.height = r.height * d; hctx.setTransform(d, 0, 0, d, 0, 0); hero.w = r.width; hero.h = r.height; }
  sizeHero();
  for (var i = 0; i < 60; i++) chips.push({ x: Math.random() * hero.w, y: Math.random() * hero.h, z: Math.random() * .8 + .2, s: frags[i % frags.length], c: PAL[i % 4] });
  function drawHero(t) {
    hctx.clearRect(0, 0, hero.w, hero.h);
    chips.forEach(function (k) {
      if (!reduce) k.x -= k.z * 0.9; if (k.x < -80) { k.x = hero.w + 20; k.y = Math.random() * hero.h; }
      hctx.globalAlpha = .12 + k.z * .35;
      hctx.font = (11 + k.z * 12) + "px ui-monospace, Menlo, Consolas, monospace";
      var w = hctx.measureText(k.s).width + 14, h = 10 + k.z * 16;
      hctx.strokeStyle = k.c; hctx.lineWidth = 1;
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
      var p = clamp((vh * .5 - r.top) / r.height);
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
