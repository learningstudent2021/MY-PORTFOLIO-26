/* Motion graphics for the portfolio.
   - <canvas data-fx="landscape">  : animated "live data" scene (home page)
   - <canvas data-fx="sides" data-variant="charts|network"> : fixed side graphics
   - [data-count] : count-up numbers
   - .reveal : fade-up on scroll
   Respects prefers-reduced-motion (draws one still frame). */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DPR = Math.min(window.devicePixelRatio || 1, 2);

  function isDark() {
    var t = document.documentElement.getAttribute("data-theme");
    if (t) return t === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function palette() {
    var cs = getComputedStyle(document.documentElement);
    var fx = cs.getPropertyValue("--fx-1").trim();
    if (fx) {
      return { ink: cs.getPropertyValue("--fx-ink").trim(), c: [fx, cs.getPropertyValue("--fx-2").trim(), cs.getPropertyValue("--fx-3").trim(), cs.getPropertyValue("--fx-ink").trim()],
        grid: cs.getPropertyValue("--fx-grid").trim(), label: cs.getPropertyValue("--text").trim(), bg: cs.getPropertyValue("--fx-bg").trim() };
    }
    return isDark()
      ? { ink: "#8fb3e0", c: ["#338ced", "#00a888", "#9887ef", "#8fb3e0"], grid: "rgba(143,179,224,0.10)", label: "#e6e9ef", bg: "#0f1419" }
      : { ink: "#1f3a5f", c: ["#338ced", "#00a888", "#9887ef", "#1f3a5f"], grid: "rgba(31,58,95,0.08)", label: "#1f3a5f", bg: "#ffffff" };
  }
  function rgba(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  }
  function rand(seed) {
    return function () {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
  }

  /* Smooth pseudo-random signal: sum of sines with different speeds. */
  function signal(x, k) {
    return (
      Math.sin(x * 0.011 + k) * 0.45 +
      Math.sin(x * 0.027 + k * 2.3) * 0.25 +
      Math.sin(x * 0.061 + k * 4.1) * 0.12 +
      Math.sin(x * 0.0043 + k * 0.7) * 0.35
    );
  }

  function fit(canvas) {
    var r = canvas.getBoundingClientRect();
    canvas.width = Math.round(r.width * DPR);
    canvas.height = Math.round(r.height * DPR);
    var ctx = canvas.getContext("2d");
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    return { ctx: ctx, w: r.width, h: r.height };
  }

  /* ---------------- Landscape (home) ---------------- */
  function landscape(canvas) {
    var S, nodes = [], mouse = { x: -999, y: -999 }, t = 0, visible = true;
    var R = rand(7);

    function setup() {
      S = fit(canvas);
      var count = Math.round(Math.min(90, S.w / 16));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({ x: R() * S.w, y: R() * S.h * 0.55, vx: (R() - 0.5) * 0.35, vy: (R() - 0.5) * 0.25, r: 1.2 + R() * 2.2 });
      }
    }

    canvas.addEventListener("pointermove", function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    canvas.addEventListener("pointerleave", function () { mouse.x = mouse.y = -999; });

    function draw() {
      var ctx = S.ctx, w = S.w, h = S.h, P = palette();
      ctx.clearRect(0, 0, w, h);
      var shift = t * 0.6;

      // scrolling grid
      ctx.strokeStyle = P.grid; ctx.lineWidth = 1;
      var gs = 48, off = shift % gs;
      for (var gx = -off; gx < w; gx += gs) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }
      for (var gy = h; gy > 0; gy -= gs) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }

      // bars along the baseline
      var bw = 14, gap = 10, step = bw + gap, boff = shift % step, base = h - 2;
      for (var bx = -boff, i = Math.floor(shift / step); bx < w; bx += step, i++) {
        var bh = (0.18 + 0.16 * (signal(i * 37, 1.7) + 1)) * h * 0.55;
        bh *= 0.85 + 0.15 * Math.sin(t * 0.03 + i);
        var g = ctx.createLinearGradient(0, base - bh, 0, base);
        g.addColorStop(0, rgba(P.c[0], 0.22)); g.addColorStop(1, rgba(P.c[0], 0.03));
        ctx.fillStyle = g;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(bx, base - bh, bw, bh, [4, 4, 0, 0]); else ctx.rect(bx, base - bh, bw, bh);
        ctx.fill();
      }

      // data lines
      var lines = [
        { k: 0.0, amp: 0.16, mid: 0.52, col: P.c[0], area: true, lw: 2.5 },
        { k: 2.1, amp: 0.12, mid: 0.62, col: P.c[1], area: false, lw: 2 },
        { k: 4.4, amp: 0.10, mid: 0.72, col: P.c[2], area: false, lw: 2 }
      ];
      var cursorX = w * (0.5 + 0.38 * Math.sin(t * 0.004));
      var hits = [];
      lines.forEach(function (L) {
        ctx.beginPath();
        var first = true, yAtCursor = 0;
        for (var x = 0; x <= w + 4; x += 4) {
          var y = h * L.mid - signal(x + shift * 1.6, L.k) * h * L.amp;
          if (first) { ctx.moveTo(x, y); first = false; } else ctx.lineTo(x, y);
          if (Math.abs(x - cursorX) < 2) yAtCursor = y;
        }
        if (!yAtCursor) yAtCursor = h * L.mid - signal(cursorX + shift * 1.6, L.k) * h * L.amp;
        if (L.area) {
          ctx.save();
          ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
          var ag = ctx.createLinearGradient(0, h * 0.3, 0, h);
          ag.addColorStop(0, rgba(L.col, 0.18)); ag.addColorStop(1, rgba(L.col, 0));
          ctx.fillStyle = ag; ctx.fill();
          ctx.restore();
          ctx.beginPath(); first = true;
          for (x = 0; x <= w + 4; x += 4) {
            y = h * L.mid - signal(x + shift * 1.6, L.k) * h * L.amp;
            if (first) { ctx.moveTo(x, y); first = false; } else ctx.lineTo(x, y);
          }
        }
        ctx.strokeStyle = rgba(L.col, 0.85); ctx.lineWidth = L.lw; ctx.lineJoin = "round";
        ctx.stroke();
        hits.push({ y: yAtCursor, col: L.col });
      });

      // crosshair with readouts
      ctx.strokeStyle = rgba(P.ink, 0.25); ctx.setLineDash([4, 4]); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cursorX, h * 0.25); ctx.lineTo(cursorX, h); ctx.stroke(); ctx.setLineDash([]);
      hits.sort(function (a, b) { return a.y - b.y; });
      var lastLy = -999;
      hits.forEach(function (p) {
        ctx.fillStyle = P.bg; ctx.beginPath(); ctx.arc(cursorX, p.y, 6, 0, 7); ctx.fill();
        ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(cursorX, p.y, 4, 0, 7); ctx.fill();
        var val = (100 + (h * 0.6 - p.y) * 0.9).toFixed(1);
        ctx.font = "600 12px system-ui, sans-serif";
        var label = val + "k", tw = ctx.measureText(label).width;
        var lx = cursorX + 12, ly = Math.max(p.y - 9, lastLy + 22); lastLy = ly;
        if (lx + tw + 12 > w) lx = cursorX - tw - 24;
        ctx.fillStyle = rgba(P.bg, 0.9);
        ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(lx, ly, tw + 12, 18, 9); else ctx.rect(lx, ly, tw + 12, 18); ctx.fill();
        ctx.strokeStyle = rgba(p.col, 0.6); ctx.stroke();
        ctx.fillStyle = P.label; ctx.fillText(label, lx + 6, ly + 13);
      });

      // particle network (upper half)
      for (var a = 0; a < nodes.length; a++) {
        var n = nodes[a];
        if (!reduce) {
          var dx = mouse.x - n.x, dy = mouse.y - n.y, d2 = dx * dx + dy * dy;
          if (d2 < 22000) { n.vx += dx * 0.00004; n.vy += dy * 0.00004; }
          n.x += n.vx; n.y += n.vy;
          n.vx *= 0.995; n.vy *= 0.995;
          if (Math.abs(n.vx) < 0.05) n.vx += (R() - 0.5) * 0.05;
          if (n.x < 0) n.x += w; if (n.x > w) n.x -= w;
          if (n.y < 0 || n.y > h * 0.6) n.vy *= -1;
        }
        for (var b = a + 1; b < nodes.length; b++) {
          var m = nodes[b], ex = n.x - m.x, ey = n.y - m.y, d = ex * ex + ey * ey;
          if (d < 12000) {
            ctx.strokeStyle = rgba(P.ink, 0.14 * (1 - d / 12000));
            ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(m.x, m.y); ctx.stroke();
          }
        }
        var md = (mouse.x - n.x) * (mouse.x - n.x) + (mouse.y - n.y) * (mouse.y - n.y);
        if (md < 22000) {
          ctx.strokeStyle = rgba(P.c[0], 0.35 * (1 - md / 22000));
          ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = rgba(P.ink, 0.45);
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 7); ctx.fill();
      }

      // fade edges into the page (erase, so any background shows through)
      ctx.save(); ctx.globalCompositeOperation = "destination-out";
      var fl = ctx.createLinearGradient(0, 0, w, 0);
      fl.addColorStop(0, "rgba(0,0,0,1)"); fl.addColorStop(0.06, "rgba(0,0,0,0)");
      fl.addColorStop(0.94, "rgba(0,0,0,0)"); fl.addColorStop(1, "rgba(0,0,0,1)");
      ctx.fillStyle = fl; ctx.fillRect(0, 0, w, h);
      var ft = ctx.createLinearGradient(0, 0, 0, h);
      ft.addColorStop(0, "rgba(0,0,0,1)"); ft.addColorStop(0.18, "rgba(0,0,0,0)");
      ctx.fillStyle = ft; ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    function loop() {
      if (visible) { t++; draw(); }
      requestAnimationFrame(loop);
    }
    setup(); draw();
    window.addEventListener("resize", function () { setup(); draw(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(canvas);
    }
    if (reduce) { t = 400; draw(); } else loop();
  }

  /* ---------------- Side graphics (projects / about) ---------------- */
  function sides(canvas, variant) {
    var S, items = [], t = 0, mouse = { x: -999, y: -999 };
    var R = rand(variant === "network" ? 31 : 13);
    var MAIN = 760, PAD = 40;

    function zones() {
      var mainEl = document.querySelector("main");
      var cw = Math.min(mainEl ? mainEl.getBoundingClientRect().width : MAIN, S.w);
      var left = (S.w - cw) / 2 - PAD;
      return { lw: Math.max(0, left), rx: S.w - Math.max(0, left) };
    }

    function make(z, side) {
      var kinds = variant === "network" ? ["ring", "node", "node", "orbit", "spark"] : ["bars", "spark", "donut", "bars", "dot", "spark"];
      var x0 = side === 0 ? 0 : z.rx, wz = z.lw;
      return {
        side: side,
        kind: kinds[Math.floor(R() * kinds.length)],
        x: x0 + 20 + R() * Math.max(10, wz - 40),
        y: R() * S.h,
        s: 0.7 + R() * 0.9,
        sp: 0.15 + R() * 0.35,
        ph: R() * 6.28,
        rot: (R() - 0.5) * 0.4,
        col: R() < 0.5 ? 0 : R() < 0.5 ? 1 : 2,
        depth: 0.3 + R() * 0.7
      };
    }

    function setup() {
      S = fit(canvas);
      var z = zones();
      items = [];
      if (z.lw < 90) return;
      var per = Math.round(Math.min(24, (S.h * z.lw) / 10500));
      for (var i = 0; i < per; i++) { items.push(make(z, 0)); items.push(make(z, 1)); }
    }

    window.addEventListener("pointermove", function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });

    function glyph(ctx, it, P) {
      var col = P.c[it.col], a = 0.18 + 0.3 * it.depth, s = it.s * 26;
      ctx.save();
      ctx.translate(it.dx, it.dy);
      ctx.rotate(it.rot * Math.sin(t * 0.004 + it.ph));
      ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.lineJoin = "round";
      switch (it.kind) {
        case "bars":
          for (var i = 0; i < 4; i++) {
            var bh = s * (0.5 + 0.5 * Math.abs(Math.sin(t * 0.02 + it.ph + i * 0.9)));
            ctx.fillStyle = rgba(col, a);
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(i * s * 0.32 - s * 0.6, s * 0.5 - bh, s * 0.22, bh, [3, 3, 0, 0]); else ctx.rect(i * s * 0.32 - s * 0.6, s * 0.5 - bh, s * 0.22, bh);
            ctx.fill();
          }
          ctx.strokeStyle = rgba(P.ink, a * 0.8);
          ctx.beginPath(); ctx.moveTo(-s * 0.7, s * 0.5); ctx.lineTo(s * 0.7, s * 0.5); ctx.stroke();
          break;
        case "spark":
          // sharp zig-zag, each segment in a different colour
          var pts = [], nseg = 6;
          for (var k = 0; k <= nseg; k++) {
            var up = k % 2 ? -1 : 1;
            var amp = 0.25 + 0.75 * Math.abs(Math.sin(t * 0.015 + it.ph + k * 1.3));
            pts.push([-s + (k / nseg) * s * 2, up * amp * s * 0.42]);
          }
          ctx.lineJoin = "miter"; ctx.lineCap = "butt"; ctx.lineWidth = 2.2;
          for (var q = 0; q < nseg; q++) {
            ctx.strokeStyle = rgba(P.c[(it.col + q) % 3], a + 0.2);
            ctx.beginPath(); ctx.moveTo(pts[q][0], pts[q][1]); ctx.lineTo(pts[q + 1][0], pts[q + 1][1]); ctx.stroke();
          }
          break;
        case "donut":
          var f = 0.35 + 0.3 * (Math.sin(t * 0.01 + it.ph) + 1) / 2;
          ctx.lineWidth = s * 0.18;
          ctx.strokeStyle = rgba(P.ink, a * 0.35);
          ctx.beginPath(); ctx.arc(0, 0, s * 0.55, 0, 6.283); ctx.stroke();
          ctx.strokeStyle = rgba(col, a + 0.1);
          ctx.beginPath(); ctx.arc(0, 0, s * 0.55, -1.57, -1.57 + 6.283 * f); ctx.stroke();
          break;
        case "dot":
          ctx.fillStyle = rgba(col, a);
          ctx.beginPath(); ctx.arc(0, 0, s * 0.15, 0, 7); ctx.fill();
          break;
        case "ring":
          ctx.strokeStyle = rgba(col, a);
          ctx.beginPath(); ctx.arc(0, 0, s * (0.4 + 0.1 * Math.sin(t * 0.02 + it.ph)), 0, 6.283); ctx.stroke();
          break;
        case "orbit":
          ctx.strokeStyle = rgba(P.ink, a * 0.5);
          ctx.beginPath(); ctx.ellipse(0, 0, s * 0.8, s * 0.35, 0, 0, 6.283); ctx.stroke();
          var ang = t * 0.02 + it.ph;
          ctx.fillStyle = rgba(col, a + 0.3);
          ctx.beginPath(); ctx.arc(Math.cos(ang) * s * 0.8, Math.sin(ang) * s * 0.35, 3.5, 0, 7); ctx.fill();
          break;
        default: // node
          ctx.fillStyle = rgba(col, a + 0.15);
          ctx.beginPath(); ctx.arc(0, 0, 3 + it.s * 2, 0, 7); ctx.fill();
      }
      ctx.restore();
    }

    function draw() {
      var ctx = S.ctx, w = S.w, h = S.h, P = palette(), z = zones();
      ctx.clearRect(0, 0, w, h);
      if (!items.length) return;
      var scroll = window.scrollY || 0;

      items.forEach(function (it) {
        if (!reduce) {
          it.y -= it.sp * it.depth;
          if (it.y < -60) { it.y = h + 60 + (scroll * it.depth * 0.25) % h; }
        }
        var py = ((it.y - scroll * it.depth * 0.25) % (h + 120) + h + 120) % (h + 120) - 60;
        var px = it.x + Math.sin(t * 0.006 + it.ph) * 8;
        var dx = px - mouse.x, dy = py - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 16000) { var f = (1 - d2 / 16000) * 22; px += (dx / Math.sqrt(d2 + 1)) * f; py += (dy / Math.sqrt(d2 + 1)) * f; }
        it.dx = px; it.dy = py;
      });

      // faint links between nearby items on the same side
      for (var a = 0; a < items.length; a++) {
        for (var b = a + 1; b < items.length; b++) {
          var A = items[a], B = items[b];
          if (A.side !== B.side) continue;
          var ex = A.dx - B.dx, ey = A.dy - B.dy, d = ex * ex + ey * ey, lim = variant === "network" ? 26000 : 14000;
          if (d < lim) {
            ctx.strokeStyle = rgba(P.ink, 0.12 * (1 - d / lim)); ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(A.dx, A.dy); ctx.lineTo(B.dx, B.dy); ctx.stroke();
          }
        }
      }
      items.forEach(function (it) { glyph(ctx, it, P); });

      // soften the inner edge next to the content column (erase)
      ctx.save(); ctx.globalCompositeOperation = "destination-out";
      var g1 = ctx.createLinearGradient(z.lw - 60, 0, z.lw, 0);
      g1.addColorStop(0, "rgba(0,0,0,0)"); g1.addColorStop(1, "rgba(0,0,0,1)");
      ctx.fillStyle = g1; ctx.fillRect(z.lw - 60, 0, 60, h);
      ctx.fillStyle = "rgba(0,0,0,1)"; ctx.fillRect(z.lw, 0, z.rx - z.lw, h);
      var g2 = ctx.createLinearGradient(z.rx, 0, z.rx + 60, 0);
      g2.addColorStop(0, "rgba(0,0,0,1)"); g2.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g2; ctx.fillRect(z.rx, 0, 60, h);
      ctx.restore();
    }

    function loop() { t++; draw(); requestAnimationFrame(loop); }
    setup();
    window.addEventListener("resize", function () { setup(); if (reduce) draw(); });
    if (reduce) { t = 200; draw(); window.addEventListener("scroll", draw, { passive: true }); } else loop();
  }

  /* ---------------- Count-up numbers ---------------- */
  function countUp(el) {
    var end = parseFloat(el.getAttribute("data-count")), dec = (el.getAttribute("data-count").split(".")[1] || "").length;
    var suf = el.getAttribute("data-suffix") || "", pre = el.getAttribute("data-prefix") || "";
    if (reduce) { el.textContent = pre + end.toFixed(dec) + suf; return; }
    var start = null, dur = 1600;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + (end * e).toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------------- Init ---------------- */
  function init() {
    document.querySelectorAll('canvas[data-fx="landscape"]').forEach(landscape);
    document.querySelectorAll('canvas[data-fx="sides"]').forEach(function (c) { sides(c, c.getAttribute("data-variant") || "charts"); });

    var counters = document.querySelectorAll("[data-count]");
    var reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          if (e.target.hasAttribute("data-count")) countUp(e.target);
          else { var el = e.target; el.classList.add("in"); setTimeout(function () { el.style.transitionDelay = ""; }, 1200); }
          io.unobserve(e.target);
        });
      }, { threshold: 0.15 });
      counters.forEach(function (c) { io.observe(c); });
      reveals.forEach(function (r, i) { r.style.transitionDelay = Math.min(i, 6) * 70 + "ms"; io.observe(r); });
    } else {
      counters.forEach(countUp);
      reveals.forEach(function (r) { r.classList.add("in"); });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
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
