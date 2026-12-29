(function () {
  "use strict";
  var T = window.SUMMI_TEXTS, L = window.SUMMI_LETTERS, html = document.documentElement;
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var lang = html.lang, still = matchMedia("(prefers-reduced-motion:reduce)").matches, capture = html.classList.contains("capture"), calm = false;
  var get = function (k) { return k.split(".").reduce(function (o, x) { return o[x]; }, T[lang]); };

  /* ---- compact navigation ---- */
  var navButton = $(".nav-toggle");
  function navOpen() { return navButton.getAttribute("aria-expanded") === "true"; }
  function closeNav() { navButton.setAttribute("aria-expanded", "false"); }
  navButton.addEventListener("click", function () { navButton.setAttribute("aria-expanded", !navOpen()); });
  document.addEventListener("click", function (e) { if (navOpen() && !navButton.contains(e.target)) closeNav(); });
  document.addEventListener("focusin", function (e) { if (navOpen() && !e.target.closest(".nav-toggle,.nav")) closeNav(); });
  document.addEventListener("keydown", function (e) { if (navOpen() && e.key === "Escape") { closeNav(); navButton.focus(); } });

  /* ---- films: loaded when they come near, playing only while they are in view ---- */
  var SAME = { discover: 1, detective: 1, together: 1, body: 1, vocabulary: 1, bakery: 1, vet: 1, cafe: 1, dentist: 1, rainbow: 1 };
  function file(v) { var n = v.dataset.grow ? T[lang].grow[+v.dataset.grow].loop : v.dataset.loop; return "assets/loops/" + n + "_" + (SAME[n] ? "all" : lang); }
  function load(v) { var f = file(v); if (v.dataset.f === f) return; v.dataset.f = f; v.poster = f + ".jpg"; if (!still && !capture) { v.src = f + ".mp4"; if (v.seen) play(v); } }
  function play(v) { if (calm || still || capture || !v.seen) return; var p = v.play(); if (p) p.catch(function () {}); }
  var near = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.near = true; load(e.target); } }); }, { rootMargin: "500px 300px" });
  var seen = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.seen = e.isIntersecting; if (e.isIntersecting) play(e.target); else e.target.pause(); }); }, { threshold: .3 });
  $$("video").forEach(function (v) { v.muted = true; if (capture) { v.near = true; } else { near.observe(v); seen.observe(v); } });

  /* ---- menus, reports and child profiles. Each tab also has a shareable URL. ---- */
  function selectTab(tab) {
    $$("[role=tab]", tab.parentNode).forEach(function (b) {
      var selected = b === tab;
      b.setAttribute("aria-selected", selected);
      b.tabIndex = selected ? 0 : -1;
      var panel = document.getElementById(b.getAttribute("aria-controls"));
      panel.classList.toggle("active", selected);
      // On a tap, don't wait for WebKit's next lazy-loading pass.
      $("img", panel).loading = selected ? "eager" : "lazy";
    });
  }
  function followTab() {
    var target = document.getElementById(location.hash.slice(1));
    if (target && target.matches("[role=tab]")) selectTab(target);
  }
  addEventListener("hashchange", followTab);
  $$(".tabs").forEach(function (list) {
    var tabs = $$("[role=tab]", list);
    list.addEventListener("click", function (e) {
      var tab = e.target.closest("[role=tab]");
      if (!tab) return;
      selectTab(tab);
      history.replaceState(null, "", "#" + tab.id);
    });
    list.addEventListener("keydown", function (e) {
      var i = tabs.indexOf(e.target), n = tabs.length;
      if (e.key === "ArrowRight") i = (i + 1) % n;
      else if (e.key === "ArrowLeft") i = (i + n - 1) % n;
      else if (e.key === "Home") i = 0;
      else if (e.key === "End") i = n - 1;
      else return;
      e.preventDefault();
      tabs[i].focus();
      tabs[i].click();
    });
  });

  /* ---- one full-size viewer for all the screens ---- */
  var shots = $$(".shot"), viewer = $("#menu-view");
  var pan = $(".menu-pan"), large = $("img", pan), zoom = $("#menu-zoom");
  function localizeShot(link) {
    var preview = $("img", link), base = "assets/shots/" + link.dataset.shot + "-" + lang;
    link.href = base + ".webp";
    preview.alt = get(preview.dataset.alt);
    preview.srcset = base + "-small.webp 1180w, " + base + ".webp 2360w";
    preview.src = base + "-small.webp";
  }
  function magnify(on, e) {
    // Keep the part the visitor tapped in view. The buttons use the centre.
    var img = e.target, tapped = img.tagName === "IMG";
    var x = tapped ? e.offsetX / img.clientWidth : .5;
    var y = tapped ? e.offsetY / img.clientHeight : .5;
    pan.classList.toggle("zoomed", on);
    zoom.textContent = get(on ? "menuFit" : "menuZoom");
    pan.scrollLeft = x * pan.scrollWidth - pan.clientWidth / 2;
    pan.scrollTop = y * pan.scrollHeight - pan.clientHeight / 2;
  }
  function showShot(e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    var link = e.currentTarget, preview = $("img", link);
    viewer.setAttribute("aria-labelledby", link.parentNode.getAttribute("aria-labelledby"));
    large.width = preview.getAttribute("width");
    large.height = preview.getAttribute("height");
    large.src = link.href;
    large.alt = preview.alt;
    viewer.showModal();
    magnify(pan.clientWidth < 700, e);
  }
  function toggleZoom(e) { magnify(!pan.classList.contains("zoomed"), e); }
  if (viewer.showModal) shots.forEach(function (link) {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", showShot);
  });
  large.addEventListener("click", toggleZoom);
  zoom.addEventListener("click", toggleZoom);

  /* ---- language ---- */
  function speak(l, save) {
    lang = html.lang = l; document.title = T[l].title;
    shots.forEach(localizeShot);
    $$('a[href^="privacy.html"]').forEach(function (a) { a.href = "privacy.html?lang=" + l; });
    $$("[data-content]").forEach(function (e) { e.content = get(e.dataset.content); });
    $$("[data-t]").forEach(function (e) { if (e.tagName !== "TITLE") e.textContent = get(e.dataset.t); });
    $$("[data-h]").forEach(function (e) { var n = 0; e.innerHTML = get(e.dataset.h).replace(/(<[^>]+>)|([^\s<]+)/g, function (m, tag, w) { return tag || "<span class=\"w\" style=\"--i:" + n++ + "\">" + w + "</span>"; }); });
    $$(".langs button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.lang === l); });
    $$("video[data-loop],video[data-grow]").forEach(function (v) { if (v.near) load(v); });
    if (!$("#film-cover")) resetFilm();
    $("#film-play") && $("#film-play").setAttribute("aria-label", T[l].filmPlay);
    if (save) {
      try { localStorage.setItem("summi-lang", l); } catch (e) {}
      var url = new URL(location.href);
      url.searchParams.set("lang", l);
      history.replaceState(null, "", url);
    }
    word = 0; board(); road(); html.classList.remove("wait");
  }
  $$(".langs button").forEach(function (b) { b.addEventListener("click", function () { speak(b.dataset.lang, true); }); });

  /* ---- the trailer ---- */
  var screen = $(".film .screen"), playHTML = $("#film-play").outerHTML;
  function startFilm() {
    var b = $("#film-play"); if (!b) { var o = $("video", screen); if (o) o.play(); return; }
    var file = "assets/film/trailer_" + lang, version = "?v=" + screen.dataset.filmVersion;
    var v = document.createElement("video"), track = document.createElement("track");
    v.controls = true; v.playsInline = true; v.autoplay = true;
    v.setAttribute("aria-label", T[lang].navTrailer);
    track.kind = "subtitles"; track.srclang = lang;
    track.label = { nl: "Nederlands", en: "English", es: "Español" }[lang];
    track.src = file + ".vtt" + version;
    v.appendChild(track); v.src = file + ".mp4" + version;
    b.replaceWith(v); v.focus(); var p = v.play(); if (p) p.catch(function () {});
  }
  function resetFilm() { var v = $("video", screen); if (!v) return; v.pause(); v.insertAdjacentHTML("afterend", playHTML); v.remove(); }
  screen.addEventListener("click", function (e) { if (e.target.closest("#film-play")) startFilm(); });
  $$("[data-film]").forEach(function (a) { a.addEventListener("click", function () { startFilm(); }); });

  /* ---- the stage: depth under the pointer, and friends who hop ---- */
  var hero = $(".hero"), px = 0, py = 0, tx = 0, ty = 0, run = false;
  $$("[data-d]").forEach(function (e) { e.style.setProperty("--k", e.dataset.d); });
  function glide() { px += (tx - px) * .08; py += (ty - py) * .08; hero.style.setProperty("--px", px.toFixed(3)); hero.style.setProperty("--py", py.toFixed(3)); if (Math.abs(tx - px) + Math.abs(ty - py) > .002) requestAnimationFrame(glide); else run = false; }
  if (matchMedia("(hover:hover)").matches && !still) hero.addEventListener("pointermove", function (e) { if (calm) return; var r = hero.getBoundingClientRect(); tx = -((e.clientX - r.left) / r.width - .5) * 2; ty = -((e.clientY - r.top) / r.height - .5) * 2; if (!run) { run = true; requestAnimationFrame(glide); } });
  $$(".friend").forEach(function (b) { b.addEventListener("click", function () { if (calm) return; b.classList.remove("hop"); void b.offsetWidth; b.classList.add("hop"); setTimeout(function () { b.classList.remove("hop"); }, 750); }); });

  /* ---- finish the word ---- */
  var WORDS = { nl: [["kat", [1], "kat"], ["maan", [1, 2], "maan"], ["raket", [1, 2, 3], "raket"]], en: [["cat", [1], "kat"], ["moon", [1, 2], "maan"], ["rocket", [1, 2, 3], "raket"]], es: [["sol", [1], "zon"], ["luna", [1, 2], "maan"], ["cohete", [1, 2, 3], "raket"]] };
  var pad = $("#pad"), say = $("#try-say"), next = $("#try-next"), show = $("#try-show"), prize = $("#prize"), word = 0, S, NS = "http://www.w3.org/2000/svg";
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function even(P, step) { var o = [P[0]], d = 0; for (var i = 1; i < P.length; i++) { var a = P[i - 1], b = P[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); while (d + step <= l) { d += step; o.push([a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]); } d -= l; } o.push(P[P.length - 1]); return o; }
  var D = function (P) { return "M" + P.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("L"); };
  function board() {
    if (S && S.raf) cancelAnimationFrame(S.raf);
    var w = WORDS[lang][word], W = 0; w[0].split("").forEach(function (c) { W += L[c].w + .1; }); W -= .1;
    var E = Math.min(390, 860 / W), x = (1000 - W * E) / 2, y = 26 + (390 - E) / 2 - E * .02, sw = E * .098; pad.innerHTML = ""; prize.hidden = true; next.hidden = true; show.hidden = false; say.textContent = "";
    [[.38, "#cfe0f2"], [.8, "#9fc0e4"]].forEach(function (g) { el("path", { d: "M50 " + (y + E * g[0] + (g[0] < .5 ? -sw / 2 : sw / 2)) + "H950", stroke: g[1], "stroke-width": 3, "stroke-dasharray": g[0] < .5 ? "2 12" : "none", "stroke-linecap": "round" }, pad); });
    S = { E: E, todo: [], groups: [], sw: sw, l: 0, k: 0, i: 0, x: x, w: W * E, base: y + E * .8 }; S.word = el("g", { "class": "word" }, pad);
    w[0].split("").forEach(function (c, n) {
      var G = el("g", {}, S.word), t = w[1].indexOf(n) >= 0, strokes = L[c].s.map(function (s) { return even(s.map(function (p) { return [x + p[0] * E, y + p[1] * E]; }), 3); });
      G.style.animationDelay = n * 70 + "ms"; S.groups.push(G);
      strokes.forEach(function (P) {
        if (!t) el("path", { d: D(P), fill: "none", stroke: "#2b7fcb", "stroke-width": sw, "stroke-linecap": "round", "stroke-linejoin": "round" }, G);
        else { if (word < 2) el("path", { d: D(P), fill: "none", stroke: "#dfe5ee", "stroke-width": sw * 1.12, "stroke-linecap": "round", "stroke-linejoin": "round" }, G); el("path", { d: D(P), fill: "none", stroke: word < 2 ? "#fff" : "#b3bfd2", "stroke-width": word < 2 ? 5 : 9, "stroke-dasharray": word < 2 ? "1 15" : "1 21", "stroke-linecap": "round" }, G); }
      });
      if (t) S.todo.push(strokes.map(function (P) { return { P: P, ink: el("path", { d: "", fill: "none", stroke: "#e8443a", "stroke-width": sw, "stroke-linecap": "round", "stroke-linejoin": "round" }, G) }; }));
      x += (L[c].w + .1) * E;
    });
    S.h = el("g", { "class": "grab", tabindex: 0, role: "button", "aria-label": T[lang].tryStar }, pad); var R = Math.max(24, E * .085);
    el("circle", { r: R * 2, fill: "transparent" }, S.h); el("circle", { r: R * 1.05, fill: "none", stroke: "#ffcb3d", "stroke-width": 6, "class": "ring" }, S.h);
    var st = ""; for (var i = 0; i < 10; i++) { var q = i % 2 ? R * .56 : R * 1.1, a = i * Math.PI / 5; st += (i ? "L" : "M") + (q * Math.sin(a)).toFixed(1) + " " + (-q * Math.cos(a)).toFixed(1); }
    el("path", { d: st + "Z", fill: "#ffcb3d", stroke: "#fffdf7", "stroke-width": 6, "stroke-linejoin": "round", "paint-order": "stroke", style: "filter:drop-shadow(0 4px 3px rgba(60,40,0,.35))" }, S.h); place();
  }
  function cur() { return S.todo[S.l] && S.todo[S.l][S.k]; }
  function place() { var c = cur(); if (!c) { S.h.style.display = "none"; return; } var p = c.P[S.i]; S.h.setAttribute("transform", "translate(" + p[0].toFixed(1) + " " + p[1].toFixed(1) + ")"); }
  function to(i) { var c = cur(); S.i = i; c.ink.setAttribute("d", i ? D(c.P.slice(0, i + 1)) : ""); if (i >= c.P.length - 1) { S.i = 0; S.k++; if (!S.todo[S.l][S.k]) { S.k = 0; S.l++; } if (!cur()) { place(); done(); return true; } place(); return true; } place(); return false; }
  function pt(e) { var m = pad.getScreenCTM().inverse(); return [e.clientX * m.a + e.clientY * m.c + m.e, e.clientX * m.b + e.clientY * m.d + m.f]; }
  function move(e) {
    if (!S.drag || !cur()) return; e.preventDefault(); var p = pt(e), P = cur().P, best = -1, bd = S.E * .17, end = Math.min(P.length - 1, S.i + Math.round(S.E * .36 / 3));
    for (var i = S.i; i <= end; i++) { var d = Math.hypot(P[i][0] - p[0], P[i][1] - p[1]); if (d < bd) { bd = d; best = i; } }
    if (end === P.length - 1 && P.length - 1 - best < 5) best = end;
    if (best > S.i && to(best)) S.drag = cur() ? Math.hypot(cur().P[0][0] - p[0], cur().P[0][1] - p[1]) < S.E * .3 : false;
  }
  function onStar(e) { if (S.raf || !cur()) return false; var p = pt(e), s = cur().P[S.i]; return Math.hypot(p[0] - s[0], p[1] - s[1]) <= S.E * .32; }
  /* a finger on the star writes; a finger anywhere else on the board scrolls the page as usual */
  pad.addEventListener("touchstart", function (e) { if (e.touches.length === 1 && onStar(e.touches[0]) && e.cancelable) e.preventDefault(); }, { passive: false });
  pad.addEventListener("touchmove", function (e) { if (S.drag && e.cancelable) e.preventDefault(); }, { passive: false });
  pad.addEventListener("pointerdown", function (e) { if (!onStar(e)) return; S.drag = true; pad.classList.add("busy"); try { pad.setPointerCapture(e.pointerId); } catch (x) {} });
  pad.addEventListener("pointermove", move); ["pointerup", "pointercancel"].forEach(function (n) { pad.addEventListener(n, function () { S.drag = false; pad.classList.remove("busy"); }); });
  function demo(keep) {       /* the star writes the letter; then it is your turn */
    if (S.raf || !cur()) return; var l = S.l, my = S, t0 = 0, acc = S.i;
    (function step(t) { if (S !== my) return; var dt = t0 ? Math.min(40, t - t0) : 16; t0 = t; acc += dt * S.E * .00032; var a = Math.min(cur().P.length - 1, Math.floor(acc)); if (a > S.i && to(a)) acc = 0;
      if (cur() && S.l === l) S.raf = requestAnimationFrame(step); else { S.raf = 0; if (!keep) setTimeout(function () { if (S !== my || S.drag) return; rub(l); }, 650); } })(0);
  }
  function rub(l) { S.todo[l].forEach(function (s) { s.ink.setAttribute("d", ""); }); S.l = l; S.k = S.i = 0; S.h.style.display = ""; place(); }
  show.addEventListener("click", function () { if (S.l === S.todo.length - 1) S.hold = true; demo(false); });
  pad.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target === S.h) { e.preventDefault(); demo(true); } });
  function done() {
    if (S.hold) { S.hold = false; return; }
    S.groups.forEach(function (g) { g.classList.add("done"); }); var z = Math.min(1, 640 / S.w), left = 46 + (640 - S.w * z) / 2; S.word.style.transform = "translate(" + (left - S.x * z).toFixed(1) + "px," + (S.base * (1 - z)).toFixed(1) + "px) scale(" + z.toFixed(3) + ")"; prize.src = "assets/stickers/" + WORDS[lang][word][2] + ".webp"; prize.hidden = false; prize.className = ""; void prize.offsetWidth; prize.className = WORDS[lang][word][2];
    say.textContent = T[lang].tryDone[word] + " " + T[lang].tryAfter[word]; show.hidden = true; next.hidden = false; next.textContent = word < 2 ? T[lang].tryNext : T[lang].tryAgain; if (!calm && !still) confetti();
  }
  next.addEventListener("click", function () { word = (word + 1) % 3; board(); });
  function confetti() { var b = $(".board"), C = ["#e8443a", "#ffcb3d", "#5b9e33", "#2b7fcb", "#ff9bb3", "#8f7ad6"]; for (var i = 0; i < 34; i++) { var d = document.createElement("i"); d.className = "bit"; var a = Math.random() * 6.283, r = 120 + Math.random() * 300; d.style.cssText = "left:78%;top:18%;background:" + C[i % 6] + ";--x:" + (Math.cos(a) * r).toFixed(0) + "px;--y:" + (Math.sin(a) * r * .8 + 130).toFixed(0) + "px;--r:" + (Math.random() * 700 - 350).toFixed(0) + "deg"; b.appendChild(d); (function (x) { setTimeout(function () { x.remove(); }, 1600); })(d); } }

  /* ---- the red line that runs from one step to the next ---- */
  var R = $("#road"), rp = $$(".road-line path", R), len = 0;
  function road() {
    if (innerWidth <= 860) return; var b = R.getBoundingClientRect(), c = $$(".card-film", R).map(function (e) { var r = e.parentNode.getBoundingClientRect(), w = e.offsetWidth, f = e.parentNode.classList.contains("flip"); return { x: f ? r.width - w / 2 : w / 2, t: r.top - b.top + (r.height - e.offsetHeight) / 2, b: r.top - b.top + (r.height + e.offsetHeight) / 2 }; });
    var d = "M" + b.width / 2 + " -40 C" + b.width / 2 + " 0 " + c[0].x + " -30 " + c[0].x + " " + (c[0].t + 40);
    for (var i = 0; i < c.length - 1; i++) { var p = c[i], q = c[i + 1], m = (p.b + q.t) / 2; d += " L" + p.x + " " + (p.b - 10) + " C" + p.x + " " + (m + 26) + " " + q.x + " " + (m - 26) + " " + q.x + " " + (q.t + 30); }
    rp.forEach(function (x) { x.setAttribute("d", d); }); len = rp[1].getTotalLength(); rp[1].style.strokeDasharray = len; draw();
  }
  function draw() { if (!len) return; var b = R.getBoundingClientRect(), k = capture || still ? 1 : Math.max(0, Math.min(1, (innerHeight * .72 - b.top) / b.height)); rp[1].style.strokeDashoffset = len * (1 - k); }

  /* ---- calm mode, on the page as in the app ---- */
  function setCalm(on) { calm = on; html.classList.toggle("calm", on); $("#calm-switch").setAttribute("aria-checked", on); $("#calm-pill").hidden = !on; $$("video[data-loop],video[data-grow]").forEach(function (v) { if (on) v.pause(); else play(v); }); if (on) { tx = ty = 0; if (!run) { run = true; requestAnimationFrame(glide); } } }
  $("#calm-switch").addEventListener("click", function () { setCalm(!calm); }); $("#calm-pill").addEventListener("click", function () { setCalm(false); });

  /* ---- pages that stand up ---- */
  var pop = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); pop.unobserve(e.target); } }); }, { threshold: .12, rootMargin: "0px 0px -6% 0px" });
  $$(".step,.panel,.tile,.note,.board,.screen").forEach(function (e, i) { if (capture) e.classList.add("in"); else pop.observe(e); });

  /* ---- the opening stands up once its paper has arrived ---- */
  function ready() { hero.classList.add("ready"); }
  if (capture || still) ready(); else Promise.all($$(".hero img").map(function (i) { return i.decode ? i.decode().catch(function () {}) : 0; })).then(ready);
  var end = $(".end"), flyBox = $(".flyer-box");
  function depth() {
    if (capture || still) return; var y = scrollY, H = hero.offsetHeight; if (y < H && !calm) hero.style.setProperty("--sy", (y / H).toFixed(4));
    var r = end.getBoundingClientRect(); flyBox.style.setProperty("--fly", r.top < innerHeight ? Math.max(0, Math.min(1, (innerHeight - r.top) / Math.min(innerHeight, r.height) / .86)).toFixed(4) : 0);
  }

  var tick = false; addEventListener("scroll", function () { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; draw(); depth(); }); }, { passive: true });
  addEventListener("resize", road); if (document.fonts) document.fonts.ready.then(road);
  speak(lang); followTab(); depth(); window.SUMMI = { solve: function () { demo(true); }, state: function () { return { word: word, l: S.l, k: S.k, i: S.i, P: cur() && cur().P, done: !cur() }; }, calm: setCalm };
})();
