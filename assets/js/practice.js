/* Three small, local exercises. The reading tiles and the writing board share
   the app's stroke templates. Leave a page and the practice goes with it. */
window.createPractice = function (isQuiet) {
  "use strict";
  const $ = selector => document.querySelector(selector);
  const letters = window.SUMMI_LETTERS;
  const pad = $("#pad"), prize = $("#prize"), say = $("#try-say"), show = $("#try-show");
  const check = $("#check"), next = $("#try-next"), listen = $("#listen"), reset = $("#reset");
  const activities = [...document.querySelectorAll("[data-activity]")];
  const samples = $(".samples"), pageLink = $(".task-link");
  const sets = [
    { missing: [1], item: "kuiken", math: "3", total: 3, supply: 5 },
    { missing: [1, 2], item: "appel", math: "5", total: 5, supply: 8 },
    { missing: [1, 2, 3], item: "ster", math: "3 + 4", total: 7, supply: 10 }
  ];
  const voice = new Audio();
  const picture = i => [lang === "es" ? "zon" : "kat", "maan", "raket"][i];
  const sticker = name => "assets/stickers/" + name + ".webp";
  let lang, texts, p, activity = "writing", word = 0, solved = false, trace, reading, count;

  function svg(name, props, parent) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", name);
    for (const [key, value] of Object.entries(props)) node.setAttribute(key, value);
    parent.append(node);
    return node;
  }
  function button(parent, label) {
    const node = document.createElement("button");
    node.type = "button";
    node.setAttribute("aria-label", label);
    parent.append(node);
    return node;
  }
  function icon(parent, name) {
    const image = new Image();
    image.src = sticker(name);
    image.alt = "";
    parent.append(image);
  }
  function path(points) {
    return "M" + points.map(([x, y]) => x.toFixed(1) + " " + y.toFixed(1)).join("L");
  }
  function glyph(parent, letter) {
    const template = letters[letter];
    const g = svg("svg", { viewBox: "-0.05 0 " + (template.w + .1) + " 1", "aria-hidden": true }, parent);
    for (const stroke of template.s) {
      svg("path", { d: "M" + stroke.join("L"), fill: "none", stroke: "currentColor", "stroke-width": .088,
        "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
    }
  }

  /* Sample the centre line evenly, so the pen has the same speed and
     tolerance on straight and curved parts of every letter. */
  function sample(points, spacing = 3) {
    const out = [points[0]];
    let distance = 0;
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1], dx = points[i][0] - x, dy = points[i][1] - y;
      const length = Math.hypot(dx, dy);
      while (distance + spacing <= length) {
        distance += spacing;
        out.push([x + dx * distance / length, y + dy * distance / length]);
      }
      distance -= length;
    }
    out.push(points.at(-1));
    return out;
  }

  function writingBoard() {
    const answer = p.words[word];
    const width = [...answer].reduce((w, c) => w + letters[c].w + .1, -.1);
    const em = Math.min(390, 860 / width), start = (1000 - width * em) / 2;
    const top = 26 + (390 - em) / 2 - em * .02, sw = em * .098;
    pad.replaceChildren();
    for (const [y, color, dash] of [[.38, "#c2d6e8", "2 12"], [.8, "#94b6db", "none"]]) {
      svg("path", { d: "M50 " + (top + em * y + (y < .5 ? -sw / 2 : sw / 2)) + "H950",
        stroke: color, "stroke-width": 3, "stroke-dasharray": dash, "stroke-linecap": "round" }, pad);
    }
    const group = svg("g", { class: "word" }, pad);
    const todo = [];
    let x = start;
    [...answer].forEach((letter, n) => {
      const target = sets[word].missing.includes(n);
      const g = svg("g", {}, group);
      g.style.animationDelay = n * 70 + "ms";
      const strokes = letters[letter].s.map(stroke => {
        const points = sample(stroke.map(([a, b]) => [x + a * em, top + b * em]));
        const line = { d: path(points), fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" };
        if (!target) {
          svg("path", { ...line, stroke: "#2576bd", "stroke-width": sw }, g);
          return;
        }
        const dots = word === 2;
        if (!dots) svg("path", { ...line, stroke: "#cfdce8", "stroke-width": sw * 1.12 }, g);
        svg("path", { ...line, stroke: dots ? "#94aac3" : "#fff", "stroke-width": dots ? 9 : 5,
          "stroke-dasharray": dots ? "1 21" : "1 15" }, g);
        return { points, ink: svg("path", { ...line, d: "", stroke: "#df3d39", "stroke-width": sw }, g) };
      });
      if (target) todo.push(strokes);
      x += (letters[letter].w + .1) * em;
    });

    const star = svg("g", { class: "grab", tabindex: 0, role: "button", "aria-label": texts.tryStar }, pad);
    const radius = Math.max(26, em * .09);
    svg("circle", { r: radius * 2.8, fill: "transparent" }, star);
    svg("circle", { r: radius * 1.05, fill: "none", stroke: "#ffbf18", "stroke-width": 6, class: "ring" }, star);
    const starPoints = Array.from({ length: 10 }, (_, i) => {
      const r = i % 2 ? radius * .57 : radius * 1.13, a = i * Math.PI / 5;
      return [r * Math.sin(a), -r * Math.cos(a)];
    });
    svg("path", { d: path(starPoints) + "Z", fill: "#ffca2e", stroke: "#fff",
      "stroke-width": 6, "stroke-linejoin": "round", "paint-order": "stroke" }, star);
    trace = { todo, star, group, em, start, width: width * em, base: top + em * .8, letter: 0, stroke: 0, i: 0 };
    placeStar();
  }
  function current() {
    return trace?.todo[trace.letter]?.[trace.stroke];
  }
  function placeStar() {
    const c = current();
    if (!c) { trace.star.style.display = "none"; return; }
    const [x, y] = c.points[trace.i];
    trace.star.setAttribute("transform", "translate(" + x + " " + y + ")");
  }
  function advance(i) {
    const c = current();
    trace.i = i;
    c.ink.setAttribute("d", path(c.points.slice(0, i + 1)));
    if (i === c.points.length - 1) {
      trace.i = 0;
      trace.stroke++;
      if (!current()) { trace.stroke = 0; trace.letter++; }
      if (!current() && !trace.preview) finishWriting();
    }
    placeStar();
  }
  function finishWriting() {
    const { group, start, width, base } = trace;
    const scale = Math.min(1, 640 / width), left = 46 + (640 - width * scale) / 2;
    for (const g of group.children) g.classList.add("done");
    group.style.transform = "translate(" + (left - start * scale) + "px," + (base * (1 - scale)) + "px) scale(" + scale + ")";
    prize.src = sticker(picture(word));
    prize.hidden = false;
    prize.className = picture(word);
    finish(texts.tryDone[word]);
  }
  function cancelTrace() {
    if (!trace) return;
    cancelAnimationFrame(trace.frame);
    clearTimeout(trace.timeout);
    pad.classList.remove("busy");
    trace = null;
  }

  /* A preview only draws on the current letter. Restore the user's own
     ink afterwards, even when they asked halfway through a stroke. */
  function demo(keep) {
    if (!current() || trace.frame || trace.preview || trace.drag) return;
    const { letter, stroke, i } = trace;
    const ink = trace.todo[letter].map(s => s.ink.getAttribute("d"));
    trace.preview = !keep;
    if (!keep) {
      trace.stroke = trace.i = 0;
      trace.todo[letter].forEach(s => s.ink.setAttribute("d", ""));
      placeStar();
    }
    show.setAttribute("aria-disabled", "true");
    let last = 0, position = trace.i;
    function step(time) {
      const elapsed = last ? Math.min(time - last, 45) : 16;
      last = time;
      position += elapsed * trace.em * .00035;
      const end = current().points.length - 1;
      const target = Math.min(end, Math.floor(position));
      if (target > trace.i) advance(target);
      if (target === end) position = 0;
      if (current() && trace.letter === letter) {
        trace.frame = requestAnimationFrame(step);
        return;
      }
      trace.frame = 0;
      if (keep) { show.removeAttribute("aria-disabled"); return; }
      trace.timeout = setTimeout(() => {
        trace.todo[letter].forEach((s, j) => s.ink.setAttribute("d", ink[j]));
        Object.assign(trace, { letter, stroke, i, preview: false });
        trace.star.style.display = "";
        placeStar();
        show.removeAttribute("aria-disabled");
      }, 650);
    }
    trace.frame = requestAnimationFrame(step);
  }

  function point(e) {
    return new DOMPoint(e.clientX, e.clientY).matrixTransform(pad.getScreenCTM().inverse());
  }
  function onStar(e) {
    if (!current() || trace.frame || trace.preview) return false;
    const p = point(e), [x, y] = current().points[trace.i];
    return Math.hypot(p.x - x, p.y - y) <= trace.em * .32;
  }
  function move(e) {
    if (!current() || trace.drag?.id !== e.pointerId) return;
    const d = trace.drag;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 3) return;
    d.moved = true;
    const p = point(e), points = current().points;
    const end = Math.min(points.length - 1, trace.i + Math.round(trace.em * .12));
    let best = -1, distance = trace.em * .17;
    for (let i = trace.i; i <= end; i++) {
      const dist = Math.hypot(points[i][0] - p.x, points[i][1] - p.y);
      if (dist < distance) { best = i; distance = dist; }
    }
    if (best < 0) return;
    if (end === points.length - 1 && end - best < 5) best = end;
    if (best <= trace.i) return;
    advance(best);
    if (best === points.length - 1 && current()) {
      const [x, y] = current().points[0];
      if (Math.hypot(x - p.x, y - p.y) >= trace.em * .3) trace.drag = null;
    }
  }
  // The rest of the sheet remains a scroll surface on a phone.
  pad.addEventListener("touchstart", e => {
    if (e.cancelable && e.touches.length === 1 && onStar(e.touches[0])) e.preventDefault();
  }, { passive: false });
  pad.addEventListener("touchmove", e => {
    if (e.cancelable && trace?.drag) e.preventDefault();
  }, { passive: false });
  pad.addEventListener("pointerdown", e => {
    if (!e.isPrimary || e.button !== 0 || !onStar(e)) return;
    trace.drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    pad.classList.add("busy");
    pad.setPointerCapture(e.pointerId);
  });
  pad.addEventListener("pointermove", move);
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) {
    pad.addEventListener(event, e => {
      if (!trace || (trace.drag && trace.drag.id !== e.pointerId)) return;
      if (event === "pointerup") move(e);
      const tap = trace.drag && !trace.drag.moved && event === "pointerup";
      trace.drag = null;
      pad.classList.remove("busy");
      if (tap) demo(true);
    });
  }
  pad.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (!e.repeat) demo(true); }
  });
  pad.addEventListener("click", e => { if (!e.detail && e.target === trace?.star) demo(true); });

  /* A wrong tile stays in the tray. After a second try the next matching
     letter gets a gold rim. The two vowels in moon are interchangeable. */
  function readingBoard() {
    const answer = p.words[word], slots = $("#slots"), tray = $("#tiles");
    $("#picture").src = sticker(picture(word));
    $("#picture").alt = answer;
    slots.setAttribute("aria-hidden", "true");
    slots.replaceChildren();
    tray.replaceChildren();
    reading = { position: 0, misses: 0 };
    for (const letter of answer) {
      const slot = document.createElement("i");
      slots.append(slot);
      glyph(slot, letter);
    }
    const mixed = [...answer];
    for (let i = mixed.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
    }
    if (mixed.join("") === answer) mixed.push(mixed.shift());
    mixed.forEach(letter => {
      const tile = button(tray, letter);
      tile.dataset.letter = letter;
      glyph(tile, letter);
      tile.addEventListener("click", () => {
        if (solved || tile.hasAttribute("aria-disabled")) return;
        if (letter !== answer[reading.position]) {
          say.textContent = p.readRetry;
          if (++reading.misses >= 2) hint();
          return;
        }
        reading.misses = 0;
        say.textContent = "";
        tile.setAttribute("aria-disabled", "true");
        tray.querySelector(".hinted")?.classList.remove("hinted");
        slots.children[reading.position++].classList.add("filled");
        if (reading.position === answer.length) finish(p.readDone);
      });
    });
  }
  function hint() {
    const letter = p.words[word][reading.position];
    const tile = $('#tiles button[data-letter="' + letter + '"]:not([aria-disabled])');
    if (tile) {
      tile.classList.add("hinted");
      say.textContent = p.readRetry + " " + letter;
    }
  }

  function mathBoard() {
    const objects = $("#objects"), set = sets[word];
    $("#sum").textContent = set.math;
    objects.replaceChildren();
    objects.style.setProperty("--columns", set.supply === 8 ? 4 : 5);
    count = 0;
    for (let i = 0; i < set.supply; i++) {
      const item = button(objects, p.objects[word] + " " + (i + 1));
      item.setAttribute("aria-pressed", "false");
      icon(item, set.item);
      item.addEventListener("click", () => {
        if (solved) return;
        const chosen = item.getAttribute("aria-pressed") !== "true";
        item.setAttribute("aria-pressed", chosen);
        count += chosen ? 1 : -1;
        say.textContent = p.selected + " " + count;
      });
    }
  }
  check.addEventListener("click", () => {
    const goal = sets[word].total;
    if (count !== goal) {
      say.textContent = count + " · " + (count > goal ? p.fewer : p.more);
      return;
    }
    $("#objects").querySelectorAll("button").forEach(b => b.setAttribute("aria-disabled", "true"));
    if (word === 2) $("#sum").textContent += " = " + goal;
    finish(p.mathDone);
  });

  function finish(message) {
    solved = true;
    const moveFocus = document.activeElement === show || document.activeElement === check ||
      document.activeElement === trace?.star || document.activeElement.closest("#tiles");
    say.textContent = message;
    show.hidden = check.hidden = true;
    next.hidden = false;
    next.textContent = word === sets.length - 1 ? texts.tryAgain : texts.tryNext;
    if (moveFocus) next.focus({ preventScroll: true });
    if (isQuiet()) return;
    const colors = ["#e8443a", "#ffcb3d", "#5b9e33", "#2b7fcb", "#ff9bb3", "#8f7ad6"];
    for (let i = 0; i < 28; i++) {
      const piece = document.createElement("i");
      piece.className = "bit";
      const a = i * 2.4, r = 90 + Math.random() * 200;
      piece.style.cssText = "background:" + colors[i % 6] + ";--x:" + Math.cos(a) * r +
        "px;--y:" + (Math.sin(a) * r * .8 + 120) + "px;--r:" + (i * 37 - 380) + "deg";
      $(".board").append(piece);
      setTimeout(() => piece.remove(), 1600);
    }
  }

  function select(index, focus = false) {
    voice.pause();
    listen.classList.remove("playing");
    cancelTrace();
    word = index;
    solved = false;
    reading = null;
    const math = activity === "math", writing = activity === "writing";
    $(".board").querySelectorAll(".bit").forEach(bit => bit.remove());
    $(".pad-box").hidden = !writing;
    $("#build-word").hidden = activity !== "reading";
    $("#count").hidden = !math;
    prize.hidden = next.hidden = true;
    say.textContent = "";
    listen.hidden = show.hidden = math;
    check.hidden = !math;
    show.removeAttribute("aria-disabled");
    show.textContent = writing ? texts.tryShow : p.hint;
    $("#try-title").textContent = math ? p.mathTitle : writing ? texts.tryTitle : p.readTitle;
    $("#try-text").textContent = math ? p.mathText[word] : writing ? texts.tryText : p.readText;
    [...samples.children].forEach((choice, i) => choice.setAttribute("aria-pressed", i === word));
    if (writing) writingBoard();
    else if (math) mathBoard();
    else readingBoard();
    if (focus) (writing ? trace.star : $(math ? "#objects button" : "#tiles button")).focus({ preventScroll: true });
  }
  function openSubject(name, index) {
    activity = name;
    activities.forEach(b => b.setAttribute("aria-pressed", b.dataset.activity === name));
    pageLink.href = "#" + name;
    pageLink.firstElementChild.textContent = p["see" + name[0].toUpperCase() + name.slice(1)];
    samples.replaceChildren();
    sets.forEach((set, i) => {
      const math = name === "math";
      const label = math ? set.math + " " + p.groups[i] : p.words[i];
      const b = button(samples, label);
      icon(b, math ? set.item : picture(i));
      const span = document.createElement("span");
      span.textContent = math ? set.math : p.words[i];
      b.append(span);
      b.addEventListener("click", () => select(i));
    });
    select(index);
  }
  listen.addEventListener("click", () => {
    const wordText = p.words[word];
    voice.src = "assets/voice/" + lang + "-" + wordText + ".mp3";
    voice.play().catch(error => {
      if (error.name !== "AbortError") say.textContent = wordText;
    });
  });
  voice.addEventListener("playing", () => listen.classList.add("playing"));
  for (const event of ["pause", "ended", "error"]) voice.addEventListener(event, () => listen.classList.remove("playing"));
  activities.forEach(b => b.addEventListener("click", () => {
    if (activity !== b.dataset.activity) openSubject(b.dataset.activity, 0);
  }));
  show.addEventListener("click", () => activity === "reading" ? hint() : demo(false));
  reset.addEventListener("click", () => select(word));
  next.addEventListener("click", () => select((word + 1) % sets.length, true));

  return {
    localize(language) {
      lang = language;
      texts = window.SUMMI_TEXTS[lang];
      p = texts.practice;
      openSubject(activity, word);
    },
    start: name => openSubject(name, 0),
    solve: () => demo(true),
    state: () => ({ activity, word, l: trace?.letter, k: trace?.stroke, i: trace?.i, P: current()?.points, done: solved })
  };
};
