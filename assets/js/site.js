(function () {
  "use strict";
  var T = window.SUMMI_TEXTS, html = document.documentElement;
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

  /* Load posters near the viewport. Only visible clips should play. Calm
     and reduced-motion visitors can start a single clip explicitly. */
  var loops = $$("video[data-loop]");
  function labelClip(v) {
    var control = $(".clip-control", v.parentElement);
    if (!control) return;
    control.classList.toggle("running", !v.paused);
    $("span", control).textContent = get(v.paused ? "playClip" : "pauseClip");
  }
  function play(v, requested) {
    if ((!v.seen && !requested) || document.hidden || $("dialog[open]")) return;
    if (!requested && (v.userPaused || calm || still || capture || v.dataset.loop === "calm")) return;
    if (!v.src && !v.dataset.f) return;
    if (!v.src) v.src = v.dataset.f + ".mp4";
    v.play().catch(function () { labelClip(v); });
  }
  function load(v) {
    var name = v.dataset.loop;
    var file = "assets/loops/" + name + "_" + (v.hasAttribute("data-shared") ? "all" : lang);
    if (v.dataset.f === file) return;
    v.dataset.f = file;
    if (v.hasAttribute("src")) {
      v.pause();
      v.removeAttribute("src");
      v.load();
    }
    v.poster = file + ".jpg";
    play(v);
  }
  var near = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.near = true;
      load(e.target);
      near.unobserve(e.target);
    });
  }, { rootMargin: "500px 300px" });
  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var v = e.target;
      clearTimeout(v.startTimer);
      if (e.intersectionRatio >= .15) {
        // A jump to another section may pass a dozen clips in a moment.
        // Wait for the visitor to settle here before fetching an MP4.
        v.startTimer = setTimeout(function () { v.seen = true; play(v); }, 180);
      } else {
        v.seen = false;
        v.pause();
      }
    });
  }, { threshold: .15 });
  loops.forEach(function (v) {
    v.muted = true;
    if (capture) v.near = true;
    else { near.observe(v); seen.observe(v); }
    var control = $(".clip-control", v.parentElement);
    if (!control) return;
    v.addEventListener("play", function () { labelClip(v); });
    v.addEventListener("pause", function () { labelClip(v); });
    control.addEventListener("click", function () {
      v.userPaused = !v.paused;
      if (v.userPaused) v.pause();
      else { load(v); play(v, true); }
    });
  });
  function syncClips() {
    var pause = document.hidden || $("dialog[open]");
    loops.forEach(function (v) { if (pause) v.pause(); else play(v); });
  }
  document.addEventListener("visibilitychange", syncClips);
  var modals = new MutationObserver(syncClips);
  $$("dialog").forEach(function (d) { modals.observe(d, { attributes: true, attributeFilter: ["open"] }); });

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
  function followTab(hash) {
    var target = document.getElementById(hash.slice(1));
    if (hash === "#menu") target = $("#schoolboard");
    if (target && target.matches("[role=tab]")) selectTab(target);
  }
  addEventListener("hashchange", function () { followTab(location.hash); });
  // This includes links drawn on a new School board page, and works even
  // if the browser has already navigated to this particular hash.
  document.addEventListener("click", function (event) {
    var link = event.target.closest('a[href^="#"]');
    if (link) followTab(link.hash);
  });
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
  function showPicture(image, src, candidates) {
    if (image.getAttribute("src") === src && (!candidates || image.srcset === candidates)) return;
    // The browser can keep displaying the previous screen during a download.
    // Hide its tap targets until the picture matches the new question.
    image.setAttribute("aria-busy", "true");
    image.onload = image.onerror = function () { image.removeAttribute("aria-busy"); };
    if (candidates) image.srcset = candidates;
    image.src = src;
  }
  function localizeShot(link) {
    var preview = $("img", link), base = "assets/shots/" + link.dataset.shot + "-" + lang;
    var version = document.body.dataset.shotVersion;
    var small = base + "-small.webp" + version, full = base + ".webp" + version;
    link.href = full;
    preview.alt = get(preview.dataset.alt);
    var candidates = small + " 1180w, " + full + " 2360w";
    showPicture(preview, small, candidates);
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
    viewer.setAttribute("aria-labelledby", link.closest(".screen-page").getAttribute("aria-labelledby"));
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
  function motionLabel() {
    $(".motion").title = calm ? get("calmPill") + " · " + get("calmOff") : get("calmSwitch");
  }
  // Translated lines wrap differently, especially on a phone. Keep the
  // current exercise or question in place when switching languages.
  function readingPosition() {
    var edge = $(".top").offsetHeight + 50;
    var anchor = $$("main>section,.course,.tile,#free-play,.tabs,#faq,.faq details")
      .filter(function (e) { return e.getBoundingClientRect().top <= edge; }).pop();
    if (!anchor) return;
    var before = anchor.getBoundingClientRect().top;
    return function () {
      var shift = anchor.getBoundingClientRect().top - before;
      if (Math.abs(shift) >= 1) window.scrollBy({top: shift, behavior: "instant"});
    };
  }
  function speak(l, save) {
    var restore = save && readingPosition();
    lang = html.lang = l; document.title = T[l].title;
    shots.forEach(function (shot) {
      if (!shot.closest("#panel-schoolboard, #panel-example")) localizeShot(shot);
    });
    $$('a[href^="privacy.html"]').forEach(function (a) { a.href = "privacy.html?lang=" + l; });
    $$("[data-content]").forEach(function (e) { e.content = get(e.dataset.content); });
    $$("[data-t]").forEach(function (e) { if (e.tagName !== "TITLE") e.textContent = get(e.dataset.t); });
    $$("[data-h]").forEach(function (e) { var n = 0; e.innerHTML = get(e.dataset.h).replace(/(<[^>]+>)|([^\s<]+)/g, function (m, tag, w) { return tag || "<span class=\"w\" style=\"--i:" + n++ + "\">" + w + "</span>"; }); });
    $$(".langs button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.lang === l); });
    localizeCourses(l);
    loops.forEach(function (v) { if (v.near) load(v); labelClip(v); });
    if (!$("#film-cover")) resetFilm();
    $("#film-play") && $("#film-play").setAttribute("aria-label", T[l].filmPlay);
    if (save) {
      try { localStorage.setItem("summi-lang", l); } catch (e) {}
      var url = new URL(location.href);
      url.searchParams.set("lang", l);
      history.replaceState(null, "", url);
    }
    motionLabel();
    practice.localize(lang); localizeSchool(); html.classList.remove("wait");
    if (restore) restore();
  }
  $$(".langs button").forEach(function (b) { b.addEventListener("click", function () { if (b.dataset.lang !== lang) speak(b.dataset.lang, true); }); });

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

  var localizeCourses = window.createCourses(get, load, showPicture);
  var localizeSchool = window.createSchool(get, localizeShot);
  var practice = window.createPractice(function () { return calm || still || capture; });
  $$(".write-link, [data-practice]").forEach(function (link) {
    link.addEventListener("click", function () { practice.start(link.dataset.practice || "writing"); });
  });

  /* ---- calm mode, on the page as in the app ---- */
  function setCalm(on) {
    calm = on;
    html.classList.toggle("calm", on);
    $("#calm-switch").setAttribute("aria-checked", on);
    $(".motion").setAttribute("aria-pressed", on);
    motionLabel();
    loops.forEach(function (v) { if (on) v.pause(); else play(v); });
    if (on) {
      tx = ty = 0;
      if (!run) { run = true; requestAnimationFrame(glide); }
    }
  }
  $("#calm-switch").addEventListener("click", function () { setCalm(!calm); });
  $(".motion").addEventListener("click", function () { setCalm(!calm); });

  /* ---- pages that stand up ---- */
  var pop = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); pop.unobserve(e.target); } }); }, { threshold: .12, rootMargin: "0px 0px -6% 0px" });
  $$(".course,.tile,.note,.board,.screen").forEach(function (e, i) { if (capture) e.classList.add("in"); else pop.observe(e); });

  /* ---- the opening stands up once its paper has arrived ---- */
  function ready() { hero.classList.add("ready"); }
  if (capture || still) ready(); else Promise.all($$(".hero img").map(function (i) { return i.decode ? i.decode().catch(function () {}) : 0; })).then(ready);
  var end = $(".end"), flyBox = $(".flyer-box");
  function depth() {
    if (capture || still || calm) return; var y = scrollY, H = hero.offsetHeight; if (y < H && !calm) hero.style.setProperty("--sy", (y / H).toFixed(4));
    var r = end.getBoundingClientRect(); flyBox.style.setProperty("--fly", r.top < innerHeight ? Math.max(0, Math.min(1, (innerHeight - r.top) / Math.min(innerHeight, r.height) / .86)).toFixed(4) : 0);
  }

  var navLinks = $$(".nav a"), navTargets = navLinks.map(function (a) { return $(a.hash); });
  var highlighted;
  function highlightNav() {
    var boundary = Math.min(innerHeight * .42, 320), active;
    navTargets.forEach(function (section, i) {
      if (section.getBoundingClientRect().top <= boundary) active = navLinks[i];
    });
    if (active && active.hash === "#film" && $("#film").getBoundingClientRect().bottom < boundary) active = null;
    if (active && active.hash === "#faq" && $("#family").getBoundingClientRect().bottom < boundary) active = null;
    if (active === highlighted) return;
    if (highlighted) highlighted.removeAttribute("aria-current");
    if (active) active.setAttribute("aria-current", "location");
    highlighted = active;
  }
  var tick = false; addEventListener("scroll", function () { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; depth(); highlightNav(); }); }, { passive: true });
  addEventListener("resize", highlightNav); if (document.fonts) document.fonts.ready.then(highlightNav);
  speak(lang); followTab(location.hash); depth(); highlightNav();
  window.SUMMI = { solve: practice.solve, state: practice.state, calm: setCalm };
})();
