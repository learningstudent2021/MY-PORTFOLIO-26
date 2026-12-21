/* Gallery panels: public-domain paintings in the side gutters on wide screens. */
(function () {
  var SETS = {
    home: [
      { src: "art-alchemist.jpg", b: 1.05, artist: "Joseph Wright of Derby", title: "The Alchemist Discovering Phosphorus", year: "1771", where: "Derby Museum and Art Gallery", alt: "A lone alchemist kneels as his experiment bursts into light in a dark workshop" },
      { src: "art-starrynight.jpg", b: 0.6, artist: "Vincent van Gogh", title: "The Starry Night", year: "1889", where: "The Museum of Modern Art, New York", alt: "A cypress tree and a swirling night sky over a sleeping village" }
    ],
    projects: [
      { src: "art-blacksmith.jpg", b: 0.95, artist: "Joseph Wright of Derby", title: "The Blacksmith\u2019s Shop", year: "1771", where: "Yale Center for British Art", alt: "Blacksmiths hammer glowing iron at night" },
      { src: "art-rollingmill.jpg", b: 0.8, artist: "Adolph Menzel", title: "The Iron Rolling Mill", year: "1872\u201375", where: "Alte Nationalgalerie, Berlin", alt: "Workers drag a glowing block of iron through a vast mill" }
    ],
    articles: [
      { src: "art-philosopher.jpg", b: 1.05, artist: "Rembrandt van Rijn", title: "Philosopher in Meditation", year: "1632", where: "Mus\u00e9e du Louvre, Paris", alt: "A lone philosopher sits in thought by a window beside a spiral staircase" },
      { src: "art-aristotle.jpg", b: 0.95, artist: "Rembrandt van Rijn", title: "Aristotle with a Bust of Homer", year: "1653", where: "The Metropolitan Museum of Art", alt: "A thinker rests his hand on a bust, lost in thought" }
    ],
    about: [
      { src: "art-orrery.jpg", b: .85, artist: "Joseph Wright of Derby", title: "A Philosopher Lecturing on the Orrery", year: "c. 1766", where: "Derby Museum and Art Gallery", alt: "A teacher explains a model of the solar system to children by lamplight" },
      { src: "art-airpump.jpg", b: .8, artist: "Joseph Wright of Derby", title: "An Experiment on a Bird in the Air Pump", year: "1768", where: "National Gallery, London", alt: "A candlelit audience watches a scientific demonstration" }
    ]
  };
  var path = location.pathname.split("/").pop() || "index.html";
  var key = /^projects/.test(path) ? "projects" : /^articles/.test(path) ? "articles" : /^about/.test(path) ? "about" : /^(index)?(\.html)?$/.test(path) ? "home" : null;
  if (!key) return;

  var css = [
    ".gal{position:fixed;z-index:2;margin:0;opacity:0;pointer-events:none;transition:opacity 1.2s ease, transform 1.2s cubic-bezier(.2,.7,.2,1);}",
    ".gal.on{opacity:1;pointer-events:auto;}",
    ".gal.l{transform:translateX(-24px);} .gal.r{transform:translateX(24px);} .gal.on.l,.gal.on.r{transform:none;}",
    ".gal-tag{display:flex;justify-content:space-between;font:600 10px/1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.3em;color:#6e6a9c;margin:0 0 10px;}",
    ".gal-tag b{color:#22e4ff;font-weight:600;text-shadow:0 0 10px rgba(34,228,255,.6);}",
    ".gal-win{position:relative;overflow:hidden;border-radius:4px;background:#07070d;",
    "  -webkit-mask-image:linear-gradient(to bottom,#000 70%,transparent);mask-image:linear-gradient(to bottom,#000 70%,transparent);}",
    ".gal-win img{display:block;width:100%;height:100%;object-fit:cover;filter:brightness(var(--b,.62)) saturate(.8) contrast(1.1);",
    "  transform:scale(1.08) translate(var(--px,0),var(--py,0));transition:filter .8s ease;animation:galdrift 28s ease-in-out infinite alternate;}",
    ".gal:hover .gal-win img{filter:brightness(.95) saturate(1) contrast(1.05);}",
    ".gal-win::after{content:'';position:absolute;inset:0;pointer-events:none;mix-blend-mode:soft-light;",
    "  background:linear-gradient(160deg,rgba(157,107,255,.55),rgba(7,7,13,.1) 45%,rgba(34,228,255,.35));}",
    ".gal-win::before{content:'';position:absolute;inset:0;z-index:1;pointer-events:none;",
    "  background:repeating-linear-gradient(to bottom,rgba(255,255,255,.035) 0 1px,transparent 1px 3px);}",
    ".gal-br{position:absolute;width:26px;height:26px;z-index:2;pointer-events:none;}",
    ".gal-br.a{top:-1px;left:-1px;border-top:2px solid #9d6bff;border-left:2px solid #9d6bff;box-shadow:-4px -4px 14px -6px #9d6bff;}",
    ".gal-br.b{top:-1px;right:-1px;border-top:2px solid #22e4ff;border-right:2px solid #22e4ff;box-shadow:4px -4px 14px -6px #22e4ff;}",
    ".gal-cap{margin-top:-28px;position:relative;z-index:2;font:12px/1.5 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#8d88b3;}",
    ".gal-cap .who{display:block;font:600 10px/1.4 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.22em;text-transform:uppercase;color:#c9c4ea;}",
    ".gal-cap i{display:block;color:#ece9f7;font-size:13px;margin:3px 0 2px;}",
    ".gal-cap .line{display:block;width:0;height:1px;margin-top:8px;background:linear-gradient(90deg,#9d6bff,#22e4ff);transition:width 1.4s .6s ease;}",
    ".gal.on .gal-cap .line{width:56px;}",
    "@keyframes galdrift{from{transform:scale(1.08) translate(var(--px,0),var(--py,0));}to{transform:scale(1.16) translate(var(--px,0),calc(var(--py,0px) - 10px));}}",
    "@media (prefers-reduced-motion:reduce){.gal-win img{animation:none;}.gal{transition:opacity .3s;}}",
    "@media print{.gal{display:none;}}"
  ].join("\n");
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  var plates = ["I", "II"];
  var els = SETS[key].map(function (a, i) {
    var f = document.createElement("figure");
    f.className = "gal " + (i ? "r" : "l");
    f.innerHTML =
      '<p class="gal-tag" aria-hidden="true"><b>PLATE ' + plates[i] + '</b><span>' + a.year + '</span></p>' +
      '<div class="gal-win"><span class="gal-br ' + (i ? "b" : "a") + '"></span><img style="--b:' + (a.b || .62) + '" src="' + a.src + '" alt="' + a.alt + '" loading="lazy" decoding="async"></div>' +
      '<figcaption class="gal-cap"><span class="who">' + a.artist + '</span><i>' + a.title + '</i>' + a.year + ' &middot; ' + a.where + '<span class="line"></span></figcaption>';
    document.body.appendChild(f);
    return f;
  });

  var main = document.querySelector("main"), header = document.querySelector("header");
  function place() {
    var vw = document.documentElement.clientWidth, vh = window.innerHeight;
    var m = main.getBoundingClientRect();
    var gutter = Math.min(m.left, vw - m.right);
    var w = Math.min(340, gutter - 72);
    var top0 = (header ? header.getBoundingClientRect().height : 56) + 28;
    var avail = vh - top0 - 40;
    var h = Math.min(w / 0.68, avail - 110);
    var show = w >= 190 && h >= 300 && vw >= 1280;
    if (h < w / 0.68) w = h * 0.68;
    els.forEach(function (f, i) {
      f.style.display = show ? "" : "none";
      if (!show) return;
      f.style.width = w + "px";
      f.querySelector(".gal-win").style.height = h + "px";
      var x = (gutter - w) / 2;
      f.style.left = i ? "auto" : x + "px";
      f.style.right = i ? x + "px" : "auto";
      f.style.top = top0 + Math.max(0, (avail - h - 110) / 2) + "px";
    });
  }
  place();
  window.addEventListener("resize", place);
  var reveal = function () { els.forEach(function (f, i) { setTimeout(function () { f.classList.add("on"); }, 250 + i * 250); }); };
  if (document.readyState === "complete") reveal(); else window.addEventListener("load", reveal);

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce) {
    window.addEventListener("mousemove", function (e) {
      var x = e.clientX / window.innerWidth - .5, y = e.clientY / window.innerHeight - .5;
      els.forEach(function (f, i) {
        var img = f.querySelector("img");
        img.style.setProperty("--px", (i ? -1 : 1) * x * -14 + "px");
        img.style.setProperty("--py", y * -10 + "px");
      });
    }, { passive: true });
  }
})();
