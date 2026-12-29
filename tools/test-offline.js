/* Offline Didi + serve step + reset: scripted Playwright check.
   From the repo root with the README loopback server running: node tools/test-offline.js [outdir]
   Uses no Claude (window.claude is absent), so every conversation runs on App.offline. */
const { chromium } = require('playwright');
const BASE = 'http://localhost:' + (process.env.PORT || 8802) + '/index.html';
const OUT = process.argv[2] || '/tmp/od';
const offlineFonts = process.env.OFFLINE_FONTS === '1';
const fontStylesheet = 'https://fonts.googleapis.com/css2?family=Baloo+Da+2:wght@500;600;700;800&family=Hind+Siliguri:wght@400;500;600;700&display=swap';
if (offlineFonts) console.log('OFFLINE_FONTS=1: using CSS fallbacks, web typography is not tested.');
let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else { fails++; console.log('FAIL', msg); } };

async function page(browser, day, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 420, height: 900 }, deviceScaleFactor: 1, colorScheme: opts.dark ? 'dark' : 'light' });
  const p = await ctx.newPage();
  if (offlineFonts) {
    await p.route(url => url.href === fontStylesheet, route => {
      const request = route.request();
      if (request.method() !== 'GET' || request.resourceType() !== 'stylesheet') return route.fallback();
      return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
    });
  }
  p.errs = [];
  p.on('console', m => { if (m.type() === 'error') p.errs.push(m.text()); });
  p.on('pageerror', e => p.errs.push(e.message));
  await p.addInitScript(([d, st]) => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    localStorage.clear();
    const done = []; for (let i = 1; i < d; i++) done.push(i);
    localStorage.setItem('chadokan.progress.v1', JSON.stringify({ v: 1, items: {}, played: [], epDates: {}, episodesDone: done, userItems: {}, settings: { autoplay: false } }));
    if (st) localStorage.setItem('g2-day-' + d, JSON.stringify(st));
  }, [day, opts.state || { lesson: true }]);
  await p.goto(BASE + (opts.hash || '#didi'));
  await p.waitForFunction(() => window.App && App.offline);
  // record what is spoken (and by whom) and skip the waiting for audio
  await p.evaluate(() => { window.__said = []; App.say = (bn, o) => { window.__said.push({ bn, who: (o && o.who) || '' }); return Promise.resolve(); }; });
  return p;
}
const send = async (p, t) => { await p.fill('.a-input textarea', t); await p.click('.a-input button[type=submit]'); await p.waitForTimeout(150); };
const chatText = p => p.innerText('#a-chathost');

async function didiChat(b) {
  // ---- Free chat, day 1: return the salam AND ask back; she answers and asks "apni?"
  let p = await page(b, 1);
  await p.click('[data-m="free"]');
  await send(p, 'walaikum assalam, kemon achhen?');
  let t = await chatText(p);
  ok(/alhamdulillah, bhalo/.test(t) && /\napni\?/.test(t), 'day1 free: Didi answers kemon achhen and asks apni?');
  await send(p, 'bhalo achhi');
  await send(p, 'xqzv blorp');
  t = await chatText(p);
  ok(/didn't understand/.test(t), 'day1 free: gibberish not understood');
  await send(p, 'khoda hafez');
  t = await chatText(p);
  ok(/Conversation done/.test(t), 'day1 free: goodbye ends the chat');
  await p.screenshot({ path: OUT + '/t-free1.png', fullPage: true });
  ok(!p.errs.length, 'day1 free console errors ' + p.errs.join(' | '));
  await p.context().close();

  // ---- Free chat, day 2: any name; unexpected but valid phrase; summary
  p = await page(b, 2);
  await p.click('[data-m="free"]');
  await send(p, 'walaikum assalam. bhalo achhi. apni?');
  t = await chatText(p);
  ok(/apnar nam ki\?/.test(t), 'day2 free: asks the name');
  await send(p, 'dhonnobad');
  t = await chatText(p);
  ok(/Didi understood\s+you wrote "dhonnobad" \(Thank you\)\s+She asked: “apnar nam ki\?”/.test(t), 'day2 free: valid-but-unexpected is named back with the question');
  { const last = t.slice(t.lastIndexOf('dhonnobad\n'), t.indexOf('\nEnglish\n')); ok((last.match(/understood/g) || []).length === 1, 'day2 free: "Didi understood" shown once per reply (' + (last.match(/understood/g) || []).length + ')'); }
  await send(p, 'amar nam Sam');
  await send(p, 'hã');
  await send(p, 'abar dekha hobe');
  t = await chatText(p);
  ok(/Sam!/.test(t) && /Conversation done, Sam/.test(t), 'day2 free: name remembered and used');
  ok(/You did 4 turns: all on your own/.test(t), 'day2 free: accurate summary count (' + (t.match(/You did[^\n]*/) || [''])[0] + ')');
  ok(/amar nam Sam = My name is Sam/.test(t), 'day2 free: summary shows the learner\'s own name');
  ok(!p.errs.length, 'day2 free console errors ' + p.errs.join(' | '));
  await p.context().close();

  // ---- negation: "ami bhalo nai" / "bhalo na" / "bhalo noi" after "kemon achhen?" is NOT "I'm fine"
  p = await page(b, 1);
  const neg = await p.evaluate(() => ['ami bhalo nai', 'bhalo na', 'bhalo noi', 'ami bhalo ni', 'bhalo nei'].map(t => {
    const s = App.offline.session({ mode: 'stall', episode: EPISODES[0], up: 1 }); s.start(); s.reply('walaikum assalam. kemon achhen?');
    const r = s.reply(t); return { t, heard: r.heard.join(';'), lines: r.lines.map(l => l.ro).join(' / '), tip: r.tip };
  }));
  neg.forEach(r => ok(r.heard === 'Not well' && /you're not well/.test(r.tip) && /aha!|ki hoyechhe/.test(r.lines) && !/khub bhalo/.test(r.lines), 'negation: "' + r.t + '" understood as not well, kind reply ' + JSON.stringify(r)));
  const negR = await p.evaluate(() => ['ami bhalo achhi', 'dhonnobad na', 'amar machh bhalo lage na', 'lagbe na', 'ami jani na'].map(t => App.offline.recognise(t, 30).map(x => x.intent + '=' + x.meaning).join(',')));
  ok(negR[0] === 'well=I am fine', 'negation: plain "ami bhalo achhi" still fine ' + negR[0]);
  ok(/^neg=not “thank you”/.test(negR[1]), 'negation: other phrase + na is flagged ' + negR[1]);
  ok(/I don't like fish/.test(negR[2]) && /no=I don't need it/.test(negR[3]) && /I don't know/.test(negR[4]), 'negation: taught negatives unchanged ' + negR.slice(2).join(' | '));
  // in the chat: the check names the meaning and Didi doesn't say khub bhalo
  await p.click('[data-m="stall"]');
  await send(p, 'walaikum assalam');
  await send(p, 'ami bhalo nai. apni?');
  t = await chatText(p);
  ok(/Not well/.test(t) && /not well\./.test(t) && !/khub bhalo/.test(t), 'negation chat: "ami bhalo nai" shown as Not well');
  // shadowing: a stray negation is never "understood… khub bhalo!"
  await p.click('[data-m="shadow"]');
  const line = await p.evaluate(() => (document.querySelector('#a-chathost').innerText.match(/(?:^|\n)([a-zA-Zãĩ ,.?!]+)\n[^\n]*[\u0980-\u09ff]/) || [, ''])[1].trim());
  await send(p, line.replace(/[.?!]/g, '') + ' na');
  t = await chatText(p);
  ok(!/khub bhalo/.test(t) && /means “not”/.test(t), 'negation shadow: "' + line + ' na" points at the negation');
  ok(!p.errs.length, 'negation console errors ' + p.errs.join(' | '));
  await p.context().close();

  // ---- Today's customer (Didi tab) days 1, 2, 12: following the mission works
  const runs = { 1: ['walaikum assalam', 'bhalo achhi. apni?', 'abar dekha hobe'], 2: ['hã. apnar nam ki?', 'Sam', 'ei je, cha'], 12: ['ji, ei je', 'dhonnobad', 'ponchash Taka'] };
  for (const d of [1, 2, 12]) {
    p = await page(b, d);
    await p.click('[data-m="stall"]');
    const m = await p.evaluate(d => App.offline.mission(EPISODES[d - 1]), d);
    const g = await p.innerText('#a-goal');
    ok(g.includes(m), `day${d} stall: mission on the Didi tab = App.offline.mission (${m})`);
    if (d === 1) ok(/ask how she is/.test(m), 'day1 mission asks how she is');
    if (d === 2) ok(/serve him/.test(m), 'day2 mission has a tea-serving turn');
    if (d === 12) ok(/thank her when she says it is delicious/.test(m), 'day12 mission: react to delicious');
    for (const x of runs[d]) await send(p, x);
    t = await chatText(p);
    ok(/Mission complete/.test(t) && /You did 3 turns: all on your own/.test(t), `day${d} stall: mission complete, 3 own turns`);
    if (d === 2) ok(/dhonnobad, Sam!/.test(t), 'day2 stall: Rahim thanks Sam by name');
    if (d === 12) {
      ok(/khub moja!/.test(t), 'day12 stall: Nusrat says delicious');
      ok(/Nusrat apu understood/.test(await p.innerText('#a-chathost')), 'day12 stall: check label names the customer');
    }
    await p.screenshot({ path: OUT + `/t-stall${d}.png`, fullPage: true });
    ok(!p.errs.length, `day${d} stall console errors ` + p.errs.join(' | '));
    await p.context().close();
  }

  // ---- Scenarios: day 1 all closed with "Opens day N"; day 12 restaurant playable with taught phrases
  p = await page(b, 1);
  await p.click('[data-m="scenario"]');
  t = await p.innerText('#a-scen');
  ok((t.match(/Opens day \d+/g) || []).length === 5, 'day1 scenarios: every chip says Opens day N (' + t.replace(/\n/g, ' ') + ')');
  ok(/Scenarios open as you learn/.test(await p.innerText('#a-goal')), 'day1 scenarios: explanation shown');
  await p.context().close();
  p = await page(b, 12);
  await p.click('[data-m="scenario"]');
  t = await p.innerText('#a-scen');
  ok(!/Restaurant[^\n]*Opens/.test(t) && /Opens day 15/.test(t), 'day12 scenarios: restaurant open, rickshaw opens day 15');
  await p.click('[data-s="restaurant"]');
  await send(p, 'amar khide peyechhe');
  await send(p, 'kom jhal deben');
  t = await chatText(p);
  ok(/Didi understood\s+you wrote "amar khide peyechhe"/.test(t), 'day12 restaurant: taught phrase recognised');
  ok(/Didi understood\s+you wrote "kom jhal deben"/.test(t), 'day12 restaurant: taught request recognised');
  await p.screenshot({ path: OUT + '/t-scen12.png', fullPage: true });
  ok(!p.errs.length, 'day12 scenario console errors ' + p.errs.join(' | '));
  await p.context().close();
}

async function toServe(p) {
  await p.click('#view-game .g-big, #view-game button:has-text("Continue")');
  for (let i = 0; i < 30; i++) {
    if (await p.$('.g-serve')) break;
    const c = await p.$('.g-foot:not([hidden]) .g-cont');
    if (c) await c.click(); await p.waitForTimeout(350);
  }
  await p.waitForSelector('.g-sq .g-styped'); // from day 8 the choices stay hidden until asked for
}
const typeServe = async (p, t) => { await p.fill('.g-styped .g-in', t); await p.click('.g-scheck'); await p.waitForTimeout(900); };

async function serveStep(b, dark) {
  const runs = { 1: ['walaikum assalam', 'flurb', 'bhalo achhi. apni?', 'opt'], 2: ['hã. apnar nam ki?', 'Sam', 'opt'], 12: ['ji ei je', 'dhonnobad', 'ponchash Taka'] };
  for (const d of [1, 2, 12]) {
    const p = await page(b, d, { hash: '#game', state: { lesson: true, practice: true }, dark });
    await p.evaluate(() => { window.__said = []; App.say = (bn, o) => { window.__said.push({ bn, who: (o && o.who) || '' }); return Promise.resolve(); }; });
    await toServe(p);
    const m = await p.evaluate(d => App.offline.mission(EPISODES[d - 1]), d);
    ok((await p.innerText('.g-mtext')) === m, `day${d} serve: same mission text as the Didi tab`);
    for (const x of runs[d]) {
      if (x === 'opt') {
        // the right option, tapped three times fast: one answer only (400 ms lock, disabled once answered)
        const right = await p.evaluate(() => { const bs = [...document.querySelectorAll('.g-sq .g-opt')]; return bs.findIndex(b => b._line && b._line.ok); });
        const before = await p.$$eval('.g-slog .g-dl.me', x => x.length);
        const btn = p.locator('.g-sq .g-opt').nth(right);
        await btn.click(); await btn.click({ force: true }).catch(() => {}); await btn.click({ force: true }).catch(() => {});
        await p.waitForTimeout(900);
        const after = await p.$$eval('.g-slog .g-dl.me', x => x.length);
        ok(after - before === 1, `day${d} serve: rapid taps give one answer (${after - before})`);
      } else await typeServe(p, x);
      if (x === 'flurb') ok(/didn’t understand “flurb”/.test(await p.innerText('.g-sq')), 'serve: gibberish not understood');
    }
    await p.waitForSelector('.g-foot.ok .g-cont', { timeout: 5000 }).catch(() => {});
    const foot = await p.innerText('.g-foot');
    ok(/Mission complete!/.test(foot) && /You did \d turns?: all on your own/.test(foot), `day${d} serve: mission complete with summary (${foot.replace(/\n/g, ' ')})`);
    ok(!!(await p.$('.g-serve .g-cfact')), `day${d} serve: culture fact on completion`);
    // every customer line on screen was spoken, by that customer
    const said = await p.evaluate(() => window.__said);
    const bubbles = await p.$$eval('.g-slog .g-dl:not(.me)', ds => ds.map(d => d.querySelector('.g-bns') ? d.querySelector('.g-bns').textContent : (d.querySelector('[data-bn]') || {}).dataset?.bn || d.querySelector('.g-lro').textContent));
    const custId = await p.evaluate(d => EPISODES[d - 1].customer, d);
    ok(said.filter(s => s.who === custId).length >= bubbles.length, `day${d} serve: ${bubbles.length} customer lines, spoken in ${custId}'s voice (${said.filter(s => s.who === custId).length})`);
    await p.screenshot({ path: OUT + `/t-serve${d}${dark ? '-dark' : ''}.png`, fullPage: true });
    ok(!p.errs.length, `day${d} serve console errors ` + p.errs.join(' | '));
    await p.context().close();
  }
}

async function misc(b) {
  // ---- Reset progress clears all day state; day 1 starts fresh
  let p = await page(b, 5, { hash: '#game', state: { lesson: true, practice: true } });
  await p.evaluate(() => { localStorage.setItem('g2-day-3', JSON.stringify({ lesson: true, practice: true, story: true, lamps: true })); Games.saveDay(EPISODES[0], { lesson: true, practice: true }); });
  await p.click('#a-gear'); await p.click('#s-reset'); await p.click('#a-yes');
  await p.waitForTimeout(300);
  const r = await p.evaluate(() => ({ keys: Object.keys(localStorage).filter(k => /^g2-day-/.test(k)), d1: Games.dayState(EPISODES[0]), day: App.progress().day }));
  ok(!r.keys.length && !r.d1.lesson && !r.d1.practice && r.day === 1, 'reset: g2-day keys gone, day 1 fresh ' + JSON.stringify(r));
  await p.keyboard.press('Escape');
  ok(/Day 1/.test(await p.innerText('#view-game')), 'reset: stall shows Day 1');
  // normalize(): broken epDates / userItems become {}
  const n = await p.evaluate(() => { localStorage.setItem('chadokan.progress.v1', JSON.stringify({ v: 1, items: {}, epDates: 'x', userItems: [1, 2] })); return true; });
  await p.reload(); await p.waitForFunction(() => window.App && App.progress);
  const pr = await p.evaluate(() => { const x = App.progress(); return [typeof x.epDates, Array.isArray(x.userItems), typeof x.userItems]; });
  ok(pr[0] === 'object' && !pr[1] && pr[2] === 'object', 'normalize coerces epDates/userItems ' + pr);
  ok(!p.errs.length, 'reset console errors ' + p.errs.join(' | '));
  await p.context().close();

  // ---- Lesson: dialogue "Next" reveals lines; closing part way asks in-page and stops audio; reopening resumes
  p = await page(b, 1, { hash: '#game', state: { lesson: false } });
  await p.click('#view-game button:has-text("Start"), #view-game .g-big');
  let dlg = false;
  p.on('dialog', d => { dlg = true; d.dismiss(); });
  for (let i = 0; i < 20 && !(await p.$('.g-dlg')); i++) { await p.click('.g-foot .g-cont'); await p.waitForTimeout(350); }
  const shown = async () => p.$$eval('.g-dlg .g-dl:not([hidden])', x => x.length);
  const n0 = await shown(); await p.click('.g-foot .g-cont'); await p.waitForTimeout(350);
  ok((await shown()) === n0 + 1 && !!(await p.$('.g-dlg')), 'lesson: Next reveals the next conversation line');
  const card = await p.evaluate(() => Games.dayState(EPISODES[0]).lessonAt);
  // hash change while the panel is open is ignored
  await p.evaluate(() => { location.hash = '#learn'; }); await p.waitForTimeout(200);
  ok(!(await p.isHidden('.g-panel')) && await p.isHidden('#view-learn'), 'hash change ignored while a panel is open');
  await p.click('.g-x');
  ok(!!(await p.$('.a-dlg')) && !dlg, 'closing part way: in-page confirm, not window.confirm');
  const fin = await p.evaluate(() => document.activeElement && !!document.activeElement.closest('.a-dlg'));
  ok(fin, 'confirm dialog takes focus');
  await p.click('#a-yes'); await p.waitForTimeout(300);
  ok(!(await p.$('.g-panel')), 'panel closed after Leave');
  await p.click('#view-game .g-big'); await p.waitForTimeout(500);
  ok(!!(await p.$('.g-dlg')) && card > 0, 'lesson reopens at the card it was closed on (' + card + ')');
  ok(!p.errs.length, 'lesson console errors ' + p.errs.join(' | '));
  await p.context().close();

  // ---- Day 1 "Close the stall" footer: closing with X completes the day
  p = await page(b, 1, { hash: '#game', state: { lesson: true, practice: true, story: true, served: true } });
  await p.click('#view-game .g-big');
  await p.waitForSelector('.g-foot .g-cont:has-text("Close the stall")');
  await p.click('.g-x'); await p.waitForTimeout(300);
  const c = await p.evaluate(() => ({ st: Games.dayState(EPISODES[0]), done: App.progress().episodesDone }));
  ok(c.st.lamps && c.done.includes(1), 'X at Close the stall footer completes day 1');
  ok(!p.errs.length, 'close console errors ' + p.errs.join(' | '));
  await p.context().close();
}

/* WCAG contrast of visible text against its painted background */
async function contrast(b, dark) {
  const p = await page(b, 3, { hash: '#game', state: { lesson: true }, dark });
  const res = [];
  for (const tab of ['game', 'didi', 'learn']) {
    await p.evaluate(t => App.go(t), tab); await p.waitForTimeout(300);
    res.push(...await p.evaluate(() => {
      const lum = c => { let m = c.match(/[\d.]+/g).map(Number); if (/^color\(srgb/.test(c)) m = m.map(v => v * 255); const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(m[0]) + .7152 * f(m[1]) + .0722 * f(m[2]); };
      const bgOf = el => { for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; const m = c.match(/[\d.]+/g); const al = /^color\(/.test(c) ? (c.match(/\/\s*([\d.]+)/) || [, 1])[1] : m && m[3]; if (m && (al == null || +al > .5)) return c; if (getComputedStyle(e).backgroundImage !== 'none') return null; } return getComputedStyle(document.body).backgroundColor; };
      const out = [];
      document.querySelectorAll('body *').forEach(el => {
        if (!el.offsetParent || el.closest('svg') || !el.childNodes.length) return;
        const own = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); if (!own) return;
        const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity < .5) return;
        const bg = bgOf(el); if (!bg) return;
        const a = lum(cs.color), bb = lum(bg); const r = (Math.max(a, bb) + .05) / (Math.min(a, bb) + .05);
        const big = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.6 && +cs.fontWeight >= 700);
        if (r < (big ? 3 : 4.5)) out.push(r.toFixed(2) + ' ' + el.tagName + '.' + el.className + ' "' + el.textContent.trim().slice(0, 30) + '" ' + cs.color + ' on ' + bg);
      });
      return out;
    }));
  }
  ok(!res.length, (dark ? 'dark' : 'light') + ' contrast: ' + res.length + ' low\n  ' + res.slice(0, 12).join('\n  '));
  await p.context().close();
}

/* ---- every scripted step on all 30 days (Today's customer / serve, Free chat, every scenario): the hinted line, the same line
   without punctuation, and every taught accept variant must each complete the step */
async function sweep(b) {
  const p = await page(b, 1);
  const r = await p.evaluate(() => {
    const lz = App.offline.lz, fails = []; let n = 0;
    const fill = ro => String(ro).replace(/amar nam\s*(\.\.\.|…)/, 'amar nam Sam').replace(/amar baRi\s*(\.\.\.|…)/, 'amar baRi Dhaka').replace(/\s*(\.\.\.|…)\s*/g, ' ').trim();
    const tries = []; LESSONS.forEach(ls => ls.cards.forEach(c => { if (c.type === 'try' && c.answer) tries.push(c); }));
    const MODES = [['serve', (ep, d) => ({ mode: 'serve', episode: ep, up: d })], ['free', (ep, d) => ({ mode: 'free', up: d })]]
      .concat(['rickshaw', 'market', 'family', 'restaurant', 'phone'].map(k => [k, (ep, d) => ({ mode: 'scenario', scenario: k, up: d })]));
    for (const [mn, M] of MODES) for (let d = 1; d <= 30; d++) {
      const ep = EPISODES[d - 1], base = App.offline.session(M(ep, d));
      base.steps.forEach((st, i) => {
        if (!st.you) return;
        const ro = fill(st.line.ro), vars = new Set([ro, ro.replace(/[.,?!।;:]/g, ''), ro.replace(/[.,?!।;:]/g, '').toLowerCase()]);
        tries.forEach(c => { if (lz(c.answer.ro) === lz(st.line.ro)) (c.accept || []).forEach(a => vars.add(a)); });
        vars.forEach(v => {
          n++;
          const s = App.offline.session(M(ep, d)); s.start();
          for (let g = 0; s.state.pos < i && !s.done && g < 20; g++) { const c = s.current(); if (!c) break; s.reply(fill(c.line.ro)); }
          if (s.state.pos !== i) { fails.push(mn + ' day ' + d + ' step ' + i + ': not reached'); return; }
          const res = s.reply(v);
          if (!(s.state.pos > i || s.done)) fails.push(mn + ' day ' + d + ' step ' + i + ' "' + v + '" -> ' + res.st + ': ' + res.tip);
          // never "understood … try X" when X is already in the reply
          if (/understood/.test(res.tip || '') && /try ([^(.]+)/.test(res.tip || '') && lz(v).includes(lz(res.tip.match(/try ([^(.]+)/)[1]))) fails.push('try-what-was-said ' + mn + ' ' + d + ':' + i + ' ' + res.tip);
        });
      });
    }
    // the reported loop: day 2 serve, turn 3, "ei je cha" (no punctuation)
    const s2 = App.offline.session({ mode: 'serve', episode: EPISODES[1], up: 2 }); s2.start();
    s2.reply('hã. apnar nam ki?'); s2.reply('Sam'); const e = s2.reply('ei je cha');
    return { n, fails, ei: { st: e.st, done: e.done, tip: e.tip } };
  });
  ok(r.n > 1500 && !r.fails.length, 'sweep: ' + r.n + ' scripted replies complete their step (' + r.fails.length + ' fail)\n  ' + r.fails.slice(0, 10).join('\n  '));
  ok(r.ei.st === 'ok' && r.ei.done && !/try ei je/.test(r.ei.tip), 'day2 serve: "ei je cha" completes the turn ' + JSON.stringify(r.ei));

  // ---- repair phrases replay the last line (slowly for aste), with English; no step, not wrong
  const rep = await p.evaluate(() => ['ami bujhini', 'bujhini', 'abar bolben?', 'abar bolun', 'aste bolun', 'ekTu aste', 'abar bolben'].map(t => {
    const s = App.offline.session({ mode: 'stall', episode: EPISODES[1], up: 2 }); const st = s.start();
    const pos = s.state.pos, res0 = s.state.results.length, r = s.reply(t);
    return { t, st: r.st, slow: !!r.slow, same: s.state.pos === pos && s.state.results.length === res0 && !s.state.tries && !s.state.helped, line: (r.lines[0] || {}).ro, first: st.lines[st.lines.length - 1].ro, tip: r.tip };
  }));
  rep.forEach(x => ok(x.st === 'repair' && x.same && x.line === x.first && x.slow === /aste/.test(x.t) && /What|cup|tea|get/i.test(x.tip), 'repair "' + x.t + '": replays the line' + (x.slow ? ' slowly' : '') + ' with English, no step ' + JSON.stringify(x)));
  // ---- English: a nudge with the taught line, never accepted
  const en = await p.evaluate(() => [['how do i say thank you', 'dhonnobad'], ['ok bye', 'abar dekha hobe'], ['thank you', 'dhonnobad'], ['hello', 'assalamu alaikum']].map(([t, want]) => {
    const s = App.offline.session({ mode: 'free', up: 2 }); s.start(); s.reply('walaikum assalam. bhalo achhi'); const pos = s.state.pos, n = s.state.results.length;
    const r = s.reply(t); return { t, st: r.st, tip: r.tip, want, say: r.say && r.say.ro, same: s.state.pos === pos && s.state.results.length === n && !s.done };
  }));
  en.forEach(x => ok(x.st === 'english' && x.tip.startsWith('Try it in Bangla: ' + x.want) && x.say === x.want && x.same, 'English "' + x.t + '": nudged to ' + x.want + ' ' + JSON.stringify(x)));
  // ---- glosses: whole-word lookups, taught sentences whole
  const gl = await p.evaluate(() => ({ apu: App.offline.recognise('dhonnobad apu', 30).map(x => x.meaning).join('; '), khai: App.offline.recognise('ami cha khai', 30).map(x => x.meaning).join('; '), junk: App.offline.recognise('x7q #5@!', 30).map(x => x.intent), price: App.offline.recognise('dosh Taka', 30).map(x => x.intent) }));
  ok(!/father|dad/.test(gl.apu) && /^Thank you/.test(gl.apu), 'gloss: "dhonnobad apu" is not "father" (' + gl.apu + ')');
  ok(gl.khai === 'I drink tea', 'gloss: "ami cha khai" read as one sentence (' + gl.khai + ')');
  ok(gl.junk.every(x => x === null) && gl.price.join() === 'price', 'digits in junk are not numbers; "dosh Taka" is a price ' + JSON.stringify(gl));
  ok(!p.errs.length, 'sweep console errors ' + p.errs.join(' | '));
  await p.context().close();

  // ---- the chat: repair and English in Free chat
  const q = await page(b, 2);
  await q.click('[data-m="free"]');
  await send(q, 'walaikum assalam. bhalo achhi. apni?');
  await q.evaluate(() => { window.__said = []; App.say = (bn, o) => { window.__said.push({ bn, slow: !!(o && o.slow) }); return Promise.resolve(); }; App.progress().settings.autoplay = true; });
  await send(q, 'ekTu aste');
  let t = await chatText(q);
  ok(/Slowly, once more: “apnar nam ki\?” \(What's your name\?\)/.test(t) && !/didn't understand/.test(t), 'chat repair: "ekTu aste" replays the question with English');
  ok((await q.evaluate(() => window.__said)).some(x => x.slow), 'chat repair: "aste" replays slowly');
  await send(q, 'ok bye');
  t = await chatText(q);
  ok(/Try it in Bangla: abar dekha hobe/.test(t) && !/Conversation done/.test(t) && !/all on your own/.test(t), 'chat English: "ok bye" is nudged, the chat does not end');
  ok(!!(await q.$('#a-chathost .a-msg:last-of-type .a-say, #a-chathost .a-say[data-say="আবার দেখা হবে"]')), 'chat English: the nudge has a speaker button');
  ok(!q.errs.length, 'chat repair console errors ' + q.errs.join(' | '));
  await q.context().close();
}

/* ---- the smaller fixes: serve transcript, repair in serve, culture card, scenario order, boss, practice count, free play, mark as said */
async function v04(b) {
  // answer checking and distractors (v0.4.0)
  let p = await page(b, 12, { hash: '#game' });
  const r = await p.evaluate(() => {
    const T = Games._t, A = ro => ({ ro, bn: '' });
    App.introduce(EPISODES.filter(e => e.day < 12).flatMap(e => (e.items || []).map(i => i.id)).filter(Boolean));
    const c = T.clean(EPISODES[8].items.find(i => i.ro === 'alu'));
    const words = Array.from({ length: 20 }, () => T.distractors(c, 3, 'bn').map(x => x.ro)).flat();
    return {
      neg: T.fuzzyOk('ami eTa nebo na', A('ami eTa nebo')), pos: T.fuzzyOk('ami eta nebo', A('ami eTa nebo')), negOk: T.fuzzyOk('lagbe na', A('lagbe na')),
      multi: words.filter(w => / /.test(w)), kinds: new Set(words).size,
      moved: T.timeMoved(['ami', 'dupure', 'bhat', 'khai'], ['dupure', 'ami', 'bhat', 'khai']), wrong: T.timeMoved(['dupure', 'bhat', 'ami', 'khai'], ['dupure', 'ami', 'bhat', 'khai']),
      last: T.timeMoved(['ami', 'bhat', 'khai', 'dupure'], ['dupure', 'ami', 'bhat', 'khai']),
      day1: T.cultureFact(EPISODES[0], 'lesson'), day5: T.cultureFact(EPISODES[4], 'lesson') + T.cultureFact(EPISODES[4], 'practice'),
      from: (() => { const s = App.offline.session({ mode: 'scenario', scenario: 'family', up: 6 }); s.start(); return ['walaikum assalam. bhalo achhi', 'amar nam Sam', 'ami London theke eshechhi', 'amar ma ar baba achhe', 'na, dhonnobad', 'abar dekha hobe'].map(t => s.reply(t).st).join() + ' ' + s.done; })(),
      fam: [2, 5, 13].map(up => { const s = App.offline.session({ mode: 'scenario', scenario: 'family', up }); return s.start().lines.map(l => l.ro).join(' '); })
    };
  });
  ok(!r.neg && r.pos && r.negOk, 'your turn: an extra "na" (the opposite meaning) is not accepted');
  ok(!r.multi.length && r.kinds > 3, 'find the Bangla: "alu" sits among single words (' + r.multi.join(', ') + ')');
  ok(r.moved && !r.wrong && !r.last, 'build: a time word may move, other words may not');
  ok(!r.day1 && !/killed/.test(r.day5), 'step-done culture fact: no repeat on day 1, no sombre history');
  ok(r.fam.every(x => /kemon achhen/.test(x) && !/cha din/.test(x)), 'family scenario: Khala greets her guest, she does not order tea ' + JSON.stringify(r.fam));
  ok(r.from === 'ok,ok,ok,ok,ok,ok true', 'family scenario: the learner\'s own place and family are accepted to the end (' + r.from + ')');
  ok(!p.errs.length, 'v04 console errors ' + p.errs.join(' | '));
  await p.context().close();
}

async function v05(b) {
  // quick checks in the lesson, second round in practice, honest spacing, three customers on day 14 (v0.5.0)
  let p = await page(b, 1, { hash: '#game', state: { lesson: false } });
  const sp = await p.evaluate(() => {
    const id = EPISODES[0].items[0].id, it = () => App.progress().items[id];
    App.introduce([id]); App.grade(id, true); const a = it().due; App.grade(id, true); App.grade(id, true); const b2 = it().due;
    App.grade(id, false); App.grade(id, true); const c = it().due;
    return { same: a === b2, back: c === a, weak: it().weak };
  });
  ok(sp.same && sp.back && sp.weak, 'spacing: repeats on one day never push a word past tomorrow; a missed word stays marked weak ' + JSON.stringify(sp));
  const m = await p.evaluate(() => EPISODES.map(e => App.offline.mission(e)));
  ok(!m.some(x => /\((?!“here)|Day \d|undefined|say how you are, say “Thank God/.test(x)), 'missions: no notes or brackets ' + m.filter(x => /\((?!“here)|Day \d/.test(x)).join(' | '));
  ok(/Babul, Tuhin and Nusrat/.test(m[13]), 'day 14 mission names three customers (' + m[13] + ')');
  const q14 = await p.evaluate(() => { const s = App.offline.session({ mode: 'serve', episode: EPISODES[13], up: 14, noHints: true }); s.start(); const who = new Set(); let n = 0, last; while (s.current() && n < 12) { last = s.reply(s.current().line.ro); last.lines.forEach(l => who.add(l.who)); n++; } return { n, done: s.done, who: [...who], end: last.lines.slice(-1)[0].who, clips: s.steps.every(x => Voice.has(x.line.bn)) }; });
  ok(q14.done && q14.n === 6 && q14.who.includes('tuhin') && q14.who.includes('nusrat') && q14.end === 'nusrat' && q14.clips, 'day 14: three customers, six turns, every line recorded ' + JSON.stringify(q14));
  // (v0.5.0) the quick check: a miss lets the learner try again, then says yes
  await p.click('#view-game .g-big');
  for (let i = 0; i < 20 && !(await p.$('.g-ckout')); i++) { await p.click('.g-foot .g-cont'); await p.waitForTimeout(320); }
  for (let j = 0; j < 3 && !(await p.$('.g-opt.ok')); j++) await p.locator('.g-opt').nth(j).click();
  ok(/^Yes! /.test(await p.innerText('.g-ckout')) && await p.$$eval('.g-opt', x => x.length === 3), 'lesson quick check: three choices, ends on the right one');
  ok(!p.errs.length, 'v05 lesson console errors ' + p.errs.join(' | '));
  await p.context().close();
  // practice: miss everything that can be missed, and the second round comes by itself
  p = await page(b, 1, { hash: '#game', state: { lesson: true } });
  await p.click('#view-game .g-big');
  let second = false;
  for (let i = 0; i < 90; i++) {
    const s = await p.evaluate(() => {
      if (/One more go/.test(document.querySelector('.g-stage, .g-panel').innerText)) return 'second';
      if (/Step 2 of 4 done/.test(document.querySelector('.g-foot').innerText)) return 'end';
      const c = document.querySelector('.g-foot:not([hidden]) .g-cont'); if (c) { c.click(); return ''; }
      const b2 = [...document.querySelectorAll('.g-opt:not([disabled])')]; if (b2.length) { b2[0].click(); return ''; }
      const l = document.querySelector('.g-mt[data-side=l]:not(.ok)'); if (l) { l.click(); document.querySelector('.g-mt[data-side=r][data-id="' + l.dataset.id + '"]').click(); return ''; }
      const y = document.querySelector('.g-yes, .g-self'); if (y && y.offsetParent) { y.click(); return ''; }
      const ck = document.querySelector('.g-check'); if (ck && !ck.disabled) { ck.click(); return ''; }
      const t = document.querySelector('.g-bank .g-tile:not(.used)'); if (t) t.click(); return '';
    });
    if (s === 'second') { second = true; await p.click('.g-foot .g-cont').catch(() => {}); }
    if (s === 'end') break;
    await p.waitForTimeout(340);
  }
  ok(second && /right first time/.test(await p.innerText('.g-panel')), 'practice: missed words come round once more, score says "first time"');
  ok(!p.errs.length, 'v05 practice console errors ' + p.errs.join(' | '));
  await p.context().close();
}

/* a stand-in for the browser's speech recognition that records every start and stop */
const fakeMic = () => {
  window.__rec = [];
  window.SpeechRecognition = window.webkitSpeechRecognition = class {
    constructor() { this.on = false; window.__rec.push(this); }
    start() { this.on = true; }
    stop() { if (this.on) { this.on = false; setTimeout(() => this.onend && this.onend(), 20); } }
    abort() { this.stop(); }
    hear(t) { this.onresult && this.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: t }], { isFinal: true })] }); }
    fail(e) { this.onerror && this.onerror({ error: e }); this.stop(); }
  };
};
async function v06(b) {
  // the five-judge fixes (v0.6.0): one recognizer at a time, mic buttons, names, locks, settings, prices, labels
  let p = await page(b, 1);
  await p.context().addInitScript(fakeMic);
  await p.reload(); await p.waitForFunction(() => window.App && App.offline && App.canListen);
  const m = await p.evaluate(async () => {
    const log = [], h = n => ({ onFinal: t => log.push(n + ':' + t), onEnd: w => log.push(n + ' end ' + w) });
    const on = () => __rec.filter(r => r.on).length;
    App.listen(h('a')); const first = __rec[__rec.length - 1];
    App.listen(h('b')); const one = on(), second = __rec[__rec.length - 1];
    first.hear('late'); second.hear('ami');
    App.stopAll(); const none = on();
    second.hear('late too'); await new Promise(r => setTimeout(r, 60));
    App.listen(h('c')); App.say('চা'); const quiet = on();
    return { one, none, quiet, log };
  });
  ok(m.one === 1 && m.none === 0 && m.quiet === 0, 'mic: a new recognizer stops the old one; stopping sound or speaking stops it too ' + JSON.stringify(m));
  ok(m.log.join('|') === 'a end cancelled|b:ami|b end cancelled|c end cancelled', 'mic: late words go nowhere, each caller ends once (' + m.log.join('|') + ')');
  // the Didi mic: what was heard so far is not sent when the mic is cut off by sound
  await p.click('.a-mic'); await p.evaluate(() => { __rec[__rec.length - 1].hear('bhalo'); App.stopAll(); });
  ok(!(await p.$('.a-mic.on')) && !/bhalo\n/.test(await chatText(p)), 'Didi mic: cut off by sound, button resets and nothing is sent');
  await p.click('.a-mic'); await p.evaluate(() => __rec[__rec.length - 1].fail('not-allowed')); await p.waitForTimeout(60);
  ok(await p.isHidden('.a-mic') && !(await p.evaluate(() => App.canListen)), 'mic blocked: the Didi mic button hides');
  ok(!p.errs.length, 'v06 mic console errors ' + p.errs.join(' | '));
  await p.context().close();
  // a step's mic stops when the step closes, and its buttons hide when the mic is blocked
  p = await page(b, 3, { hash: '#game' });
  await p.context().addInitScript(fakeMic);
  await p.evaluate(() => { const pr = JSON.parse(localStorage.getItem('chadokan.progress.v1')); EPISODES[0].items.forEach(it => { if (it.id) pr.items[it.id] = { n: 1, ok: 1, due: 0 }; }); localStorage.setItem('chadokan.progress.v1', JSON.stringify(pr)); });
  await p.reload(); await p.waitForFunction(() => window.App && App.offline && App.canListen);
  const openSay = async () => {
    await p.click('[data-free="say"]');
    for (let i = 0; i < 10 && !(await p.$('.g-panel .g-mic')); i++) { const c = await p.$('.g-foot:not([hidden]) .g-cont'); if (c) await c.click(); await p.waitForTimeout(300); }
  };
  await p.evaluate(() => { App.say = () => Promise.resolve(); });
  await openSay(); await p.click('.g-panel .g-mic');
  const during = await p.evaluate(() => { const r = __rec[__rec.length - 1]; r.hear('bhalo'); return r.on; });
  await p.keyboard.press('Escape'); await p.waitForTimeout(100);
  if (await p.$('.a-dlg')) { await p.waitForTimeout(350); await p.click('.a-dlg button:has-text("Leave")'); }
  await p.waitForTimeout(700);
  ok(during && !(await p.$('.g-panel')) && await p.evaluate(() => !__rec.some(r => r.on)), 'closing a step stops its mic');
  await openSay(); await p.click('.g-panel .g-mic');
  await p.evaluate(() => __rec[__rec.length - 1].fail('not-allowed')); await p.waitForTimeout(60);
  ok(await p.isHidden('.g-panel .g-mic') && await p.isVisible('.g-panel .g-self'), 'mic blocked: the game mic hides, "Mark as said" stays');
  ok(!p.errs.length, 'v06 step mic console errors ' + p.errs.join(' | '));
  await p.context().close();
  // Claude dictation: late words and the late "idle" of a replaced session never reach the new one
  p = await page(b, 1);
  await p.context().addInitScript(() => {
    const L = {}; window.__d = { L, active: 0, starts: 0 };
    const d = { onPartial: f => { L.p = f; }, onFinal: f => { L.f = f; }, onState: f => { L.s = f; },
      start: () => { __d.starts++; return Promise.resolve(__d.closing).then(() => { __d.active++; L.s({ state: 'starting' }); L.s({ state: 'listening' }); }); },
      stop: () => { __d.closing = new Promise(r => setTimeout(() => { L.f({ text: 'old words' }); __d.active--; L.s({ state: 'idle', reason: 'stopped' }); r(); }, 30)); return __d.closing; } };
    window.claude = { use: async n => n === 'dictation' ? d : null };
  });
  await p.reload(); await p.waitForFunction(() => window.App && App.offline && App.canListen);
  const dl = await p.evaluate(async () => {
    const log = [], h = n => ({ onFinal: t => log.push(n + ':' + t), onEnd: w => log.push(n + ' end ' + w) }), nap = ms => new Promise(r => setTimeout(r, ms));
    App.listen(h('a')); await nap(20); const s = App.listen(h('b')); await nap(80); __d.L.f({ text: 'cha' }); await s.stop(); await nap(20);
    return { log: log.join('|'), active: __d.active };
  });
  ok(dl.log === 'a end cancelled|b:cha|b:old words|b end stopped' && dl.active === 0, 'Claude dictation: sessions never mix ' + JSON.stringify(dl));
  ok(!p.errs.length, 'v06 dictation console errors ' + p.errs.join(' | '));
  await p.context().close();
  // the Didi tab before and after the first lesson; the day chip uses the Today screen's step names
  p = await page(b, 1, { state: { lesson: false } });
  const mode = () => p.$eval('[data-m][aria-pressed="true"]', x => x.dataset.m);
  ok(/Do today's lesson first, then come back to practise with Didi\./.test(await p.innerText('#view-didi')) && !(await p.$('#view-didi .a-modes, #view-didi textarea')), 'Didi tab: only the lesson card before the first lesson is done');
  await p.click('#view-didi .a-didilock button');
  ok(await p.isVisible('#view-game .g-big'), 'the lesson card leads to the daily game');
  await p.click('#tab-game');
  await p.evaluate(() => { const st = Games.dayState(EPISODES[0]); st.lesson = true; Games.saveDay(EPISODES[0], st); });
  await p.click('#tab-didi');
  ok(await mode() === 'free', 'Didi tab opens on Free chat after it');
  ok(!/Shadowing|Copy Didi prompt|Live chat needs/.test(await p.innerText('#view-didi')) && /Repeat after Didi/.test(await p.innerText('.a-modes')), 'Didi tab: plain names, no prompt button');
  const chip = [];
  for (const st of [{}, { lesson: true }, { lesson: true, practice: true }, { lesson: true, practice: true, story: true, served: true }]) chip.push(await p.evaluate(st => { Games.saveDay(EPISODES[0], st); document.dispatchEvent(new CustomEvent('app:progress')); return document.querySelector('#a-daychip').textContent.replace(/^Day 1 · /, ''); }, st));
  const steps = await p.evaluate(() => Games._t.STEPS.map(s => s[1]));
  ok(chip.join('|') === steps.join('|'), 'day chip = step names (' + chip.join(' | ') + ')');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'the long step names fit the header');
  // Settings
  await p.evaluate(() => App.openSettings());
  const set = await p.innerText('#a-setbody'), ver = require('fs').readFileSync(require('path').join(__dirname, '..', 'VERSION'), 'utf8').trim();
  ok(set.includes('version ' + ver) && set.includes('Copy Didi prompt') && await p.$('#a-setbody a[href$="/releases"]'), 'Settings: version ' + ver + ', releases link, Copy Didi prompt');
  // content: prices, labels, spellings
  const c = await p.evaluate(() => {
    const lines = d => LESSONS.find(l => l.day === d).cards.find(x => x.type === 'dialogue').lines, w = id => WORDS.find(x => x.id === id);
    return { d9: lines(9).map(x => x.ro).join(' '), d14: lines(14).map(x => x.ro).join(' '), clips: [...lines(9), ...lines(14)].filter(x => !Voice.has(x.bn)).map(x => x.ro),
      tip: LESSONS.filter(l => l.cards.some(x => /Capital T and D/.test(x.title || ''))).map(l => l.day).join(),
      ro: ['food11', 'food14', 'food15', 'people14', 'people15'].map(i => w(i).ro), game: Games._t.clean(w('food11')).ro, v2: w('v2').tumi };
  });
  ok(/põchish Taka.*ponero Taka.*bish/.test(c.d9) && /trish\?.*trish\./.test(c.d14) && !/põytrish/.test(c.d14) && !c.clips.length, 'day 9 and 14 prices, every line recorded ' + JSON.stringify(c));
  ok(c.tip === '2' && c.ro.every(r => /\(BD\) \/ .+ \(Kolkata\)$/.test(r)) && c.game === 'pani' && c.v2 === 'hou', 'tip on day 2; dialect labels shown in lists, not in games');
  ok(!p.errs.length, 'v06 console errors ' + p.errs.join(' | '));
  await p.context().close();
}

/* v0.7.0: old words come back on time, recall from memory, no ambiguous "you" */
async function v07(b) {
  let p = await page(b, 13, { hash: '#game', state: { lesson: true, practice: true, story: true, served: true } });
  await p.context().addInitScript(fakeMic);
  // 40 words due: the review grows, says what is left, and starts with the most forgotten
  await p.evaluate(() => {
    const t = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5), pr = JSON.parse(localStorage.getItem('chadokan.progress.v1'));
    EPISODES.slice(0, 8).flatMap(e => e.items).slice(0, 40).forEach((x, i) => { pr.items[x.id] = i < 20 ? { due: t - 2, ivl: 16, reps: 4, lapses: 0, okDays: [t - 18, t - 17], lit: true, last: t - 18 } : { due: t, ivl: 1, reps: 1, lapses: 0, okDays: [t - 1], last: t - 1 }; });
    localStorage.setItem('chadokan.progress.v1', JSON.stringify(pr));
  });
  await p.reload(); await p.waitForFunction(() => window.App && App.offline && App.canListen);
  await p.evaluate(() => { App.say = () => Promise.resolve(); });
  const due = await p.evaluate(() => App.dueItems(99).map(id => App.progress().items[id].ivl));
  ok(due.length === 40 && due.slice(0, 20).every(x => x === 1), 'review order: yesterday\'s words before long-known ones ' + due.join(','));
  await p.click('#view-game .g-big'); await p.waitForTimeout(400);
  const intro = await p.innerText('.g-stage');
  ok(/26 words from earlier days/.test(intro) && /14 more can wait/.test(intro), 'review size: 26 of 40 due words, the rest named (' + intro.replace(/\n/g, ' ') + ')');
  await p.click('.g-foot .g-cont'); await p.waitForSelector('.g-recall');
  ok(!(await p.$('.g-opt')) && await p.isVisible('.g-recall .g-mic'), 'recall: no choices shown, mic offered');
  const grade = await p.evaluate(() => {
    const c = id => Games._t.clean(EPISODES.flatMap(e => e.items).find(x => x.id === id)), G = Games._t.recallGrade;
    return { right: G('kemon achho', c('d8_6')).st, polite: G('kemon achhen?', c('d8_6')).st, loose: G('asalamu alaikum', c('d1_1')).st, spoken: G('Paulo Archie apni', c('d1_4'), true).st, not: G('ami bujhi', { id: 'x', ro: 'ami bujhini na', bn: '', en: 'x' }).st, junk: G('zzz', c('d1_1')).st };
  });
  ok(grade.right === 'yes' && grade.polite === 'other' && grade.loose === 'yes' && grade.spoken === 'yes' && grade.not === 'no' && grade.junk === 'no', 'recall marking ' + JSON.stringify(grade));
  // a wrong try gives the first sounds and one more go; a second miss shows the answer
  await p.fill('.g-recall .g-in', 'zzz'); await p.keyboard.press('Enter');
  ok(/Not quite\. One more try\. It starts like this: \S+…/.test(await p.innerText('.g-recall .g-heard')) && await p.isDisabled('.g-hint'), 'recall: a miss gives a hint and another try');
  await p.fill('.g-recall .g-in', 'zzz'); await p.click('.g-recall .g-check'); await p.waitForSelector('.g-foot.bad'); await p.waitForTimeout(300);
  ok(/Not quite\. The answer:/.test(await p.innerText('.g-foot')), 'recall: a second miss shows the answer');
  ok(!p.errs.length, 'v07 review console errors ' + p.errs.join(' | '));
  await p.context().close();
  p = await page(b, 9, { hash: '#game' });
  const w = await p.evaluate(() => ({ en: ['d1_3', 'd8_6', 'd8_7'].map(id => Games._t.shortEn(EPISODES.flatMap(e => e.items).find(x => x.id === id).en)), m: EPISODES.map(e => App.offline.mission(e)).filter(x => /“(Sure|OK|Yes)\. /.test(x)) }));
  ok(w.en.join('|') === 'How are you? (polite)|How are you? (to a friend)|you (to a friend)' && !w.m.length, 'questions say which "you" they mean ' + JSON.stringify(w));
  ok(await p.isVisible('[data-free="recall"]'), 'free play has From memory');
  ok(!p.errs.length, 'v07 console errors ' + p.errs.join(' | '));
  await p.context().close();
}

/* v0.7.1: the fix list from the review of build 1798195706-b14b */
async function v071(b) {
  // Claude dictation: a new session waits for the old stop; a cancelled or replaced one never starts
  let p = await page(b, 1);
  await p.context().addInitScript(() => {
    const L = {}; window.__d = { L, on: 0, max: 0, starts: 0, inTap: null, fail: null, hang: false };
    const d = { onPartial: f => { L.p = f; }, onFinal: f => { L.f = f; }, onState: f => { L.s = f; },
      start: () => { __d.starts++; if (__d.fail) return Promise.reject({ code: __d.fail }); __d.on++; __d.max = Math.max(__d.max, __d.on); L.s({ state: 'starting' }); L.s({ state: 'listening' }); return Promise.resolve(); },
      stop: () => __d.hang ? new Promise(() => {}) : new Promise(r => setTimeout(() => { __d.on = Math.max(0, __d.on - 1); L.s({ state: 'idle', reason: 'stopped' }); r(); }, 40)) };
    window.claude = { use: async n => n === 'dictation' ? d : null };
  });
  await p.reload(); await p.waitForFunction(() => window.App && App.offline && App.canListen);
  const r = await p.evaluate(async () => {
    const log = [], h = n => ({ onFinal: t => log.push(n + ':' + t), onEnd: w => log.push(n + ' end ' + w) }), nap = ms => new Promise(r => setTimeout(r, ms));
    App.listen(h('a')); const inTap = __d.starts; await nap(10);
    App.listen(h('b')); App.listen(h('c')); const waits = __d.starts; await nap(80);
    const s = { inTap, waits, starts: __d.starts, max: __d.max }; __d.L.f({ text: 'cha' });
    App.stopAll(); const e = App.listen(h('e')); e.stop(); await nap(80); s.after = __d.starts; s.on = __d.on;
    __d.fail = 'busy'; App.listen(h('f')); await nap(10); __d.fail = null;
    App.listen(h('g')); await nap(10); __d.hang = true; App.stopAll(); App.listen(h('i')); await nap(3200); s.hung = __d.starts;
    return Object.assign(s, { log: log.join('|') });
  });
  ok(r.inTap === 1 && r.waits === 1 && r.starts === 2 && r.max === 1 && r.after === 2 && r.on === 0, 'dictation: starts in the tap, waits for the last stop, skipped sessions never start ' + JSON.stringify(r));
  ok(r.log === 'a end cancelled|b end cancelled|c:cha|c end cancelled|e end stopped|f end busy|g end cancelled' && r.hung === 5, 'dictation: each caller ends once; a stop that never answers does not lock the mic ' + JSON.stringify(r));
  ok(!p.errs.length, 'v071 dictation console errors ' + p.errs.join(' | '));
  // words and numbers
  const c = await p.evaluate(() => {
    const before = (d, t) => { const cs = LESSONS.find(l => l.day === d).cards, i = cs.findIndex(x => x.type === 'dialogue'); return cs[i - 1].title === t ? cs[i - 1].text : ''; };
    return { d9: before(9, 'Market numbers'), d23: before(23, 'Hundreds') };
  });
  ok(/dosh \(10\), ponero \(15\), bish \(20\), põchish \(25\)/.test(c.d9) && /barosho \(1,200\).*egarosho \(1,100\)/.test(c.d23), 'number tips sit right before the day 9 and day 23 dialogues');
  const src = ['app.js', 'games.js', 'learn.js'].map(f => require('fs').readFileSync(require('path').join(__dirname, '..', f), 'utf8')).join('');
  ok(!/activeMic again|gæn|'æ|Claude access\)|REVIEWED_BUILD/.test(src), 'old wording and spellings are gone');
  await p.evaluate(() => App.openSettings());
  const ver = require('fs').readFileSync(require('path').join(__dirname, '..', 'VERSION'), 'utf8').trim(), set = await p.innerText('#s-version');
  ok(new RegExp('Build \\d{8}-v' + ver.replace(/\./g, '\\.') + '\\.').test(set), 'Settings: the build stamp matches the version (' + set.replace(/\n/g, ' ') + ')');
  ok(!p.errs.length, 'v071 console errors ' + p.errs.join(' | '));
  await p.context().close();
  // progress that arrives while the locked Didi tab is showing opens it
  p = await page(b, 1, { state: { lesson: false } });
  await p.evaluate(() => { Games.saveDay(EPISODES[0], Object.assign(Games.dayState(EPISODES[0]), { lesson: true })); document.dispatchEvent(new CustomEvent('app:progress')); });
  ok(await p.isVisible('#view-didi .a-modes') && await p.isVisible('.a-input textarea'), 'Didi tab opens by itself when progress arrives');
  ok(!p.errs.length, 'v071 Didi tab console errors ' + p.errs.join(' | '));
  await p.context().close();
}

/* v0.8.0: longer bosses, your own story lines from memory, choices and English only when asked for */
async function v08(b) {
  let p;
  const talk = {
    7: ['assalamu alaikum. amar nam Sam. ami America theke eshechhi', 'ami chakri kori. amar aek bhai achhe. amar cha khub bhalo lage', 'hã, ekTu ekTu', 'amar bhat bhalo lage', 'abar dekha hobe'],
    21: ['chinta korben na. shoja jan, tarpor Dane', 'ekTu dure. rikshay jan. mama, jadughore jaben?', 'bish Taka', 'pãchTa baje', 'bhalo thakben'],
    30: ['shubho noboborsho! hã, alhamdulillah. gotokal amra dokan shajalam', 'onek kichhu! ekhon ami Banglay kotha bolte pari', 'amar mishTi pochhondo', 'amar ma ar baba achhe', 'kal ami bajare jabo', 'Allah hafez']
  };
  for (const d of [7, 21, 30]) {
    p = await page(b, d, { hash: '#game', state: { lesson: true, practice: true }, dark: d === 21 });
    // story: the learner's own line is asked for first, then shown
    await p.click('#view-game .g-big');
    let asked = 0, early = 0;
    for (let i = 0; i < 40 && !(await p.$('.g-serve')); i++) {
      if (/from memory/.test(await p.innerText('.g-foot').catch(() => ''))) { asked++; if (await p.isVisible('.g-storyl')) early++; }
      const c = await p.$('.g-foot:not([hidden]) .g-cont'); if (c) await c.click(); await p.waitForTimeout(330);
    }
    ok(asked === 2 && !early, `day${d} story: your lines are recalled before they are shown (${asked}, ${early})`);
    await p.waitForSelector('.g-sq .g-styped');
    ok(!(await p.isVisible('.g-sq .g-opts')) && await p.isVisible('.g-choices') && !(await p.isVisible('.g-slog .g-en')), `day${d} boss: no choices and no English until asked for`);
    const turns = await p.evaluate(d => App.offline.session({ mode: 'serve', episode: EPISODES[d - 1], up: d }).steps.filter(s => s.you).length, d);
    ok(turns === talk[d].length, `day${d} boss: ${turns} turns`);
    for (const x of talk[d]) { await typeServe(p, x); await p.waitForTimeout(350); }
    await p.waitForSelector('.g-foot.ok .g-cont', { timeout: 5000 }).catch(() => {});
    const foot = await p.innerText('.g-foot').catch(() => '');
    ok(/Mission complete/.test(foot) && new RegExp(`You did ${turns} turns: all on your own`).test(foot), `day${d} boss: own answers finish it (${foot.replace(/\n/g, ' ')} / ${(await p.innerText('.g-sq').catch(() => '')).slice(0, 160).replace(/\n/g, ' ')})`);
    const mute = await p.evaluate(async d => { await Voice.ready; return EPISODES[d - 1].more.filter(l => !Voice.has(l.bn)).map(l => l.ro); }, d);
    ok(!mute.length, `day${d} boss: every new line has a recorded clip ` + mute.join(', '));
    ok(!p.errs.length, `v08 day${d} console errors ` + p.errs.join(' | '));
    await p.context().close();
  }
  // wrong and negated answers still don't pass; the asker is named; choices and English open on a tap
  p = await page(b, 7, { hash: '#game', state: { lesson: true, practice: true } });
  const r = await p.evaluate(() => {
    const s = App.offline.session({ mode: 'serve', episode: EPISODES[6], up: 7, noHints: true }); s.start();
    s.reply('assalamu alaikum. amar nam Momo. ami Amerika theke eshechhi'); s.reply('ami chakri kori. amar aek bhai achhe. amar cha khub bhalo lage');
    const a = s.reply('dhonnobad'); const n = s.reply('ami Bangla boli na');
    const q = App.offline.session({ mode: 'serve', episode: EPISODES[11], up: 12 }); q.start(); q.reply('ji, ei je'); q.reply('dhonnobad'); const m = q.reply('50 Taka');
    const c = App.offline.session({ mode: 'serve', episode: EPISODES[20], up: 21 }).start().lines[0].ro;
    return { a: a.st, tip: a.tip, n: n.st, m: m.st, nudge: m.nudge, c, she: App.offline.mission(EPISODES[20]) };
  });
  ok(r.a === 'other' && /^Rina understood/.test(r.tip) && r.n !== 'ok', 'boss: another phrase or a negated one does not pass; Rina is named ' + JSON.stringify(r));
  ok(r.m === 'ok' && /ponchash Taka/.test(r.nudge), 'digits are understood and the number word is given (' + r.nudge + ')');
  ok(/^maf korben, ami hariye/.test(r.c), 'a pause in a line becomes a comma (' + r.c + ')');
  await toServe(p);
  await p.click('.g-choices'); ok(await p.isVisible('.g-sq .g-opts .g-opt') && !(await p.isVisible('.g-choices')), 'Show choices opens them');
  await p.click('.g-showen'); ok(/Everyone's here/.test(await p.innerText('.g-slog')), 'Show English opens the line');
  // a picture is never offered next to a word whose picture says much the same
  const pics = await p.evaluate(async () => {
    App.introduce(EPISODES[0].items.map(i => i.id)); const it = EPISODES[0].items[3], bad = [];
    for (let i = 0; i < 25; i++) { const el = document.createElement('div'); document.body.appendChild(el); Games.play.scene_pick(el, [it]); await new Promise(r => setTimeout(r, 30)); const o = [...el.querySelectorAll('.g-opt')].map(x => x.innerText); if (/picture/.test(el.innerText) && (o.length !== 4 || o.some(x => /kemon achhen|alhamdulillah/.test(x)))) bad.push(o.join(',')); if (!o.length) bad.push('empty'); el.remove(); }
    return bad;
  });
  ok(!pics.length, 'picture question: no look-alike options ' + pics.slice(0, 2).join(' | '));
  ok(!p.errs.length, 'v08 console errors ' + p.errs.join(' | '));
  await p.context().close();
  // day 30 has no "Tomorrow"; names start sentences with a capital
  p = await page(b, 30, { hash: '#game', state: { lesson: true, practice: true, story: true, served: true } });
  await p.click('#view-game .g-big');
  for (let i = 0; i < 20 && !/Stall closed/.test(await p.innerText('.g-panel')); i++) { const c = await p.$('.g-foot:not([hidden]) .g-cont'); if (c) await c.click(); await p.waitForTimeout(330); }
  const end = await p.innerText('.g-panel');
  ok(/Stall closed/.test(end) && !/omorrow/.test(end) && /finished all 30 days/.test(end), 'day 30 close: no tomorrow');
  await p.context().close();
  p = await page(b, 21, { hash: '#game' });
  ok(!/(^|\n)the tourist/.test(await p.innerText('#view-game')), 'the tourist: capital at the start of a line');
  ok(await p.evaluate(() => !Voice.isMale('tourist') && Voice.isMale('babul')), 'the tourist (a woman) no longer speaks with the male voice');
  await p.context().close();
}

/* v0.9.0: numbers one at a time, number pictures that match, he / she, a clear home after day 30 */
async function v09(b) {
  let p = await page(b, 10, { hash: '#game', state: { lesson: true } });
  const r = await p.evaluate(async () => {
    await Voice.ready;
    const G = Games._t, item = id => EPISODES.flatMap(e => e.items).find(i => i.id === id), nap = ms => new Promise(r => setTimeout(r, ms));
    App.introduce(EPISODES.slice(0, 10).flatMap(e => e.items.map(i => i.id)));
    const kinds = qs => qs.filter(q => q.type === 'number').length, P = ['listen_pick', 'meaning_pick', 'scene_pick', 'complete', 'build', 'say', 'match', 'number'];
    const out = { nums: ['d10_1', 'd9_5', 'd10_7', 'd2_3'].map(id => G.numsOf(G.clean(item(id))).map(x => x.n).join()), met: G.metNumbers().map(x => x.n).join(),
      plan: kinds(G.plan(EPISODES[9].items, P, 10)), len: G.plan(EPISODES[9].items, P, 10).length, one: G.plan([item('d10_1')], P, 1).map(q => q.type).join(), bad: [], seen: {}, mute: [] };
    G.metNumbers().forEach(x => [x.bn, x.bn + ' টাকা'].forEach(t => { if (!Voice.has(t)) out.mute.push(t); }));
    LESSONS[12].cards.filter(c => /he, too/.test(c.title || '')).forEach(c => c.rows.forEach(w => [w.a, w.b].forEach(x => { out.rows = (out.rows || 0) + 1; if (!Voice.has(x.bn)) out.mute.push(x.bn); })));
    for (let i = 0; i < 42; i++) {
      const id = ['d10_1', 'd10_2', 'd9_5'][i % 3], el = document.createElement('div'); document.body.appendChild(el);
      __said.length = 0; const done = Games.play.number(el, [item(id)], { max: 1 }); await nap(5);
      const ear = !el.querySelector('.g-bignum'); out[ear ? 'ear' : 'eye'] = 1;
      const o = [...el.querySelectorAll('.g-opt')], tx = o.map(x => x.querySelector('.g-dig, .g-ob').textContent), own = G.numsOf(G.clean(item(id)));
      const t = ear ? own.find(x => __said[0].bn.split(' ')[0] === x.bn) : own.find(x => String(x.n) === el.querySelector('.g-bignum').textContent);
      const k = t ? tx.indexOf(ear ? String(t.n) : t.ro) : -1;
      if (o.length !== 4 || new Set(tx).size !== 4 || k < 0) { out.bad.push(id + ':' + tx.join()); el.remove(); continue; }
      out.seen[t.n] = 1; o[k].click(); await nap(5); const f = document.querySelector('.g-foot .g-cont'); await nap(320); if (f) f.click(); await done; el.remove();
    }
    return out;
  });
  ok(r.nums.join('|') === '6,7,8|20||' && r.met === '1,2,3,4,5,6,7,8,9,10,20', 'numbers: found only in number words ' + JSON.stringify([r.nums, r.met]));
  ok(r.plan === 4 && r.len >= 8 && r.len <= 10 && r.one === 'number', 'numbers: day 10 practice asks each string both ways ' + JSON.stringify([r.plan, r.len, r.one]));
  ok(!r.bad.length && r.ear && r.eye && [6, 7, 8, 9, 10, 20].every(n => r.seen[n]), 'numbers: four different choices with the right one, every number gets asked ' + JSON.stringify([r.bad, r.seen]));
  ok(r.rows === 6 && !r.mute.length, 'numbers and he / she lines have recorded clips ' + r.mute.join(', '));
  ok(!p.errs.length, 'v09 numbers console errors ' + p.errs.join(' | '));
  // a full round in free play; a right answer in review moves the word on
  await p.reload(); await p.waitForFunction(() => window.App && App.offline); await p.evaluate(() => { App.say = () => Promise.resolve(); });
  await p.click('[data-free="number"]');
  let n = 0;
  for (let i = 0; i < 60 && !/of 8 right/.test(await p.innerText('.g-panel')); i++) { const o = await p.$('.g-opt:not([disabled])'), c = await p.$('.g-foot:not([hidden]) .g-cont'); if (c) await c.click(); else if (o) { n++; await o.click(); } await p.waitForTimeout(120); }
  ok(n === 8, 'numbers: free play asks 8 questions (' + n + ')');
  // number pictures show the numbers the word says
  const pic = await p.evaluate(() => { const t = id => { const it = EPISODES.flatMap(e => e.items).find(i => i.id === id); return [...Art.scene(Art.sceneFor(it)).matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map(m => m[1]).join(); }; return ['d3_1', 'd3_2', 'd10_1', 'd10_2', 'd13_4'].map(t).join('|'); });
  ok(pic === '1,2,3|4,5|6,7,8|9,10|80', 'number pictures match their words (' + pic + ')');
  ok(!p.errs.length, 'v09 free play console errors ' + p.errs.join(' | '));
  await p.context().close();
  // day 1-2 learner: the number game says when it opens
  p = await page(b, 2, { hash: '#game' });
  await p.evaluate(() => App.introduce(EPISODES[0].items.map(i => i.id))); await p.reload(); await p.waitForFunction(() => window.App && App.offline);
  await p.click('[data-free="number"]'); await p.waitForSelector('.g-done');
  ok(/Numbers start on day 3/.test(await p.innerText('.g-panel')), 'numbers: before day 3 it says when they start');
  await p.context().close();
  // after day 30: the review comes first with its size, and no lesson is called "Today"
  p = await page(b, 31, { hash: '#game' });
  await p.evaluate(() => { App.introduce(EPISODES.slice(0, 5).flatMap(e => e.items.map(i => i.id))); const k = 'chadokan.progress.v1', P = JSON.parse(localStorage[k]); Object.values(P.items).slice(0, 14).forEach(x => { x.due -= 3; }); localStorage[k] = JSON.stringify(P); });
  await p.reload(); await p.waitForFunction(() => window.App && App.offline);
  const home = await p.evaluate(() => ({ t: document.querySelector('.g-closed').innerText, first: document.querySelector('.g-closed .a-btn').innerText }));
  ok(/14 words are waiting/.test(home.t) && home.first === 'Today’s review', 'after day 30: the review is the first button ' + JSON.stringify(home));
  await p.evaluate(() => App.go('learn')); await p.waitForSelector('#view-learn .lm-lcard');
  const learn = await p.innerText('#view-learn'); ok(/All 30 lessons done/.test(learn) && !/Today: Day/.test(learn), 'after day 30: Lessons shows no "Today"');
  ok(!p.errs.length, 'v09 after day 30 console errors ' + p.errs.join(' | '));
  await p.context().close();
}

/* v0.10.0: quick replies, a friend back each day after day 30, numbers that must be right, honest "on your own" */
async function v10(b) {
  let p = await page(b, 12, { hash: '#game', state: { lesson: true } });
  const r = await p.evaluate(async () => {
    await Voice.ready;
    const G = Games._t, nap = ms => new Promise(r => setTimeout(r, ms)), items = EPISODES.flatMap(e => e.items);
    const out = { mute: [], late: [], clash: [], bad: [] };
    G.REPLIES.forEach(r => { [r.q, r.a].forEach(x => { if (!Voice.has(x.bn)) out.mute.push(x.ro); }); if (!items.some(i => i.id === r.id) || EPISODES.findIndex(e => e.items.some(i => i.id === r.id)) + 1 > r.day) out.late.push(r.id); });
    App.introduce(EPISODES[0].items.map(i => i.id)); out.day1 = G.fits('reply', G.clean(items.find(i => i.id === 'd1_4')));
    App.introduce(EPISODES.slice(0, 2).flatMap(e => e.items.map(i => i.id))); out.day2 = G.metReplies().filter(G.replyWrong).length;
    App.introduce(items.map(i => i.id));
    G.REPLIES.forEach(r => { for (let k = 0; k < 12; k++) { const w = G.replyWrong(r); if (!w || w.length !== 3 || w.some(x => x.tags.some(t => r.tags.includes(t)))) out.clash.push(r.id); } });
    for (const r of G.REPLIES.slice(0, 8)) {
      const el = document.createElement('div'); document.body.appendChild(el); __said.length = 0;
      const done = Games.play.reply(el, [items.find(i => i.id === r.id)], { max: 1 }); await nap(5);
      const o = [...el.querySelectorAll('.g-opt')], hid = el.querySelector('.g-rwords').hidden, k = o.findIndex(x => x.querySelector('.g-ob').textContent === r.a.ro);
      if (o.length !== 4 || k < 0 || !hid || __said[0].bn !== r.q.bn) { out.bad.push(r.id); el.remove(); continue; }
      o[k].click(); await nap(5); if (el.querySelector('.g-rwords').hidden) out.bad.push(r.id + ' words'); await nap(320); document.querySelector('.g-foot .g-cont').click(); const res = await done; if (!res[0].ok) out.bad.push(r.id + ' marked wrong'); el.remove();
    }
    return out;
  });
  ok(!r.mute.length && !r.late.length, 'quick replies: every line has a clip and is taught by its day ' + JSON.stringify([r.mute, r.late]));
  ok(!r.day1 && r.day2 >= 3 && !r.clash.length && !r.bad.length, 'quick replies: one right answer of four, words hidden until answered ' + JSON.stringify(r));
  // numbers have to be the right ones; feedback names a whole line once
  const n = await p.evaluate(() => {
    const go = (d, pre, t) => { const s = App.offline.session({ mode: 'serve', episode: EPISODES[d - 1], up: d }); s.start(); pre.forEach(x => s.reply(x)); const task = s.task(), r = s.reply(t); return { st: r.st, tip: r.tip, task, heard: r.heard.join('; ') }; };
    const B = ['ji, ei je', 'dhonnobad'], C = ['shobai biskuT khabe? koyTa?'];
    return { low: go(12, B, 'trish Taka'), digits: go(12, B, '30 Taka'), right: go(12, B, '50 Taka'), bare: go(12, B, 'ponchash'), one: go(10, C, 'shat'), all: go(10, C, 'aek dui tin char pach chhoy shat'), line: go(24, [], 'ami shunbo. jodi bhalo gao, tahole mishTi pabe!'), price: go(23, [], 'amar ilish machh lagbe. dam koto?') };
  });
  ok(n.low.st === 'other' && n.digits.st === 'other' && n.right.st === 'ok' && n.bare.st === 'ok' && n.low.task === 'Tell her it is fifty Taka', 'a wrong price does not pass, and the task names the price ' + JSON.stringify([n.low, n.digits.st, n.right.st, n.bare.st]));
  ok(n.one.st === 'other' && n.all.st === 'ok' && n.all.task === 'Count to 7', 'one number is not counting to seven ' + JSON.stringify([n.one.st, n.all]));
  ok(n.line.heard === "I'll listen. If you sing well, you'll get a sweet" && /^Say /.test(n.line.task) && !/no price/.test(n.price.tip), 'a whole line is understood as one meaning ' + JSON.stringify([n.line, n.price.tip]));
  ok(!p.errs.length, 'v10 replies console errors ' + p.errs.join(' | '));
  await p.context().close();
  // a wrong pick, then the right one: not "all on your own"
  p = await page(b, 1, { hash: '#game', state: { lesson: true, practice: true } });
  await toServe(p);
  await p.evaluate(() => { const o = [...document.querySelectorAll('.g-sq .g-opt')]; o.find(x => x._line.ro !== 'walaikum assalam.').click(); });
  await p.waitForTimeout(100);
  for (const x of ['walaikum assalam', 'bhalo achhi. apni?', 'abar dekha hobe']) { await typeServe(p, x); await p.waitForTimeout(500); }
  ok(/2 on your own, 1 with help/.test(await p.innerText('.g-foot')), 'a wrong pick counts as help (' + (await p.innerText('.g-foot')).replace(/\n/g, ' ') + ')');
  await p.context().close();
  // days 4 to 7: the last choice is in view on the first turn, on a narrow phone too
  p = await page(b, 4, { hash: '#game', state: { lesson: true, practice: true }, dark: true });
  await p.setViewportSize({ width: 360, height: 800 }); await toServe(p); await p.waitForTimeout(1200);
  ok(await p.evaluate(() => { const o = [...document.querySelectorAll('.g-sq .g-opt')]; return o.length === 3 && o[2].getBoundingClientRect().bottom <= innerHeight + 1; }), 'day 4: all three choices fit on the first turn');
  await p.context().close();
  // five o'clock shows five o'clock
  p = await page(b, 31, { hash: '#game', dark: true });
  ok(await p.evaluate(() => { const it = EPISODES[17].items.find(i => i.id === 'd18_6'), s = Art.scene(Art.sceneFor(it)); return Art.sceneFor(it) === 'clock_five' && /L8\.6,15\.0/.test(s) && !/ar-spin-o/.test(s); }), 'the "five o\'clock" picture shows five');
  // after day 30 a customer comes back once a day
  ok(/is at the stall/.test(await p.innerText('.g-visit')), 'after day 30: a friend is at the stall');
  await p.click('.g-tovisit'); await p.waitForSelector('.g-sq .g-choices');
  ok(!(await p.isVisible('.g-sq .g-opts')), 'the visit starts without choices');
  for (let i = 0; i < 12 && !(await p.$('.g-foot.ok .g-cont')); i++) { const t = await p.evaluate(() => { const o = [...document.querySelectorAll('.g-sq .g-opt:not([disabled])')]; if (!o.length) return ''; const seen = App.offline.session({ mode: 'serve', episode: Games._t.visitEp(), up: 30 }).steps.filter(s => s.you).map(s => s.line.ro); const k = document.querySelectorAll('.g-slog .g-dl.me').length; return seen[k] || ''; }); if (t) await typeServe(p, t); await p.waitForTimeout(450); }
  const vf = await p.innerText('.g-foot'); ok(/Someone else comes by tomorrow/.test(vf), 'the visit can be finished (' + vf.replace(/\n/g, ' ') + ')');
  await p.click('.g-foot .g-cont'); await p.waitForSelector('.g-visit');
  ok(/came by today/.test(await p.innerText('.g-visit')) && !(await p.$('.g-tovisit')) && await p.evaluate(() => App.progress().played.length === 1), 'the visit is once a day and counts as a day played');
  ok(!p.errs.length, 'v10 visit console errors ' + p.errs.join(' | '));
  await p.context().close();
}

/* v0.11.0: the talk goes on on ordinary days, wrong options from the same topic, every full hour on the clock */
async function v11(b) {
  let p = await page(b, 28, { hash: '#game', state: { lesson: true } });
  const r = await p.evaluate(async () => {
    await Voice.ready; const G = Games._t, items = EPISODES.flatMap(e => e.items), nap = ms => new Promise(r => setTimeout(r, ms));
    const out = { mute: [], stuck: [], easy: [], any: [], thin: [], syn: [], bad: [], seen: {} };
    EPISODES.forEach(e => {
      const S = () => App.offline.session({ mode: 'serve', episode: e, up: e.day }), s = S(); s.start(); const ys = s.steps.filter(x => x.you);
      if (!e.more || e.boss) return;
      if (ys.length < 3) out.thin.push(e.day);
      e.more.forEach(l => { if (!Voice.has(l.bn)) out.mute.push(l.ro); });
      let last; ys.forEach(y => { last = s.reply(y.line.ro); if (last.st !== 'ok') out.stuck.push(e.day + ':' + y.line.ro); }); if (!last.done) out.stuck.push(e.day + ' not done');
      const mine = e.more.filter(l => l.who === 'you'), at = (k, t) => { const z = S(); z.start(); for (let j = 0; j < k; j++) z.reply(ys[j].line.ro); return z.reply(t).st; };
      mine.forEach((l, i) => { const k = ys.length - mine.length + i; ['khub moja', 'apnar nam ki?'].forEach(t => { if (at(k, t) === 'ok') out.easy.push(e.day + ':' + t); }); (l.any || []).forEach(a => { if (at(k, a) !== 'ok') out.any.push(e.day + ':' + a); }); });
    });
    const say15 = t => { const s = App.offline.session({ mode: 'serve', episode: EPISODES[14], up: 15 }); s.start(); s.reply('ki holo? notun jayga kothay?'); return s.reply(t).st; };
    out.left = say15('bãye'); out.right = say15('Dane');
    const z = App.offline.session({ mode: 'serve', episode: EPISODES[26], up: 27 }); z.start(); out.tip = z.reply('ami raji').tip; z.reply('keno?'); out.tip2 = z.reply('keno?').tip;
    const t8 = App.offline.session({ mode: 'serve', episode: EPISODES[7], up: 8 }); t8.start(); t8.reply('kemon achho, Babul?'); out.tumi = t8.reply('dosh Taka').lines.map(x => x.ro).join('|');
    out.gloss = App.offline.recognise('bãye', 15).map(x => x.meaning).join();
    // wrong options: no synonyms, mostly the same topic
    App.introduce(items.map(i => i.id)); let same = 0, all = 0; const syn = (x, y) => G.SYN.some(g => g.includes(G.normRo(x.ro)) && g.includes(G.normRo(y.ro)));
    items.forEach(i => { const c = G.clean(i); if (!c) return; const ds = G.distractors(c, 3, 'bn'), t = G.topicOf(c); if (ds.length !== 3) out.syn.push('few ' + c.ro); ds.forEach(d => { if (syn(c, d)) out.syn.push(c.ro + '/' + d.ro); if (t >= 0) { all++; if (G.topicOf(d) === t) same++; } }); });
    out.same = Math.round(100 * same / all);
    // the clock: hours by ear and from the picture
    G.HOURS.forEach(h => { if (!Voice.has(h[1])) out.mute.push(h[2]); });
    out.kinds = G.plan(EPISODES[17].items, ['listen_pick', 'meaning_pick', 'scene_pick', 'complete', 'build', 'say', 'match', 'number'], 10).filter(q => q.type === 'number').length;
    for (let i = 0; i < 24; i++) {
      const el = document.createElement('div'); document.body.appendChild(el); __said.length = 0; const done = Games.play.number(el, [items.find(x => x.id === 'd18_6')], { max: 1 }); await nap(5);
      const ear = !!el.querySelector('.g-bigsay'), o = [...el.querySelectorAll('.g-opt')], tx = o.map(x => x.querySelector('.g-dig, .g-ob').textContent);
      const h = ear ? G.HOURS.find(x => x[1] === __said[0].bn) : G.HOURS.find(x => x[0] === +el.querySelector('.g-prompt').textContent.match(/\d+/)[0]); const k = tx.indexOf(ear ? h[0] + ':00' : h[2]);
      if (new Set(tx).size !== 4 || k < 0 || (!ear && !el.querySelector('svg'))) { out.bad.push(tx.join()); el.remove(); continue; }
      out.seen[ear ? 'ear' : 'eye'] = 1; o[k].click(); await nap(330); document.querySelector('.g-foot .g-cont').click(); if (!(await done)[0].ok) out.bad.push('marked wrong ' + h[2]); el.remove();
    }
    const hands = [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12].map(h => Art.scene('clock_' + h)).concat(Art.scene('clock_five')); out.faces = new Set(hands.map(x => (x.match(/<path d="M0,0 L(?!0,-)[^"]*"/) || x.match(/<path d="M0,0 L[^"]*"/) || [''])[0])).size;
    return out;
  });
  ok(!r.mute.length && !r.stuck.length && !r.thin.length, 'longer talks: at least 3 turns, all recorded, their own lines finish them ' + JSON.stringify([r.mute, r.stuck, r.thin]));
  ok(!r.easy.length && !r.any.length && r.left !== 'ok' && r.gloss === 'left' && r.right === 'ok', 'longer talks: other phrases fail, own answers pass ' + JSON.stringify([r.easy, r.any, r.left, r.right, r.gloss]));
  ok(/try keno\?$/.test(r.tip) && /understood: Why\? He asked/.test(r.tip2) && /tumi kemon achho\?/.test(r.tumi), 'one closing mark; Babul says tumi ' + JSON.stringify([r.tip, r.tip2, r.tumi]));
  ok(!r.syn.length && r.same >= 75, `wrong options: no synonyms, ${r.same}% from the same topic ` + r.syn.slice(0, 5).join(' | '));
  ok(!r.bad.length && r.seen.ear && r.seen.eye && r.kinds === 2 && r.faces === 12, 'clock: every hour, by ear and by sight ' + JSON.stringify([r.bad, r.seen, r.kinds, r.faces]));
  ok(!p.errs.length, 'v11 console errors ' + p.errs.join(' | '));
  await p.context().close();
}

async function polish(b) {
  let t;
  // day 1 serve: a part answer ("bhalo") stays in the transcript; "abar bolben?" replays without counting wrong
  let p = await page(b, 1, { hash: '#game', state: { lesson: true, practice: true } });
  await p.evaluate(() => { window.__said = []; App.say = (bn, o) => { window.__said.push({ bn, slow: !!(o && o.slow) }); return Promise.resolve(); }; });
  await toServe(p);
  await typeServe(p, 'walaikum assalam');
  await typeServe(p, 'abar bolben?');
  let w = await p.innerText('.g-sq');
  ok(/Once more: “/.test(w) && !/didn’t understand/.test(w), 'serve repair: replays the line, not "didn’t understand" (' + w.replace(/\n/g, ' ').slice(-120) + ')');
  await typeServe(p, 'bhalo');
  await typeServe(p, 'apni?');
  const mine = await p.$$eval('.g-slog .g-dl.me .g-lro', x => x.map(e => e.textContent));
  ok(mine.includes('bhalo'), 'serve transcript keeps the learner\'s "bhalo" line (' + mine.join(' | ') + ')');
  await typeServe(p, 'thank you');
  w = await p.innerText('.g-sq');
  ok(/Try it in Bangla:/.test(w) && !!(await p.$('.g-why .a-say, .g-why .g-say')), 'serve English: nudge with a speaker button');
  ok(!p.errs.length, 'serve repair console errors ' + p.errs.join(' | '));
  await p.context().close();

  // culture card: day 2 serve shows day 2's card
  p = await page(b, 2, { hash: '#game', state: { lesson: true, practice: true } });
  const cf = await p.evaluate(() => { const h = Games._t.cultureFact(EPISODES[1], 'story'); const want = LESSONS.find(l => l.day === 2).cards.filter(c => c.type === 'culture').map(c => c.title); return { h, want }; });
  ok(cf.want.length && cf.want.some(x => cf.h.includes(x)), 'day2 serve culture card is day 2\'s (' + cf.want.join(', ') + ')');
  // practice: the listed games add up to the count
  await p.evaluate(() => Games.saveDay(EPISODES[1], { lesson: true }));
  await p.reload(); await p.waitForFunction(() => window.App && App.offline);
  await p.click('#view-game .g-big');
  await p.waitForSelector('.g-prep');
  const pc = await p.evaluate(() => ({ n: +(document.querySelector('.g-prep .g-sub').textContent.match(/(\d+) quick games/) || [])[1], sum: [...document.querySelectorAll('.g-kinds li')].reduce((a, li) => a + +li.dataset.n, 0) }));
  ok(pc.n > 0 && pc.n === pc.sum, 'practice intro: ' + pc.n + ' quick games = ' + pc.sum + ' listed');
  // feedback words: one near threshold, "Well heard!" only for listening games
  const nw = await p.evaluate(() => ({ a: Games._t.nearWord(Games._t.NEAR), b: Games._t.nearWord(Games._t.NEAR - .01), heard: Object.entries(Games._t.PRAISE_K).filter(([k, v]) => v.includes('Well heard!')).map(([k]) => k) }));
  ok(nw.a === 'Close' && nw.b === 'Not quite' && nw.heard.join() === 'listen_pick', 'near-miss labels share one threshold; "Well heard!" only for listening ' + JSON.stringify(nw));
  ok(!p.errs.length, 'culture/practice console errors ' + p.errs.join(' | '));
  await p.context().close();

  // "Mark as said" is never wrong
  p = await page(b, 3, { hash: '#game', state: { lesson: true } });
  await p.evaluate(() => { const pr = JSON.parse(localStorage.getItem('chadokan.progress.v1')); EPISODES[0].items.forEach(it => { if (it.id) pr.items[it.id] = { n: 1, ok: 1, due: 0 }; }); localStorage.setItem('chadokan.progress.v1', JSON.stringify(pr)); });
  await p.reload(); await p.waitForFunction(() => window.App && App.offline);
  await p.evaluate(() => { App.say = () => Promise.resolve(); App.canListen = true; App.listen = () => ({ stop() {} }); });
  await p.click('[data-free="say"]');
  for (let i = 0; i < 10 && !(await p.$('.g-self')); i++) { const c = await p.$('.g-foot:not([hidden]) .g-cont'); if (c) await c.click(); await p.waitForTimeout(300); }
  await p.click('.g-self'); await p.waitForTimeout(300);
  const ft = await p.evaluate(() => { const f = document.querySelector('.g-foot'); return { cls: f.className, txt: f.innerText }; });
  ok(/\bok\b/.test(ft.cls) && /Marked as said/.test(ft.txt) && !/Not quite/.test(ft.txt), 'Mark as said counts as done, not wrong ' + JSON.stringify(ft));
  ok(!p.errs.length, 'mark-as-said console errors ' + p.errs.join(' | '));
  await p.context().close();

  // before day 1: free play cards are disabled, not tappable; the main button says "Continue lesson" mid-lesson
  p = await page(b, 1, { hash: '#game', state: { lesson: false, lessonAt: 3 } });
  const fp = await p.$$eval('[data-free]', bs => bs.map(x => ({ ad: x.getAttribute('aria-disabled'), pe: getComputedStyle(x).pointerEvents })));
  ok(fp.length && fp.every(x => x.ad === 'true' && x.pe === 'none'), 'free play before day 1: aria-disabled, no pointer ' + JSON.stringify(fp[0]));
  ok(/Continue lesson/.test(await p.innerText('#view-game .g-big')), 'main button: "Continue lesson" mid-way');
  // focus wraps inside the step panel; the leave-confirm ignores an immediate backdrop click
  await p.click('#view-game .g-big'); await p.waitForSelector('.g-panel');
  await p.waitForTimeout(300);
  const trap = [];
  for (let i = 0; i < 14; i++) { await p.keyboard.press(i % 3 ? 'Tab' : 'Shift+Tab'); trap.push(await p.evaluate(() => !!document.activeElement && document.activeElement !== document.body && !!document.activeElement.closest('.g-panel'))); }
  ok(trap.every(Boolean), 'Tab stays inside the step panel ' + trap.join(','));
  await p.click('.g-x'); await p.waitForSelector('.a-dlg');
  await p.mouse.click(5, 5);
  ok(!!(await p.$('.a-dlg')), 'leave-confirm ignores a backdrop click right after it opens');
  await p.waitForTimeout(350); await p.mouse.click(5, 5); await p.waitForTimeout(100);
  ok(!(await p.$('.a-dlg')), 'leave-confirm closes on a later backdrop click');
  ok(!p.errs.length, 'free play/focus console errors ' + p.errs.join(' | '));
  await p.context().close();

  // scenarios in day order; boss on day 1 asks nothing untaught and promises no Hint button; offline footer notes hidden
  p = await page(b, 1);
  await p.click('[data-m="scenario"]');
  const ord = await p.$$eval('#a-scen [data-s]', bs => bs.map(x => +((x.textContent.match(/Opens day (\d+)/) || [])[1] || 0)));
  ok(ord.every((d, i) => !i || d >= ord[i - 1]), 'scenarios listed in day order ' + ord.join(','));
  ok(await p.isHidden('#a-finwhy') && await p.isHidden('#a-voicestat'), 'offline: no "needs live Didi" / voice notes in the footer');
  ok(await p.getAttribute('[data-m="boss"]', 'aria-disabled') === 'true' && /Opens day 7/.test(await p.innerText('[data-m="boss"]')), 'day1 boss: locked, says when it opens');
  await p.click('[data-m="boss"]', { force: true });
  ok(await p.getAttribute('[data-m="boss"]', 'aria-pressed') === 'false', 'day1 boss: tapping the locked chip does nothing');
  ok(!p.errs.length, 'scenario console errors ' + p.errs.join(' | '));
  await p.context().close();
  p = await page(b, 8);
  await p.click('[data-m="boss"]');
  t = await p.innerText('#a-goal');
  const bt = await chatText(p);
  ok(/Boss test/.test(t) && bt.length > 20 && !/Tap Hint/.test(bt), 'day8 boss: open, no "Tap Hint" (' + t + ')');
  ok(!p.errs.length, 'scenario/boss console errors ' + p.errs.join(' | '));
  await p.context().close();

  // the closing screen: today's cliffhanger first, then "Tomorrow: <name>"
  p = await page(b, 1, { hash: '#game', state: { lesson: true, practice: true, story: true, served: true } });
  await p.click('#view-game .g-big');
  await p.waitForSelector('.g-foot .g-cont:has-text("Close the stall")');
  await p.waitForTimeout(450); await p.click('.g-foot .g-cont'); await p.waitForSelector('.g-cliff', { timeout: 5000 }).catch(() => {});
  await p.screenshot({ path: OUT + '/t-close1.png', fullPage: true });
  const cl = await p.evaluate(() => { const c = document.querySelector('.g-cliff'); return c ? [...c.children].map(x => x.className + ':' + x.textContent) : null; });
  ok(cl && /g-clifftx/.test(cl[0]) && /^:?Tomorrow: /.test(cl[1].replace(/^[^:]*:/, '')), 'close: cliffhanger first, then Tomorrow ' + JSON.stringify(cl));
  ok(!p.errs.length, 'close-screen console errors ' + p.errs.join(' | '));
  await p.context().close();
}

(async () => {
  const executablePath = process.env.CHROMIUM_EXECUTABLE_PATH;
  const b = await chromium.launch(executablePath ? { executablePath } : undefined);
  try {
    // all groups by default; ONLY=sweep,v04 runs some of them, so they can run side by side
    const groups = { sweep, v04, v05, v06, v07, v071, v08, v09, v10, v11, polish, didiChat, serveLight: x => serveStep(x, false), serveDark: x => serveStep(x, true), misc, contrastLight: x => contrast(x, false), contrastDark: x => contrast(x, true) };
    const only = process.env.ONLY ? process.env.ONLY.split(',') : Object.keys(groups);
    for (const k of only) { if (!groups[k]) throw new Error('unknown test group ' + k); await groups[k](b); }
  } catch (e) { fails++; console.log('ERROR', e.stack || e); }
  await b.close();
  console.log(`${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
