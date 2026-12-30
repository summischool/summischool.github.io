/* Play through an example on real app screens. The planner, the three
   lessons and the report always describe the anonymous sample family. */
window.createSchool = function (get, localizeShot) {
  "use strict";
  const $ = selector => document.querySelector(selector);
  const panel = id => $("#panel-" + id);
  const maps = ["board", "ideas", "me-world", "playtime"];
  const subjects = [
    ["math", "reading", "writing", "languages"],
    ["puzzles", "detective", "lamp"],
    ["discover", "body", "together"],
    ["free-play", "piano", "stories"]
  ];
  const route = ["school-math", "measure", "weight"];
  const pages = [...document.querySelectorAll(".board-choices button")];
  const previous = $("#route-back"), forward = $("#route-next"), home = $("#route-home");
  const board = panel("schoolboard"), example = panel("example");
  const games = [
    { screens: ["toys", "truck"], targets: [[17, 35, 25, 40], [62, 16, 20, 33]] },
    { screens: ["pans", "lighter"], targets: [[23, 16, 21, 31], [56, 32, 21, 31]] },
    { screens: ["seesaw", "heavier"], targets: [[42, 26, 23, 40], [79, 47, 13, 19]] }
  ];
  let page = 0, depth = 0, lesson = 2, result = null;

  function photo(id, file, alt) {
    const link = panel(id).querySelector(".shot");
    link.dataset.shot = file;
    localizeShot(link);
    link.querySelector("img").alt = alt;
  }

  /* Hit areas are percentages of the 1180 × 820 screen, independent
     of its white frame. Duplicate tap targets have visible equivalents. */
  function target(id, rect, title, action, mirror = false) {
    const link = typeof action === "string";
    const el = document.createElement(link ? "a" : "button");
    if (link) el.href = "#" + action;
    else {
      el.type = "button";
      el.addEventListener("click", action);
    }
    const [x, y, w, h] = rect;
    el.setAttribute("aria-label", title);
    el.title = title;
    if (mirror) el.tabIndex = -1;
    Object.assign(el.style, { left: x + "%", top: y + "%", width: w + "%", height: h + "%" });
    panel(id).querySelector(".hotspots").append(el);
    return el;
  }

  function go(id) {
    const tab = $("#" + id);
    tab.click();
    tab.focus({ preventScroll: true });
    const section = tab.closest("section"), bounds = section.getBoundingClientRect();
    if (bounds.top < 0 || bounds.top > innerHeight / 3) {
      // Keep the new question and the photo together, including on phones.
      tab.parentElement.scrollIntoView({ block: "start" });
    }
  }

  function choosePage(i, step = 0) {
    page = i;
    depth = step;
    const t = get("school"), caption = get("screens.schoolboard");
    const feature = t.highlights[page - 1];
    const picture = board.querySelector(".hotspots");
    const focusInside = picture.contains(document.activeElement);
    picture.replaceChildren();
    const explanation = board.querySelector(".caption p");
    explanation.setAttribute("aria-live", "polite");
    explanation.textContent = depth ? t.route[depth - 1][1] : feature ? feature[1] : caption.p;
    $(".board-choices").hidden = depth > 0;
    pages.forEach((b, n) => b.setAttribute("aria-pressed", page === n));
    previous.hidden = home.hidden = !depth;
    previous.textContent = "← " + t.back;
    const action = depth === route.length ? t.games[0].title : feature ? feature[0] : t.route[depth][0];
    forward.textContent = action + " →";
    if (depth) {
      photo("schoolboard", route[depth - 1], t.route[depth - 1][2]);
      target("schoolboard", [3, 4, 13, 11], t.back, () => previous.click(), true);
      target("schoolboard", [42, 1, 16, 6], t.start, () => choosePage(0), true);
      if (depth < route.length) {
        target("schoolboard", depth === 1 ? [66, 17, 31, 32] : [3, 18, 46, 61],
          t.route[depth][0], () => forward.click(), true).classList.add("cue");
      } else {
        target("schoolboard", [3, 18, 31, 61], t.games[0].title, () => openLesson(0), true).classList.add("cue");
        target("schoolboard", [35, 18, 62, 61], get("discoverT"), "discover");
      }
    } else {
      photo("schoolboard", maps[page], caption.alt + " " + t.tabs[page] + ". " + t.areas[page].join(", ") + ".");
      target("schoolboard", [3, 4, 15, 11], get("screens.play.label"), () => go("play"), true);
      pages.forEach((button, n) => {
        target("schoolboard", [3.3 + n * 23.55, 17, 22.8, 8.6], t.tabs[n], () => button.click(), true);
      });
      subjects[page].forEach((course, n) => {
        const rect = page ? [3 + 31.5 * n, 28, 30.5, 45] :
          [3 + (n % 2) * 47.1, 28 + Math.floor(n / 2) * 23, 46.5, 21];
        target("schoolboard", rect, t.areas[page][n], course === "math" ? () => choosePage(0, 1) : course);
      });
      target("schoolboard", [4, 74, 22, 8], get("screens.lessons.label"), () => go("lessons"));
      target("schoolboard", [27, 74, 27, 8], t.pin, () => openLesson(0));
    }
    target("schoolboard", [86, 4, 6, 10], get("screens.children.label"), "children");
    target("schoolboard", [92, 4, 6, 10], get("navParents"), "parents");
    if (focusInside) forward.focus({ preventScroll: true });
  }
  pages.forEach((b, i) => b.addEventListener("click", () => choosePage(i)));
  // Match the board's horizontal page turn. Leave vertical scrolling,
  // pinching and ordinary taps on the picture to the browser.
  const frame = board.querySelector(".screen-frame");
  let start;
  frame.addEventListener("touchstart", event => {
    start = !depth && event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  frame.addEventListener("touchcancel", () => { start = null; });
  frame.addEventListener("touchend", event => {
    if (!start || depth || event.touches.length) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX, dy = end.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) < Math.max(45, Math.abs(dy) * 1.5)) return;
    if (event.cancelable) event.preventDefault();
    const next = page + (dx < 0 ? 1 : -1);
    if (pages[next]) choosePage(next);
  }, {passive: false});
  $(".board-choices").addEventListener("keydown", event => {
    const step = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -2, ArrowDown: 2}[event.key];
    if (!step) return;
    event.preventDefault();
    const next = pages[pages.indexOf(event.target) + step];
    if (next) { next.focus({preventScroll: true}); next.click(); }
  });
  previous.addEventListener("click", () => {
    choosePage(0, depth - 1);
    if (!depth) forward.focus({ preventScroll: true });
  });
  home.addEventListener("click", () => {
    choosePage(0);
    pages[0].focus({ preventScroll: true });
  });
  forward.addEventListener("click", () => {
    if (depth === route.length) return openLesson(0);
    if (!page) return choosePage(0, depth + 1);
    const course = subjects[page][2];
    const sample = $("[data-sample=" + course + "]");
    if (sample && !sample.hidden) sample.click();
    else location.hash = course;
  });

  function openLesson(index) {
    lesson = index;
    result = null;
    renderLesson();
    go("example");
  }
  function answer(i) {
    result = i === 0;
    renderLesson();
  }
  function renderLesson() {
    const t = get("school.games." + lesson);
    const game = games[lesson];
    photo("example", game.screens[Number(result === true)], result ? t.yes : t.alt);
    example.querySelector("h3").textContent = t.title;
    example.querySelector(".caption p").textContent = t.ask;
    example.querySelector(".response").textContent = result === null ? "" : result ? t.yes : t.hint;
    example.querySelector(".hotspots").replaceChildren();
    $("#example-reset").hidden = !result;
    example.querySelectorAll("[data-answer]").forEach((button, i) => {
      button.textContent = t.options[i];
      button.classList.toggle("correct", result === true && !i);
      button.setAttribute("aria-disabled", result === true);
      if (!result) target("example", game.targets[i], t.options[i], () => button.click(), true);
    });
    target("example", [0, 0, 8, 11], get("school.pick"), () => go("lessons"), true);
    target("example", [92, 0, 8, 11], get("tryAgain"), () => openLesson(lesson));
  }
  example.querySelectorAll("[data-answer]").forEach((b, i) => b.addEventListener("click", () => {
    if (!result) answer(i);
  }));
  $("#example-reset").addEventListener("click", () => openLesson(lesson));
  document.querySelectorAll("[data-go]").forEach(b => b.addEventListener("click", () => go(b.dataset.go)));
  document.querySelectorAll("[data-lesson]").forEach(b => b.addEventListener("click", () => openLesson(+b.dataset.lesson)));

  document.querySelectorAll('a[href="#menu"]').forEach(a => a.addEventListener("click", () => choosePage(0)));

  return function localize() {
    choosePage(page, depth);
    renderLesson();
    ["planner", "lessons", "play", "overview", "report", "exercise"].forEach(id => panel(id).querySelector(".hotspots").replaceChildren());
    target("overview", [80, 46, 16, 5], get("school.report"), () => go("report"), true).classList.add("cue");
    target("report", [22, 71, 76, 7], get("school.detail"), () => go("exercise"), true).classList.add("cue");
    target("exercise", [24, 91, 24, 5], get("school.related"), () => go("related"), true).classList.add("cue");
    target("planner", [51, 65, 16, 9], get("school.assign"), () => go("lessons"), true).classList.add("cue");
    get("school.games").forEach((game, i) => {
      target("lessons", [3 + 31.5 * i, 19, 30.5, 61], game.title, () => openLesson(i), true);
    });
    target("lessons", [4, 4, 12, 10], get("school.back"), () => go("planner"), true);
    target("play", [9, 1, 14, 14], get("screens.schoolboard.label"), () => go("schoolboard"), true);
    target("play", [92, 3, 7, 11], get("navParents"), "parents");
  };
};
