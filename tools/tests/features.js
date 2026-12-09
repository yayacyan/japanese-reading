// Word review, grammar index, learning record, read-aloud / listening mode, bottom tab bar
const {chromium, devices} = require('playwright');
const URL = 'http://localhost:8765/';
(async () => {
  const b = await chromium.launch();
  const errs = [];
  const R = (...a) => console.log(...a);
  const ok = (cond, msg) => { if(!cond) errs.push(msg); };

  // fake speech: a Japanese voice that "speaks" each utterance in 30 ms
  const fakeSpeech = () => {
    const said = [];
    window.__said = said;
    const voice = {lang: 'ja-JP', name: 'Fake JA', default: true, localService: true, voiceURI: 'fake'};
    let cur = null;
    const fake = {
      getVoices: () => [voice], speaking: false, pending: false, paused: false,
      cancel(){ if(cur){ const u = cur; cur = null; clearTimeout(u.__t); if(u.onerror) u.onerror({}); } },
      speak(u){ said.push(u.text); cur = u; u.__t = setTimeout(() => { if(cur === u){ cur = null; if(u.onend) u.onend({}); } }, 30); },
      pause(){}, resume(){}, addEventListener(){}, removeEventListener(){}
    };
    Object.defineProperty(window, 'speechSynthesis', {value: fake, configurable: true});
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {value: function(t){ this.text = t; }, configurable: true, writable: true});
  };

  const ctx = await b.newContext({...devices['iPhone 13'], serviceWorkers: 'block'});
  await ctx.addInitScript(fakeSpeech);
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('pageerror: ' + e.message));
  const go = async h => { await p.goto('about:blank'); await p.goto(URL + h, {waitUntil: 'networkidle'}); };
  // the page itself must never scroll sideways (the route strip scrolls inside its own box)
  const sideways = () => p.evaluate(() => { window.scrollTo(1000, window.scrollY); const x = window.scrollX; window.scrollTo(0, window.scrollY); return x; });
  await go('');

  // bottom tab bar on a phone
  const bar = await p.evaluate(() => {
    const t = document.querySelector('.tabs'), r = t.getBoundingClientRect();
    return {pos: getComputedStyle(t).position, bottom: Math.round(innerHeight - r.bottom), tabs: t.querySelectorAll('.tab').length, brand: getComputedStyle(document.querySelector('.topbar .brand')).display, };
  });
  R('tab bar:', JSON.stringify(bar));
  ok(bar.pos === 'fixed' && bar.bottom === 0 && bar.tabs === 4, 'bottom bar');
  ok(await sideways() === 0 && await p.evaluate(() => innerWidth) === 390, 'home wider than the screen (the phone would zoom out)');

  // collect two words, then review them
  await go('#read-conbini');
  const vids = await p.$$eval('#passage [data-v]', x => [...new Set(x.map(e => e.getAttribute('data-v')).filter(Boolean))].slice(0, 2));
  for(const v of vids){ await p.locator('#passage [data-v="' + v + '"]').first().click(); await p.click('#sheet-close'); }
  const badge = await p.textContent('#tab-book .badge');
  R('due badge:', badge);
  ok(badge.trim() === '2', 'badge shows 2 due');
  await p.click('#tab-book');
  ok(await p.isVisible('#bk-rev'), 'review banner button');
  await p.click('#bk-rev');
  ok(await p.isVisible('#rv-flip'), 'card front');
  const front = await p.textContent('.rc-w');
  await p.click('#rv-flip');
  ok(await p.isVisible('.rc-mean'), 'card back');
  await p.click('#rv-no');                      // forgot: goes to the end of the queue
  ok(await p.textContent('.rv-count') === '完成 0 / 2', 'count after forgot');
  await p.click('#rv-flip'); await p.click('#rv-yes');
  await p.click('#rv-flip');
  const back = await p.$eval('.rc-w', e => { const c = e.cloneNode(true); c.querySelectorAll('rt').forEach(r => r.remove()); return c.textContent; });
  ok(back === front, 'forgotten card came back');
  await p.click('#rv-yes');
  const end = await p.textContent('.rv-end .big');
  R('review end:', end);
  const book = await p.evaluate(() => JSON.parse(localStorage.getItem('drw_book')).map(e => [e.box, e.due - dayNo()]));
  R('boxes/due:', JSON.stringify(book));
  ok(book.every(x => x[0] === 1 && x[1] === 1), 'both words due tomorrow in box 1');
  ok(!(await p.$('#tab-book .badge')), 'badge gone when nothing is due');
  await p.click('#rv-book');
  R('book banner:', (await p.textContent('.rv-banner')).trim());
  R('srs line:', await p.textContent('.srs-line'));

  // grammar index
  await p.click('#tab-grammar');
  const gTotal = await p.textContent('.gr-total');
  const gItems = await p.$$eval('.gr-item', x => x.length);
  const gKeys = await p.evaluate(() => Object.keys(GRAMMAR).length);
  const unused = await p.evaluate(() => Object.keys(GRAMMAR).filter(g => !grammarUses()[g]));
  R('grammar:', gTotal, gItems, 'of', gKeys, 'unused:', JSON.stringify(unused));
  await p.fill('#gr-q', 'passive');
  R('search passive:', await p.$$eval('.gr-item .pat', x => x.map(e => e.innerText.replace(/\n/g, ''))));
  await p.fill('#gr-q', '應該');
  R('search 應該:', await p.$$eval('.gr-item .pat', x => x.map(e => e.innerText.replace(/\n/g, ''))));
  await p.fill('#gr-q', 'zzzz');
  ok((await p.textContent('.gr-total')).includes('找不到'), 'no-match message');
  await p.fill('#gr-q', '');
  await p.click('[data-grf="n2"]');
  const n2n = await p.$$eval('.gr-item', x => x.length);
  R('N2 filter:', n2n);
  ok(n2n === 20, 'N2 has 20 grammar points');
  await p.click('.gr-item summary');
  ok(await p.isVisible('.gr-item[open] .gr-art'), 'item opens');
  await p.click('.gr-item[open] .gr-art');
  ok(await p.evaluate(() => location.hash) === '#read-n2a', 'article chip opens article');
  // grammar sheet -> index
  await p.click('#view-reader [data-grammar]');
  await p.click('#sheet-gidx');
  const openId = await p.evaluate(() => { const d = document.querySelector('.gr-item[open]'); return d && d.id; });
  R('from sheet, open:', openId, 'hash', await p.evaluate(() => location.hash));
  ok(openId === 'g-nitotte', 'sheet link opens that grammar point');

  // listening mode
  await go('#read-n3a');
  await p.click('#ls-mode');
  ok(await p.isHidden('#passage') && await p.isVisible('#ls-cover'), 'text hidden in listening mode');
  await p.click('#ls-cover .ls-play');
  await p.waitForTimeout(60);
  const st = await p.textContent('#ls-st');
  R('listening status:', st);
  await p.waitForFunction(() => lsIdx === -1, null, {timeout: 3000});
  const said = await p.evaluate(() => window.__said.length);
  const readDone = await p.evaluate(() => readEnd.n3a);
  R('paragraphs spoken:', said, 'read step done:', readDone);
  ok(said === 4 && readDone, 'all paragraphs spoken, read step done');
  await p.click('#ls-show');
  ok(await p.isVisible('#passage') && !(await p.$('#ls-cover')), 'show text');
  // read aloud with the text visible: the paragraph being read is highlighted, Stop works
  await p.click('.toolbar .ls-play');
  await p.waitForTimeout(10);
  ok(await p.$eval('#passage > p:first-child', e => e.classList.contains('speaking')), 'highlight');
  await p.click('.toolbar .ls-play');
  ok(!(await p.$('#passage > p.speaking')), 'stop clears highlight');
  // speech stops when leaving the article
  await p.click('.toolbar .ls-play'); await p.click('#tab-stats');
  ok(await p.evaluate(() => lsIdx) === -1, 'speech stops on leaving');

  // learning record
  await go('#read-densha');
  for(let q = 0; q < 4; q++) await p.click(`#q-${q} .opt >> nth=0`);
  await p.click('#tab-stats');
  const tiles = await p.$$eval('.st-tile', x => x.map(e => e.innerText.replace(/\n/g, ' ')));
  R('tiles:', JSON.stringify(tiles));
  const today = await p.$eval('.cal i.today', e => e.className + ' | ' + e.title);
  R('today cell:', today);
  ok(/l[123]/.test(today), 'today is shaded');
  ok(tiles[0].includes('1'), 'streak 1');
  R('levels:', await p.$$eval('.lvp', x => x.map(e => e.innerText.replace(/\n/g, ' ')).join(' | ')));

  // home shows the review button when words are due
  await p.evaluate(() => { const bk = JSON.parse(localStorage.getItem('drw_book')); bk[0].due = dayNo() - 1; localStorage.setItem('drw_book', JSON.stringify(bk)); });
  await go('');
  R('home review button:', await p.textContent('#cta-rev').catch(() => 'none'));

  // English, every new view
  await p.click('#lang-en');
  for(const v of ['tab-book', 'tab-grammar', 'tab-stats']){ await p.click('#' + v); }
  R('EN tabs:', await p.$$eval('.tab .tl', x => x.map(e => e.textContent)));
  R('EN stats h1:', await p.textContent('#st-title'));
  await p.click('#lang-zh');

  // overflow on all views at 320 px
  await p.setViewportSize({width: 320, height: 640});
  for(const h of ['', '#book', '#review', '#grammar', '#stats', '#read-n2b']){
    await go(h);
    const w = await p.evaluate(() => [innerWidth, document.documentElement.scrollWidth]);
    if(w[0] !== 320 || w[1] > 320) errs.push('wider than the screen at 320 ' + h + ' ' + w);
  }

  // desktop: tabs stay in the top bar
  const d = await (await b.newContext({viewport: {width: 1280, height: 800}, serviceWorkers: 'block'})).newPage();
  d.on('pageerror', e => errs.push('desktop pageerror: ' + e.message));
  await d.goto(URL, {waitUntil: 'networkidle'});
  R('desktop tabs position:', await d.$eval('.tabs', e => getComputedStyle(e).position));

  R('errors', errs);
  await b.close();
})();
