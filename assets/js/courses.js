/* The clips are from the app. Each short question pairs an app screen with
   a choice made on the website. Nothing here changes a child's progress. */
window.createCourses = function (get, load, showPicture) {
  "use strict";
  const $ = (s, root = document) => root.querySelector(s);
  const all = (s, root = document) => [...root.querySelectorAll(s)];

  const courses = all(".course").map(article => {
    const reel = $(".reel", article), film = $("video", article);
    const buttons = all("button", reel), notes = all(".lesson-note", article);
    let current = 0;
    function select(i) {
      current = i;
      const step = get("courses." + article.id + ".steps." + i);
      buttons.forEach((b, n) => {
        b.setAttribute("aria-pressed", i === n);
        notes[n].classList.toggle("chosen", i === n);
      });
      film.dataset.loop = step.clip;
      if (film.near) load(film);
    }
    buttons.forEach((button, i) => button.addEventListener("click", () => select(i)));
    return function localize(lang) {
      get("courses." + article.id + ".steps").forEach((step, i) => {
        $("img", buttons[i]).src = "assets/loops/" + step.clip + "_" + lang + ".jpg";
      });
      select(current);
    };
  });

  const dialog = $("#course-view");
  const samples = all("[data-sample]");
  const answers = all(".answers button", dialog);
  const response = $(".response", dialog), photo = $(".sample-picture img", dialog);
  const transcript = $("details", dialog), listen = $("#sample-audio");
  const voice = new Audio();
  const previous = $("#previous-course"), next = $("#next-course");
  let current, question, sound, solved;
  // Matching parts of the illustration can be tapped as well as the
  // labelled answers. These are percentages of each 16:9 picture.
  const regions = {
    discover: [[[34, 24, 13, 23]], [[58, 18, 13, 23]]],
    lamp: [[[66, 57, 8, 18]], [[75, 57, 8, 18]]],
    puzzles: [[[46, 50, 12, 22]], [[59, 50, 24, 22]]],
    piano: [[[17, 64, 13, 31]], [[68, 64, 15, 31]]],
    stories: [[[28, 33, 21, 51]], [[50, 33, 21, 51]]],
    detective: [[[78, 35, 16, 54]], [[57, 46, 15, 44]]],
    together: [[[31, 77, 15, 21]], [[48, 77, 15, 21]]],
    body: [[[47, 14, 17, 19]], []],
    languages: [
      [[56, 14, 12, 27], [42, 49, 12, 27], [56, 49, 12, 27]],
      [[42, 14, 12, 27], [70, 14, 12, 27], [70, 49, 12, 27]]
    ],
    vocabulary: [[[32, 68, 36, 27]], [[8, 7, 12, 43]]]
  };
  const spots = $(".sample-spots");
  function linkPicture(topic) {
    spots.replaceChildren();
    regions[topic].forEach((group, i) => {
      for (const [left, top, width, height] of group) {
        const spot = document.createElement("button");
        spot.type = "button";
        spot.tabIndex = -1;
        spot.setAttribute("aria-label", question.answers[i]);
        spot.dataset.choice = i;
        Object.assign(spot.style, {left: left + "%", top: top + "%", width: width + "%", height: height + "%"});
        spot.addEventListener("click", () => answers[i].click());
        spots.append(spot);
      }
    });
  }
  function show(index) {
    voice.pause();
    current = index;
    solved = false;
    const topic = samples[index].dataset.sample;
    const lang = document.documentElement.lang;
    question = get("questions." + topic);
    const suffix = samples[index].hasAttribute("data-shared") ? "" : "-" + lang;
    showPicture(photo, "assets/examples/" + topic + suffix + ".webp" + document.body.dataset.shotVersion);
    photo.alt = question.alt;
    linkPicture(topic);
    $("#sample-title").textContent = get(topic + "T");
    $("#sample-ask").textContent = question.ask;
    $(".about-course .stamp").textContent = question.badge;
    $(".about-course p").textContent = question.p;
    $("#sample-number").textContent = (index + 1) + " / " + samples.length;
    response.textContent = "";
    answers.forEach((button, i) => {
      button.textContent = question.answers[i];
      button.classList.remove("correct");
      button.setAttribute("aria-disabled", false);
    });
    sound = {piano: "bell", stories: lang + "-whale", languages: lang === "en" ? "es-gato" : "en-cat"}[topic];
    $(".sample-listen").hidden = !sound;
    transcript.open = false;
    $("p", transcript).textContent = question.transcript || "";
    $("p", transcript).lang = topic === "languages" ? (lang === "en" ? "es" : "en") : lang;
    dialog.scrollTop = 0;
    if (!dialog.open) dialog.showModal();
  }
  answers.forEach((button, i) => button.addEventListener("click", () => {
    if (solved) return;
    solved = i === +samples[current].dataset.correct;
    if (solved) {
      voice.pause();
      button.classList.add("correct");
      for (const spot of spots.children) {
        spot.disabled = true;
        if (+spot.dataset.choice === i) spot.classList.add("match");
      }
      answers.forEach(choice => choice.setAttribute("aria-disabled", true));
    }
    response.textContent = solved ? question.yes : question.hint;
  }));
  function nameAudio() {
    $("span", listen).textContent = get(voice.paused ? "practice.listen" : "stopSound");
  }
  voice.addEventListener("playing", nameAudio);
  voice.addEventListener("pause", nameAudio);
  listen.addEventListener("click", () => {
    if (!voice.paused) { voice.pause(); return; }
    voice.src = "assets/voice/" + sound + ".mp3";
    voice.play().catch(error => {
      if (error.name !== "AbortError") transcript.open = true;
    });
  });
  samples.forEach((button, i) => {
    if (dialog.showModal) button.addEventListener("click", () => show(i));
    else button.hidden = true;
  });
  dialog.addEventListener("close", () => voice.pause());
  dialog.addEventListener("click", e => {
    if (e.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
  });
  previous.addEventListener("click", () => show((current + samples.length - 1) % samples.length));
  next.addEventListener("click", () => show((current + 1) % samples.length));

  dialog.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      (event.key === "ArrowLeft" ? previous : next).click();
    }
  });

  /* One game at a time, keeping native scrolling and snapping on touch. */
  const games = $("#games"), left = $("#previous-game"), right = $("#next-game");
  function markEnds() {
    left.disabled = games.scrollLeft < 2;
    right.disabled = games.scrollLeft + games.clientWidth >= games.scrollWidth - 2;
  }
  function advance(delta) {
    const step = games.children[1].offsetLeft - games.children[0].offsetLeft;
    games.scrollBy({left: delta * step});
  }
  left.addEventListener("click", () => advance(-1));
  right.addEventListener("click", () => advance(1));
  games.addEventListener("scroll", markEnds, {passive: true});
  window.addEventListener("resize", markEnds);
  return function localize(lang) {
    courses.forEach(localize => localize(lang));
    markEnds();
  };
};
