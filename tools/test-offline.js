/* Offline Didi + serve step + reset: scripted Playwright check.
   Run: (cd /home/user/repo && python3 -m http.server 8802 &) ; node tools/test-offline.js [outdir]
   Uses no Claude (window.claude is absent), so every conversation runs on App.offline. */
const { chromium } = require('playwright');
const BASE = 'http://localhost:' + (process.env.PORT || 8802) + '/index.html';
const OUT = process.argv[2] || '/tmp/od';
let fails = 0, passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else { fails++; console.log('FAIL', msg); } };

async function page(browser, day, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 420, height: 900 }, deviceScaleFactor: 1, colorScheme: opts.dark ? 'dark' : 'light' });
  const p = await ctx.newPage();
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
  ok(/Didi understood: Thank you\. She asked: “apnar nam ki\?”/.test(t), 'day2 free: valid-but-unexpected is named back with the question');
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
  await p.waitForSelector('.g-sq .g-opt');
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

(async () => {
  const b = await chromium.launch();
  try {
    await didiChat(b);
    await serveStep(b, false);
    await serveStep(b, true);
    await misc(b);
    await contrast(b, false);
    await contrast(b, true);
  } catch (e) { fails++; console.log('ERROR', e.stack || e); }
  await b.close();
  console.log(`${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
