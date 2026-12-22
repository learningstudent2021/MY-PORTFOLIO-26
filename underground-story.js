/* The Underground in the Age of AI: scroll story + a light waterfall in the left margin */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var prog = document.getElementById("prog");
  var hero = document.getElementById("hero");
  var rail = document.getElementById("rail"), rctx = rail.getContext("2d");
  var scenes = [].slice.call(document.querySelectorAll("[data-art]"));
  var panos = [].slice.call(document.querySelectorAll("[data-pano]"));
  var firstScene = document.querySelector(".scene"), endSec = document.querySelector(".end");

  /* reveal on scroll */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -12% 0px" });
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- the light waterfall in the left margin ---------- */
  var RW = 280, RH = 0, CX = 140, dpr = Math.min(window.devicePixelRatio || 1, 2), parts = [], boost = 0, lastY = window.scrollY, railOn = false, running = false;
  var V = "157,107,255", CY = "34,228,255", G = "232,194,122";
  function sizeRail() {
    var sl = firstScene.getBoundingClientRect().left;
    RW = Math.max(200, Math.min(640, sl + 280)); CX = RW / 2 + 10; rail.style.width = RW + "px";
    RH = window.innerHeight; rail.width = RW * dpr; rail.height = RH * dpr;
    rctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round(RH / 3.6);
    parts.forEach(function (p) { p.x = CX + (Math.random() - .5) * 120 * Math.random(); });
    while (parts.length < n) parts.push(newPart(true));
    parts.length = n;
  }
  function newPart(any) {
    return { x: CX + (Math.random() - .5) * 120 * Math.random(), y: any ? Math.random() * RH : -10 - Math.random() * 60, v: .8 + Math.random() * 2.2, r: .5 + Math.random() * 1.6, c: Math.random() < .55 ? V : CY, ph: Math.random() * 6.28 };
  }
  var t = 0;
  function frame() {
    if (!railOn) { running = false; return; }
    t++;
    rctx.clearRect(0, 0, RW, RH);
    var pool = RH - 80, sp = 1 + boost;
    boost *= .92;
    // a faint central column of light behind the falling particles
    var col = rctx.createLinearGradient(CX - 50, 0, CX + 50, 0);
    col.addColorStop(0, "rgba(0,0,0,0)"); col.addColorStop(.5, "rgba(" + V + ",.05)"); col.addColorStop(1, "rgba(0,0,0,0)");
    rctx.fillStyle = col; rctx.fillRect(CX - 50, 0, 100, RH);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i], slow = p.y > pool ? .35 : 1;
      p.y += p.v * sp * slow;
      p.x += Math.sin((p.y + t * 2) / 45 + p.ph) * .25 + (p.y > pool ? (p.x - CX) * .004 : 0);
      if (p.y > RH + 6) { parts[i] = newPart(false); continue; }
      var a = .25 + .65 * (p.r / 2.1) * (p.y > pool ? .55 : 1);
      rctx.fillStyle = "rgba(" + p.c + "," + (a * .18).toFixed(3) + ")";
      rctx.fillRect(p.x - .5, p.y - p.v * sp * 9, 1, p.v * sp * 9);
      rctx.fillStyle = "rgba(" + p.c + "," + a.toFixed(3) + ")";
      rctx.beginPath(); rctx.arc(p.x, p.y, p.r, 0, 6.283); rctx.fill();
    }
    var gl = rctx.createRadialGradient(CX, RH - 30, 4, CX, RH - 30, 140);
    gl.addColorStop(0, "rgba(" + V + ",.32)"); gl.addColorStop(.5, "rgba(" + CY + ",.08)"); gl.addColorStop(1, "rgba(0,0,0,0)");
    rctx.fillStyle = gl; rctx.fillRect(0, RH - 170, RW, 170);
    requestAnimationFrame(frame);
  }
  function stillFrame() {
    rctx.clearRect(0, 0, RW, RH);
    parts.forEach(function (p) { rctx.fillStyle = "rgba(" + p.c + ",.45)"; rctx.beginPath(); rctx.arc(p.x, p.y, p.r, 0, 6.283); rctx.fill(); });
  }
  sizeRail();

  /* ---------- scroll ---------- */
  var ticking = false;
  function onScroll() {
    ticking = false;
    var vh = window.innerHeight, de = document.documentElement;
    var max = de.scrollHeight - vh;
    prog.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";

    var hr = hero.getBoundingClientRect();
    hero.style.setProperty("--hp", clamp(-hr.top / hr.height, 0, 1).toFixed(3));
    var fs = firstScene.getBoundingClientRect(), es = endSec.getBoundingClientRect();
    var want = fs.top < vh * .6 && es.bottom > vh * .4 && getComputedStyle(rail).display !== "none";
    if (want !== railOn) { railOn = want; rail.classList.toggle("on", want); if (want && !reduce && !running) { running = true; requestAnimationFrame(frame); } if (want && reduce) stillFrame(); }
    var dy = Math.abs(window.scrollY - lastY); lastY = window.scrollY; boost = Math.min(4, boost + dy / 60);

    scenes.forEach(function (sc) {
      var r = sc.getBoundingClientRect();
      var inn = clamp((vh - r.top) / (vh * .55), 0, 1), out = clamp(r.bottom / (vh * .6), 0, 1);
      var z = Math.min(inn, out);
      sc.querySelectorAll(".art, .quote-stage").forEach(function (a) { a.style.setProperty("--z", z.toFixed(3)); });
      if (sc.hasAttribute("data-door")) {
        var d = clamp((vh * .9 - r.top) / (r.height * .55), 0, 1);
        sc.querySelectorAll(".s-door").forEach(function (a) { a.style.setProperty("--d", d.toFixed(3)); });
      }
    });

    panos.forEach(function (pn) {
      var r = pn.getBoundingClientRect(), span = r.height - vh;
      var p = clamp(-r.top / span, 0, 1);
      var img = pn.querySelector("img");
      if (img.naturalWidth) pn.style.setProperty("--iw", (img.clientHeight * img.naturalWidth / img.naturalHeight) + "px");
      pn.style.setProperty("--pan", p.toFixed(4));
      pn.style.setProperty("--z", clamp((vh - r.top) / (vh * .7), 0, 1).toFixed(3));
      pn.style.setProperty("--ov", (clamp((p - .3) / .15, 0, 1) * clamp((.85 - p) / .15, 0, 1)).toFixed(3));
    });

  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", function () { sizeRail(); onScroll(); });
  window.addEventListener("load", onScroll);
  onScroll();
})();
