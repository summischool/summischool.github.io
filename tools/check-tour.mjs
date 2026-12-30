// Browser regression check for the interactive tour. This is separate from the
// dependency-free build. With playwright-core installed in a parent directory,
// serve this checkout with "python3 -m http.server 8000 --bind 127.0.0.1".
// Run "node tools/check-tour.mjs" for Chrome or add --webkit for Playwright WebKit.
// An optional URL lets the same checks verify the published page.
import assert from 'node:assert/strict';
import {chromium, webkit} from 'playwright-core';

const base = process.argv.slice(2).find(arg => !arg.startsWith('--')) || 'http://127.0.0.1:8000/';
const browser = process.argv.includes('--webkit') ? await webkit.launch() : await chromium.launch({channel: 'chrome'});

async function tour(lang, width, height) {
  const page = await browser.newPage({viewport: {width, height}, hasTouch: width < 1000, reducedMotion: 'reduce'});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
  const click = selector => page.locator(selector).click();
  const active = async id => assert.equal(await page.locator('#' + id).getAttribute('aria-selected'), 'true', id);
  async function picture(panel, file) {
    const selector = '#panel-' + panel + ' .shot img';
    const img = page.locator(selector);
    await img.scrollIntoViewIfNeeded();
    // Let the browser start lazy loading before asking for a decoded frame.
    await page.waitForFunction(s => document.querySelector(s).currentSrc, selector);
    const src = await img.evaluate(async el => { await el.decode(); return new URL(el.currentSrc).pathname; });
    assert(src.includes('/' + file + '-' + lang), src);
  }

  const url = new URL(base);
  url.searchParams.set('lang', lang);
  await page.goto(url.href);
  await page.evaluate(() => document.fonts.ready);
  await click('.hero .write-link');
  assert.equal(new URL(page.url()).hash, '#try');
  await page.locator('#pad .grab').waitFor();
  await page.locator('#pad .grab').press('Enter');
  await page.locator('#prize').waitFor();
  await click('#try-next');
  await click('[data-activity=reading]');
  for (const letter of await page.locator('#picture').getAttribute('alt')) {
    await page.locator('#tiles [data-letter="' + letter + '"]:not([aria-disabled])').first().click();
  }
  await page.locator('#try-next').waitFor();

  // A slow sticker download must not shrink or move the counting buttons.
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  await page.route('**/assets/stickers/kuiken.webp', async route => {
    await pending;
    await route.continue();
  }, {times: 1});
  await click('[data-activity=math]');
  const size = () => page.locator('#objects button').first().evaluate(el => [el.offsetWidth, el.offsetHeight]);
  const before = await size();
  try {
    assert(Math.min(...before) >= 44, 'counting button too small');
    for (const item of [1, 3, 5]) await click('#objects button:nth-child(' + item + ')');
    assert.equal(await page.locator('#objects [aria-pressed=true]').count(), 3);
  } finally {
    release();
  }
  await page.locator('#objects img').first().evaluate(el => el.decode());
  assert.deepEqual(await size(), before);
  await click('#check');
  await page.locator('#try-next').waitFor();

  // All four subject pages, then the path from Math to the first lesson.
  for (const [i, name] of ['board', 'ideas', 'me-world', 'playtime'].entries()) {
    await click('[data-page="' + i + '"]');
    await picture('schoolboard', name);
  }
  await click('[data-page="0"]');
  for (const name of ['school-math', 'measure', 'weight']) {
    await click('#route-next');
    await picture('schoolboard', name);
  }
  await click('#route-next');
  await active('example');
  await picture('example', 'toys');
  await click('#planner');
  await picture('planner', 'planner');
  await click('#panel-planner .cue');
  await active('lessons');
  for (const [i, result] of ['truck', 'lighter', 'heavier'].entries()) {
    await click('[data-lesson="' + i + '"]');
    await click('[data-answer="1"]');
    assert(await page.locator('#panel-example .response').textContent());
    assert(await page.locator('#example-reset').isHidden());
    await click('[data-answer="0"]');
    await picture('example', result);
    await click('#panel-example [data-go="lessons"]');
  }

  // The fifth example is a word in Spanish and a sentence in the other editions.
  await click('#writing [data-step="4"]');
  const ending = lang === 'es' ? 'word3' : 'sentence';
  await page.waitForFunction(file => document.querySelector('#writing video').poster.endsWith(file), ending + '_' + lang + '.jpg');
  const topics = await page.locator('[data-sample]').evaluateAll(els => els.map(el => el.dataset.sample));
  await click('[data-sample=discover]');
  for (const topic of topics) {
    const source = page.locator('[data-sample=' + topic + ']');
    const index = await source.getAttribute('data-correct');
    const file = await page.locator('.sample-picture img').evaluate(async el => { await el.decode(); return el.currentSrc; });
    assert(file.includes('/examples/' + topic), file);
    await page.locator('.sample-spots [data-choice="' + index + '"]').first().click();
    assert(await page.locator('#course-view .correct').isVisible(), topic);
    await click('#next-course');
  }
  await page.keyboard.press('Escape');
  // Bring the report into view before looking for a tap target on its
  // lazy-loaded screenshot. The interaction layer follows the image.
  await picture('overview', 'overview');
  for (const id of ['report', 'exercise', 'related']) {
    await click('#parents .active .cue');
    await active(id);
  }
  await picture('related', 'related');
  assert.deepEqual(errors, []);
  console.log(lang, width + '×' + height, 'passed');
  await page.close();
}

try {
  for (const lang of ['nl', 'en', 'es']) {
    await tour(lang, 1440, 900);
    await tour(lang, 393, 852);
  }
} finally {
  await browser.close();
}
