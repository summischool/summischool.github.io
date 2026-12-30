// node tools/build.mjs : writes index.html from tools/template.html, with the Dutch texts filled in.
// The page itself swaps every text for the visitor's language (assets/js/texts.js holds all three).
import fs from 'node:fs'; import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), read = f => fs.readFileSync(root + f, 'utf8');
const box = { window: {} }; vm.runInNewContext(read('assets/js/texts.js'), box); const T = box.window.SUMMI_TEXTS.nl;
const stage = JSON.parse(read('assets/stage/stage.json'));
const at = (p, texts = T) => p.split('.').reduce((o, k) => o[k], texts);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const attr = s => esc(s).replace(/"/g, '&quot;');
let html = read('tools/template.html');
html = html.replace('{{TITLE}}', attr(T.title)).replaceAll('{{DESCRIPTION}}', attr(T.description));

// Keep the text tracks and their films on the same edit for returning visitors.
const film = createHash('sha256');
for (const lang of ['nl', 'en', 'es']) {
  for (const ext of ['mp4', 'vtt']) film.update(fs.readFileSync(root + `assets/film/trailer_${lang}.${ext}`));
}
html = html.replaceAll('{{FILM_VERSION}}', film.digest('hex').slice(0, 10));

// the opening: layers from far to near; data-d = how far a layer moves with the pointer
const box4 = n => { const [x, y, w, h] = stage[n]; return `left:${x}%;top:${y}%;width:${w}%;height:${h}%`; };
const layer = (n, d, cls, s, t) => `<img class="${cls}" src="assets/stage/${n}.webp" alt="" data-d="${d}" style="${box4(n)};--s:${s};--in:${t}s">`;
const friend = (n, d, t) => `<button class="friend f-${n}" tabindex="-1" aria-hidden="true" data-d="${d}" style="${box4(n)};--s:26;--in:${t}s"><img src="assets/stage/${n}.webp" alt=""></button>`;
const plane = (c, a) => `<div class="stage ${c}">${a.join('')}</div>`;
html = html.replace('{{STAGE}}', [
  plane('fit up', [layer('zon', 3, 'hang h1', 70, .5), layer('wolk2', 3, 'hang h2', 70, .62), layer('wolk1', 3, 'hang h4', 70, .7)]),
  plane('wide', [layer('ver', 4, 'far', 64, .05)]),
  plane('fit up', [...['nl', 'en', 'es'].map(l => layer('vliegtuig_' + l, 9, 'plane only-' + l, 34, .7))]),
  plane('wide', [layer('ballon', 7, 'hang h3', 40, .78), layer('vloer', 8, 'ground', 26, .12), friend('walvis', 8, .72), friend('schip', 9, .52), layer('golven', 10, 'waves', 20, .3),
    friend('eenhoorn', 9, .78), friend('trein', 9, .6), friend('zonnebloem', 10, .9), friend('robot', 10, .84), friend('vos', 11, .96), friend('kikker', 11, 1.04), layer('voorgrond', 24, 'front', -30, .5)]),
  plane('fit', [`<div class="boy" data-d="17" style="--s:0;--in:.34s"><img class="him" src="assets/stage/jongen.webp" alt="" style="${box4('jongen')}"><img class="blink" src="assets/stage/knipoog.webp" alt="" style="${box4('knipoog')}"></div>`]),
].join('\n    '));

// cut-paper edges between the sections, each with its corrugated side
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const edge = (fill, seed) => { const r = rnd(seed), n = 9, P = Array.from({ length: n + 1 }, (_, i) => [i * 1440 / n, 34 + r() * 40]); let d = `M0 ${P[0][1].toFixed(1)}`; for (let i = 0; i < n; i++) { const [a, b] = P[i], [c, e] = P[i + 1], m = (a + c) / 2; d += ` C${m.toFixed(1)} ${b.toFixed(1)} ${m.toFixed(1)} ${e.toFixed(1)} ${c.toFixed(1)} ${e.toFixed(1)}`; } const id = 'k' + seed;
  return `<svg class="edge" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="${id}" width="9" height="20" patternUnits="userSpaceOnUse"><rect width="9" height="20" fill="#c99a62"/><rect x="4.500" width="3" height="20" fill="#a97a48"/></pattern></defs><path d="${d} V101 H0Z" transform="translate(0 -11)" fill="url(#${id})"/><path d="${d} V101 H0Z" fill="${fill}"/></svg>`; };
const E = { DESK: ['#fff6e6', 101], MENU: ['#202c69', 7], PLAN: ['#fff6e6', 13], FILM: ['#25357f', 11], LEARN: ['#ffda80', 37], MORE: ['#cfeaf7', 41], CALM: ['#dfe3f6', 53], TEACH: ['#fff6e6', 67], FREE: ['#c7352d', 71], PARENTS: ['#e4f3d3', 83] };
for (const [k, [c, s]] of Object.entries(E)) html = html.replace(`{{EDGE_${k}}}`, edge(c, s));

// Keep real screens readable at full size. Without JavaScript each panel is a regular link.
// The hit areas belong to these precise versions of the screenshots.
const screens = createHash('sha256');
for (const directory of ['assets/shots/', 'assets/examples/']) {
  for (const filename of fs.readdirSync(root + directory).sort()) {
    if (filename.endsWith('.webp')) screens.update(fs.readFileSync(root + directory + filename));
  }
}
const shotVersion = '?v=' + screens.digest('hex').slice(0, 10);
html = html.replace('{{SHOT_VERSION}}', shotVersion);
function checkShot(file) {
  for (const lang of Object.keys(box.window.SUMMI_TEXTS)) {
    for (const suffix of ['-small.webp', '.webp']) exists('assets/shots/' + file + '-' + lang + suffix);
  }
}
for (const file of ['ideas', 'me-world', 'playtime', 'school-math', 'measure', 'weight', 'toys', 'truck', 'pans', 'lighter', 'heavier']) checkShot(file);
const boardControls = `
      <div class="board-choices" role="group" aria-labelledby="schoolboard">
        ${[0, 1, 2, 3].map(i => `<button type="button" data-page="${i}" aria-pressed="${!i}" data-t="school.tabs.${i}"></button>`).join('')}
      </div>
      <div class="route-controls">
        <button type="button" id="route-back" hidden></button>
        <button type="button" id="route-next"></button>
        <button type="button" id="route-home" data-t="school.start" hidden></button>
      </div>`;
const screenExtras = {
  schoolboard: boardControls,
  planner: '<button class="btn small blue" type="button" data-go="lessons" data-t="school.assign"></button>',
  lessons: `<div class="assignments">${[0, 1, 2].map(i => `<button type="button" data-lesson="${i}" data-t="school.games.${i}.title"></button>`).join('')}</div>`,
  example: `<div class="answers"><button type="button" data-answer="0"></button><button type="button" data-answer="1"></button></div>
        <p class="response" role="status"></p><button class="plain" type="button" id="example-reset" data-t="tryAgain" hidden></button><button class="plain" type="button" data-go="lessons" data-t="school.pick"></button>`,
  overview: '<button type="button" class="plain" data-go="report" data-t="school.report"></button>',
  report: '<button type="button" class="plain" data-go="exercise" data-t="school.detail"></button>',
  exercise: '<button type="button" class="plain" data-go="related" data-t="school.related"></button>',
  related: '<a class="plain" href="#planner" data-t="school.seePlanner"></a>'
};
const gallery = (title, items) => {
  const tabs = items.map(([id], i) =>
    `<button type="button" role="tab" id="${id}" aria-controls="panel-${id}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}" data-t="screens.${id}.label"></button>`);
  const panels = items.map(([id, file, height = 1640], i) => {
    const text = T.screens[id], path = `assets/shots/${file}-nl`;
    checkShot(file);
    return `<div class="screen-page${i ? '' : ' active'}" id="panel-${id}" role="tabpanel" aria-labelledby="${id}">
      <div class="caption">
        ${text.h ? `<h3 data-t="screens.${id}.h"></h3>\n        ` : ''}<p data-t="screens.${id}.p"></p>${text.note ? `\n        <p class="tip" data-t="screens.${id}.note"></p>` : ''}${screenExtras[id] || ''}
      </div>
      <div class="screen-frame">
        <a class="shot" href="${path}.webp${shotVersion}" data-shot="${file}">
          <img src="${path}-small.webp${shotVersion}" srcset="${path}-small.webp${shotVersion} 1180w, ${path}.webp${shotVersion} 2360w" sizes="(max-width:860px) 96vw, (max-width:1240px) 60vw, 736px" width="2360" height="${height}" alt="${attr(text.alt)}" data-alt="screens.${id}.alt" loading="lazy" decoding="async">
          <span class="closer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><path d="M16 16l5.5 5.5M7 10h6m-3-3v6"/></svg><span data-t="menuOpen"></span></span>
        </a>
        ${(screenExtras[id] && id !== "related") || id === "play" ? '<div class="hotspots"></div>' : ''}
      </div>
    </div>`;
  });
  return `<div class="tabs" role="tablist" aria-labelledby="${title}">${tabs.join('')}</div>\n    ${panels.join('\n    ')}`;
};
html = html.replace('{{MENUS}}', gallery('menu-title', [['schoolboard', 'board'], ['play', 'solar']]))
  .replace('{{PLAN}}', gallery('plan-title', [['planner', 'planner'], ['lessons', 'lessons'], ['example', 'seesaw']]))
  .replace('{{DESK}}', gallery('desk-title', [['overview', 'overview', 2140], ['report', 'week', 2140], ['exercise', 'detail', 2048], ['related', 'related', 2048]]))
  .replace('{{FAMILY}}', gallery('family-title', [['children', 'children'], ['profiles', 'profiles'], ['goal', 'goal']]));

// The labels and the previews come from the same step, even where the
// Spanish course ends with a different example.
const shared = new Set(['discover', 'detective', 'together', 'body', 'vocabulary', 'bakery', 'vet', 'cafe', 'dentist', 'rainbow']);
const movie = (clip, label, large = false) => `<div class="card-film${large ? ' big' : ''}">
        ${large ? '<i class="tp a"></i><i class="tp b"></i>' : ''}
        <video data-loop="${clip}"${shared.has(clip) ? ' data-shared' : ''} aria-labelledby="${label}" muted loop playsinline preload="none"></video>
        <noscript><video controls muted loop playsinline preload="none" aria-labelledby="${label}" poster="assets/loops/${clip}_${shared.has(clip) ? 'all' : 'nl'}.jpg" src="assets/loops/${clip}_${shared.has(clip) ? 'all' : 'nl'}.mp4"></video></noscript>
        <button type="button" class="clip-control" aria-describedby="${label}"><span class="sr" data-t="playClip"></span></button>
      </div>`;
const courses = [['writing', 'potlood'], ['reading', 'boek'], ['math', 'blokken']];
html = html.replace('{{COURSES}}', courses.map(([id, sticker]) => {
  const key = 'courses.' + id, steps = T.courses[id].steps;
  return `<article id="${id}" class="course" aria-labelledby="${id}-title">
      <header>
        <div class="course-title"><img src="assets/stickers/${sticker}.webp" alt="" width="68" height="74" loading="lazy"><h3 id="${id}-title" data-t="practice.${id}"></h3></div>
        <span class="stamp" data-t="${key}.badge"></span>
        <p data-t="${key}.intro"></p>
      </header>
      <div class="course-preview">
        ${movie(steps[0].clip, id + '-title', true)}
        <div class="reel" role="group" aria-labelledby="${id}-title">
          ${steps.map((_, i) => `<button type="button" data-step="${i}" aria-pressed="${i === 0}">
            <img width="160" height="90" loading="lazy" alt=""><span data-t="${key}.steps.${i}.label"></span>
          </button>`).join('\n          ')}
        </div>
      </div>
      <div class="course-text">
        <div class="lesson-notes" aria-live="polite" aria-atomic="true">
          ${steps.map((_, i) => `<div class="lesson-note${!i ? ' chosen' : ''}"><h4 data-t="${key}.steps.${i}.h"></h4><p data-t="${key}.steps.${i}.p"></p></div>`).join('\n          ')}
        </div>
        <a class="plain" data-practice="${id}" href="#try"><span data-t="${key}.try"></span> <b aria-hidden="true">↑</b></a>
      </div>
    </article>`;
}).join('\n    '));
// The correct option, then whether the question's art is language-free.
const journeys = [
  ['discover', 0], ['lamp', 1], ['puzzles', 1], ['piano', 1], ['stories', 0],
  ['detective', 0, true], ['together', 1, true], ['body', 0, true], ['languages', 1], ['vocabulary', 0, true]
];
html = html.replace('{{MORE}}', journeys.map(([n, correct, common]) => `<article class="tile" id="${n}">
      ${movie(n, n + '-title')}
      <div class="tile-text">
        <h3 id="${n}-title" data-t="${n}T"></h3>
        <p data-t="${n}P"></p>
        <button type="button" data-sample="${n}" data-correct="${correct}"${common ? ' data-shared' : ''} aria-haspopup="dialog" aria-describedby="${n}-title"><span data-t="openExample"></span> <b aria-hidden="true">→</b></button>
      </div>
    </article>`).join('\n    '));
html = html.replace('{{PLAY}}', ['fossil', 'post', 'bakery', 'vet', 'cafe', 'dentist', 'color', 'rainbow']
  .map(n => `<figure>${movie(n, n + '-title')}<figcaption id="${n}-title" data-t="${n}T"></figcaption></figure>`).join('\n    '));
html = html.replace('{{TEACH}}', T.teach.map((_, i) => `<article class="note n${i}"><h3 data-t="teach.${i}.0"></h3><p data-t="teach.${i}.1"></p></article>`).join(''));
html = html.replace('{{ZEROS}}', T.zeros.map((_, i) => `<li><b>0</b><span data-t="zeros.${i}"></span></li>`).join(''));
html = html.replace('{{PARENTS}}', T.parents.map((p, i) => `<article class="note"><img src="assets/stickers/${p[0]}.webp" alt="" loading="lazy"><h3 data-t="parents.${i}.1"></h3><p data-t="parents.${i}.2"></p></article>`).join(''));
html = html.replace('{{FAQ}}', T.faq.map(([, , screen], i) => {
  const see = screen ? ` <a href="#${screen}" class="faq-link"><span data-t="screens.${screen}.label"></span> <b aria-hidden="true">↑</b></a>` : '';
  return `<details${i ? '' : ' open'}><summary data-t="faq.${i}.0"></summary><p><span data-t="faq.${i}.1"></span>${see}</p></details>`;
}).join(''));
// A returning visitor needs the matching viewer styles, controls and translations.
html = html.replace(/assets\/(?:js\/[\w-]+\.js|css\/[\w-]+\.css)(?=")/g,
  file => file + '?v=' + createHash('sha256').update(read(file)).digest('hex').slice(0, 10));
for (const [, key] of html.matchAll(/data-(?:t|h|alt|content)="([^"]+)"/g)) {
  for (const [lang, texts] of Object.entries(box.window.SUMMI_TEXTS)) {
    if (!at(key, texts)) throw new Error(`Missing ${lang} text for ${key}`);
  }
}
html = html.replace(/(<([a-z0-9]+)[^>]*data-t="([^"]+)"[^>]*>)(<\/\2>)/g, (_, a, t, k, z) => a + esc(at(k)) + z).replace(/(<h1[^>]*data-h="([^"]+)"[^>]*>)(<\/h1>)/g, (_, a, k, z) => a + at(k) + z);
html = html.replace(/[ \t]+$/gm, '');
if (/\{\{|undefined/.test(html)) throw new Error('something is missing: ' + html.match(/.{30}(\{\{|undefined).{30}/)[0]);
// Validate the dynamic views too. They don't all appear in the initial Dutch DOM.
function checkShape(actual, model, key) {
  if (typeof model === 'string') {
    if (typeof actual !== 'string' || !actual.trim()) throw new Error('Missing text: ' + key);
    return;
  }
  if (!actual || (Array.isArray(model) && actual.length !== model.length)) throw new Error('Invalid group: ' + key);
  for (const [part, value] of Object.entries(model)) checkShape(actual[part], value, key + '.' + part);
}
function exists(path) {
  if (!fs.statSync(root + path).size) throw new Error('Empty asset: ' + path);
}
const ids = new Set();
for (const [, id] of html.matchAll(/\sid="([^"]+)"/g)) {
  if (ids.has(id)) throw new Error('Duplicate id: ' + id);
  ids.add(id);
}
for (const [, value] of html.matchAll(/(?:href="#|(?:aria-controls|aria-labelledby|aria-describedby|data-go)=")([^"]+)"/g)) {
  for (const id of value.split(' ')) if (!ids.has(id)) throw new Error('Missing target: ' + id);
}
for (const [, asset] of html.matchAll(/(?:src|href)="(assets\/[^"?]+)/g)) exists(asset);
for (const [, script] of html.matchAll(/src="(assets\/js\/[^"?]+)/g)) new vm.Script(read(script), {filename: script});
vm.runInNewContext(read('assets/js/letters.js'), box);
for (const [lang, texts] of Object.entries(box.window.SUMMI_TEXTS)) {
  checkShape(texts, T, lang);
  const clips = new Set([...html.matchAll(/data-loop="([^"]+)"/g)].map(([, clip]) => clip));
  for (const {steps} of Object.values(texts.courses)) for (const step of steps) clips.add(step.clip);
  for (const clip of clips) {
    const base = 'assets/loops/' + clip + '_' + (shared.has(clip) ? 'all' : lang);
    exists(base + '.jpg');
    exists(base + '.mp4');
  }
  for (const [id, correct, common] of journeys) {
    if (!texts.questions[id]?.answers[correct]) throw new Error('Missing answer for ' + lang + '/' + id);
    exists('assets/examples/' + id + (common ? '' : '-' + lang) + '.webp');
  }
  for (const word of texts.practice.words) {
    exists('assets/voice/' + lang + '-' + word + '.mp3');
    for (const letter of word) if (!box.window.SUMMI_LETTERS[letter]) throw new Error('No strokes for ' + letter);
  }
  exists('assets/voice/' + lang + '-whale.mp3');
}
for (const effect of ['es-gato', 'bell']) exists('assets/voice/' + effect + '.mp3');
if (process.argv.includes('--check')) {
  if (html !== read('index.html')) throw new Error('Regenerate index.html with node tools/build.mjs');
} else {
  fs.writeFileSync(root + 'index.html', html);
}
console.log('index.html', Math.round(Buffer.byteLength(html) / 1024) + ' KB · checked all three languages');
