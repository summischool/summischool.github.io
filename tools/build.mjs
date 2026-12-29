// node tools/build.mjs : writes index.html from tools/template.html, with the Dutch texts filled in.
// The page itself swaps every text for the visitor's language (assets/js/texts.js holds all three).
import fs from 'node:fs'; import vm from 'node:vm';
import { createHash } from 'node:crypto';
const root = new URL('..', import.meta.url).pathname, read = f => fs.readFileSync(root + f, 'utf8');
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
html = html.replace('{{FILM_VERSION}}', film.digest('hex').slice(0, 10));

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
const E = { DESK: ['#fff6e6', 101], TRY: ['#3b9079', 7], FILM: ['#25357f', 11], GROW: ['#fff6e6', 23], TWO: ['#ffd873', 37], MORE: ['#cfeaf7', 41], CALM: ['#dfe3f6', 53], TEACH: ['#fff6e6', 67], FREE: ['#e8443a', 71], PARENTS: ['#e4f3d3', 83] };
for (const [k, [c, s]] of Object.entries(E)) html = html.replace(`{{EDGE_${k}}}`, edge(c, s));

// Keep real screens readable at full size. Without JavaScript each panel is a regular link.
const gallery = (title, items) => {
  const tabs = items.map(([id], i) =>
    `<button type="button" role="tab" id="${id}" aria-controls="panel-${id}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}" data-t="screens.${id}.label"></button>`);
  const panels = items.map(([id, file, height = 1640], i) => {
    const text = T.screens[id], path = `assets/shots/${file}-nl`;
    for (const lang of Object.keys(box.window.SUMMI_TEXTS)) {
      for (const suffix of ['-small.webp', '.webp']) fs.accessSync(`${root}assets/shots/${file}-${lang}${suffix}`);
    }
    return `<div class="screen-page${i ? '' : ' active'}" id="panel-${id}" role="tabpanel" aria-labelledby="${id}">
      <div class="caption">
        ${text.h ? `<h3 data-t="screens.${id}.h"></h3>\n        ` : ''}<p data-t="screens.${id}.p"></p>${text.note ? `\n        <p class="tip" data-t="screens.${id}.note"></p>` : ''}
      </div>
      <a class="shot" href="${path}.webp" data-shot="${file}">
        <img src="${path}-small.webp" srcset="${path}-small.webp 1180w, ${path}.webp 2360w" sizes="(max-width:860px) 96vw, (max-width:1240px) 60vw, 736px" width="2360" height="${height}" alt="${attr(text.alt)}" data-alt="screens.${id}.alt" loading="lazy" decoding="async">
        <span class="closer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><path d="M16 16l5.5 5.5M7 10h6m-3-3v6"/></svg><span data-t="menuOpen"></span></span>
      </a>
    </div>`;
  });
  return `<div class="tabs" role="tablist" aria-labelledby="${title}">${tabs.join('')}</div>\n    ${panels.join('\n    ')}`;
};
html = html.replace('{{MENUS}}', gallery('menu-title', [['play', 'solar'], ['schoolboard', 'board']]))
  .replace('{{DESK}}', gallery('desk-title', [['overview', 'overview', 2140], ['report', 'week', 2140], ['exercise', 'detail', 2048], ['planner', 'planner'], ['lessons', 'lessons']]))
  .replace('{{FAMILY}}', gallery('family-title', [['children', 'children'], ['profiles', 'profiles'], ['goal', 'goal']]));

const vid = (n, c = '') => `<div class="card-film ${c}"><video data-loop="${n}" muted loop playsinline preload="none"></video></div>`;
html = html.replace('{{GROW}}', T.grow.map((g, i) => `<article class="step ${i % 2 ? 'flip' : ''}"><div class="card-film big"><i class="tp a"></i><i class="tp b"></i><video data-grow="${i}" muted loop playsinline preload="none"></video></div><div class="step-text">${i ? `<span class="ink" data-t="grow.${i}.ink" aria-hidden="true"></span>` : `<span class="ink" aria-hidden="true"><svg viewBox="0 0 128 32"><path d="M8 22C20 2 32 2 42 16S64 30 74 16S96 2 120 22" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/></svg></span>`}<h3 data-t="grow.${i}.h"></h3><p data-t="grow.${i}.p"></p></div></article>`).join('\n'));
const trio = k => T[k].map(([n], i) => `<figure>${vid(n)}<figcaption data-t="${k}.${i}.1"></figcaption></figure>`).join('');
html = html.replace('{{READ}}', trio('read')).replace('{{MATH}}', trio('math'));
const journeys = [
  ['discover', 'big'], ['piano'], ['puzzles'], ['stories', 'side wide'], ['detective'],
  ['together'], ['body'], ['lamp'], ['languages', 'side'], ['vocabulary', 'full']
];
html = html.replace('{{MORE}}', journeys.map(([n, c = '']) => `<article class="tile ${c}">${vid(n)}<h3 data-t="${n}T"></h3><p data-t="${n}P"></p></article>`).join('\n'));
html = html.replace('{{PLAY}}', ['fossil', 'post', 'bakery', 'vet', 'cafe', 'dentist', 'color', 'rainbow'].map(n => `<figure>${vid(n)}<figcaption data-t="${n}T"></figcaption></figure>`).join(''));
html = html.replace('{{TEACH}}', T.teach.map((_, i) => `<article class="note n${i}"><h3 data-t="teach.${i}.0"></h3><p data-t="teach.${i}.1"></p></article>`).join(''));
html = html.replace('{{ZEROS}}', T.zeros.map((_, i) => `<li><b>0</b><span data-t="zeros.${i}"></span></li>`).join(''));
html = html.replace('{{PARENTS}}', T.parents.map((p, i) => `<article class="note"><img src="assets/stickers/${p[0]}.webp" alt="" loading="lazy"><h3 data-t="parents.${i}.1"></h3><p data-t="parents.${i}.2"></p></article>`).join(''));
html = html.replace('{{FAQ}}', T.faq.map((_, i) => `<details${i ? '' : ' open'}><summary data-t="faq.${i}.0"></summary><p data-t="faq.${i}.1"></p></details>`).join(''));
// A returning visitor needs the matching viewer styles, controls and translations.
html = html.replace(/assets\/(?:js\/[\w-]+\.js|css\/[\w-]+\.css)(?=")/g,
  file => file + '?v=' + createHash('sha256').update(read(file)).digest('hex').slice(0, 10));
for (const [, key] of html.matchAll(/data-(?:t|h|alt|content)="([^"]+)"/g)) {
  for (const [lang, texts] of Object.entries(box.window.SUMMI_TEXTS)) {
    if (!at(key, texts)) throw new Error(`Missing ${lang} text for ${key}`);
  }
}
html = html.replace(/(<([a-z0-9]+)[^>]*data-t="([^"]+)"[^>]*>)(<\/\2>)/g, (_, a, t, k, z) => a + esc(at(k)) + z).replace(/(<h1[^>]*data-h="([^"]+)"[^>]*>)(<\/h1>)/g, (_, a, k, z) => a + at(k) + z);
if (/\{\{|undefined/.test(html)) throw new Error('something is missing: ' + html.match(/.{30}(\{\{|undefined).{30}/)[0]);
fs.writeFileSync(root + 'index.html', html); console.log('index.html', (html.length / 1024).toFixed(0) + ' KB');
