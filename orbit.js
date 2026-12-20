/* Constellation + tile views. Usage: Orbit.mount({ root, items, topics, noun }) */
(function () {
  "use strict";
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function linkHtml(l) {
    return "<a href='" + esc(l.href) + "'" + (l.primary ? " class='primary'" : "") + (l.external ? " target='_blank' rel='noopener noreferrer'" : "") + ">" + esc(l.label) + " &rarr;</a>";
  }

  function mount(cfg) {
    var root = cfg.root, items = cfg.items, topics = cfg.topics, noun = cfg.noun || "project", tn = cfg.topicNoun || "skill";
    root.innerHTML =
      "<div class='view-head'><p class='hint' id='ohint'></p><div class='view-toggle' role='group' aria-label='Choose a view'>" +
      "<button type='button' data-v='orbit'>Constellation</button><button type='button' data-v='tiles'>Tiles</button></div></div>" +
      "<div class='orbit' id='orbit'><canvas aria-hidden='true'></canvas><div class='legend'>Drag the cards · click one to open · click a " + tn + " to filter</div>" +
      "<div class='filterbar' id='fbar' hidden></div><aside class='panel-x' id='panel' aria-live='polite' tabindex='-1'></aside></div>" +
      "<div class='tiles-x' id='tiles'></div>";

    var orbit = root.querySelector("#orbit"), canvas = orbit.querySelector("canvas"), ctx = canvas.getContext("2d");
    var fbar = root.querySelector("#fbar"), panel = root.querySelector("#panel"), tiles = root.querySelector("#tiles"), hint = root.querySelector("#ohint");
    var nodes = [], byId = {}, filter = null, hoverId = null, mouse = { x: -999, y: -999 }, W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1);
    var stars = Array.from({ length: 70 }, function () { return { x: Math.random(), y: Math.random(), r: Math.random() * 1.2 + .2, s: Math.random() * .3 + .05 }; });

    /* ---- tiles ---- */
    tiles.innerHTML = items.map(function (it) {
      var main = it.links[0];
      return "<article class='tile-x' style='--c:" + it.color + "'><div class='o-cat'>" + esc(it.cat) + "</div>" +
        "<div class='o-stat'>" + esc(it.stat) + "<small>" + esc(it.statLabel) + "</small></div>" +
        "<div><h3><a href='" + esc(main.href) + "' style='color:inherit;text-decoration:none'>" + esc(it.title) + "</a></h3><p>" + esc(it.plain) + "</p></div>" +
        "<div class='o-go'>" + it.links.slice(0, 2).map(function (l) { return "<a href='" + esc(l.href) + "'" + (l.external ? " target='_blank' rel='noopener noreferrer'" : "") + ">" + esc(l.short || l.label) + " &rarr;</a>"; }).join(" &nbsp;·&nbsp; ") + "</div></article>";
    }).join("");

    /* ---- nodes ---- */
    items.forEach(function (it) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "node item"; b.style.setProperty("--c", it.color);
      b.innerHTML = "<span class='o-cat'>" + esc(it.cat) + "</span><span class='o-stat'>" + esc(it.stat) + "</span><span class='o-ttl'>" + esc(it.short || it.title) + "</span><span class='o-tap'>Open &rarr;</span>";
      b.setAttribute("aria-label", it.title + ". " + it.plain);
      orbit.appendChild(b);
      var n = { id: it.id, kind: "item", el: b, data: it, w: 0, h: 0, hx: 0, hy: 0, x: 0, y: 0, vx: 0, vy: 0, ph: Math.random() * 6.28 };
      nodes.push(n); byId[it.id] = n;
    });
    topics.forEach(function (t) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "node topic" + (t.hub ? " hub" : ""); b.textContent = t.label;
      b.setAttribute("aria-pressed", "false"); b.setAttribute("aria-label", "Show " + noun + "s using " + t.label);
      orbit.appendChild(b);
      var n = { id: t.id, kind: "topic", el: b, data: t, w: 0, h: 0, hx: 0, hy: 0, x: 0, y: 0, vx: 0, vy: 0, ph: Math.random() * 6.28 };
      nodes.push(n); byId[t.id] = n;
    });
    var links = [];
    items.forEach(function (it) { it.topics.forEach(function (t) { if (byId[t]) links.push([byId[it.id], byId[t]]); }); });

    function layout() {
      var r = orbit.getBoundingClientRect(); W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes.forEach(function (n) { n.w = n.el.offsetWidth; n.h = n.el.offsetHeight; });
      var its = nodes.filter(function (n) { return n.kind === "item"; }), cx = W / 2, cy = H / 2;
      its.forEach(function (n, i) {
        if (its.length === 1) { n.hx = cx; n.hy = cy; return; }
        var a = -Math.PI / 2 + Math.PI / 4 + i * 2 * Math.PI / its.length;
        n.hx = cx + Math.cos(a) * W * .3; n.hy = cy + Math.sin(a) * H * .27;
      });
      nodes.filter(function (n) { return n.kind === "topic"; }).forEach(function (n, i) {
        var linked = links.filter(function (l) { return l[1] === n; }).map(function (l) { return l[0]; });
        var mx = linked.reduce(function (s, m) { return s + m.hx; }, 0) / (linked.length || 1);
        var my = linked.reduce(function (s, m) { return s + m.hy; }, 0) / (linked.length || 1);
        var ang = Math.atan2(my - cy, mx - cx) + (i % 2 ? .35 : -.35), rad = linked.length > 1 ? .12 : .42;
        if (its.length === 1) { ang = i * 2 * Math.PI / Math.max(1, nodes.length - 1); rad = .34; }
        n.hx = cx + Math.cos(ang) * W * rad + (linked.length > 1 ? (mx - cx) * .55 : 0);
        n.hy = cy + Math.sin(ang) * H * (rad * 1.05) + (linked.length > 1 ? (my - cy) * .55 : 0);
      });
      // relax: push overlapping boxes apart, keep inside the frame
      for (var k = 0; k < 260; k++) {
        for (var i = 0; i < nodes.length; i++) for (var j = i + 1; j < nodes.length; j++) {
          var A = nodes[i], B = nodes[j], dx = B.hx - A.hx, dy = B.hy - A.hy;
          var ox = (A.w + B.w) / 2 + 14 - Math.abs(dx), oy = (A.h + B.h) / 2 + 14 - Math.abs(dy);
          if (ox > 0 && oy > 0) {
            var wa = A.kind === "item" ? .25 : 1, wb = B.kind === "item" ? .25 : 1;
            if (ox < oy) { var sx = (dx >= 0 ? 1 : -1) * ox / 2; A.hx -= sx * wa; B.hx += sx * wb; }
            else { var sy = (dy >= 0 ? 1 : -1) * oy / 2; A.hy -= sy * wa; B.hy += sy * wb; }
          }
        }
        nodes.forEach(function (n) { n.hx = Math.max(n.w / 2 + 12, Math.min(W - n.w / 2 - 12, n.hx)); n.hy = Math.max(n.h / 2 + 12, Math.min(H - n.h / 2 - 34, n.hy)); });
      }
      nodes.forEach(function (n) { if (!n.x) { n.x = cx + (n.hx - cx) * .2; n.y = cy + (n.hy - cy) * .2; } });
    }

    /* ---- interaction ---- */
    var drag = null;
    orbit.addEventListener("pointerdown", function (e) {
      var el = e.target.closest(".node");
      if (!el) { if (filter && !e.target.closest(".panel-x, .filterbar")) setFilter(null); return; }
      var n = nodes.find(function (m) { return m.el === el; });
      drag = { n: n, sx: e.clientX, sy: e.clientY, ox: n.x, oy: n.y, moved: false };
      el.setPointerCapture(e.pointerId);
    });
    orbit.addEventListener("pointermove", function (e) {
      var r = orbit.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      if (!drag) return;
      var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (Math.abs(dx) + Math.abs(dy) > 6) drag.moved = true;
      if (drag.moved) { drag.n.x = drag.ox + dx; drag.n.y = drag.oy + dy; drag.n.vx = 0; drag.n.vy = 0; }
    });
    orbit.addEventListener("pointerleave", function () { mouse.x = mouse.y = -999; hoverId = null; });
    function endDrag() {
      if (!drag) return;
      var d = drag; drag = null;
      if (!d.moved) activate(d.n);
    }
    orbit.addEventListener("pointerup", endDrag);
    orbit.addEventListener("pointercancel", function () { drag = null; });
    orbit.addEventListener("keydown", function (e) {
      if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("node")) { e.preventDefault(); activate(nodes.find(function (m) { return m.el === e.target; })); }
      if (e.key === "Escape") closePanel();
    });
    orbit.addEventListener("mouseover", function (e) { var el = e.target.closest(".node"); hoverId = el ? (nodes.find(function (m) { return m.el === el; }) || {}).id : null; });

    function activate(n) {
      if (n.kind === "item") return openPanel(n.data);
      setFilter(filter === n.id ? null : n.id);
    }

    function setFilter(id) {
      filter = id;
      nodes.forEach(function (m) {
        if (m.kind === "topic") { m.el.classList.toggle("on", m.id === filter); m.el.setAttribute("aria-pressed", m.id === filter); }
        var keep = !filter || m.id === filter || links.some(function (l) { return (l[0] === m && l[1].id === filter); }) ||
          (m.kind === "topic" && links.some(function (l) { return l[1] === m && l[0].data.topics.indexOf(filter) >= 0; }));
        m.el.classList.toggle("dim", !keep);
      });
      if (filter) {
        var t = byId[filter].data.label, n = links.filter(function (l) { return l[1].id === filter; }).length;
        fbar.innerHTML = "Showing " + n + " " + noun + (n === 1 ? "" : "s") + " linked to <b>" + esc(t) + "</b> <button type='button'>Show all</button>";
        fbar.hidden = false;
        fbar.querySelector("button").onclick = function () { setFilter(null); };
      } else fbar.hidden = true;
    }

    function openPanel(it) {
      panel.style.setProperty("--c", it.color);
      panel.innerHTML = "<button type='button' class='close' aria-label='Close'>&times;</button><div class='o-cat'>" + esc(it.cat) + (it.meta ? " · " + esc(it.meta) : "") + "</div>" +
        "<h2>" + esc(it.title) + "</h2><p class='o-plain'>" + esc(it.plain) + "</p>" +
        "<div class='o-big'><b>" + esc(it.stat) + "</b><span>" + esc(it.statLabel) + "</span></div>" +
        (it.found ? "<ul class='o-found'>" + it.found.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>" : "") +
        "<div class='o-actions'>" + it.links.map(linkHtml).join("") + "</div>";
      panel.classList.add("open"); panel.focus({ preventScroll: true });
      panel.querySelector(".close").onclick = closePanel;
    }
    function closePanel() { panel.classList.remove("open"); }

    /* ---- animation ---- */
    var t0 = performance.now();
    function frame(now) {
      var t = (now - t0) / 1000;
      ctx.clearRect(0, 0, W, H);
      stars.forEach(function (s) {
        var y = (s.y * H + t * s.s * 12) % H;
        ctx.fillStyle = "rgba(160,150,220," + (0.25 + 0.25 * Math.sin(t + s.x * 9)) + ")";
        ctx.beginPath(); ctx.arc(s.x * W, y, s.r, 0, 6.28); ctx.fill();
      });
      nodes.forEach(function (n) {
        if (drag && drag.n === n && drag.moved) return;
        var amp = n.kind === "item" ? 7 : 10;
        var tx = n.hx + (reduce ? 0 : Math.sin(t * .6 + n.ph) * amp), ty = n.hy + (reduce ? 0 : Math.cos(t * .5 + n.ph * 1.3) * amp);
        var dx = n.x - mouse.x, dy = n.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 150 && d > 1 && !reduce) { tx += dx / d * (150 - d) * .12; ty += dy / d * (150 - d) * .12; }
        n.vx = (n.vx + (tx - n.x) * .045) * .82; n.vy = (n.vy + (ty - n.y) * .045) * .82;
        n.x += n.vx; n.y += n.vy;
      });
      links.forEach(function (l) {
        var a = l[0], b = l[1], hot = hoverId && (hoverId === a.id || hoverId === b.id) || (filter && b.id === filter);
        var g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        g.addColorStop(0, a.data.color); g.addColorStop(1, "rgba(34,228,255,.9)");
        ctx.globalAlpha = filter && !hot ? .06 : hot ? .9 : .28; ctx.strokeStyle = g; ctx.lineWidth = hot ? 1.8 : 1;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        if (!reduce) { // a spark travelling along each link
          var p = (t * .25 + a.ph * .1 + b.ph * .05) % 1;
          ctx.globalAlpha = hot ? 1 : .55; ctx.fillStyle = "#cfe9ff";
          ctx.beginPath(); ctx.arc(a.x + (b.x - a.x) * p, a.y + (b.y - a.y) * p, hot ? 2.4 : 1.6, 0, 6.28); ctx.fill();
        }
      });
      ctx.globalAlpha = 1;
      nodes.forEach(function (n) { n.el.style.transform = "translate(" + (n.x - n.w / 2) + "px," + (n.y - n.h / 2) + "px)"; });
      if (!orbit.classList.contains("is-hidden")) requestAnimationFrame(frame); else running = false;
    }
    var running = false;
    function start() { if (!running) { running = true; requestAnimationFrame(frame); } }

    /* ---- view switch ---- */
    var buttons = root.querySelectorAll(".view-toggle button");
    function setView(v) {
      orbit.classList.toggle("is-hidden", v !== "orbit"); tiles.classList.toggle("is-hidden", v !== "tiles");
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.v === v); });
      hint.textContent = v === "orbit" ? "A live map: each card links to the " + tn + "s it " + (tn === "skill" ? "uses." : "covers.") : "Every " + noun + " at a glance.";
      try { localStorage.setItem("view-" + noun, v); } catch (e) {}
      if (v === "orbit") { layout(); start(); }
    }
    buttons.forEach(function (b) { b.onclick = function () { setView(b.dataset.v); }; });
    var saved = null; try { saved = localStorage.getItem("view-" + noun); } catch (e) {}
    setView(saved || (window.innerWidth < 720 ? "tiles" : "orbit"));
    var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { if (!orbit.classList.contains("is-hidden")) layout(); }, 150); });
  }

  window.Orbit = { mount: mount };
})();
