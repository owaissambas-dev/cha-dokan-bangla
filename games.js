(()=>{
/* ===== Games: the Daily Game tab (Cha Dokan) ===== */
const Games = {};
window.Games = Games;

/* ---------- small helpers ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const App = () => window.App || {};
const hasArt = () => window.Art && typeof window.Art.scene === 'function';
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

function say(bn, opts) {
  try { const p = App().say && App().say(bn, opts || {}); if (p && p.catch) p.catch(() => {}); return p || Promise.resolve(); }
  catch (e) { return Promise.resolve(); }
}
/* stop whatever is playing (recorded clip or speech synthesis) */
function stopAudio() {
  try { if (App().stopAll) { App().stopAll(); return; } } catch (e) {}
  try { window.Voice && window.Voice.stop && window.Voice.stop(); } catch (e) {}
  try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) {}
}
const vh = t => `<span class="g-vh">${esc(t)}</span>`;
function grade(id, ok, hard) {
  if (!id || String(id).startsWith('L:') || String(id).startsWith('x:')) return;
  try { App().grade && App().grade(id, ok, !!hard); } catch (e) {}
}
function progress() {
  let p = null; try { p = App().progress && App().progress(); } catch (e) {}
  return Object.assign({ day: 1, level: 0, items: {}, played: [], streak: { week: 0, best: 0 }, episodesDone: [] }, p || {});
}
function allItems() {
  let a = []; try { a = (App().items && App().items()) || []; } catch (e) {}
  if (!a.length) {
    a = (window.WORDS || []).slice();
    (window.EPISODES || []).forEach(ep => (ep.items || []).forEach(it => a.push(Object.assign({ lv: ep.level }, it))));
  }
  return a;
}
function itemById(id) {
  try { const it = App().item && App().item(id); if (it) return it; } catch (e) {}
  return allItems().find(x => x.id === id) || null;
}
const CUST = { didi: 'Didi', rahim: 'Rahim mama', rina: 'Rina', khala: 'Khala', shafiq: 'Shafiq bhai', tuhin: 'Tuhin', nusrat: 'Nusrat apu', babul: 'Babul', tourist: 'the tourist', dadu: 'Dadu' };
const capName = id => { const n = custName(id); return n[0].toUpperCase() + n.slice(1); };
const custName = id => CUST[id] || (id ? id[0].toUpperCase() + id.slice(1) : 'a customer');

/* speaker button: App's if present, else our own */
const SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/></svg>';
const SNAIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18h15a3 3 0 0 0 3-3V9"/><circle cx="11" cy="12" r="5"/><path d="M11 12a2 2 0 1 0 2-2"/><path d="M19 9l-1-3M21 9l1-3"/></svg>';
/* speaker options for an item: its romanization (the no-Bangla-voice fallback shows it) and its speaker */
const spkO = (x, who) => { x = x || {}; const w = x.who && x.who !== 'you' ? x.who : (x.who === 'you' ? '' : who || ''); const o = {}; if (x.ro) o.ro = x.ro; if (w) o.who = w; return o; };
function spk(bn, opts) {
  opts = opts || {};
  try { if (App().speakerBtn) return App().speakerBtn(bn, opts); } catch (e) {}
  return `<button type="button" class="a-say g-say${opts.label ? ' lbl' : ''}" data-gsay="${esc(bn)}"${opts.slow ? ' data-gslow="1"' : ''}${opts.ro ? ` data-gro="${esc(opts.ro)}"` : ''}${opts.who ? ` data-gwho="${esc(opts.who)}"` : ''} aria-label="${opts.slow ? 'Hear slowly' : 'Hear it'}">${opts.slow ? SNAIL : SPK}${opts.label ? '<span>' + esc(opts.label) + '</span>' : ''}</button>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-gsay]');
  if (!b) return;
  b.classList.add('playing');
  Promise.resolve(say(b.dataset.gsay, { slow: !!b.dataset.gslow, ro: b.dataset.gro || '', who: b.dataset.gwho || '' })).finally(() => b.classList.remove('playing'));
});

/* ---------- text normalisation ---------- */
function splitAlt(s) { return String(s || '').split(/\s+\/\s+/); }
function clean(it) {
  if (!it) return null;
  const bnA = splitAlt(it.bn), roA = splitAlt(it.ro), enA = splitAlt(it.en);
  let bn = bnA[0].replace(/^[০-৯]+\s+/, '').trim();
  // "pani (BD) / jol (Kolkata)": the region label is for reading, not part of the word
  let ro = (roA.length === bnA.length ? roA[0] : it.ro || '').replace(/\s*\((?:BD|Kolkata)\)/g, '').trim();
  let en = (enA.length === bnA.length && bnA.length > 1 ? enA[0] : it.en || '').trim();
  bn = bn.replace(/\s*\(.*?\)\s*/g, ' ').trim();
  const digits = (String(it.bn).match(/^[০-৯]+/) || [''])[0];
  return { id: it.id, bn, ro, en, lv: it.lv ?? 0, cat: it.cat || 'ep', scene: it.scene, ex: it.ex, note: it.note, digits, raw: it };
}
const isBlanky = c => !c || /\.\.\.|…/.test(c.bn) || /^-/.test(c.bn) || /^[\-–]/.test(c.ro);
const enKey = en => String(en || '').toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9 ]/g, '').trim();
// "(familiar)" and "(polite)" stay: they are the only clue that tells tumi from apni, kemon achho from kemon achhen
const shortEn = en => { const s = String(en || '').replace(/\s*\((?:lit\.|common|tea is)[^)]*\)/gi, '').replace(/\(familiar\)/gi, '(to a friend)').trim(); return s || en; };
const endDot = s => /[.!?]$/.test(s) ? s : s + '.';
const tokens = s => String(s || '').split(/\s+/).filter(Boolean);
/* romanized-first display */
function SCR() { try { return !!(App().showScript && App().showScript()); } catch (e) { return false; } }
const scriptSub = bn => SCR() && bn ? `<span class="g-bns">${esc(bn)}</span>` : '';
const romOpt = o => `<span class="g-ob">${esc(o.ro || o.bn)}</span>${scriptSub(o.bn)}`;
const bareTok = s => String(s).replace(/[।?!,.;:"'“”‘’]/g, '');

let SEG = null; try { SEG = new Intl.Segmenter('bn', { granularity: 'grapheme' }); } catch (e) {}
function graphemes(s) {
  s = String(s || '');
  if (SEG) return Array.from(SEG.segment(s), x => x.segment);
  const out = []; const ch = Array.from(s);
  for (let i = 0; i < ch.length; i++) {
    const c = ch[i];
    if (out.length && (/[ঁ-ঃ়া-ৌৗ‌‍]/.test(c) || (c === '্'))) { out[out.length - 1] += c; continue; }
    if (out.length && /্$/.test(out[out.length - 1])) { out[out.length - 1] += c; continue; }
    out.push(c);
  }
  return out;
}

/* sentence (bn tokens + ro tokens + en) for an item, for complete/build */
function sentenceOf(c) {
  if (!c || isBlanky(c)) return null;
  let s = null;
  if (tokens(c.bn).length >= 2) s = { bn: c.bn, ro: c.ro, en: c.en };
  else if (c.ex && c.ex.bn && tokens(c.ex.bn).length >= 2) s = { bn: c.ex.bn, ro: c.ex.ro || '', en: c.ex.en || '' };
  if (!s || /\.\.\./.test(s.bn)) return null;
  const bt = tokens(s.bn), rt = tokens(s.ro);
  s.bt = bt; s.rt = rt.length === bt.length ? rt : null;
  return s;
}

/* what a word is about, from its picture: wrong options come from the same topic first ("near, far" next to "next to", not next to "everyone") */
const TOPICS = ['tea black_tea no_sugar water rice fish hilsa egg fruit spicy sweet biscuits seven_biscuits hungry thirsty full delicious eat cook', 'morning noon evening night today tomorrow yesterday clock clock_five week',
  'money price pay bargain buy bill count numbers numbers_1_3 numbers_4_5 numbers_6_8 numbers_9_10 age_80', 'family mother father brother sister child friend married age name who', 'home market shop rickshaw left_right stop near_far lost where here_there come go',
  'hello hello_reply goodbye how_are_you fine thank_god thanks sorry take_care', 'yes no ok think maybe because confused dont_know what', 'tired happy sick headache doctor busy like love', 'work student learn read_write talk story phone phone_number see hear cant_hear slow again',
  'festival boishakh fair decorate red_white song plan'].map(x => x.split(' '));
const topicOf = c => { const k = sceneKey(c); return TOPICS.findIndex(t => t.includes(k)); };
/* lines a learner could rightly give for each other: never offered as a wrong answer to one another */
const SYN = [['Thik achhe', 'achchha', 'shob Thik?', 'shob Thik', 'ami raji', 'kono shomossha nei', 'oboshshoi', 'hã', 'ji'], ['abar dekha hobe', 'Allah hafez', 'khoda hafez', 'bhalo thakben', 'kal dekha hobe'],
  ['tarpor', 'pore', 'tahole'], ['bhalo achhi. apni?', 'alhamdulillah, bhalo', 'bhalo achhi'], ['bachcha', 'meye', 'chhele'], ['khub shundor nam', 'khub moja!'], ['chinta korben na', 'bhoy peyo na', 'kono shomossha nei'], ['ei je', 'ji, ei je']].map(g => g.map(x => normRo(x)));
const synonym = (a, b) => { const x = normRo(a.ro || ''), y = normRo(b.ro || ''); return SYN.some(g => g.includes(x) && g.includes(y)); };
/* distractors: different meaning & text, similar category/level */
function distractors(c, n, field, pool) {
  const key = enKey(c.en);
  const cands = (pool || POOL()).filter(x => x.id !== c.id && !isBlanky(x) && enKey(x.en) !== key && x.bn !== c.bn && x[field] && !synonym(x, c));
  // words the learner has already met come first, so the right answer can't be found by ruling out strangers
  const same = knownFirst(shuffle(cands.filter(x => x.cat === c.cat && Math.abs((x.lv || 0) - (c.lv || 0)) <= 1)));
  const near = knownFirst(shuffle(cands.filter(x => Math.abs((x.lv || 0) - (c.lv || 0)) <= 1)));
  const rest = knownFirst(shuffle(cands));
  // options that look alike (same length, question with question) make the learner read them all: "alu" next to "ma" and "cha", not next to a whole sentence
  const txt = x => String(field === 'en' ? shortEn(x.en) : x.ro || ''), nw = x => tokens(txt(x)).length, isQ = x => /\?\s*$/.test(txt(x));
  const topic = topicOf(c);
  const shape = x => Math.min(3, Math.abs(nw(x) - nw(c))) + (isQ(x) !== isQ(c) ? 1 : 0) - (topic >= 0 && topicOf(x) === topic ? 1.5 : 0);
  const alike = arr => arr.map((x, i) => [shape(x), i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(t => t[2]);
  const kn = knownIds(); const met = kn.size ? alike(shuffle(cands.filter(x => kn.has(x.id)))) : [];
  const out = [], seen = new Set([field === 'en' ? key : c[field]]);
  for (const x of met.concat(alike(same), alike(near), rest)) {
    const k = field === 'en' ? enKey(x.en) : x[field];
    if (seen.has(k)) continue; seen.add(k); out.push(x);
    if (out.length >= n) break;
  }
  return out;
}
function knownIds() { try { return new Set(Object.keys((App().progress && App().progress().items) || {})); } catch (e) { return new Set(); } }
function knownFirst(arr) { const k = knownIds(); if (!k.size) return arr; return arr.filter(x => k.has(x.id)).concat(arr.filter(x => !k.has(x.id))); }
let _pool = null;
const POOL = () => _pool || (_pool = allItems().map(clean).filter(Boolean));

/* ---------- CSS ---------- */
const CSS = `
/* games use only app palette tokens (STYLE-GUIDE §6); the fallbacks cover tokens UI-PALETTE may rename */
.g-root,.g-panel,.g-foot{--g-ro:var(--green-ink,var(--green));--g-raise:var(--card2,var(--tea));--g-okt:var(--ok-ink,var(--ok));--g-badt:var(--bad-ink,var(--bad));--g-goldt:var(--gold-ink,var(--ink));--g-pinkt:var(--pink-ink,var(--pink));--g-ong:var(--on-green,#FFFBF5);--g-ongold:var(--on-gold,#2B2421);--g-onok:var(--on-ok,#FFFBF5);--g-onpink:var(--on-pink,#FFFBF5);--g-fline:var(--field-line,var(--muted))}
.g-root{max-width:1100px;margin:0 auto;padding:0 0 40px}
.g-hero{position:relative;background:var(--green);overflow:hidden;border-radius:0 0 var(--radius) var(--radius)}
.g-hero>svg{width:100%;height:auto;display:block;max-height:52vh}
.g-ph{aspect-ratio:400/250;display:grid;place-items:center;color:var(--ink);font-family:var(--head);font-size:28px;background:var(--tea)}
.g-wrap{padding:16px clamp(14px,4vw,28px)}
.g-top{display:grid;gap:14px;grid-template-columns:minmax(0,1fr)}
@media(min-width:860px){.g-top{grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);align-items:start}}
.g-chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:6px}
.g-chip{display:inline-flex;align-items:center;gap:6px;padding:3px 12px;border-radius:999px;background:var(--g-raise);border:1.5px solid var(--line);font-size:14px;font-weight:600;color:var(--ink)}
.g-chip.boss{background:var(--pink);border-color:var(--pink);color:var(--g-onpink)}
.g-title{font-family:var(--head);font-size:clamp(28px,6vw,42px);line-height:1.05;margin:4px 0 6px}
.g-intro{color:var(--muted);margin:0 0 10px;max-width:60ch}
.g-week{display:flex;align-items:flex-end;gap:6px;flex-wrap:wrap}
.g-week .g-wd{display:grid;justify-items:center;gap:2px;font-size:12px;color:var(--muted)}
.g-week svg{width:26px;height:34px}
.g-weektxt{font-size:15px;margin-left:6px;align-self:center}
.g-steps{list-style:none;margin:14px 0;padding:0;display:grid;gap:10px}
.g-step{display:grid;grid-template-columns:48px minmax(0,1fr) auto;gap:12px;align-items:center;background:var(--card);border:1.5px solid var(--line);border-radius:var(--radius);padding:12px 14px;cursor:pointer;text-align:left;width:100%;min-height:64px}
.g-step:hover{border-color:var(--green-ink)}
.g-step{color:var(--ink)}
.g-step .g-num{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:var(--g-raise);font-family:var(--head);font-weight:700;font-size:20px;border:2px solid var(--line);color:var(--ink)}
.g-step.done .g-num{background:var(--ok);border-color:var(--ok);color:var(--g-onok)}
.g-step.next{border-color:var(--green-ink);box-shadow:0 0 0 3px color-mix(in srgb,var(--green) 22%,transparent)}
.g-step.next .g-num{background:var(--green);border-color:var(--green);color:var(--g-ong)}
.g-step b{font-family:var(--head);font-size:19px;display:block;line-height:1.15}
.g-step small{color:var(--muted);font-size:14px;display:block}
.g-step .g-st{font-size:13px;color:var(--muted);white-space:nowrap}
.g-step.done .g-st{color:var(--g-okt);font-weight:600}
.g-big{width:100%;min-height:56px;font-size:20px!important}
.g-card{background:var(--card);border:1.5px solid var(--line);border-radius:var(--radius);padding:16px}
.g-h2{font-family:var(--head);font-size:26px;margin:28px 0 4px;line-height:1.1}
.g-sub{color:var(--muted);margin:0 0 12px}
.g-free{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr))}
.g-fg{display:grid;grid-template-columns:48px minmax(0,1fr);gap:12px;align-items:center;text-align:left;background:var(--card);border:1.5px solid var(--line);border-radius:var(--radius);padding:12px;cursor:pointer;min-height:72px}
.g-fg{color:var(--ink)}
.g-fg:hover{border-color:var(--green-ink)}
.g-fg .g-ic{width:48px;height:48px;border-radius:14px;background:color-mix(in srgb,var(--green) 12%,var(--card));display:grid;place-items:center;color:var(--g-ro)}
.g-fg .g-ic svg{width:30px;height:30px}
.g-fg b{font-family:var(--head);font-size:18px;display:block;line-height:1.1}
.g-fg small{color:var(--muted);font-size:14px;line-height:1.3;display:block}
.g-closed{text-align:center;padding:18px}
.g-closed .g-title{margin-top:0}
/* panel */
.g-panel{position:fixed;inset:0;z-index:60;background:var(--bg);display:flex;flex-direction:column}
.g-panel[hidden]{display:none}
.g-pbar{display:flex;align-items:center;gap:10px;padding:10px clamp(10px,3vw,20px);padding-top:max(10px,env(safe-area-inset-top));border-bottom:1.5px solid var(--line);background:var(--card)}
.g-x{width:44px;height:44px;border-radius:50%;border:2px solid var(--g-fline);background:transparent;cursor:pointer;display:grid;place-items:center;flex:none;color:var(--ink)}
.g-x svg{width:20px;height:20px}
.g-prog{flex:1;height:14px;border-radius:999px;background:var(--prog-track,var(--g-raise));overflow:hidden;border:0}
.g-prog i{display:block;height:100%;width:0;background:var(--prog-fill,var(--gold));border-radius:999px;transition:width .35s}
.g-ptitle{margin:0;line-height:1.2;font-family:var(--head);font-weight:600;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:34vw}
.g-rotog{min-height:44px;padding:2px 12px;border-radius:999px;border:1.5px solid var(--g-fline);background:transparent;font-size:13px;cursor:pointer;color:var(--ink);white-space:nowrap}
.g-rotog[aria-pressed=true]{background:var(--green);border-color:var(--green);color:var(--g-ong)}
.g-pbody{flex:1;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch}
.g-stage{max-width:720px;margin:0 auto;padding:18px clamp(14px,4vw,24px) 140px}
.g-bns{display:block;font-family:var(--body);font-size:14px;font-weight:400;color:var(--muted);font-style:normal;line-height:1.3}
.g-rbig{font-family:var(--head);font-size:clamp(30px,8vw,44px);font-weight:700;line-height:1.15;color:var(--ink)}
.g-opt .g-ob,.g-mt .g-ob,.g-tile{font-family:var(--head)}
/* questions */
.g-q{animation:g-in .25s ease-out}
.g-kind{font-size:13px;font-weight:700;color:var(--g-ro);margin:0 0 4px;letter-spacing:.04em;text-transform:uppercase}
.g-prompt{font-family:var(--head);font-size:clamp(22px,5vw,28px);line-height:1.15;margin:0 0 14px}
.g-bn{font-family:var(--body);font-size:clamp(28px,7vw,40px);font-weight:600;line-height:1.25}
.g-ro{color:var(--g-ro);font-size:17px;font-style:italic}
.g-en{color:var(--muted);font-size:16px}
.g-listen{display:flex;gap:14px;justify-content:center;align-items:center;margin:8px 0 18px}
.g-listen .g-bigsay{width:96px;height:96px;border-radius:50%;border:0;background:var(--green);color:var(--g-ong);cursor:pointer;display:grid;place-items:center;box-shadow:0 6px 0 color-mix(in srgb,var(--green) 65%,#2B2421)}
.g-listen .g-bigsay svg{width:46px;height:46px}
.g-listen .g-bigsay:active{transform:translateY(3px);box-shadow:0 3px 0 color-mix(in srgb,var(--green) 65%,#2B2421)}
.g-listen .g-slowsay{width:60px;height:60px;border-radius:50%;border:2px solid var(--green-ink);background:transparent;color:var(--green-ink);cursor:pointer;display:grid;place-items:center}
.g-listen .g-slowsay svg{width:30px;height:30px}
.g-opts{display:grid;gap:10px;grid-template-columns:minmax(0,1fr)}
@media(min-width:560px){.g-opts.two{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
.g-opt{display:flex;align-items:center;gap:12px;min-height:60px;padding:10px 14px;border-radius:16px;border:2px solid var(--line);border-bottom-width:4px;background:var(--card);cursor:pointer;text-align:left;color:var(--ink);font-size:18px;width:100%}
.g-opt:hover:not([disabled]){border-color:var(--green-ink)}
.g-opt .g-k{flex:none;width:28px;height:28px;border-radius:8px;border:1.5px solid var(--g-fline);display:grid;place-items:center;font-size:13px;color:var(--muted)}
.g-opt .g-ob{display:block;font-size:24px;font-weight:600;line-height:1.25}
.g-opt .g-ro{font-size:15px;display:block}
.g-opt.ok{border-color:var(--g-okt);background:color-mix(in srgb,var(--ok) 14%,var(--card));animation:g-pop .3s}
.g-opt.bad{border-color:var(--g-badt);background:color-mix(in srgb,var(--bad) 12%,var(--card));animation:g-shake .35s}
.g-opt.ok .g-k{background:var(--ok);border-color:var(--ok);color:var(--g-onok)}.g-opt.bad .g-k{background:var(--bad);border-color:var(--bad);color:var(--on-bad,#FFFBF5)}
.g-opt[disabled]{cursor:default}
.g-sceneq{background:var(--g-raise);border-radius:var(--radius);border:1.5px solid var(--line);overflow:hidden;margin:0 auto 14px;max-width:440px}
.g-sceneq svg{width:100%;height:auto}
.g-sceneq.sm{max-width:240px}
.g-scph{aspect-ratio:200/140;display:grid;place-items:center;font-size:40px;color:var(--muted)}
.g-sent{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:flex-end;justify-content:center;margin:6px 0 10px;font-size:clamp(24px,6vw,32px);font-weight:600}
.g-sent .g-tk{display:grid;justify-items:center}
.g-sent .g-tk small{font-size:14px;font-weight:400;color:var(--g-ro);font-style:italic}
.g-blank{min-width:80px;border-bottom:4px solid var(--gold);text-align:center;color:var(--g-goldt)}
.g-blank.filled{color:var(--ink)}
.g-entr{text-align:center;color:var(--muted);margin:0 0 16px}
.g-build{min-height:72px;border-bottom:2px dashed var(--g-fline);display:flex;flex-wrap:wrap;gap:8px;align-content:flex-start;padding:8px 0;margin:6px 0 16px}
.g-bank{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
.g-tile{min-height:52px;padding:6px 14px;border-radius:14px;border:2px solid var(--line);border-bottom-width:4px;background:var(--card);cursor:pointer;font-size:22px;font-weight:600;display:grid;justify-items:center;line-height:1.2;color:var(--ink)}
.g-tile small{font-size:13px;font-weight:400;color:var(--g-ro);font-style:italic}
.g-tile.used{visibility:hidden}
.g-tile:active{transform:translateY(2px)}
.g-match{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
.g-match .g-col{display:grid;gap:10px;align-content:start}
.g-mt{min-height:64px;padding:8px 10px;border-radius:14px;border:2px solid var(--line);border-bottom-width:4px;background:var(--card);cursor:pointer;text-align:center;color:var(--ink);font-size:16px;line-height:1.25}
.g-mt .g-ob{font-size:22px;font-weight:600;display:block}
.g-mt .g-ro{font-size:13px;display:block}
.g-mt.sel{border-color:var(--gold);background:color-mix(in srgb,var(--gold) 18%,var(--card))}
.g-mt.ok{border-color:var(--g-okt);border-style:dashed;background:color-mix(in srgb,var(--ok) 12%,var(--card));color:var(--muted);cursor:default;animation:g-pop .3s}
.g-mt.ok .g-ob,.g-mt.ok .g-ro{color:var(--muted)}
.g-mt.bad{border-color:var(--g-badt);background:color-mix(in srgb,var(--bad) 12%,var(--card));animation:g-shake .35s}
.g-mic{width:96px;height:96px;border-radius:50%;border:0;background:var(--pink);color:var(--g-onpink);display:grid;place-items:center;cursor:pointer;margin:6px auto;box-shadow:0 6px 0 var(--pink2,color-mix(in srgb,var(--pink) 70%,#2B2421))}
.g-mic svg{width:44px;height:44px}
.g-mic.on{animation:g-pulse 2.4s ease-in-out infinite}
.g-heard{text-align:center;min-height:28px;color:var(--muted);margin:6px 0}
.g-row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin:12px 0}
.g-center{text-align:center}
.g-foot{position:fixed;left:0;right:0;bottom:0;z-index:61;padding:14px clamp(14px,4vw,24px);padding-bottom:max(14px,env(safe-area-inset-bottom));background:var(--card);border-top:2px solid var(--line);transform:translateY(0);transition:transform .25s}
.g-foot.ok{background:color-mix(in srgb,var(--ok) 16%,var(--card));border-color:var(--g-okt)}
.g-foot.bad{background:color-mix(in srgb,var(--bad) 13%,var(--card));border-color:var(--g-badt)}
.g-foot .g-fin{max-width:720px;margin:0 auto;display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.g-foot .g-fmsg{flex:1 1 240px;display:flex;gap:10px;align-items:center}
.g-foot .g-fmsg>div{min-width:0}
.g-foot b{font-family:var(--head);font-size:20px;display:block;line-height:1.1}
.g-foot b{color:var(--ink)}.g-foot.ok b{color:var(--g-okt)}.g-foot.bad b{color:var(--g-badt)}
.g-foot .g-fbn{font-size:20px;font-weight:600}
.g-foot .a-btn{flex:1 1 160px;min-height:52px}
.g-foot .a-btn.g-badbtn{background:var(--bad);border-color:var(--bad);color:var(--on-bad,#FFFBF5);box-shadow:0 2px 0 color-mix(in srgb,var(--bad) 65%,#2B2421)}
.g-foot .a-btn.g-badbtn:hover{background:color-mix(in srgb,var(--bad) 88%,#2B2421)}
/* akkhor */
.g-ak{display:grid;gap:6px;justify-content:center;margin:10px auto 14px}
.g-akr{display:flex;gap:6px;justify-content:center}
.g-akc{width:clamp(48px,14vw,62px);height:clamp(48px,14vw,62px);border:2px solid var(--g-fline);color:var(--ink);border-radius:10px;display:grid;place-items:center;font-size:clamp(24px,6vw,30px);font-weight:600;background:var(--card)}
.g-akc.f{border-color:var(--muted);animation:g-pop .15s}
.g-akc.g,.g-key.g{background:var(--ok);border-color:var(--ok);color:var(--g-onok)}
.g-akc.y,.g-key.y{background:var(--gold);border-color:var(--gold);color:var(--g-ongold)}
.g-akc.n,.g-key.n{background:var(--g-raise);border-color:var(--line);border-style:dashed;color:var(--muted)}
.g-akc.flip{animation:g-flip .45s both}
.g-keys{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:520px;margin:0 auto}
.g-key{min-width:52px;min-height:54px;padding:4px 10px;border-radius:12px;border:2px solid var(--g-fline);border-bottom-width:4px;background:var(--card);font-size:24px;font-weight:600;cursor:pointer;color:var(--ink)}
.g-key.wide{font-size:15px;font-family:var(--head);padding:4px 14px}
.g-key.go{background:var(--green);border-color:var(--green);color:var(--g-ong)}
.g-share{font-size:22px;line-height:1.1;letter-spacing:2px;white-space:pre;text-align:center;margin:8px 0}
/* meet */
.g-meet{display:grid;gap:14px}
.g-meet .g-sceneq{max-width:min(100%,460px);width:100%}
.g-meet .g-bn{font-size:clamp(34px,9vw,52px);text-align:center}
.g-meet .g-ro{text-align:center;font-size:20px}
.g-meet .g-en{text-align:center;font-size:19px;color:var(--ink)}.g-meet .g-ex .g-en{text-align:left;font-size:17px}
.g-bignum{font-family:var(--head);font-size:88px;font-weight:700;line-height:1;text-align:center;margin:4px 0 14px;color:var(--g-ro)}.g-dig{font-family:var(--head);font-size:26px;font-weight:700}
.g-note{font-size:15px;color:var(--muted);text-align:center;margin:0}
.g-shadow{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.g-dots{display:flex;gap:6px;justify-content:center}
.g-dots i{width:10px;height:10px;border-radius:50%;background:transparent;border:1.5px solid var(--g-fline)}
.g-dots i.on{background:var(--green);border-color:var(--green)}
/* serve */
.g-serve{display:grid;gap:14px}
.g-cust{display:grid;grid-template-columns:96px minmax(0,1fr);gap:12px;align-items:end}
.g-cust .g-chr svg{width:96px;height:auto}
.g-bubble{background:var(--card);color:var(--ink);border:2px solid var(--line);border-radius:18px 18px 18px 4px;padding:12px 14px}
.g-bubble .g-bn{font-size:24px}
.g-mission{background:var(--g-raise);border:1.5px solid var(--line);border-inline-start:5px solid var(--gold);border-radius:var(--radius);padding:12px 14px;display:flex;gap:10px;align-items:flex-start;color:var(--ink)}
.g-mission svg{width:28px;height:28px;flex:none;color:var(--g-goldt)}
.g-chatbox{min-height:340px;border:1.5px solid var(--line);border-radius:var(--radius);overflow:hidden;background:var(--card)}
.g-skip{background:none;border:0;color:var(--muted);text-decoration:underline;cursor:pointer;min-height:44px;font-size:15px}
.g-won{background:color-mix(in srgb,var(--ok) 16%,var(--card));border:2px solid var(--g-okt);border-radius:var(--radius);padding:14px;text-align:center}
.g-won b{color:var(--g-okt)}
/* close */
.g-sum{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));margin:12px 0}
.g-stat{background:var(--card);border:1.5px solid var(--line);border-radius:var(--radius);padding:12px 8px;text-align:center}
.g-stat b{display:block;font-family:var(--head);font-size:34px;line-height:1;color:var(--g-ro)}
.g-stat span{display:block;font-size:14px;line-height:1.3;margin-top:4px;color:var(--muted)}
.g-meet.has-ex .g-sceneq{max-width:290px;margin-inline:auto}
.g-cliff{background:var(--green);color:var(--g-ong);border-radius:var(--radius);padding:16px;font-size:18px;border-inline-start:6px solid var(--gold)}
.g-cliff b{font-family:var(--head);display:block;font-size:14px;color:var(--g-ong);font-weight:700;letter-spacing:.04em;margin-top:8px}
.g-done{display:grid;justify-items:center;gap:6px;text-align:center}
.g-cfact{display:flex;gap:10px;align-items:flex-start;text-align:left;margin-top:12px;padding:10px 12px;border-radius:var(--radius);background:var(--g-raise);border:1.5px solid var(--line);color:var(--ink);max-width:420px;justify-self:stretch}
.g-cfact b{display:block;font-family:var(--head);font-size:16px;margin-bottom:2px}
.g-cfact span:last-child{font-size:15px;line-height:1.45}
.g-cfact .g-cultm{flex:none;width:34px;height:34px}
.g-cfact .g-cultm svg{width:100%;height:100%}
.g-prep{display:grid;gap:6px}
.g-prep .g-prompt,.g-prep>.g-sub{text-align:center}
.g-wlh{font-family:var(--head);font-size:16px;margin:8px 0 2px;color:var(--ink);justify-self:stretch;text-align:left}
.g-wl{list-style:none;margin:0;padding:0;display:grid;gap:6px;justify-self:stretch;text-align:left}
.g-wl li{display:flex;align-items:center;gap:10px;padding:6px 6px 6px 12px;border-radius:12px;background:var(--g-raise);border:1.5px solid var(--line)}
.g-wlt{flex:1;min-width:0;display:grid}
.g-wlro{color:var(--g-ro);font-size:17px}
.g-wlen{color:var(--muted);font-size:14px;line-height:1.3}
.g-kinds{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px}
.g-done .g-again{margin:6px 0 2px}
.g-done svg.g-lampbig{width:80px;height:100px}
@keyframes g-in{from{opacity:0;transform:translateY(8px)}}
@keyframes g-pop{50%{transform:scale(1.05)}}
@keyframes g-shake{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}
@keyframes g-pulse{50%{box-shadow:0 0 0 14px color-mix(in srgb,var(--pink) 25%,transparent)}}
@keyframes g-flip{0%{transform:rotateX(0)}50%{transform:rotateX(90deg)}100%{transform:rotateX(0)}}
@keyframes g-glow{50%{opacity:.55}}
.g-glow{animation:g-glow 2.4s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){.g-q,.g-opt,.g-mt,.g-akc,.g-mic,.g-glow{animation:none!important}.g-prog i{transition:none}}
`;
function injectCss() {
  if (document.getElementById('g-css')) return;
  const s = document.createElement('style'); s.id = 'g-css'; s.textContent = CSS; document.head.appendChild(s);
}

/* ---------- icons ---------- */
const I = {
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>',
  ear: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 13a7 7 0 0 1 14 0c0 4-4 5-4 9a4 4 0 0 1-7 2"/><path d="M13 13a3 3 0 0 1 6 0c0 2-2 2-2 4"/><path d="M26 9c1.5 2 1.5 6 0 8M28.5 7c2.5 3.5 2.5 8.5 0 12" opacity=".6"/></svg>',
  eye: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 16s5-8 13-8 13 8 13 8-5 8-13 8S3 16 3 16z"/><circle cx="16" cy="16" r="4"/></svg>',
  gap: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 20h6M22 20h6"/><rect x="12" y="12" width="8" height="10" rx="2" stroke-dasharray="3 2"/><path d="M4 12h5M23 12h5"/></svg>',
  blocks: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><rect x="3" y="18" width="9" height="9" rx="2"/><rect x="13" y="18" width="9" height="9" rx="2"/><rect x="8" y="7" width="9" height="9" rx="2"/><path d="M24 12l4 0M26 10l2 2-2 2" stroke-linecap="round"/></svg>',
  think: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21a8 8 0 1 1 5 2h-4l-5 4z"/><path d="M13 12a3 3 0 1 1 3.6 3c-.6.2-.6.6-.6 1.4M16 19.4v.1"/></svg>',
  mouth: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="11" y="4" width="8" height="14" rx="4"/><path d="M7 15a8 8 0 0 0 16 0M15 23v4M11 27h8"/></svg>',
  bubbles: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h15a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-8l-4 4v-4H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M25 12h3a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-2v4l-5-4h-6a2 2 0 0 1-2-2"/></svg>',
  pairs: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="10" height="7" rx="2"/><rect x="3" y="20" width="10" height="7" rx="2"/><rect x="19" y="5" width="10" height="7" rx="2"/><rect x="19" y="20" width="10" height="7" rx="2"/><path d="M13 9l6 14M13 23l6-14"/></svg>',
  pic: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="26" height="20" rx="3"/><circle cx="22" cy="12" r="3"/><path d="M3 23l8-8 6 6 4-3 8 6"/></svg>',
  /* the Bangla letter ট (Ta), drawn in SVG text (not Devanagari ट) */
  letter: '<svg viewBox="0 0 32 32" aria-hidden="true"><text x="16" y="25" text-anchor="middle" font-size="25" font-weight="600" fill="currentColor" lang="bn" font-family="\'Hind Siliguri\',\'Noto Sans Bengali\',\'Baloo Da 2\',\'FreeSans\',sans-serif">ট</text></svg>',
  num: '<svg viewBox="0 0 32 32" aria-hidden="true"><text x="16" y="22" text-anchor="middle" font-size="16" font-weight="700" fill="currentColor">123</text></svg>',
  grid: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><rect x="3" y="5" width="7" height="7" rx="1.5" fill="currentColor" opacity=".35"/><rect x="12.5" y="5" width="7" height="7" rx="1.5"/><rect x="22" y="5" width="7" height="7" rx="1.5" fill="currentColor" opacity=".35"/><rect x="3" y="15" width="7" height="7" rx="1.5"/><rect x="12.5" y="15" width="7" height="7" rx="1.5" fill="currentColor"/><rect x="22" y="15" width="7" height="7" rx="1.5"/><path d="M5 27h22"/></svg>'
};
function lampSvg(lit, cls) {
  /* hanger, cap and base follow the text colour so they read on light and dark surfaces; flame colours from STYLE-GUIDE §1 */
  return `<svg class="${cls || ''}" viewBox="0 0 26 34" aria-hidden="true"><path d="M13 0v5" stroke="currentColor" stroke-width="2"/>${lit ? '<circle class="g-glow" cx="13" cy="19" r="12" fill="#E8A33D" opacity=".35"/>' : ''}<path d="M7 9h12l-1 3H8z" fill="currentColor"/><path d="M8 12h10l2 12H6z" fill="${lit ? '#E8A33D' : 'none'}" stroke="${lit ? '#2B2421' : 'currentColor'}" stroke-width="2" stroke-linejoin="round"/><path d="M5 24h16v3H5z" fill="currentColor"/>${lit ? '<path d="M13 15c-2 3 0 5 0 6 1-1 2-3 0-6z" fill="#FFFBF5"/>' : ''}</svg>`;
}

/* ---------- picture helpers (guard for missing Art) ---------- */
function sceneSvg(c, opts) {
  if (!hasArt()) return `<div class="g-scph" aria-hidden="true">?</div>`;
  try { const k = Art.sceneFor ? Art.sceneFor(c.raw || c) : (c.scene || 'talk'); return Art.scene(k, Object.assign({ ask: /\?\s*$/.test(String(c.ro || '')) }, opts || {})) || ''; }
  catch (e) { return `<div class="g-scph" aria-hidden="true">?</div>`; }
}
/* a recall question shows a picture only when it is the item's own drawing (not a keyword guess such as the "salam" scene for "Nice to meet you") */
function ownPic(c) {
  if (!c || !hasArt()) return false;
  const k = sceneKey(c), keys = Art.sceneKeys || [];
  const own = [c.scene, c.raw && c.raw.scene].filter(x => x && keys.includes(x));
  if (own.includes(k)) return true;
  try { return !!c.id && Art.sceneFor({ id: c.id }) === k && k !== 'talk'; } catch (e) { return false; }
}
function sceneKey(c) { try { return hasArt() && Art.sceneFor ? Art.sceneFor(c.raw || c) : (c.scene || 'talk'); } catch (e) { return c.scene || 'talk'; } }
/* does the item's picture print the item's own word (e.g. a speech bubble saying "walaikum")? */
const _shows = new Map();
function sceneShowsWord(c) {
  if (!c || !hasArt()) return false;
  const id = c.id || c.bn; if (_shows.has(id)) return _shows.get(id);
  let r = false;
  try {
    const svg = sceneSvg(c) || '';
    const txt = (svg.match(/<text[^>]*>[\s\S]*?<\/text>/g) || []).map(t => t.replace(/<[^>]+>/g, ' ')).join(' ').toLowerCase();
    if (txt.trim()) {
      const words = tokens(String(c.ro || '').toLowerCase().replace(/[^a-zãẽĩõũæ ]/gi, ' ')).filter(w => w.length >= 3);
      const tw = tokens(txt.replace(/[^a-zãẽĩõũæ ]/gi, ' ')).filter(w => w.length >= 4);
      r = words.some(w => new RegExp('(^|[^a-z])' + w + '([^a-z]|$)').test(txt) || tw.some(t => w.includes(t))) || (!!c.bn && txt.includes(String(c.bn).replace(/[।?!]/g, '').trim().toLowerCase()));
    }
  } catch (e) { r = false; }
  _shows.set(id, r); return r;
}
function stallSvg(opts) {
  try { if (window.Art && Art.stall) return Art.stall(opts); } catch (e) {}
  return `<div class="g-ph">চা দোকান</div>`;
}
function charSvg(id, mood) {
  try { if (window.Art && Art.character) return Art.character(id, mood); } catch (e) {}
  return `<svg viewBox="0 0 120 160"><circle cx="60" cy="45" r="28" fill="#C08559" stroke="#2B2421" stroke-width="3"/><path d="M22 160c0-40 18-70 38-70s38 30 38 70z" fill="#2F6F5E" stroke="#2B2421" stroke-width="3"/></svg>`;
}

/* ===================================================================
   Question runner
   =================================================================== */
const KIND = {
  listen_pick: 'Listen and pick', meaning_pick: 'Find the Bangla', complete: 'Complete the sentence', build: 'Build the sentence',
  say: 'Say it aloud', match: 'Match the pairs', scene_pick: 'What fits the picture?', recall: 'From memory', reply: 'Quick replies', number: 'Numbers', clock: 'Telling the time', letters: 'Script', akkhor: 'Akkhor'
};
let RT = null; // runtime: {stage, foot, onKey, stats}

function setFoot(state, html, btnLabel) {
  return new Promise(res => {
    const f = RT.foot;
    f.className = 'g-foot ' + (state || '');
    f.hidden = false;
    /* the message lands in an already-present live region, so screen readers announce right / wrong */
    f.innerHTML = `<div class="g-fin"><div class="g-fmsg" role="status" aria-live="polite"></div><button type="button" class="a-btn${state === 'bad' ? ' g-badbtn' : ''} g-cont">${esc(btnLabel || 'Continue')}</button></div>`;
    const m = f.querySelector('.g-fmsg');
    if (RT && RT.panel) setTimeout(() => { if (m.isConnected) m.innerHTML = html; }, 40); else m.innerHTML = html;
    const b = f.querySelector('.g-cont');
    /* one move per footer, like navFoot: a double tap or a held Enter must not skip the next screen too */
    const born = Date.now(); let done = false;
    b.addEventListener('click', () => { if (done || Date.now() - born < 300) return; done = true; f.hidden = true; f.innerHTML = ''; afterNav(); res(); });
    setTimeout(() => { try { b.focus({ preventScroll: true }); } catch (e) {} }, 60);
  });
}
function hideFoot() { if (RT && RT.foot) { RT.foot.hidden = true; RT.foot.innerHTML = ''; } }
function answerLine(c, okText) {
  return `${spk(c.bn, { ro: c.ro })}<div><b>${okText}</b><span class="g-fbn">${esc(c.ro || c.bn)}</span> ${scriptSub(c.bn)}<div class="g-en">${esc(shortEn(c.en))}</div></div>`;
}
/* one near-miss threshold for every game: at or above it a wrong answer is "Close", below it "Not quite" */
const NEAR = 0.55, SAY_OK = 0.6;
const nearWord = sc => sc >= NEAR ? 'Close' : 'Not quite';
const PRAISE = ['Correct!', 'Nice!', 'Yes, that\'s it!', 'Spot on!'];
/* praise that fits the game: "Well heard!" only where something was heard */
const PRAISE_K = { listen_pick: ['Well heard!', 'Correct!', 'Nice ear!'], scene_pick: ['That fits the picture!', 'Yes, that\'s the one!', 'Spot on!'], meaning_pick: ['Correct!', 'Yes, that\'s it!', 'Spot on!'], complete: ['Correct!', 'Nice!'], build: ['Nicely built!', 'Correct!'], reply: ['Good answer!', 'That fits!', 'Yes, that works!'] };
const praise = kind => pick(PRAISE_K[kind] || PRAISE);
async function feedback(ok, c, extra, kind) {
  say(c.bn); // after a miss, hearing the right answer matters most
  await setFoot(ok ? 'ok' : 'bad', answerLine(c, ok ? (extra || praise(kind)) : 'Not quite. The answer:'), 'Continue');
}

/* after answering: say in each option's accessible name which was right and which was picked */
function markOpts(right, chosen) {
  if (right) right.insertAdjacentHTML('beforeend', vh(right === chosen ? ' (correct, your answer)' : ' (correct)'));
  if (chosen && chosen !== right) chosen.insertAdjacentHTML('beforeend', vh(' (your answer)'));
}
/* generic multiple choice */
function mc(stage, head, options, correctIdx, renderOpt, two) {
  return new Promise(res => {
    stage.insertAdjacentHTML('beforeend', `<div class="g-opts${two ? ' two' : ''}">${options.map((o, i) => `<button type="button" class="g-opt" data-i="${i}"><span class="g-k">${i + 1}</span><span>${renderOpt(o)}</span></button>`).join('')}</div>`);
    const btns = [...stage.querySelectorAll('.g-opt')];
    btns.forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.i;
      btns.forEach(x => x.disabled = true);
      btns[correctIdx].classList.add('ok');
      if (i !== correctIdx) b.classList.add('bad');
      markOpts(btns[correctIdx], b);
      res(i === correctIdx);
    }));
  });
}

/* ---------- each game type: one question ---------- */
const Q = {};

Q.listen_pick = async (stage, c) => {
  const ds = distractors(c, 3, 'en');
  const opts = shuffle([c, ...ds]); const ci = opts.indexOf(c);
  stage.innerHTML = `<div class="g-q"><p class="g-kind">${KIND.listen_pick}</p><h2 class="g-prompt">What did you hear?</h2>
    <div class="g-listen"><button type="button" class="g-bigsay" aria-label="Play again">${SPK}</button><button type="button" class="g-slowsay" aria-label="Play slowly">${SNAIL}</button></div></div>`;
  stage.querySelector('.g-bigsay').onclick = () => say(c.bn);
  stage.querySelector('.g-slowsay').onclick = () => say(c.bn, { slow: true });
  say(c.bn);
  const ok = await mc(stage.firstChild, '', opts, ci, o => esc(shortEn(o.en)), true);
  await feedback(ok, c, ok ? 'You understood it by ear!' : '');
  return [{ id: c.id, ok }];
};

Q.meaning_pick = async (stage, c) => {
  const ds = distractors(c, 3, 'bn');
  const opts = shuffle([c, ...ds]); const ci = opts.indexOf(c);
  stage.innerHTML = `<div class="g-q"><p class="g-kind">${KIND.meaning_pick}</p><h2 class="g-prompt">How do you say “${esc(shortEn(c.en))}”${/[?!]$/.test(shortEn(c.en)) ? '' : '?'}</h2>
    ${ownPic(c) ? `<div class="g-sceneq sm">${sceneSvg(c, { nobubble: true })}</div>` : ''}</div>`;
  const ok = await mc(stage.firstChild, '', opts, ci, romOpt, true);
  await feedback(ok, c, '', 'meaning_pick');
  return [{ id: c.id, ok }];
};

/* pictures that tell much the same story: never offered against each other, or two answers would fit */
const LOOKALIKE = [['how_are_you', 'fine', 'thank_god', 'happy', 'ok'], ['hello', 'hello_reply', 'goodbye'], ['money', 'price', 'bill', 'buy', 'bargain'],
  ['eat', 'hungry', 'full', 'delicious', 'rice'], ['numbers', 'count'], ['biscuits', 'seven_biscuits'], ['today', 'tomorrow', 'yesterday', 'week'], ['sleep', 'tired', 'night'], ['come', 'go'], ['clock', 'clock_five', 'wait'], ['market', 'shop'], ['talk', 'story', 'friend']];
const samePic = (a, b) => a === b || LOOKALIKE.some(g => g.includes(a) && g.includes(b));
Q.scene_pick = async (stage, c) => {
  // a picture that spells out its own word (the "walaikum" speech bubble) gives the answer away: ask by ear instead
  if (sceneShowsWord(c)) return Q.listen_pick(stage, c);
  if (!ownPic(c)) return Q.meaning_pick(stage, c);
  const k = sceneKey(c);
  // distractors must never share the target's picture (20 and 50 taka would both "fit")
  const ds = distractors(c, 12, 'bn').filter(x => !samePic(sceneKey(x), k)).slice(0, 3);
  for (let g = 0; ds.length < 3 && g < 6; g++) { const more = distractors(c, 24, 'bn').find(x => !ds.includes(x) && !samePic(sceneKey(x), k) && !ds.some(d => d.bn === x.bn)); if (more) ds.push(more); }
  if (ds.length < 3) return Q.meaning_pick(stage, c);
  const opts = shuffle([c, ...ds]); const ci = opts.indexOf(c);
  stage.innerHTML = `<div class="g-q"><p class="g-kind">${KIND.scene_pick}</p><h2 class="g-prompt">Which word fits this picture?</h2>
    <div class="g-sceneq">${sceneSvg(c, { nobubble: true })}</div></div>`;
  const ok = await mc(stage.firstChild, '', opts, ci, romOpt, true);
  await feedback(ok, c, '', 'scene_pick');
  return [{ id: c.id, ok }];
};

Q.complete = async (stage, c) => {
  const s = sentenceOf(c);
  if (!s || !s.rt) return Q.meaning_pick(stage, c);
  // choose blank: token that contains the word (for ex sentences), else a content token (prefer longer)
  let bi = -1;
  if (tokens(c.bn).length < 2) { const w = bareTok(c.bn); bi = s.bt.findIndex(t => bareTok(t).includes(w) || w.includes(bareTok(t)) && bareTok(t).length > 1); }
  if (bi < 0) { let idx = s.bt.map((t, i) => i); const nn = idx.filter(i => !isProperName(s.rt[i])); if (nn.length) idx = nn; idx = idx.sort((a, b) => bareTok(s.bt[b]).length - bareTok(s.bt[a]).length); bi = pick(idx.slice(0, Math.max(1, Math.ceil(idx.length / 2)))); }
  const ans = bareTok(s.bt[bi]); const ansRo = s.rt ? bareTok(s.rt[bi]) : '';
  // distractor tokens from other sentences
  const inSent = new Set(s.bt.map(bareTok)); // a word already in the sentence is never a real choice
  const seen = new Set([ans]); const dt = [];
  for (const x of knownFirst(shuffle(POOL()))) {
    const xs = sentenceOf(x); const src = xs ? xs.bt.map((t, i) => [bareTok(t), xs.rt ? bareTok(xs.rt[i]) : '']) : (!isBlanky(x) && tokens(x.bn).length === 1 ? [[bareTok(x.bn), x.ro]] : []);
    for (const [t, r] of shuffle(src)) { if (t && r && !seen.has(t) && !inSent.has(t) && t.length > 1 && isProperName(r) === isProperName(ansRo)) { seen.add(t); dt.push({ bn: t, ro: r }); break; } }
    if (dt.length >= 3) break;
  }
  const opts = shuffle([{ bn: ans, ro: ansRo, ok: 1 }, ...dt]); const ci = opts.findIndex(o => o.ok);
  const tk = (t, i) => i === bi ? `<span class="g-tk"><span class="g-blank">____</span>${SCR() ? '<small>&nbsp;</small>' : ''}</span>` : `<span class="g-tk"><span>${esc(s.rt[i])}</span>${SCR() ? `<small class="g-bns">${esc(t)}</small>` : ''}</span>`;
  stage.innerHTML = `<div class="g-q"><p class="g-kind">${KIND.complete}</p><h2 class="g-prompt">Fill the gap</h2>
    <div class="g-sent">${s.bt.map(tk).join('')}</div><p class="g-entr">${esc(shortEn(s.en))}</p></div>`;
  const ok = await mc(stage.firstChild, '', opts, ci, romOpt, true);
  const bl = stage.querySelector('.g-blank'); if (bl) { bl.textContent = s.rt[bi]; bl.classList.add('filled'); }
  const full = { bn: s.bn, ro: s.ro, en: s.en };
  say(s.bn);
  await setFoot(ok ? 'ok' : 'bad', answerLine(full, ok ? pick(PRAISE) : 'Not quite. The full sentence:'));
  return [{ id: c.id, ok }];
};

/* "ami dupure bhat khai" is as good as "dupure ami bhat khai": a time word may sit elsewhere before the verb */
const TIME_W = /^(aj|kal|gotokal|agamikal|shokale|dupure|bikele|shondhay|rate|protidin)$/i;
function timeMoved(got, want) {
  if (got.length !== want.length || !want.some(w => TIME_W.test(w)) || want.some(w => /^ki$/i.test(w)) || TIME_W.test(got[got.length - 1])) return false;
  const part = (a, t) => a.filter(w => TIME_W.test(w) === t).join(' ').toLowerCase();
  return part(got, true) === part(want, true) && part(got, false) === part(want, false);
}
Q.build = async (stage, c) => {
  const s = sentenceOf(c);
  if (!s || !s.rt || s.bt.length < 2 || s.bt.length > 9) return Q.listen_pick(stage, c);
  const target = s.bt.map(bareTok);
  const parts = s.bt.map((t, i) => ({ t: bareTok(t), r: s.rt ? bareTok(s.rt[i]) : '', k: 'a' + i }));
  // 1–2 distractor tokens
  const seen = new Set(target); const extra = [];
  for (const x of knownFirst(shuffle(POOL()))) {
    const xs = sentenceOf(x); if (!xs) continue;
    const j = Math.floor(Math.random() * xs.bt.length); const t = bareTok(xs.bt[j]);
    const r = xs.rt ? bareTok(xs.rt[j]) : '';
    if (t && r && !seen.has(t) && !parts.some(p => p.r.toLowerCase() === r.toLowerCase())) { seen.add(t); extra.push({ t, r, k: 'd' + extra.length }); }
    if (extra.length >= (s.bt.length > 5 ? 1 : 2)) break;
  }
  const bank = shuffle(parts.concat(extra));
  const fromAudio = Math.random() < .35;
  stage.innerHTML = `<div class="g-q"><p class="g-kind">${KIND.build}</p><h2 class="g-prompt">${fromAudio ? 'Build what you hear' : 'Build this in Bangla (romanized)'}</h2>
    ${fromAudio ? `<div class="g-listen"><button type="button" class="g-bigsay" aria-label="Play again">${SPK}</button><button type="button" class="g-slowsay" aria-label="Play slowly">${SNAIL}</button></div>` : `<p class="g-entr" style="font-size:20px;color:var(--ink)">“${esc(shortEn(s.en))}”</p>`}
    <div class="g-build" role="group" aria-label="Your sentence (tap a word to remove it)"></div>
    <div class="g-bank" role="group" aria-label="Word tiles">${bank.map(p => `<button type="button" class="g-tile" data-k="${p.k}">${esc(p.r || p.t)}${SCR() ? `<small class="g-bns">${esc(p.t)}</small>` : ''}</button>`).join('')}</div>
    <div class="g-row"><button type="button" class="a-btn g-check" disabled>Tap the words in order</button></div></div>`;
  const q = stage.firstChild;
  if (fromAudio) { q.querySelector('.g-bigsay').onclick = () => say(s.bn); q.querySelector('.g-slowsay').onclick = () => say(s.bn, { slow: true }); say(s.bn); }
  const line = q.querySelector('.g-build'), chk = q.querySelector('.g-check');
  const chosen = [];
  const redraw = () => {
    line.innerHTML = chosen.map((p, i) => `<button type="button" class="g-tile" data-ci="${i}">${esc(p.r || p.t)}${SCR() ? `<small class="g-bns">${esc(p.t)}</small>` : ''}</button>`).join('');
    q.querySelectorAll('.g-bank .g-tile').forEach(b => { const u = chosen.some(p => p.k === b.dataset.k); b.classList.toggle('used', u); b.setAttribute('aria-disabled', u ? 'true' : 'false'); });
    const more = target.length - chosen.length;
    chk.disabled = more > 0;
    chk.textContent = more > 0 ? `Add ${more} more word${more > 1 ? 's' : ''}` : 'Check';
  };
  /* keyboard taps (click with detail 0) move focus on, so the learner never lands on a used tile or on <body> */
  const focusNext = from => {
    const free = [...q.querySelectorAll('.g-bank .g-tile:not(.used)')];
    const all = [...q.querySelectorAll('.g-bank .g-tile')]; const at = all.indexOf(from);
    const nx = free.find(x => all.indexOf(x) > at) || free[0] || (chk.disabled ? null : chk);
    if (nx) nx.focus();
  };
  q.querySelector('.g-bank').addEventListener('click', e => { const b = e.target.closest('.g-tile'); if (!b || b.classList.contains('used') || q.dataset.done) return; const p = bank.find(x => x.k === b.dataset.k); chosen.push(p); say(p.t); redraw(); if (e.detail === 0 || document.activeElement === b || document.activeElement === document.body) focusNext(b); });
  line.addEventListener('click', e => { const b = e.target.closest('.g-tile'); if (!b || q.dataset.done) return; const ci = +b.dataset.ci; chosen.splice(ci, 1); redraw(); if (e.detail === 0 || !document.activeElement || document.activeElement === document.body) { const t = line.querySelectorAll('.g-tile'); (t[ci] || t[ci - 1] || q.querySelector('.g-bank .g-tile:not(.used)') || chk).focus(); } });
  await new Promise(r => chk.addEventListener('click', r, { once: true }));
  q.dataset.done = 1; chk.disabled = true;
  const exact = chosen.map(p => p.t).join(' ') === target.join(' ') || chosen.map(p => p.r.toLowerCase()).join(' ') === parts.map(p => p.r.toLowerCase()).join(' ');
  const ok = exact || timeMoved(chosen.map(p => p.r), parts.map(p => p.r));
  say(s.bn);
  const yours = ok ? '' : `<div class="g-en g-yours">Your order: ${esc(chosen.map(p => p.r || p.t).join(' '))}</div>`;
  await setFoot(ok ? 'ok' : 'bad', answerLine({ bn: s.bn, ro: s.ro, en: s.en }, ok ? (exact ? 'Perfect word order!' : 'That works too! Time words can move. The usual order:') : nearWord(chosen.filter((p, i) => p.t === target[i]).length / Math.max(1, target.length)) + '. The right order:').replace(/<\/div>$/, yours + '</div>'));
  return [{ id: c.id, ok }];
};

/* say: dictation compare, or self check */
function lev(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
  return prev[n];
}
/* sound key: speech recognition often hears Bangla as English look-alikes ("bhalo achhi" -> "Paulo Archie").
   Reduce both sides to rough sounds (aspiration, voicing and English vowel spellings merged) before comparing. */
function soundKey(str) {
  let x = String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
  const R = [[/chh|ch|tch/g, 'C'], [/sh|ss/g, 's'], [/ph|f/g, 'p'], [/th/g, 't'], [/dh/g, 'd'], [/bh|v/g, 'b'], [/kh|ck|q|c/g, 'k'], [/gh/g, 'g'], [/jh|z/g, 'j'],
    [/x/g, 'ks'], [/au|aw/g, 'a'], [/ar(?![aeiou])/g, 'a'], [/er$/g, 'a'], [/ee|ea|ie|ey/g, 'i'], [/oo|ou/g, 'u'], [/ay|ai/g, 'e'], [/w/g, 'o'], [/y/g, 'i'], [/h/g, ''],
    [/p/g, 'b'], [/t/g, 'd'], [/k/g, 'g'], [/C/g, 'j'], [/o/g, 'a'], [/(.)\1+/g, '$1']];
  for (const [a, b] of R) x = x.replace(a, b);
  return x;
}
function sayScore(heard, c) {
  heard = String(heard || '');
  const bnH = heard.replace(/[^ঀ-৿]/g, '');
  if (bnH.length >= 1) { const t = c.bn.replace(/[^ঀ-৿]/g, ''); const a = graphemes(bnH), b = graphemes(t); return 1 - lev(a, b) / Math.max(a.length, b.length, 1); }
  const norm = s => String(s).toLowerCase().replace(/[^a-z]/g, '').replace(/w/g, 'o').replace(/v/g, 'bh').replace(/(.)\1+/g, '$1').replace(/h/g, '');
  const a = norm(heard), b = norm(c.ro); if (!a) return 0;
  const plain = 1 - lev(a, b) / Math.max(a.length, b.length, 1);
  const sa = soundKey(heard), sb = soundKey(c.ro);
  const snd = sa && sb ? (1 - lev(sa, sb) / Math.max(sa.length, sb.length, 1)) * .95 : 0;
  return Math.max(plain, snd);
}
/* proper names are capitalised in romanization; their first capital is not the retroflex T/Th/D/Dh/R.
   (Dhaka really starts with retroflex ঢ, so it is not listed.) */
const PROPER = /^(Rahim\w*|Rina\w*|Nusrat\w*|Shafiq\w*|Tuhin\w*|Babul\w*|Momo\w*|Bangla\w*|Amerika\w*|America\w*|Allah|Eid\w*|Pohela|Boishakh\w*|Chattogram\w*|Chittagong\w*|Durga\w*|Ramadan|Romjan|Sylhet\w*|Kolkata\w*)$/;
const isProperName = w => PROPER.test(String(w || '').replace(/[^A-Za-zãẽĩõũ]/g, ''));
/* one pronunciation tip: find the first target word whose sound the learner missed and say what to do with it */
function pronTip(heard, c) {
  const words = String(c.ro || '').split(/\s+/).map(w => w.replace(/[^A-Za-zãẽĩõũ]/g, '')).filter(Boolean);
  const hk = soundKey(heard);
  const miss = words.find(w => { const k = soundKey(w); return k.length > 1 && !hk.includes(k); }) || words[0];
  if (!miss) return '';
  let tip = 'say it slowly, copying the slow audio';
  // a capital that starts a proper name (Tuhin, Rahim, Rina, Bangla) is just a name capital, not a retroflex sound
  const core = isProperName(miss) ? miss.slice(1) : miss;
  if (/[TD]/.test(core)) tip = 'the capital T or D is said with the tongue curled back';
  else if (/(bh|kh|chh|th|dh|ph|gh|jh)/.test(miss)) tip = `the ${(miss.match(/(chh|bh|kh|th|dh|ph|gh|jh)/) || [''])[0]} has a little puff of air after it`;
  else if (/[ãẽĩõũ]/.test(miss)) tip = 'the vowel with ~ goes through your nose';
  else if (/^o|[^a]o/.test(miss)) tip = 'the o is short and rounded, as in British "hot"';
  else if (/a/.test(miss)) tip = 'the a is long and open, as in "father"';
  return `Check “${miss}”: ${tip}.`;
}
Q.say = async (stage, c) => {
  const canL = !!App().canListen && typeof App().listen === 'function';
  stage.innerHTML = `<div class="g-q g-center"><p class="g-kind">${KIND.say}</p><h2 class="g-prompt">Say “${esc(shortEn(c.en))}”</h2>
    <div class="g-rbig">${esc(c.ro)}</div>${SCR() ? `<div class="g-bns" style="margin-bottom:6px">${esc(c.bn)}</div>` : ''}
    <div class="g-row">${spk(c.bn, { label: 'Hear it', ro: c.ro })}${spk(c.bn, { slow: true, label: 'Slowly', ro: c.ro })}</div>
    ${canL ? `<button type="button" class="g-mic" aria-label="Tap and speak">${I.mic}</button><p class="g-heard">Tap the mic and say it.</p>
       <div class="g-row"><button type="button" class="g-skip g-self">Can't use the mic? Mark as said</button></div>`
      : `<p class="g-heard">Listen, then say it out loud twice, copying the rhythm.</p>
       <div class="g-row"><button type="button" class="a-btn g-yes">I said it</button><button type="button" class="a-btn ghost g-no">Not yet</button></div>`}</div>`;
  say(c.bn);
  const q = stage.firstChild;
  let self = false, later = false;
  const ok = await new Promise(res => {
    if (!canL) { const fin = v => { const r = q.querySelector('.g-yes').parentNode; if (r) r.hidden = true; res(v); }; q.querySelector('.g-yes').onclick = () => { self = true; fin(true); }; q.querySelector('.g-no').onclick = () => { later = true; fin(false); }; return; }
    const mic = q.querySelector('.g-mic'), out = q.querySelector('.g-heard');
    const rt = RT; let h = null, best = 0, tries = 0, finalTxt = '';
    q.querySelector('.g-self').onclick = () => { self = true; try { h && h.stop(); } catch (e) {} res(true); };
    mic.onclick = () => {
      if (h) { try { h.stop(); } catch (e) {} return; }
      finalTxt = '';
      try {
        h = App().listen({
          onPartial: t => { out.textContent = '… ' + (finalTxt + ' ' + (t && t.text || t || '')).trim(); },
          onFinal: t => { finalTxt = (finalTxt + ' ' + (t && t.text || t || '')).trim(); out.textContent = finalTxt; },
          onEnd: why => {
            h = null; mic.classList.remove('on');
            if (rt && rt.closed) return;
            if (why === 'cancelled') { out.textContent = 'Tap the mic and say it.'; return; }
            tries++;
            const sc = sayScore(finalTxt, c); best = Math.max(best, sc);
            if (sc >= SAY_OK) { out.textContent = `Heard “${finalTxt}”. Got it!`; setTimeout(() => res(true), 500); }
            else { out.textContent = finalTxt ? `Heard “${finalTxt}”. ${nearWord(sc)}: ${pronTip(finalTxt, c)} Try once more${tries >= 2 ? ', or mark it as said' : ''}.` : 'I didn’t catch that. Tap and try again.'; }
          }
        });
      } catch (e) { h = null; }
      if (h) mic.classList.add('on'); else out.textContent = 'The mic isn’t available here. Say it aloud, then mark it as said.';
    };
  });
  // marking it as said (or "not yet") is the learner's own call: never a wrong answer
  if (later) { await setFoot('', answerLine(c, 'No problem: it comes back in review.'), 'Continue'); return []; }
  await feedback(true, c, self ? 'Marked as said.' : 'You said it!');
  return [{ id: c.id, ok: true, self }];
};

/* recall: the meaning only, no choices. Say it or type it; one hint, one more try */
const NEG_W = /^(na|nai|nei|ni|noi|না|নাই|নেই|নি|নই|নয়)$/;
const negCount = x => String(x || '').toLowerCase().split(/[^a-z\u0980-\u09ff]+/).filter(w => NEG_W.test(w)).length;
function recallGrade(v, c, spoken) {
  if (!normRo(v)) return { st: 'no' };
  const same = x => normRo(x) === normRo(c.ro) || normRo(x) === normRo(c.bn);
  if (same(v)) return { st: 'yes' };
  // exactly another word the learner knows ("kemon achhen?" for "kemon achho?"): never "close enough"
  const other = POOL().find(x => x.id !== c.id && x.ro && !isBlanky(x) && (normRo(x.ro) === normRo(v) || normRo(x.bn) === normRo(v)));
  if (other) return shortEn(other.en).toLowerCase() === shortEn(c.en).toLowerCase() ? { st: 'yes' } : { st: 'other', other };
  if (negCount(v) !== negCount(/[a-z]/i.test(v) ? c.ro : c.bn)) return { st: 'no' };
  if (fuzzyOk(v, c) || spoken && sayScore(v, c) >= SAY_OK) return { st: 'yes' };
  return { st: sayScore(v, c) >= NEAR ? 'close' : 'no' };
}
const recallHint = ro => tokens(ro).map(w => (w.match(/^(chh|bh|kh|th|dh|Th|Dh|ph|gh|jh|ch|sh|.)/) || [''])[0] + '…').join(' ');
Q.recall = async (stage, c) => {
  const canL = canListen(), en = shortEn(c.en);
  stage.innerHTML = `<div class="g-q g-center g-recall"><p class="g-kind">${KIND.recall}</p><h2 class="g-prompt">How do you say “${esc(en)}”${/[?!]$/.test(en) ? '' : '?'}</h2>
    <p class="g-sub">No choices this time. ${canL ? 'Say it, or type it' : 'Type it'} in English letters.</p>
    ${canL ? `<button type="button" class="g-mic" aria-label="Tap and speak">${I.mic}</button>` : ''}
    <div class="g-tryrow"><input class="g-in" type="text" aria-label="Your answer, in romanized Bangla" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type it here"><button type="button" class="a-btn g-check">Check</button></div>
    <p class="g-heard" role="status" aria-live="polite"></p>
    <div class="g-row"><button type="button" class="a-btn ghost small g-hint">Hint</button><button type="button" class="a-btn ghost small g-giveup">I don’t remember</button></div></div>`;
  const q = stage.firstChild, inp = q.querySelector('.g-in'), out = q.querySelector('.g-heard'), hb = q.querySelector('.g-hint');
  let hinted = false, tries = 0, last = '';
  const hint = () => { hinted = true; hb.disabled = true; return `It starts like this: ${recallHint(c.ro)}`; };
  const ok = await new Promise(res => {
    let over = false;
    const fin = v => { over = true; q.querySelectorAll('button, input').forEach(x => { x.disabled = true; }); res(v); };
    const check = (v, spoken) => {
      if (over) return;
      if (!v) { out.textContent = 'Type your answer first, or tap “Hint”.'; inp.focus(); return; }
      last = v; const r = recallGrade(v, c, spoken);
      if (r.st === 'yes') return fin(true);
      if (++tries >= 2) return fin(false);
      const why = r.st === 'other' ? `“${r.other.ro}” means “${shortEn(r.other.en)}”.` : `${spoken ? 'I heard' : 'You wrote'} “${v}”. ${r.st === 'close' ? 'Close!' : 'Not quite.'}`;
      out.textContent = `${why} One more try. ${hinted ? '' : hint()}`.trim();
      inp.value = ''; if (!spoken) inp.focus();
    };
    q.querySelector('.g-check').onclick = () => check(inp.value.trim());
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); check(inp.value.trim()); } });
    hb.onclick = () => { out.textContent = hint(); if (!canL) inp.focus(); };
    q.querySelector('.g-giveup').onclick = () => { if (!over) { last = ''; fin(false); } };
    bindMic(q.querySelector('.g-mic'), out, txt => { check(txt, true); return ''; });
  });
  out.textContent = last && !ok ? `Your answer: “${last}”` : '';
  await feedback(ok, c, tries || hinted ? 'You got there!' : 'From memory, no choices!');
  return [{ id: c.id, ok, hard: ok && (hinted || tries > 0) }];
};

/* numbers one at a time: "chhoy, shat, aT" is learned as a string, so this asks for a single number out of it,
   by ear (tap the digits) or from the digits (pick the word). [value, Bangla, romanized] */
const NUMBER = [[1, 'এক', 'aek'], [2, 'দুই', 'dui'], [3, 'তিন', 'tin'], [4, 'চার', 'char'], [5, 'পাঁচ', 'pãch'], [6, 'ছয়', 'chhoy'], [7, 'সাত', 'shat'], [8, 'আট', 'aT'], [9, 'নয়', 'noy'], [10, 'দশ', 'dosh'],
  [20, 'বিশ', 'bish'], [30, 'ত্রিশ', 'trish'], [40, 'চল্লিশ', 'chollish'], [50, 'পঞ্চাশ', 'ponchash'], [80, 'আশি', 'ashi']];
/* the numbers an item teaches: only when the item is nothing but numbers, with or without "Taka" */
function numsOf(c) {
  const w = tokens(bareTok(String((c && c.ro) || '').replace(/,/g, ' '))), taka = w[w.length - 1] === 'Taka'; if (taka) w.pop();
  const ns = w.map(t => NUMBER.find(n => n[2] === t));
  return ns.length && ns.every(Boolean) ? ns.map(n => ({ n: n[0], bn: n[1], ro: n[2], taka })) : [];
}
/* every number met so far, smallest first */
function metNumbers() {
  const kn = knownIds(), m = new Map();
  POOL().filter(c => kn.has(c.id)).forEach(c => numsOf(c).forEach(x => { if (!m.has(x.n)) m.set(x.n, x); }));
  return [...m.values()].sort((a, b) => a.n - b.n);
}
let lastNum = 0, lastHour = 0;
/* telling the time: "pãchTa baje" alone teaches one hour, so its number question asks for any full hour. [hour, Bangla, romanized] */
const HOURS = [[1, 'একটা বাজে', 'aekTa baje'], [2, 'দুইটা বাজে', 'duiTa baje'], [3, 'তিনটা বাজে', 'tinTa baje'], [4, 'চারটা বাজে', 'charTa baje'], [5, 'পাঁচটা বাজে', 'pãchTa baje'], [6, 'ছয়টা বাজে', 'chhoyTa baje'],
  [7, 'সাতটা বাজে', 'shatTa baje'], [8, 'আটটা বাজে', 'aTTa baje'], [9, 'নয়টা বাজে', 'noyTa baje'], [10, 'দশটা বাজে', 'doshTa baje'], [11, 'এগারোটা বাজে', 'egaroTa baje'], [12, 'বারোটা বাজে', 'baroTa baje']];
const isHour = c => !!c && c.id === 'd18_6';
Q.clock = async (stage, c, dir) => {
  const t = pick(HOURS.filter(h => h[0] !== lastHour)); lastHour = t[0];
  const ear = dir ? dir === 'ear' : Math.random() < .5, clk = h => h[0] + ':00';
  const opts = [t, ...shuffle(HOURS.filter(h => h !== t)).slice(0, 3)].sort((a, b) => a[0] - b[0]), ci = opts.indexOf(t);
  stage.innerHTML = `<div class="g-q g-numq"><p class="g-kind">${KIND.clock}</p><h2 class="g-prompt">${ear ? 'What time do you hear?' : `It is ${t[0]} o’clock. How do you say it?`}</h2>
    ${ear ? `<div class="g-listen"><button type="button" class="g-bigsay" aria-label="Play again">${SPK}</button><button type="button" class="g-slowsay" aria-label="Play slowly">${SNAIL}</button></div>` : `<div class="g-sceneq sm">${hasArt() ? Art.scene(t[0] === 5 ? 'clock_five' : 'clock_' + t[0]) : ''}</div>`}</div>`;
  if (ear) { stage.querySelector('.g-bigsay').onclick = () => say(t[1]); stage.querySelector('.g-slowsay').onclick = () => say(t[1], { slow: true }); say(t[1]); }
  const ok = await mc(stage.firstChild, '', opts, ci, h => ear ? `<span class="g-dig">${clk(h)}</span>` : romOpt({ bn: h[1], ro: h[2] }), true);
  await feedback(ok, { bn: t[1], ro: t[2], en: `It's ${t[0]} o'clock` }, ok && ear ? 'You heard the time!' : '');
  return [{ id: c.id, ok, hard: ok }];
};
Q.number = async (stage, c, dir) => {
  if (isHour(c)) return Q.clock(stage, c, dir);
  const own = numsOf(c); if (!own.length) return Q.listen_pick(stage, c);
  const t = pick(own.filter(x => x.n !== lastNum).concat(own.length > 1 ? [] : own)); lastNum = t.n;
  const ear = dir ? dir === 'ear' : Math.random() < .6;
  // the nearest numbers are the hardest to tell apart; before enough are met, fill up from the list
  const near = arr => shuffle(arr.filter(x => x.n !== t.n)).sort((a, b) => Math.abs(a.n - t.n) - Math.abs(b.n - t.n));
  const rest = near(metNumbers()).slice(0, 5); const ds = shuffle(rest).slice(0, 3);
  if (ds.length < 3) near(NUMBER.map(n => ({ n: n[0], bn: n[1], ro: n[2] }))).forEach(x => { if (ds.length < 3 && !ds.some(d => d.n === x.n)) ds.push(x); });
  const opts = [t, ...ds].sort((a, b) => a.n - b.n), ci = opts.indexOf(t);
  const bn = t.bn + (t.taka ? ' টাকা' : ''), ro = t.ro + (t.taka ? ' Taka' : ''), dig = t.n + (t.taka ? ' Taka' : '');
  stage.innerHTML = `<div class="g-q g-numq"><p class="g-kind">${KIND.number}</p><h2 class="g-prompt">${ear ? (t.taka ? 'How much is it?' : 'Which number do you hear?') : `How do you say ${dig}?`}</h2>
    ${ear ? `<div class="g-listen"><button type="button" class="g-bigsay" aria-label="Play again">${SPK}</button><button type="button" class="g-slowsay" aria-label="Play slowly">${SNAIL}</button></div>` : `<p class="g-bignum" aria-hidden="true">${t.n}</p>`}</div>`;
  if (ear) { stage.querySelector('.g-bigsay').onclick = () => say(bn); stage.querySelector('.g-slowsay').onclick = () => say(bn, { slow: true }); say(bn); }
  const ok = await mc(stage.firstChild, '', opts, ci, o => ear ? `<span class="g-dig">${o.n}</span>` : romOpt(o), true);
  await feedback(ok, { bn, ro, en: dig }, ok && ear ? 'You heard the number!' : '');
  // one number right does not prove the whole string: its next review comes sooner
  return [{ id: c.id, ok, hard: ok && own.length > 1 }];
};

/* ---------- Quick replies: someone says a line, pick what you would answer ----------
   [day it opens, the word it practises, their line, your line, tags]. Every line is taught by that day and has a recorded clip.
   A tag names what a line answers; two lines that share a tag could both be right, so they are never offered together.
   "x:" tags only keep two lines apart. */
const REPLIES = [
  [1, 'd1_2', ['আসসালামু আলাইকুম', 'assalamu alaikum', 'Hello'], ['ওয়ালাইকুম আসসালাম।', 'walaikum assalam.', 'Hello to you too.'], 'greet x:hello'],
  [1, 'd1_4', ['কেমন আছেন?', 'kemon achhen?', 'How are you?'], ['ভালো আছি। আপনি?', 'bhalo achhi. apni?', 'I\'m fine. And you?'], 'well x:hello'],
  [2, 'd2_2', ['আপনার নাম কী?', 'apnar nam ki?', 'What\'s your name?'], ['আমার নাম মোমো।', 'amar nam Momo.', 'My name is Momo.'], 'name'],
  [2, 'd2_4', ['চা খাবেন?', 'cha khaben?', 'Would you like tea?'], ['হ্যাঁ, চা দিন।', 'hã, cha din.', 'Yes, tea please.'], 'yes order x:tea'],
  [2, 'd2_6', ['এই যে', 'ei je', 'Here you go'], ['অনেক ধন্যবাদ!', 'onek dhonnobad!', 'Thanks a lot!'], 'thanks'],
  [4, 'd4_2', ['আপনার বাড়ি কোথায়?', 'apnar baRi kothay?', 'Where are you from?'], ['আমি আমেরিকা থেকে এসেছি', 'ami Amerika theke eshechhi', 'I\'m from America'], 'home'],
  [6, 'd6_6', ['আপনি কী করেন?', 'apni ki koren?', 'What do you do?'], ['আমি চাকরি করি', 'ami chakri kori', 'I have a job'], 'job'],
  [5, 'd5_3', ['আপনার বাড়িতে কে কে আছে?', 'apnar baRite ke ke achhe?', 'Who is in your family?'], ['আমার এক ভাই আর এক বোন আছে', 'amar aek bhai ar aek bon achhe', 'I have a brother and a sister'], 'family'],
  [6, 'd6_2', ['আপনার কী ভালো লাগে?', 'apnar ki bhalo lage?', 'What do you like?'], ['আমার চা ভালো লাগে', 'amar cha bhalo lage', 'I like tea'], 'like x:tea'],
  [8, 'd8_5', ['দাম কত?', 'dam koto?', 'How much is it?'], ['দশ টাকা', 'dosh Taka', 'Ten Taka'], 'price'],
  [10, 'd10_3', ['কয়টা বিস্কুট লাগবে?', 'koyTa biskuT lagbe?', 'How many biscuits do you need?'], ['দুইটা বিস্কুট দিন।', 'duiTa biskuT din.', 'Two biscuits, please.'], 'count order'],
  [11, 'd11_5', ['আমার খিদে পেয়েছে', 'amar khide peyechhe', 'I\'m hungry'], ['কী খাবেন?', 'ki khaben?', 'What will you have?'], 'offer'],
  [12, 'd12_2', ['কী খাবেন?', 'ki khaben?', 'What will you have?'], ['ভাত আর ডাল দিন।', 'bhat ar Dal din.', 'Rice and lentils, please.'], 'order'],
  [12, 'd12_5', ['বিলটা দিন', 'bilTa din', 'The bill, please'], ['পঞ্চাশ টাকা', 'ponchash Taka', 'Fifty Taka'], 'price'],
  [13, 'd13_3', ['আপনার বয়স কত?', 'apnar boyosh koto?', 'How old are you?'], ['আমার বয়স ত্রিশ বছর', 'amar boyosh trish bochhor', 'I\'m thirty years old'], 'age'],
  [13, 'd13_7', ['আপনি কোথায় থাকেন?', 'apni kothay thaken?', 'Where do you live?'], ['আমি ঢাকায় থাকি', 'ami Dhakay thaki', 'I live in Dhaka'], 'home'],
  [16, 'd16_7', ['বাচ্চা হয়েছে!', 'bachcha hoyechhe!', 'The baby has been born!'], ['অভিনন্দন!', 'obhinondon!', 'Congratulations!'], 'congrats'],
  [16, 'd16_3', ['কখন হলো?', 'kokhon holo?', 'When did it happen?'], ['গতকাল রাতে', 'gotokal rate', 'Last night'], 'when'],
  [18, 'd18_6', ['কয়টা বাজে?', 'koyTa baje?', 'What time is it?'], ['পাঁচটা বাজে', 'pãchTa baje', 'It\'s five o\'clock'], 'when'],
  [18, 'd18_4', ['গতকাল কী করলেন?', 'gotokal ki korlen?', 'What did you do yesterday?'], ['আমি পড়লাম', 'ami poRlam', 'I studied'], 'past'],
  [19, 'd19_5', ['আমার মাথা ব্যথা', 'amar matha baetha', 'I have a headache'], ['ডাক্তার দেখান।', 'Daktar dekhan.', 'See a doctor.'], 'care'],
  [22, 'd22_3', ['কাল কী করবেন?', 'kal ki korben?', 'What will you do tomorrow?'], ['আমি মেলায় যাবো', 'ami melay jabo', 'I\'ll go to the fair'], 'plan'],
  [23, 'd23_1', ['আপনার কী লাগবে?', 'apnar ki lagbe?', 'What do you need?'], ['আমার মাছ লাগবে', 'amar machh lagbe', 'I need fish'], 'need order'],
  [27, 'd27_1', ['কেন?', 'keno?', 'Why?'], ['কারণ একসাথে কাজ সহজ।', 'karon ekshathe kaj shohoj.', 'Because working together is easier.'], 'why'],
  [27, 'd27_6', ['আপনি কী বলেন?', 'apni ki bolen?', 'What do you say?'], ['আমি রাজি', 'ami raji', 'I agree'], 'yes']
].map(([day, id, q, a, tags]) => ({ day, id, q: { bn: q[0], ro: q[1], en: q[2] }, a: { bn: a[0], ro: a[1], en: a[2] }, tags: tags.split(' ') }));
/* the exchanges the learner can be asked: their word is in the deck */
const metReplies = () => { const kn = knownIds(); return REPLIES.filter(r => kn.has(r.id)); };
function replyWrong(r) {
  const seen = new Set(), ok = metReplies().filter(x => x !== r && !x.tags.some(t => r.tags.includes(t)) && normRo(x.a.ro) !== normRo(r.q.ro) && !seen.has(x.a.ro) && seen.add(x.a.ro));
  return ok.length >= 3 ? shuffle(ok).slice(0, 3) : null;
}
/* who asks: Didi or a friend the learner has met by that day (women, like the recorded voice, and all of them say "apni") */
const ASKERS = ['didi', 'rina', 'khala', 'nusrat'];
function askerFor(r) { const reached = Math.max(r.day, ...metReplies().map(x => x.day)); const met = ASKERS.filter(w => w === 'didi' || (window.EPISODES || []).some(e => e.customer === w && e.day <= reached)); return pick(met); }
Q.reply = async (stage, c) => {
  const r = REPLIES.find(x => x.id === c.id), wrong = r && replyWrong(r);
  if (!wrong) return Q.listen_pick(stage, c);
  const who = askerFor(r), opts = shuffle([r, ...wrong]), ci = opts.indexOf(r), hear = slow => say(r.q.bn, Object.assign({ slow }, spkO({ who, ro: r.q.ro })));
  stage.innerHTML = `<div class="g-q g-replyq"><p class="g-kind">${KIND.reply}</p><h2 class="g-prompt">What do you answer?</h2>
    <div class="g-cust"><div class="g-chr">${charSvg(who, 'talk')}</div><div class="g-bubble"><b class="g-rwho">${esc(capName(who))}</b>
      <div class="g-listen"><button type="button" class="g-bigsay" aria-label="Play again">${SPK}</button><button type="button" class="g-slowsay" aria-label="Play slowly">${SNAIL}</button></div>
      <button type="button" class="g-hintb g-words">Show the words</button><div class="g-rwords" hidden><span class="g-lro">${esc(r.q.ro)}</span>${scriptSub(r.q.bn)}</div></div></div></div>`;
  stage.querySelector('.g-bigsay').onclick = () => hear(false);
  stage.querySelector('.g-slowsay').onclick = () => hear(true);
  const wb = stage.querySelector('.g-words'), wd = stage.querySelector('.g-rwords');
  const show = () => { wb.hidden = true; wd.hidden = false; };
  wb.onclick = () => { show(); wd.setAttribute('tabindex', '-1'); wd.focus({ preventScroll: true }); };
  hear(false);
  const ok = await mc(stage.firstChild, '', opts, ci, o => romOpt(o.a), true);
  show(); wd.insertAdjacentHTML('beforeend', `<div class="g-en">${esc(r.q.en)}</div>`);
  await feedback(ok, r.a, '', 'reply');
  return [{ id: c.id, ok }];
};

/* match: up to 5 items */
Q.match = async (stage, cs) => {
  const used = new Set(); const items = [];
  for (const c of cs) { const k = enKey(c.en); if (used.has(k) || used.has(c.bn)) continue; used.add(k); used.add(c.bn); items.push(c); if (items.length >= 5) break; }
  if (items.length < 3) { const rs = []; for (const c of cs) rs.push(...await Q.listen_pick(stage, c)); return rs; }
  const L = shuffle(items), R = shuffle(items);
  stage.innerHTML = `<div class="g-q"><p class="g-kind">${KIND.match}</p><h2 class="g-prompt">Tap a Bangla word, then its meaning</h2>
    <div class="g-match"><div class="g-col">${L.map(c => `<button type="button" class="g-mt" data-side="l" data-id="${esc(c.id)}" aria-pressed="false">${romOpt(c)}</button>`).join('')}</div>
    <div class="g-col">${R.map(c => `<button type="button" class="g-mt" data-side="r" data-id="${esc(c.id)}" aria-pressed="false">${esc(shortEn(c.en))}</button>`).join('')}</div></div></div>`;
  const miss = {}; let sel = { l: null, r: null }; let left = items.length;
  stage.firstChild.insertAdjacentHTML('beforeend', '<p class="g-vh g-mstat" role="status" aria-live="polite"></p>'); const mstat = stage.querySelector('.g-mstat');
  await new Promise(res => {
    stage.querySelector('.g-match').addEventListener('click', e => {
      const b = e.target.closest('.g-mt'); if (!b || b.classList.contains('ok')) return;
      const side = b.dataset.side;
      if (side === 'l') say(items.find(x => x.id === b.dataset.id).bn);
      if (sel[side]) { sel[side].classList.remove('sel'); sel[side].setAttribute('aria-pressed', 'false'); }
      sel[side] = b; b.classList.add('sel'); b.setAttribute('aria-pressed', 'true');
      if (sel.l && sel.r) {
        const a = sel.l, z = sel.r; sel = { l: null, r: null };
        a.classList.remove('sel'); z.classList.remove('sel'); a.setAttribute('aria-pressed', 'false'); z.setAttribute('aria-pressed', 'false');
        if (a.dataset.id === z.dataset.id) {
          a.classList.add('ok'); z.classList.add('ok'); a.removeAttribute('aria-pressed'); z.removeAttribute('aria-pressed');
          a.insertAdjacentHTML('beforeend', vh(' (matched)')); z.insertAdjacentHTML('beforeend', vh(' (matched)'));
          // keyboard users keep their place: move on to the next unmatched word before disabling this one
          const kb = e.detail === 0; const nx = kb && [...stage.querySelectorAll('.g-mt[data-side="l"]:not(.ok)')][0];
          a.disabled = z.disabled = true; if (nx) nx.focus(); else if (kb || document.activeElement === document.body) { const h = stage.querySelector('.g-prompt'); if (h) { h.setAttribute('tabindex', '-1'); h.focus(); } }
          if (mstat) mstat.textContent = 'Matched. ' + (left - 1 ? (left - 1) + ' to go.' : '');
          if (--left === 0) setTimeout(res, 350);
        }
        else { if (mstat) mstat.textContent = 'Not a pair. Try again.'; miss[a.dataset.id] = 1; miss[z.dataset.id] = 1; a.classList.add('bad'); z.classList.add('bad'); setTimeout(() => { a.classList.remove('bad'); z.classList.remove('bad'); }, 400); }
      }
    });
  });
  const nm = Object.keys(miss).length;
  await setFoot(nm ? 'bad' : 'ok', `<div><b>${nm ? 'All matched, with a few slips' : 'All pairs matched first time!'}</b><span class="g-en">${nm ? 'The ones you mixed up will come back soon.' : 'Those lamps are getting brighter.'}</span></div>`);
  return items.map(c => ({ id: c.id, ok: !miss[c.id] }));
};

/* letters */
const LETTER_RO = { 'অ': 'o', 'আ': 'a', 'ই': 'i', 'ঈ': 'i (long)', 'উ': 'u', 'ঊ': 'u (long)', 'ঋ': 'ri', 'এ': 'e', 'ঐ': 'oi', 'ও': 'o (as in "go")', 'ঔ': 'ou',
  'ক': 'k', 'খ': 'kh', 'গ': 'g', 'ঘ': 'gh', 'ঙ': 'ng', 'চ': 'ch', 'ছ': 'chh', 'জ': 'j', 'ঝ': 'jh', 'ঞ': 'n', 'ট': 'T', 'ঠ': 'Th', 'ড': 'D', 'ঢ': 'Dh', 'ণ': 'n',
  'ত': 't', 'থ': 'th', 'দ': 'd', 'ধ': 'dh', 'ন': 'n', 'প': 'p', 'ফ': 'ph', 'ব': 'b', 'ভ': 'bh', 'ম': 'm', 'য': 'j', 'র': 'r', 'ল': 'l', 'শ': 'sh', 'ষ': 'sh', 'স': 'sh', 'হ': 'h',
  'ড়': 'R', 'ঢ়': 'Rh', 'য়': 'y', 'ৎ': 't', 'ং': 'ng', 'ঃ': 'h', 'ঁ': 'nasal (~)', 'া': 'a (sign)', 'ি': 'i (sign)', 'ী': 'i (sign)', 'ু': 'u (sign)', 'ূ': 'u (sign)', 'ৃ': 'ri (sign)', 'ে': 'e (sign)', 'ৈ': 'oi (sign)', 'ো': 'o (sign)', 'ৌ': 'ou (sign)', '্য': 'ae / y-phola' };
const L0_LETTERS = ['অ', 'আ', 'ই', 'উ', 'এ', 'ও', 'ক', 'ম', 'ন', 'র', 'ল', 'ব'];
const showL = l => /^[া-ৌৗঁ]/.test(l) ? '◌' + l : l;
const sayL = l => /^[া-ৌ]/.test(l) ? 'ক' + l : l;
function knownLetters(uptoDay) {
  const eps = window.EPISODES || []; const out = [];
  eps.slice(0, Math.max(1, uptoDay || 1)).forEach(e => (e.letters || []).forEach(l => { if (!out.includes(l)) out.push(l); }));
  return out.length >= 4 ? out : L0_LETTERS;
}
function letterQ(stage, l, pool) {
  const others = shuffle(pool.filter(x => x !== l && LETTER_RO[x] !== LETTER_RO[l])).slice(0, 3);
  const opts = shuffle([l, ...others]); const ci = opts.indexOf(l);
  const example = POOL().find(c => !isBlanky(c) && c.bn.length <= 8 && c.bn.includes(l) && (c.lv || 0) <= 2);
  const mode = Math.random() < .5 ? 'hear' : 'see';
  return (async () => {
    if (mode === 'hear') {
      stage.innerHTML = `<div class="g-q"><p class="g-kind">${KIND.letters}</p><h2 class="g-prompt">Which letter makes the sound “${esc(LETTER_RO[l] || '')}”?</h2>
      <div class="g-listen"><button type="button" class="g-bigsay" aria-label="Hear it">${SPK}</button></div></div>`;
      stage.querySelector('.g-bigsay').onclick = () => say(sayL(l)); say(sayL(l));
      var ok = await mc(stage.firstChild, '', opts, ci, o => `<span class="g-ob" style="font-size:34px">${esc(showL(o))}</span>`, true);
    } else {
      stage.innerHTML = `<div class="g-q g-center"><p class="g-kind">${KIND.letters}</p><h2 class="g-prompt">What sound does this letter make?</h2>
      <div class="g-bn" style="font-size:84px;line-height:1.1">${esc(showL(l))}</div>${example ? `<p class="g-en">as in ${esc(example.bn)} <span class="g-ro">${esc(example.ro)}</span></p>` : ''}</div>`;
      var ok = await mc(stage.firstChild, '', opts, ci, o => `<span class="g-ob" style="font-size:20px">${esc(LETTER_RO[o] || o)}</span>`, true);
    }
    say(sayL(l));
    await setFoot(ok ? 'ok' : 'bad', `<div><b>${ok ? pick(PRAISE) : 'Not quite.'}</b><span class="g-fbn" style="font-size:28px">${esc(showL(l))}</span> <span class="g-ro">${esc(LETTER_RO[l] || '')}</span>${example ? `<div class="g-en">in ${esc(example.bn)} (${esc(example.ro)}) = ${esc(shortEn(example.en))}</div>` : ''}</div>`);
    return [{ id: 'L:' + l, ok }];
  })();
}

/* ---------- Akkhor (Wordle-style) ---------- */
Games.akkhor = function (el, word, opts) {
  opts = opts || {};
  const c = clean(word) || { bn: 'মা', ro: 'ma', en: 'mother' };
  const target = graphemes(c.bn.replace(/\s+/g, '').replace(/[।?!,.]/g, ''));
  const n = target.length;
  // keyboard: target graphemes + distractors from known words
  const keys = [...new Set(target)];
  const lvl = opts.level ?? (progress().level || 0);
  const cands = shuffle(POOL().filter(x => !isBlanky(x) && (x.lv || 0) <= Math.max(1, lvl)).flatMap(x => graphemes(x.bn.replace(/[\s।?!,.]/g, ''))));
  for (const g of cands) { if (keys.length >= Math.max(9, n + 5)) break; if (!keys.includes(g) && !/[a-z0-9]/i.test(g)) keys.push(g); }
  const kb = shuffle(keys);
  const rows = []; let cur = []; let over = false;
  const keyState = {};
  el.innerHTML = `<div class="g-q g-center"><p class="g-kind">Akkhor · অক্ষর</p><h2 class="g-prompt">Build the word you hear</h2>
    <p class="g-en" style="margin:-6px 0 6px">Clue: “${esc(shortEn(c.en))}” · ${n} letters</p>
    <div class="g-listen" style="margin:4px 0 6px"><button type="button" class="g-bigsay" style="width:72px;height:72px" aria-label="Hear the word">${SPK}</button><button type="button" class="g-slowsay" aria-label="Hear slowly">${SNAIL}</button></div>
    <div class="g-ak">${Array.from({ length: 6 }, (_, r) => `<div class="g-akr">${Array.from({ length: n }, () => '<div class="g-akc"></div>').join('')}</div>`).join('')}</div>
    <div class="g-keys">${kb.map(k => `<button type="button" class="g-key" data-k="${esc(k)}">${esc(k)}</button>`).join('')}
      <button type="button" class="g-key wide" data-act="del" aria-label="Delete">Delete</button><button type="button" class="g-key wide" data-act="hint">Hint</button><button type="button" class="g-key wide go" data-act="enter">Check</button></div>
    <p class="g-heard g-akmsg"></p></div>`;
  const q = el.firstChild;
  q.querySelector('.g-bigsay').onclick = () => say(c.bn);
  q.querySelector('.g-slowsay').onclick = () => say(c.bn, { slow: true });
  say(c.bn);
  const rowEls = [...q.querySelectorAll('.g-akr')]; const msg = q.querySelector('.g-akmsg');
  const draw = () => { const r = rowEls[rows.length]; if (!r) return; [...r.children].forEach((x, i) => { x.textContent = cur[i] || ''; x.classList.toggle('f', !!cur[i]); }); };
  return new Promise(res => {
    const finish = async solved => {
      const grid = rows.map(r => r.map(s => s === 'g' ? '🟩' : s === 'y' ? '🟨' : '⬜').join('')).join('\n');
      const share = `Akkhor ${opts.day ? 'day ' + opts.day : ''} ${solved ? rows.length : 'X'}/6\n${grid}`;
      say(c.bn);
      await sleep(reduced() ? 0 : 500);
      await setFoot(solved ? 'ok' : 'bad', `${spk(c.bn, { ro: c.ro })}<div><b>${solved ? (rows.length <= 2 ? 'Brilliant!' : 'Solved!') + ` In ${rows.length} of 6` : 'Out of tries. The word:'}</b><span class="g-fbn">${esc(c.bn)}</span> <span class="g-ro">${esc(c.ro)}</span><div class="g-en">${esc(shortEn(c.en))}</div>
        <div class="g-share" aria-label="Result grid">${grid}</div><button type="button" class="a-btn small ghost g-copy">Copy result</button></div>`);
      res({ solved, tries: rows.length, grid: share });
    };
    q.addEventListener('click', e => {
      const b = e.target.closest('.g-key'); if (!b || over) return;
      if (b.dataset.act === 'del') { cur.pop(); draw(); return; }
      if (b.dataset.act === 'hint') { msg.textContent = `It sounds like: ${c.ro}`; return; }
      if (b.dataset.act === 'enter') {
        if (cur.length < n) { msg.textContent = `Needs ${n} letters.`; return; }
        if (rows.length >= 6) return;
        // evaluate
        const st = Array(n).fill('n'); const rem = {};
        target.forEach((t, i) => { if (cur[i] === t) st[i] = 'g'; else rem[t] = (rem[t] || 0) + 1; });
        cur.forEach((g, i) => { if (st[i] !== 'g' && rem[g]) { st[i] = 'y'; rem[g]--; } });
        const r = rowEls[rows.length];
        [...r.children].forEach((x, i) => { setTimeout(() => { x.classList.add(st[i], 'flip'); }, reduced() ? 0 : i * 120); });
        cur.forEach((g, i) => { const rank = { g: 3, y: 2, n: 1 }; if (!keyState[g] || rank[st[i]] > rank[keyState[g]]) keyState[g] = st[i]; });
        setTimeout(() => q.querySelectorAll('.g-key[data-k]').forEach(k => { k.classList.remove('g', 'y', 'n'); if (keyState[k.dataset.k]) k.classList.add(keyState[k.dataset.k]); }), reduced() ? 0 : n * 120 + 200);
        rows.push(st); const solved = st.every(s => s === 'g'); cur = [];
        msg.textContent = solved ? '' : rows.length >= 3 && !solved ? `Hint: it sounds like ${c.ro}` : '';
        if (solved || rows.length >= 6) { over = true; } if (solved || rows.length >= 6) setTimeout(() => finish(solved), reduced() ? 50 : n * 120 + 300);
        return;
      }
      if (cur.length < n) { cur.push(b.dataset.k); say(b.dataset.k); draw(); }
    });
  });
};
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('.g-copy'); if (!b) return;
  const txt = (b.parentElement.querySelector('.g-share') || {}).textContent || '';
  const head = b.closest('.g-foot') ? 'Cha Dokan · Akkhor\n' : '';
  Promise.resolve().then(() => navigator.clipboard.writeText(head + txt)).then(() => { b.textContent = 'Copied'; }).catch(() => { b.textContent = 'Copy failed: select the grid'; });
});

/* ---------- run a list of questions in a stage ---------- */
async function runQs(stage, qs, onProg, noGrade) {
  const results = [];
  for (let i = 0; i < qs.length; i++) {
    onProg && onProg(i, qs.length);
    const q = qs[i]; let r = [];
    try {
      if (q.type === 'match') r = await Q.match(stage, q.items);
      else if (q.type === 'letters') r = await letterQ(stage, q.letter, q.pool);
      else r = await (Q[q.type] || Q.listen_pick)(stage, q.items[0], q.dir);
    } catch (e) { console.error('[games]', q.type, e); r = []; }
    r.forEach(x => { if (!noGrade && !x.self) grade(x.id, x.ok, x.hard); results.push(x); });
    if (RT) RT.stats.answers += r.length;
  }
  onProg && onProg(qs.length, qs.length);
  return results;
}
/* eligibility of an item for a type */
function fits(type, c) {
  if (!c || isBlanky(c)) return type === 'listen_pick' || type === 'meaning_pick' ? !isBlanky(c) : false;
  if (type === 'complete' || type === 'build') { const s = sentenceOf(c); return !!(s && s.rt); }
  if (type === 'scene_pick') return !sceneShowsWord(c) && ownPic(c);
  if (type === 'number') return isHour(c) || numsOf(c).length > 0;
  if (type === 'reply') { const r = REPLIES.find(x => x.id === c.id); return !!r && !!replyWrong(r); }
  if (type === 'recall') return !!c.ro && tokens(c.ro).length <= 5 && (((progress().items || {})[c.id] || {}).okDays || []).length >= 1;
  return true;
}
/* make a mixed question plan from items */
function plan(items, types, maxQ) {
  const cs = items.map(clean).filter(c => c && !isBlanky(c));
  const qs = []; let ti = 0;
  const uniq = []; const seen = new Set();
  cs.forEach(c => { if (!seen.has(c.id)) { seen.add(c.id); uniq.push(c); } });
  // number words get number questions, not a string to match or put in order: at most a third of the round,
  // and in practice each string is asked both ways (by ear, from the digits) when there is room
  const cap = Math.max(1, Math.ceil((maxQ || 12) / 3));
  const nums = types.includes('number') ? uniq.filter(c => fits('number', c)).slice(0, cap) : [];
  const twice = !types.includes('recall') && nums.length * 2 <= cap;
  const nq = nums.flatMap(c => (twice && (isHour(c) || numsOf(c).length > 1) ? ['ear', 'eye'] : [undefined]).map(dir => ({ type: 'number', items: [c], dir })));
  let rest = uniq.filter(c => !nums.includes(c));
  // matching is the easiest game: a short review keeps to real questions
  if (types.includes('match') && rest.length >= (types.includes('recall') ? 10 : 6)) {
    const m = rest.splice(Math.floor(rest.length / 3), 5); qs.push({ type: 'match', items: m, at: Math.floor((maxQ || 12) / 2) });
  }
  // a long review (20 words or more) gets a second matching round, at the end: more words, not many more screens
  const tail = types.includes('match') && uniq.length >= 20 ? { type: 'match', items: rest.splice(-5) } : null;
  for (const c of rest) {
    if (qs.length >= (maxQ || 99) - nq.length) break;
    const ts = types.filter(t => t !== 'match' && t !== 'number');
    let t = null;
    for (let k = 0; k < ts.length; k++) { const cand = ts[(ti + k) % ts.length]; if (fits(cand, c)) { t = cand; ti = (ti + k + 1); break; } }
    qs.push({ type: t || 'listen_pick', items: [c] });
  }
  // spread the number questions over the round
  nq.forEach((q, i) => qs.splice(Math.min(qs.length, Math.round((i + 1) * (qs.length + 1) / (nq.length + 1))), 0, q));
  // move match into middle
  const mi = qs.findIndex(q => q.type === 'match');
  if (mi >= 0) { const [m] = qs.splice(mi, 1); qs.splice(Math.min(m.at, qs.length), 0, m); }
  if (tail) qs.push(tail);
  return qs;
}
Games.plan = plan;

/* ---------- Games.play[type] (public) ---------- */
Games.play = {};
['listen_pick', 'meaning_pick', 'complete', 'build', 'say', 'scene_pick', 'recall'].forEach(t => {
  Games.play[t] = async (el, items, opts) => {
    const own = ensureRT(el);
    const cs = (items || []).map(clean).filter(c => c && fits(t, c));
    const qs = cs.slice(0, (opts && opts.max) || 8).map(c => ({ type: t, items: [c] }));
    const r = await runQs(el, qs, opts && opts.onProgress);
    if (own) dropRT();
    return r;
  };
});
/* free play: the exchanges met so far, in a new order each round */
Games.play.reply = async (el, items, opts) => {
  const own = ensureRT(el);
  const have = new Set((items || []).map(x => x && x.id));
  const qs = shuffle(metReplies().filter(r => have.has(r.id) && replyWrong(r))).slice(0, (opts && opts.max) || 8).map(r => ({ type: 'reply', items: [clean(itemById(r.id))] }));
  const r = await runQs(el, qs, opts && opts.onProgress); if (own) dropRT(); return r;
};
/* free play: every number met, in a new order each round */
Games.play.number = async (el, items, opts) => {
  const own = ensureRT(el);
  const cs = shuffle((items || []).map(clean).filter(c => c && fits('number', c))), max = (opts && opts.max) || 8, qs = [];
  while (cs.length && qs.length < max) qs.push(...cs.map(c => ({ type: 'number', items: [c] })));
  const r = await runQs(el, qs.slice(0, max), opts && opts.onProgress); if (own) dropRT(); return r;
};
Games.play.match = async (el, items, opts) => {
  const own = ensureRT(el);
  const cs = (items || []).map(clean).filter(c => c && !isBlanky(c));
  const qs = []; for (let i = 0; i < cs.length && qs.length < ((opts && opts.rounds) || 2); i += 5) qs.push({ type: 'match', items: cs.slice(i, i + 5) });
  const r = await runQs(el, qs, opts && opts.onProgress); if (own) dropRT(); return r;
};
Games.play.letters = async (el, items, opts) => {
  const own = ensureRT(el);
  let pool = (opts && opts.letters) || [];
  if (!pool.length) { const s = new Set(); (items || []).forEach(it => graphemes((clean(it) || {}).bn || '').forEach(g => { const base = g[0]; if (LETTER_RO[base]) s.add(base); })); pool = [...s]; }
  if (pool.length < 4) pool = [...new Set(pool.concat(L0_LETTERS))];
  const qs = shuffle(pool).slice(0, (opts && opts.max) || 8).map(l => ({ type: 'letters', letter: l, pool }));
  const r = await runQs(el, qs, opts && opts.onProgress); if (own) dropRT(); return r;
};
Games.play.akkhor = async (el, items, opts) => {
  const own = ensureRT(el);
  const cs = (items || []).map(clean).filter(c => c && !isBlanky(c) && !/\s/.test(c.bn) && graphemes(c.bn.replace(/[।?!,.]/g, '')).length >= 2 && graphemes(c.bn.replace(/[।?!,.]/g, '')).length <= 4);
  const w = pick(cs.length ? cs : POOL().filter(c => !isBlanky(c) && !/\s/.test(c.bn) && graphemes(c.bn).length >= 2 && graphemes(c.bn).length <= 3 && c.lv <= 1));
  const r = await Games.akkhor(el, w.raw || w, opts);
  if (w.id) grade(w.id, r.solved);
  if (own) dropRT();
  return [{ id: w.id, ok: r.solved }];
};

/* a runtime footer for standalone use (outside our panel) */
function ensureRT(el) {
  if (RT) return false;
  const foot = document.createElement('div'); foot.className = 'g-foot'; foot.hidden = true; document.body.appendChild(foot);
  RT = { stage: el, foot, stats: { answers: 0, said: 0 } }; injectCss(); return true;
}
function dropRT() { if (RT && RT.foot && !RT.panel) RT.foot.remove(); RT = null; }
/* ===================================================================
   Word builder: romanized Wordle (hear the word, build it from syllables)
   =================================================================== */
const VOW = /^(ae|oi|ou|[aeiouãẽĩõũæ])/i;
const CONS = /^(chh|[kgcjtdpbTDR]h|sh|ng|[b-df-hj-np-tv-zBCDFGHJ-NP-TV-Z])/;
function roUnits(w) {
  const u = []; let s = w;
  while (s.length) {
    let m = s.match(VOW); if (m) { u.push({ t: m[0], v: 1 }); s = s.slice(m[0].length); continue; }
    m = s.match(CONS); if (m) { u.push({ t: m[0], v: 0 }); s = s.slice(m[0].length); continue; }
    s = s.slice(1);
  }
  return u;
}
function syllables(word) {
  const w = String(word || '').replace(/[^A-Za-zãẽĩõũæ]/g, '');
  const u = roUnits(w); if (!u.length) return [];
  const vi = u.map((x, i) => x.v ? i : -1).filter(i => i >= 0);
  if (!vi.length) return [w];
  // merge adjacent vowel units into one nucleus only if diphthong already matched; otherwise separate syllables
  const out = []; let start = 0;
  for (let k = 0; k < vi.length; k++) {
    const v = vi[k], nv = vi[k + 1];
    if (nv == null) { out.push(u.slice(start).map(x => x.t).join('')); break; }
    const between = nv - v - 1; // consonant units between vowels
    const cut = between <= 1 ? v + 1 : v + 2; // V.CV  or VC.CV
    out.push(u.slice(start, cut).map(x => x.t).join('')); start = cut;
  }
  return out.filter(Boolean);
}
Games.syllables = syllables;
function wordCandidates(items) {
  return (items || []).map(clean).filter(c => c && !isBlanky(c) && c.ro && !/\s/.test(c.ro.trim()) && !/[\/]/.test(c.ro)).filter(c => { const n = syllables(c.ro).length; return n >= 2 && n <= 4; });
}
const ENGLISHY = new Set('fish dish wish ship shop shot shut she he me we be by my hi go no so to do am an as at in on is it or of up us man can car bus pan tin pin bin den hen ten pet bet set sun fun bun run hot pot not dog cat rat bat hat sat mat fat ate are home come some game name same tea sea see bee tree bad sad dad mad pop top hop bone tone phone chin chop chat that this then than them the bar far jar ear hear near dear pick kick sick moon soon boot kite bite site mile tile pile fine line mine nine pine dine gate late mate rate date bake cake lake make take rake wake mole hole pole role sole dole hate kin kit bit fit hit sit lit pit pal gal sun ban bane dam damn ram jam ham bag rag tag nag beg leg peg keg dig fig pig wig rig big jig log bog cog fog hog jog nod rod god pod cod sod hum gum mum rum sum tub rub sub cub hub pub dub lad pad tad wad cad fad had bid did hid kid lid rid'.split(' '));
Games.wordBuilder = function (el, word, opts) {
  opts = opts || {};
  const c = clean(word) || { bn: 'কেমন', ro: 'kemon', en: 'how' };
  const target = syllables(c.ro);
  const n = target.length;
  const keys = [...new Set(target)];
  const cands = shuffle(POOL().filter(x => !isBlanky(x) && x.ro && (x.lv || 0) <= 2).flatMap(x => tokens(x.ro).flatMap(syllables)));
  // distractor tiles that read as English words ("fish", "tin") mislead a beginner, so leave them out
  for (const g of cands) { if (keys.length >= Math.max(8, n + 4)) break; if (!keys.some(k => k.toLowerCase() === g.toLowerCase()) && g.length <= 5 && !ENGLISHY.has(g.toLowerCase())) keys.push(g); }
  const kb = shuffle(keys);
  const rows = []; let cur = []; let over = false; const keyState = {};
  el.innerHTML = `<div class="g-q g-center"><p class="g-kind">Word builder</p><h2 class="g-prompt">Build the word you hear</h2>
    <p class="g-en" style="margin:-6px 0 6px">Clue: “${esc(shortEn(c.en))}” · ${n} sounds</p>
    <div class="g-listen" style="margin:4px 0 6px"><button type="button" class="g-bigsay" style="width:72px;height:72px" aria-label="Hear the word">${SPK}</button><button type="button" class="g-slowsay" aria-label="Hear slowly">${SNAIL}</button></div>
    <div class="g-ak">${Array.from({ length: 6 }, () => `<div class="g-akr">${Array.from({ length: n }, () => '<div class="g-akc g-wb"></div>').join('')}</div>`).join('')}</div>
    <div class="g-keys">${kb.map(k => `<button type="button" class="g-key g-wbk" data-k="${esc(k)}">${esc(k)}</button>`).join('')}
      <button type="button" class="g-key wide" data-act="del">Delete</button><button type="button" class="g-key wide" data-act="hint">Hint</button><button type="button" class="g-key wide go" data-act="enter">Check</button></div>
    <p class="g-heard g-akmsg"></p></div>`;
  const q = el.firstChild;
  q.querySelector('.g-bigsay').onclick = () => say(c.bn);
  q.querySelector('.g-slowsay').onclick = () => say(c.bn, { slow: true });
  say(c.bn);
  const rowEls = [...q.querySelectorAll('.g-akr')]; const msg = q.querySelector('.g-akmsg');
  const draw = () => { const r = rowEls[rows.length]; if (!r) return; [...r.children].forEach((x, i) => { x.textContent = cur[i] || ''; x.classList.toggle('f', !!cur[i]); }); };
  return new Promise(res => {
    const finish = async solved => {
      const grid = rows.map(r => r.map(s => s === 'g' ? '🟩' : s === 'y' ? '🟨' : '⬜').join('')).join('\n');
      const share = `Word builder ${opts.day ? 'day ' + opts.day : ''} ${solved ? rows.length : 'X'}/6\n${grid}`;
      say(c.bn);
      await sleep(reduced() ? 0 : 500);
      await setFoot(solved ? 'ok' : 'bad', `${spk(c.bn, { ro: c.ro })}<div><b>${solved ? (rows.length <= 2 ? 'Brilliant!' : 'Solved!') + ` In ${rows.length} of 6` : 'Out of tries. The word:'}</b><span class="g-fbn">${esc(c.ro)}</span> ${scriptSub(c.bn)}<div class="g-en">${esc(shortEn(c.en))}</div>
        <div class="g-share" aria-label="Result grid">${grid}</div><button type="button" class="a-btn small ghost g-copy">Copy result</button></div>`);
      res({ solved, tries: rows.length, grid: share });
    };
    q.addEventListener('click', e => {
      const b = e.target.closest('.g-key'); if (!b || over) return;
      if (b.dataset.act === 'del') { cur.pop(); draw(); return; }
      if (b.dataset.act === 'hint') { msg.textContent = `Starts with “${target[0]}”`; return; }
      if (b.dataset.act === 'enter') {
        if (cur.length < n) { msg.textContent = `Needs ${n} sounds.`; return; }
        if (rows.length >= 6) return;
        const st = Array(n).fill('n'); const rem = {};
        target.forEach((t, i) => { if (cur[i] === t) st[i] = 'g'; else rem[t] = (rem[t] || 0) + 1; });
        cur.forEach((g, i) => { if (st[i] !== 'g' && rem[g]) { st[i] = 'y'; rem[g]--; } });
        const r = rowEls[rows.length];
        [...r.children].forEach((x, i) => { setTimeout(() => { x.classList.add(st[i], 'flip'); }, reduced() ? 0 : i * 120); });
        cur.forEach((g, i) => { const rank = { g: 3, y: 2, n: 1 }; if (!keyState[g] || rank[st[i]] > rank[keyState[g]]) keyState[g] = st[i]; });
        setTimeout(() => q.querySelectorAll('.g-key[data-k]').forEach(k => { k.classList.remove('g', 'y', 'n'); if (keyState[k.dataset.k]) k.classList.add(keyState[k.dataset.k]); }), reduced() ? 0 : n * 120 + 200);
        rows.push(st); const solved = st.every(s => s === 'g'); cur = [];
        msg.textContent = solved ? '' : rows.length >= 3 ? `Hint: the whole word is ${target.length} sounds, starting “${target[0]}”` : '';
        if (solved || rows.length >= 6) { over = true; setTimeout(() => finish(solved), reduced() ? 50 : n * 120 + 300); }
        return;
      }
      if (cur.length < n) { cur.push(b.dataset.k); draw(); }
    });
  });
};
Games.play.word = async (el, items, opts) => {
  const own = ensureRT(el);
  const cs = wordCandidates(items);
  const w = pick(cs.length ? cs : wordCandidates(POOL().filter(c => c.lv <= 1).map(c => c.raw)));
  const r = await Games.wordBuilder(el, w.raw || w, opts);
  if (w.id) grade(w.id, r.solved);
  if (own) dropRT();
  return [{ id: w.id, ok: r.solved }];
};

/* ===================================================================
   Daily Game tab
   =================================================================== */
let ROOT = null;
/* step state for a day. One record per day number (not per date), so a day started before midnight keeps its
   finished steps until the day is completed; a finished day replayed on a later date starts fresh.
   Kept in memory and mirrored to localStorage, so the steps still advance when storage is missing or throws. */
const dayKey = ep => 'g2-day-' + (ep ? ep.day : 0);
/* day 2+: one line on the day before ("Yesterday: greetings, 6 words"); "Last time" when it wasn't literally yesterday */
function recapHtml(ep) {
  const prev = (window.EPISODES || []).find(e => e.day === ep.day - 1); if (!prev) return '';
  const n = epItems(prev).filter(it => it.ro && !/\.\.\.|…|_{2,}/.test(it.ro)).length;
  let when = 'Last time';
  try { const d = new Date(); d.setDate(d.getDate() - 1); const y = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const done = (progress().epDates || {})[prev.day]; if (done === y) when = 'Yesterday'; else if (done === todayStr()) when = 'Earlier today'; } catch (e) {}
  const what = prev.theme || prev.title || '';
  return `<p class="g-recap"><b>${when}:</b> ${esc(what)}${n ? `, ${n} word${n === 1 ? '' : 's'}` : ''}</p>`;
}
function todayStr() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
const DAY_MEM = {};
const dayDefault = () => ({ lesson: false, practice: false, story: false, lamps: false, heard: 0, said: 0, served: false, answers: 0, practiceOk: null, lampsOk: null, date: todayStr() });
const okState = v => !!v && typeof v === 'object' && !Array.isArray(v);
function dayState(ep) {
  const k = dayKey(ep); const today = todayStr();
  let v = DAY_MEM[k];
  if (!okState(v)) { v = LS.get(k, null); if (!okState(v)) v = LS.get(k + '-' + today, null); } // older per-date key
  if (!okState(v)) return dayDefault();
  // a finished day (stall closed) on an earlier date: start it fresh; an unfinished one carries over midnight
  if (v.lamps && v.date && v.date !== today) return dayDefault();
  const st = Object.assign(dayDefault(), v);
  ['lesson', 'practice', 'story', 'lamps', 'served'].forEach(f => { st[f] = !!st[f]; });
  DAY_MEM[k] = st;
  return Object.assign({}, st);
}
function saveDay(ep, st) {
  const v = Object.assign({}, st); if (!v.date) v.date = todayStr();
  DAY_MEM[dayKey(ep)] = v;
  try { LS.set(dayKey(ep), v); } catch (e) {}
  try { window.dispatchEvent(new CustomEvent('g:step', { detail: { day: ep ? ep.day : 0 } })); } catch (e) {}
}

function weekInfo() {
  const p = progress(); const played = new Set(p.played || []);
  const now = new Date(); const dow = (now.getDay() + 6) % 7;
  const days = [];
  for (let i = 0; i < 7; i++) { const d = new Date(now); d.setDate(now.getDate() - dow + i); const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); days.push({ k, lit: played.has(k), l: 'MTWTFSS'[i], today: i === dow }); }
  const n = days.filter(d => d.lit).length;
  return { days, n, shown: Math.min(n, 5) };
}
function weekHtml() {
  const w = weekInfo();
  return `<div class="g-week" role="img" aria-label="${w.n >= 5 ? `${w.n} days played this week, goal of 5 reached` : `${w.n} of 5 days played this week`}">${w.days.map(d => `<span class="g-wd" title="${d.k}">${lampSvg(d.lit)}<span style="${d.today ? 'font-weight:700;color:var(--ink)' : ''}">${d.l}</span></span>`).join('')}
    <span class="g-weektxt" aria-hidden="true"><b>${w.shown} of 5</b> days this week${w.n >= 5 ? ' · week complete!' : ''}</span></div>`;
}
function lampCount() {
  const p = progress(); const its = Object.values(p.items || {});
  return { lit: its.filter(x => x && x.lit).length, total: its.length };
}

const FREE = [
  ['listen_pick', 'Listen and pick', 'Hear a word, choose what it means', 'ear'],
  ['meaning_pick', 'Find the Bangla', 'See the meaning, choose the words', 'eye'],
  ['complete', 'Complete the sentence', 'Fill the missing word', 'gap'],
  ['build', 'Build the sentence', 'Put the word tiles in order', 'blocks'],
  ['say', 'Say it aloud', 'Hear it, then speak it', 'mouth'],
  ['recall', 'From memory', 'No choices: say or type it yourself', 'think'],
  ['reply', 'Quick replies', 'Hear a line, choose what you would answer', 'bubbles'],
  ['number', 'Numbers', 'Numbers, prices and the time, by ear and by sight', 'num'],
  ['match', 'Match the pairs', 'Pair Bangla with English', 'pairs'],
  ['scene_pick', 'Picture words', 'Watch the scene, pick the word', 'pic'],
  ['word', 'Word builder', 'Wordle-style: build the word from sounds', 'grid'],
  ['letters', 'Bonus: Bangla script', 'A head start on reading, for after day 30', 'letter']
];
const GAME_TYPES = ['reply', 'listen_pick', 'meaning_pick', 'scene_pick', 'complete', 'build', 'say', 'match', 'number'];
/* review asks for recall instead of reading a word aloud: a word marked "said" was never tested, so it stayed due */
const REVIEW_TYPES = ['recall', 'reply', 'listen_pick', 'meaning_pick', 'complete', 'recall', 'scene_pick', 'build', 'match', 'number'];

function epItems(ep) { return (ep && ep.items || []).map(it => Object.assign({ lv: ep.level }, it)); }
function prevEpItems(day) { return (window.EPISODES || []).filter(e => e.day < day).flatMap(epItems); }
function weekItems(ep) { return (window.EPISODES || []).filter(e => e.level === ep.level && e.day < ep.day).flatMap(epItems); }

/* ---------- lesson data (LESSONS or a fallback built from the episode) ---------- */
function lessonFor(ep) {
  const L = window.LESSONS;
  const l = Array.isArray(L) ? (L.find(x => x && x.day === ep.day) || L[ep.day - 1]) : null;
  if (l && Array.isArray(l.cards) && l.cards.length) return l;
  const items = ep.boss ? shuffle(weekItems(ep)).slice(0, 6) : epItems(ep);
  const multi = items.map(clean).find(c => c && !isBlanky(c) && tokens(c.ro).length >= 2);
  const cards = [{ type: 'intro', text: ep.intro || 'Today you learn a few new phrases for the tea stall.' }];
  if (items.length) cards.push({ type: 'vocab', items: items.map(x => x.id) });
  if (ep.greeting && ep.greeting.bn) cards.push({ type: 'dialogue', title: 'At the stall', lines: [{ who: ep.customer, ...ep.greeting }] });
  if (ep.didi_note) cards.push({ type: 'tip', text: ep.didi_note });
  if (multi) cards.push({ type: 'try', prompt: `Say: “${shortEn(multi.en)}”`, answer: { bn: multi.bn, ro: multi.ro, en: multi.en }, accept: [] });
  return { day: ep.day, title: ep.boss ? 'Review: this week' : ep.title, goal: ep.mission || '', minutes: 5, cards };
}
function lessonItemIds(ep) {
  const l = lessonFor(ep); const ids = [];
  l.cards.forEach(c => { if (c.type === 'vocab') (c.items || []).forEach(id => { const x = typeof id === 'string' ? id : id && id.id; if (x && !ids.includes(x)) ids.push(x); }); });
  return ids;
}
function todaysItems(ep) {
  if (ep.boss) return weekItems(ep);
  const ids = lessonItemIds(ep);
  const its = ids.map(itemById).filter(Boolean);
  const ei = epItems(ep); const have = new Set(its.map(x => x.id));
  return its.concat(ei.filter(x => !have.has(x.id)));
}

const STEPS = [
  ['lesson', 'Lesson', ep => ep.boss ? 'Review the week’s patterns' : 'Learn today’s words and one pattern', '5 min'],
  ['practice', 'Practice', ep => ep.boss ? 'Mixed games on the whole week' : 'Quick games on today’s lesson', '5 min'],
  ['story', 'Meet today’s customer', ep => ep.boss ? `Boss challenge with ${custName(ep.customer)}` : `${capName(ep.customer)} comes to the stall`, '8 min'],
  ['lamps', 'Light the lamps & close', () => 'Review older words, see tomorrow’s twist', '3 min']
];

Games.mount = function (el) {
  injectCss();
  ROOT = el;
  _pool = null;
  render();
};
Games.refresh = () => { if (ROOT && !RT) render(); };
/* the app left open overnight: when the local date has changed since the tab was drawn, draw it again
   (on return to the page, window focus, or the tab being shown). An open panel is never disturbed. */
let DRAWN_ON = '';
function dateCheck() { if (ROOT && !RT && DRAWN_ON && DRAWN_ON !== todayStr()) { _pool = null; render(); } }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') dateCheck(); });
window.addEventListener('focus', dateCheck);
document.addEventListener('app:tab', e => { if (!e.detail || e.detail === 'game') dateCheck(); });
window.addEventListener('app:tab', e => { if (!e.detail || e.detail === 'game') dateCheck(); });
document.addEventListener('app:progress', () => { if (ROOT && !RT) { _pool = null; render(); } });
document.addEventListener('app:settings', () => { if (ROOT && !RT) render(); });

function render() {
  const el = ROOT; if (!el) return;
  DRAWN_ON = todayStr();
  let ep = null;
  try { ep = App().todayEpisode ? App().todayEpisode() : (window.EPISODES || [])[progress().day - 1]; } catch (e) {}
  const lamps = lampCount();
  const eps = window.EPISODES || [];
  if (!ep) {
    const p = progress(); const ld = Math.max(0, ...(p.episodesDone || []).map(Number).filter(n => !isNaN(n))) || (p.day || 1); const next = eps.find(e => e.day === ld + 1) || null;
    const allDone = eps.length && (p.episodesDone || []).length >= eps.length;
    // after the challenge the daily habit is the review: say how many words wait, and put that button first
    let due = 0; if (allDone) try { due = reviewItems(null, true).due; } catch (e) {}
    const didiB = '<button type="button" class="a-btn g-todidi">Chat with Didi</button>', revB = `<button type="button" class="a-btn gold g-extra">${allDone ? 'Today’s review' : 'Extra review'}</button>`;
    el.innerHTML = `<div class="g-root">
      <div class="g-hero">${stallSvg({ time: 'night', lamps, customer: null, state: 'idle', steam: false })}</div>
      <div class="g-wrap"><div class="g-card g-closed g-today">
        <h2 class="g-title">${allDone ? 'All 30 days done. You ran the stall!' : 'Great work today!'}</h2>
        <p class="g-intro" style="margin:0 auto 12px">${allDone ? `${due ? `${due} word${due === 1 ? ' is' : 's are'} waiting for review today.` : 'No words are waiting for review today.'} A few minutes a day keeps your lamps lit. Ready for more? Learn to read Bangla script in Learn More.` : next ? `Tomorrow: ${esc(custName(next.customer))} comes by for “${esc(next.title)}”. Want more today? Play below or chat with Didi.` : 'Come back tomorrow for the next customer.'}</p>
        ${allDone && !due ? visitHtml() : ''}${weekHtml().replace('class="g-week"', 'class="g-week" style="justify-content:center"')}
        <div class="g-row">${allDone && due ? revB + didiB : didiB + revB}<button type="button" class="a-btn ghost g-tofree">Free play</button></div>
        ${allDone && due ? visitHtml().replace('class="g-visit"', 'class="g-visit" style="margin:14px 0 0"') : ''}</div>${freeHtml()}</div></div>`;
    { const v = el.querySelector('.g-tovisit'); if (v) v.onclick = () => openRun('visit', null); }
    el.querySelector('.g-extra').onclick = () => openRun('extra', null);
    el.querySelector('.g-todidi').onclick = () => { try { App().go('didi'); } catch (e) {} };
    el.querySelector('.g-tofree').onclick = () => el.querySelector('.g-free').scrollIntoView({ behavior: 'smooth' });
    bindFree(el);
    return;
  }
  const st = dayState(ep);
  const doneK = k => !!st[k];
  const nextIdx = STEPS.findIndex(s => !doneK(s[0]));
  const nextK = nextIdx >= 0 ? STEPS[nextIdx][0] : null;
  const unlocked = i => i === 0 || doneK(STEPS[i - 1][0]) || doneK(STEPS[i][0]);
  const lesson = lessonFor(ep);
  const started = STEPS.some(s => doneK(s[0]));
  const LOCK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  el.innerHTML = `<div class="g-root">
    <div class="g-hero">${stallSvg({ time: ep.time || 'morning', lamps, customer: st.story ? null : ep.customer, state: st.story ? 'leave' : 'arrive', steam: true })}</div>
    <div class="g-wrap">
      ${recapHtml(ep)}
      <div class="g-card g-today">
        <div class="g-chips"><span class="g-chip">Day ${ep.day} of 30</span><span class="g-chip">Level ${(+ep.level || 0) + 1}</span>${ep.boss ? '<span class="g-chip boss">Boss day</span>' : ''}</div>
        <h2 class="g-title">${esc(lesson.title || ep.title)}</h2>
        ${lesson.goal ? `<p class="g-goal">${esc(lesson.goal)}</p>` : ''}
        <div class="g-nowstep">${nextK ? `<span class="g-stepk">Step ${nextIdx + 1} of 4</span><b>${esc(STEPS[nextIdx][1])}</b><span class="g-en">${esc(STEPS[nextIdx][2](ep))}</span>` : '<b>All steps done</b>'}</div>
        <button type="button" class="a-btn g-big">${nextK ? (started ? `Continue: ${esc(STEPS[nextIdx][1])}` : st.lessonAt > 0 ? 'Continue lesson' : 'Start today’s lesson') : 'Done'}</button>
      </div>
      <div class="g-top"><div>
        <ol class="g-steps">${STEPS.map((s, i) => { const d = doneK(s[0]), u = unlocked(i); return `<li><button type="button" class="g-step${d ? ' done' : ''}${s[0] === nextK ? ' next' : ''}${u ? '' : ' locked'}" data-step="${s[0]}" ${u ? '' : 'aria-disabled="true"'}><span class="g-num">${d ? '✓' : u ? i + 1 : LOCK}</span><span><b>${esc(s[1])}</b><small>${esc(s[2](ep))}</small></span><span class="g-st">${d ? 'Done · replay' : u ? s[3] : 'Locked'}</span></button></li>`; }).join('')}</ol>
      </div><div>
        <h3 class="g-h3">${esc(ep.title)}</h3>
        <p class="g-intro">${esc(ep.intro || '')}</p>
        ${weekHtml()}
        <p class="g-sub" style="margin-top:8px"><span>${lampSvg(true).replace('<svg ', '<svg style="display:inline-block;width:16px;height:20px;vertical-align:-4px" ')} ${lamps.lit} lamps lit</span> · each lamp is a phrase you remember.</p>
      </div></div>
      ${freeHtml()}</div></div>`;
  el.querySelectorAll('.g-step').forEach((b, i) => b.onclick = () => { if (!unlocked(i)) { try { App().toast && App().toast(`Finish “${STEPS[i - 1][1]}” first.`); } catch (e) {} return; } openRun(b.dataset.step, ep); });
  el.querySelector('.g-big').onclick = () => nextK && openRun(nextK, ep);
  bindFree(el);
}
/* free play opens once the first lesson has introduced some words, and only uses words the learner has met */
function freeItems() {
  let items = []; try { items = (App().learnedItems ? App().learnedItems() : []) || []; } catch (e) {}
  const have = new Set(items.filter(Boolean).map(x => x.id));
  knownIds().forEach(id => { if (!have.has(id)) { const it = itemById(id); if (it) { items.push(it); have.add(id); } } });
  return items.filter(Boolean);
}
const freeOpen = () => freeItems().length > 0;
function freeHtml() {
  const open = freeOpen();
  return `<h2 class="g-h2">Free play</h2><p class="g-sub">${open ? 'Practise any game, as much as you like, on the words you’ve met.' : 'Free play opens after today’s lesson: the games only use words you have learned.'}</p>
    <div class="g-free">${FREE.map(f => { const lock = !open || (SCRIPT_GAMES.includes(f[0]) && !scriptOpen()); return `<button type="button" class="g-fg${lock ? ' locked' : ''}${!open ? ' off' : ''}" data-free="${f[0]}"${lock ? ' aria-disabled="true"' : ''}><span class="g-ic">${I[f[3]]}</span><span><b>${esc(f[1])}</b><small>${esc(open && lock ? 'After day 30, or turn on “Show Bangla script” in Settings' : f[2])}</small></span></button>`; }).join('')}</div>`;
}
/* script games (they need reading Bangla script) open after the 30-day challenge or when the learner turns script on */
const SCRIPT_GAMES = ['letters', 'akkhor'];
function scriptOpen() { if (SCR()) return true; const p = progress(); return (p.episodesDone || []).length >= 30 || (p.day || 1) > 30; }
function bindFree(el) {
  el.querySelectorAll('[data-free]').forEach(b => b.onclick = () => {
    if (!freeOpen()) { try { App().toast && App().toast('Free play opens after your first lesson. Start today’s lesson first, then every game uses the words you learned.'); } catch (e) {} return; }
    if (SCRIPT_GAMES.includes(b.dataset.free) && !scriptOpen()) { try { App().toast && App().toast('Script games open after day 30. To try them now, turn on “Show Bangla script” in Settings.'); } catch (e) {} return; }
    openRun('free:' + b.dataset.free, null);
  });
}

/* ---------- focused panel ---------- */
/* the panel is a modal dialog: the page behind it is inert while it is open */
const BG_SEL = ['.a-head', '.a-tabs', 'main', '.a-skip'];
function setInert(on) {
  BG_SEL.forEach(sel => document.querySelectorAll(sel).forEach(n => {
    if (on) { if (!n.hasAttribute('data-g-inert')) { n.setAttribute('data-g-inert', n.inert ? '1' : '0'); n.inert = true; } }
    else if (n.hasAttribute('data-g-inert')) { n.inert = n.getAttribute('data-g-inert') === '1'; n.removeAttribute('data-g-inert'); }
  }));
}
/* how to find the opener again after render() rebuilt the tab */
function openerSel(el) {
  if (!el || !el.closest || !ROOT || !ROOT.contains(el)) return null;
  const b = el.closest('button,a'); if (!b) return null;
  if (b.dataset.step) return `[data-step="${b.dataset.step}"]`;
  if (b.dataset.free) return `[data-free="${b.dataset.free}"]`;
  const c = ['g-big', 'g-extra', 'g-todidi', 'g-tofree'].find(x => b.classList.contains(x));
  return c ? '.' + c : null;
}
/* focus the heading of what the panel shows now (page heading, else the panel title) */
function focusHead() {
  if (!RT || !RT.panel || RT.closed) return;
  const S = RT.stage;
  const vis = x => x.offsetParent !== null;
  let h = [...S.querySelectorAll('h2, .g-ltitle')].find(vis);
  // pages without a heading (a tip, a story line): their label ("Didi's tip") becomes the heading
  if (!h) { h = [...S.querySelectorAll('.g-kind')].find(vis); if (h && !h.hasAttribute('role')) { h.setAttribute('role', 'heading'); h.setAttribute('aria-level', '2'); } }
  if (!h) h = RT.panel.querySelector('.g-ptitle');
  if (!h) return;
  if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1');
  try { h.focus({ preventScroll: false }); } catch (e) {}
}
/* after a footer button went away (Continue / Next / Back), keep focus inside the panel on the new page */
function afterNav() {
  const rt = RT;
  setTimeout(() => {
    if (!rt || RT !== rt || rt.closed) return;
    const a = document.activeElement;
    if (a && a !== document.body && a.isConnected && rt.panel.contains(a) && !a.closest('.g-foot')) return;
    if (a && a.isConnected && a.closest && a.closest('.g-foot') && !a.closest('.g-foot').hidden && a.classList.contains('g-cont')) return;
    focusHead();
  }, 0);
}
let PAGE_TOK = 0;
function openPanel(title) {
  const prev = RT && RT.panel ? RT : null;
  const opener = prev ? prev.opener : openerSel(document.activeElement);
  closePanel(true);
  const p = document.createElement('div'); p.className = 'g-panel'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true');
  const tid = 'g-ptitle-' + (++PAGE_TOK); p.setAttribute('aria-labelledby', tid);
  p.innerHTML = `<div class="g-pbar"><button type="button" class="g-x" aria-label="Close">${I.x}</button><h2 class="g-ptitle" id="${tid}" tabindex="-1">${esc(title)}</h2><div class="g-prog" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="0%"><i></i></div></div>
    <div class="g-pbody"><div class="g-stage"></div></div><div class="g-foot" hidden></div>`;
  document.body.appendChild(p);
  setInert(true);
  const stage = p.querySelector('.g-stage'), foot = p.querySelector('.g-foot');
  RT = { panel: p, stage, foot, stats: { answers: 0, said: 0 }, closed: false, opener };
  p.querySelector('.g-x').onclick = () => askClose();
  document.body.style.overflow = 'hidden';
  const rt = RT; setTimeout(() => { if (RT === rt && !rt.panel.contains(document.activeElement)) focusHead(); }, 0);
  return RT;
}
function setTitle(t) { if (RT && RT.panel) { const e = RT.panel.querySelector('.g-ptitle'); if (e) e.textContent = t; } }
function setProg(f) { if (!RT || !RT.panel) return; RT.prog = Math.max(0, Math.min(1, f)); const v = Math.round(RT.prog * 100); const i = RT.panel.querySelector('.g-prog i'); if (i) i.style.width = v + '%'; const pb = RT.panel.querySelector('.g-prog'); if (pb) { pb.setAttribute('aria-valuenow', v); pb.setAttribute('aria-valuetext', v + '%'); } }
/* closing part way: the voice stops at once, and a gentle in-page question (not window.confirm) checks first */
function askClose() {
  if (!RT || !RT.panel) return;
  stopAudio();
  const rt = RT, v = rt.prog || 0;
  const partWay = v > 0.02 && v < 0.999 && !rt.safeClose && !(rt.foot && !rt.foot.hidden && /\bok\b/.test(rt.foot.className) && v >= 0.95);
  const C = App().confirm;
  if (!partWay || typeof C !== 'function') return closePanel();
  C('Leave this step now? You are part way through. You can come back to it later from the stall.', 'Leave', () => { if (RT === rt) closePanel(); });
}
function closePanel(silent) {
  const opener = RT && RT.opener;
  if (!silent && RT && typeof RT.onClose === 'function') { try { RT.onClose(); } catch (e) { console.error(e); } }
  PAGE_TOK++;
  if (RT && RT.panel) { RT.closed = true; RT.panel.remove(); }
  if (App().stopListen) App().stopListen();
  const had = !!RT;
  RT = null; document.body.style.overflow = '';
  if (silent) return;
  if (had) stopAudio();
  setInert(false);
  render();
  // give focus back to the button that opened the panel (the tab was re-rendered, so find it again)
  let t = opener && ROOT && ROOT.querySelector(opener);
  if (!t || t.getAttribute('aria-disabled') === 'true' && !t.dataset.step) t = ROOT && (ROOT.querySelector('.g-big') || ROOT.querySelector('.g-title'));
  if (t) { if (!/^(BUTTON|A|INPUT)$/.test(t.tagName) && !t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1'); try { t.focus({ preventScroll: true }); } catch (e) {} }
}
document.addEventListener('keydown', e => {
  if (!RT || !RT.panel) return;
  if (e.key === 'Escape') { if (document.querySelector('.a-dlg')) return; e.preventDefault(); askClose(); return; }
  // Tab stays inside the step panel, as in Settings: from the last control back to the first, and never out to the page body
  if (e.key === 'Tab') {
    if (document.querySelector('.a-dlg')) return;
    const f = [...RT.panel.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])')].filter(x => x.offsetParent !== null);
    const a = document.activeElement, inside = !!a && a !== document.body && RT.panel.contains(a);
    if (!f.length) { e.preventDefault(); const h = RT.panel.querySelector('.g-ptitle'); if (h) h.focus(); return; }
    if (e.shiftKey && (a === f[0] || !inside)) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && (a === f[f.length - 1] || !inside)) { e.preventDefault(); f[0].focus(); }
    return;
  }
  if (e.target.matches && e.target.matches('input,textarea,[contenteditable]')) return;
  const foot = RT.foot; const cont = foot && !foot.hidden && foot.querySelector('.g-cont');
  if (e.key === 'Enter') {
    // Enter on another focused control (a speaker, "Practise these again") activates that control, not the footer
    if (e.target !== cont && e.target.closest && e.target.closest('button,a[href],summary,select')) return;
    if (cont) { e.preventDefault(); cont.click(); return; }
    const chk = RT.stage.querySelector('.g-check:not([disabled]), [data-act=enter]');
    if (chk) { e.preventDefault(); chk.click(); }
    return;
  }
  if (e.key === 'ArrowLeft' && foot && !foot.hidden) { const b = foot.querySelector('.g-back:not([disabled])'); if (b) { e.preventDefault(); b.click(); } return; }
  if (/^[1-4]$/.test(e.key) && !cont) {
    const b = RT.stage.querySelectorAll('.g-opt:not([disabled])')[+e.key - 1];
    if (b) { e.preventDefault(); b.click(); }
  }
});
const alive = rt => RT === rt && !rt.closed;

async function openRun(step, ep) {
  if (step.startsWith('free:')) return runFree(step.slice(5));
  if (step === 'extra') return runLamps(null, true);
  if (step === 'visit') return runVisit();
  if (step === 'lesson') return runLesson(ep);
  if (step === 'practice') return runPractice(ep);
  if (step === 'story') return runStory(ep);
  if (step === 'lamps') return runLamps(ep);
}
async function chain(ep, k) {
  const st = dayState(ep);
  const n = STEPS.find(s => !st[s[0]]);
  if (n && n[0] !== k) return openRun(n[0], ep);
  closePanel();
}
/* a short culture fact for a step's completion screen, rotating through this day's and earlier days' culture cards */
function cultureFact(ep, k) {
  if (!ep) return '';
  const pool = [];
  (window.LESSONS || []).filter(l => l.day <= ep.day).forEach(l => (l.cards || []).forEach(c => { if (c.type === 'culture' && c.text) pool.push({ day: l.day, title: c.title || 'Did you know?', text: c.text }); }));
  if (!pool.length) return '';
  const si = Math.max(0, STEPS.findIndex(s => s[0] === k));
  // the lesson itself just showed today's card, so the lesson and practice screens pick an earlier one
  // serving today's customer shows today's own culture card (or the newest one before it)
  // on day 1 the only card is the one just read in the lesson: show it once more after the story, not on every screen
  if (k !== 'story' && !pool.some(x => x.day !== ep.day)) return '';
  const top = Math.max(...pool.map(x => x.day)), today = pool.filter(x => x.day === top);
  const cheery = pool.filter(x => x.day !== ep.day && !/\b(killed|fired|surrendered)\b/.test(x.text)); // no sombre history beside a cheering Didi
  const list = k === 'story' && today.length ? today : cheery;
  if (!list.length) return '';
  const f = list[(ep.day * 3 + si) % list.length];
  const short = (String(f.text).match(/^.*?[.!?](\s|$)/) || [f.text])[0].trim();
  return `<div class="g-cfact"><span class="g-cultm" aria-hidden="true">${CULT_MOTIF}</span><div><b>${esc(f.title)}</b><span>${esc(short)}</span></div></div>`;
}
async function stepDone(rt, ep, k, html) {
  const i = STEPS.findIndex(s => s[0] === k); const nx = STEPS[i + 1];
  rt.stage.innerHTML = `<div class="g-q g-done">${html}${cultureFact(ep, k)}</div>`;
  await setFoot('ok', `<div><b>Step ${i + 1} of 4 done</b>${nx ? `<span class="g-en">Next: ${esc(nx[1])}</span>` : ''}</div>`, nx ? `Next: ${nx[1]}` : 'Finish');
}

/* ---------- lesson player ---------- */
function navFoot(i, n, nextLabel) {
  return new Promise(res => {
    const f = RT.foot; f.className = 'g-foot'; f.hidden = false;
    f.innerHTML = `<div class="g-fin"><button type="button" class="a-btn ghost g-back"${i === 0 ? ' disabled' : ''}>Back</button><div class="g-ldots g-lcount" aria-label="Card ${i + 1} of ${n}">${i + 1} / ${n}</div><button type="button" class="a-btn g-cont">${esc(nextLabel || 'Next')}</button></div>`;
    /* one move per footer: a double tap (or a held Enter) must not skip a card; the page's audio stops on the move */
    const born = Date.now(); let done = false;
    let last = born;
    const go = v => () => {
      if (done || Date.now() - last < 300) return;
      // a card can use "Next" itself first (the conversation card reveals its next line until all are shown)
      if (v === 'next' && RT && typeof RT.beforeNext === 'function' && RT.beforeNext()) { last = Date.now(); return; }
      done = true; if (RT) RT.beforeNext = null; PAGE_TOK++; stopAudio(); afterNav(); res(v);
    };
    f.querySelector('.g-cont').addEventListener('click', go('next'));
    const b = f.querySelector('.g-back'); if (i > 0) b.addEventListener('click', go('back'));
  });
}
function lineHtml(l, big) {
  return `<div class="${big ? 'g-rbig' : 'g-lro'}">${esc(l.ro || '')}</div>${scriptSub(l.bn)}<div class="g-en">${esc(l.en || '')}</div>`;
}
function avatarSvg(who) {
  if (who === 'you') return `<span class="g-you">You</span>`;
  try { if (window.Art && Art.avatar) return Art.avatar(who); } catch (e) {}
  return `<span class="g-you">${esc((custName(who) || '?')[0])}</span>`;
}
function normRo(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zঀ-৿]/g, '').replace(/(.)\1+/g, '$1').replace(/w/g, 'o').replace(/v/g, 'bh').replace(/y/g, 'i');
}
function fuzzyOk(said, answer, accept) {
  const a = normRo(said); if (!a) return false;
  // "ami eTa nebo na" is one short word away from "ami eTa nebo" but means the opposite: "not" must match exactly
  const neg = negCount;
  const n = neg(said);
  const list = [answer && answer.ro, answer && answer.bn].concat(accept || []).filter(x => x && neg(x) === n).map(normRo).filter(Boolean);
  return list.some(t => t === a || 1 - lev(a, t) / Math.max(a.length, t.length) >= .8);
}

const safeUrl = u => /^https?:\/\/[^\s"'<>]+$/i.test(String(u || '').trim()) ? String(u).trim() : '';
/* culture break motif: a rickshaw-art rosette */
/* marigold flower motif in the guide palette (rose petals, leaf, marigold heart) */
const CULT_MOTIF = '<svg viewBox="0 0 48 48"><g stroke="#2B2421" stroke-width="2" stroke-linejoin="round">' +
  [0, 45, 90, 135, 180, 225, 270, 315].map((a, k) => `<path d="M24 24 C19 16 20 7 24 4 C28 7 29 16 24 24Z" fill="${k % 2 ? '#6F8F4E' : '#C9506A'}" transform="rotate(${a} 24 24)"/>`).join('') +
  '<circle cx="24" cy="24" r="7" fill="#E8A33D"/><circle cx="24" cy="24" r="2.6" fill="#C17F1F" stroke="none"/></g></svg>';
/* expand lesson cards into pages (vocab → one page per item) */
function lessonPages(lesson) {
  const pages = [];
  lesson.cards.forEach(c => {
    if (c.type === 'vocab') {
      const ids = (c.items || []).map(x => typeof x === 'string' ? x : x && x.id).filter(Boolean);
      const its = ids.map(itemById).filter(Boolean);
      // recall while it is fresh: a quick check half way (by ear) and after the last word (from English)
      const mid = its.length >= 5 ? Math.ceil(its.length / 2) : 0;
      its.forEach((it, k) => {
        pages.push({ type: 'word', it, k, n: its.length, last: k === its.length - 1, ids });
        if (k + 1 === mid) pages.push({ type: 'check', ask: 'ear', from: its.slice(0, mid), pool: its.slice(0, mid) });
        if (k === its.length - 1 && its.length >= 3) pages.push({ type: 'check', ask: 'en', from: its.slice(mid), pool: its });
      });
    } else pages.push(c);
  });
  return pages;
}
async function runLesson(ep) {
  const lesson = lessonFor(ep);
  const rt = openPanel('Lesson');
  const st = dayState(ep);
  const pages = lessonPages(lesson);
  // a lesson closed part way opens again at the card where the learner left it
  let i = !st.lesson && st.lessonAt > 0 && st.lessonAt < pages.length ? st.lessonAt : 0; const introduced = new Set();
  while (i < pages.length) {
    if (!alive(rt)) return;
    setProg(i / pages.length);
    if (!st.lesson && st.lessonAt !== i) { st.lessonAt = i; saveDay(ep, st); }
    const pg = pages[i];
    const r = await lessonPage(rt, pg, i, pages.length, ep, st);
    if (!alive(rt)) return;
    if (pg.type === 'word') { st.heard = Math.max(st.heard || 0, 0); if (r.said) st.said = (st.said || 0) + 1; if (pg.last && !introduced.has(pg.ids.join())) { introduced.add(pg.ids.join()); try { App().introduce && App().introduce(pg.ids); } catch (e) {} st.heard = (st.heard || 0) + pg.n; } }
    i = r.nav === 'back' ? Math.max(0, i - 1) : i + 1;
  }
  // make sure everything taught is in the deck
  try { const ids = lessonItemIds(ep); if (ids.length && App().introduce) App().introduce(ids); } catch (e) {}
  st.lesson = true; st.lessonAt = 0; saveDay(ep, st); setProg(1);
  await stepDone(rt, ep, 'lesson', `<div class="g-chr" style="max-width:130px;margin:0 auto">${charSvg('didi', 'happy')}</div><h2 class="g-prompt">Lesson done!</h2><p class="g-sub">Now a few quick games to lock it in.</p>`);
  if (!alive(rt)) return;
  chain(ep, 'lesson');
}
async function lessonPage(rt, pg, i, n, ep, st) {
  const S = rt.stage; let said = false;
  const kind = { intro: 'Today', word: 'New words', check: 'Quick check', grammar: 'Pattern', compare: 'Compare', dialogue: 'Conversation', tip: 'Didi’s tip', try: 'Your turn', culture: 'Culture break' }[pg.type] || 'Lesson';
  const head = `<p class="g-kind">${kind}</p>`;
  if (pg.type === 'intro') {
    S.innerHTML = `<div class="g-q g-lcard">${head}<div class="g-lintro"><div class="g-chr">${charSvg('didi', 'talk')}</div><div class="g-bubble g-big1">${esc(pg.text)}</div></div>
      ${ep && !ep.boss ? `<p class="g-sub">Today: ${esc(lessonFor(ep).goal || '')}</p>` : ''}</div>`;
  } else if (pg.type === 'word') {
    const c = clean(pg.it);
    const canL = !!App().canListen && typeof App().listen === 'function';
    S.innerHTML = `<div class="g-q g-meet${c.ex && tokens(c.bn).length < 2 ? ' has-ex' : ''}">${head}<h2 class="g-sub g-center" style="margin:-4px 0 0;font:inherit;color:var(--muted)">Word ${pg.k + 1} of ${pg.n}${vh(': ' + (c.ro || '') + ', ' + shortEn(c.en || ''))}</h2>
      <div class="g-sceneq">${sceneSvg(c)}</div>
      <div class="g-center">${lineHtml(c, true)}</div>
      ${c.note ? `<p class="g-note">${esc(c.note)}</p>` : ''}
      <div class="g-row">${spk(c.bn, { slow: true, label: 'Slowly', ro: c.ro })}${spk(c.bn, { label: 'Normal speed', ro: c.ro })}</div>
      ${c.ex && tokens(c.bn).length < 2 ? `<div class="g-ex">${spk(c.ex.bn, { ro: c.ex.ro })}<div><div class="g-lro">${esc(c.ex.ro || '')}</div>${scriptSub(c.ex.bn)}<div class="g-en">${esc(c.ex.en || '')}</div></div></div>` : ''}
      <div class="g-card g-center g-sayit"><p class="g-sub" style="margin:0 0 8px">Copy the sound out loud, twice.</p>
        <div class="g-shadow">${canL ? `<button type="button" class="a-btn pink g-shmic">${I.mic.replace('<svg ', '<svg style="width:20px;height:20px" ')} Say it</button>` : ''}<button type="button" class="a-btn ghost g-sh2">I said it</button></div>
        <p class="g-heard g-shout"></p></div></div>`;
    // slow, then normal speed; the follow-up is dropped if the learner has moved to another card meanwhile
    const tok = PAGE_TOK;
    (async () => { await say(c.bn, { slow: true }); await sleep(350); if (alive(rt) && tok === PAGE_TOK) say(c.bn); })();
    const out = S.querySelector('.g-shout');
    S.querySelector('.g-sh2').onclick = () => { said = true; out.textContent = 'Great. Saying it out loud makes it stick.'; };
    bindMic(S.querySelector('.g-shmic'), out, txt => { const sc = sayScore(txt, c); if (sc >= NEAR) said = true; return sc >= SAY_OK ? 'Got it!' : nearWord(sc) + '. ' + pronTip(txt, c) + ' Once more?'; });
  } else if (pg.type === 'check') {
    const pool = pg.pool.map(clean).filter(c => c && c.ro && !isBlanky(c)), from = pg.from.map(clean).filter(c => c && c.ro && !isBlanky(c));
    const c = pick(from.length ? from : pool), ear = pg.ask === 'ear';
    const same = (a, b) => ear ? enKey(a.en) === enKey(b.en) : a.ro === b.ro;
    // options of a similar length, so "father" is not offered next to a whole sentence
    const gap = x => Math.abs(tokens(ear ? shortEn(x.en) : x.ro).length - tokens(ear ? shortEn(c.en) : c.ro).length);
    const opts = shuffle([c].concat(shuffle(pool.filter(x => x.id !== c.id && !same(x, c))).sort((a, b) => gap(a) - gap(b)).filter((x, j, a) => a.findIndex(y => same(x, y)) === j).slice(0, 2)));
    S.innerHTML = `<div class="g-q g-lcard">${head}<h2 class="g-prompt">${ear ? 'Which one do you hear?' : `How do you say “${esc(shortEn(c.en))}”${/[?!]$/.test(shortEn(c.en)) ? '' : '?'}`}</h2>
      ${ear ? `<div class="g-listen"><button type="button" class="g-bigsay" aria-label="Play again">${SPK}</button><button type="button" class="g-slowsay" aria-label="Play slowly">${SNAIL}</button></div>` : ''}
      <div class="g-opts two">${opts.map((o, j) => `<button type="button" class="g-opt" data-j="${j}"><span class="g-k">${j + 1}</span><span>${ear ? esc(shortEn(o.en)) : romOpt(o)}</span></button>`).join('')}</div>
      <p class="g-heard g-ckout" role="status" aria-live="polite">You just met ${pool.length > 3 ? 'these words' : 'these'}. Try to remember.</p></div>`;
    if (ear) { S.querySelector('.g-bigsay').onclick = () => say(c.bn); S.querySelector('.g-slowsay').onclick = () => say(c.bn, { slow: true }); say(c.bn); }
    const out = S.querySelector('.g-ckout'), btns = [...S.querySelectorAll('.g-opt')];
    // a miss is not the end: it says what was picked, plays the word again and the learner tries once more
    btns.forEach(b => b.onclick = () => {
      const o = opts[+b.dataset.j];
      if (o === c) { btns.forEach(x => { x.disabled = true; }); b.classList.add('ok'); out.innerHTML = `<b>Yes!</b> ${esc(c.ro)} = ${esc(shortEn(c.en))}`; say(c.bn); return; }
      b.disabled = true; b.classList.add('bad'); const nx = btns.find(x => !x.disabled); if (nx && document.activeElement === b) nx.focus();
      out.textContent = `Not that one: ${o.ro} = ${endDot(shortEn(o.en))} Try again.`; if (ear) say(c.bn);
    });
  } else if (pg.type === 'grammar') {
    // "ami + bhalo = I (am) fine": chips for the parts, the meaning on its own line under them
    const pm = String(pg.pattern || '').split(/\s+=\s+/); const gloss = pm.length === 2 && !/→/.test(pg.pattern) ? pm[1] : '';
    const chunks = (gloss ? pm[0] : String(pg.pattern || '')).split(/\s*\+\s*/).filter(Boolean);
    const cols = ['var(--green)', 'var(--gold)'];
    S.innerHTML = `<div class="g-q g-lcard">${head}<h2 class="g-prompt">${esc(pg.title || '')}</h2><p class="g-ltext">${esc(pg.text || '')}</p>
      ${chunks.length ? `<div class="g-pat">${chunks.map((c, k) => `<span style="--c:${cols[k % cols.length]}">${esc(c)}</span>`).join('<i>+</i>')}</div>${gloss ? `<p class="g-patgl">= ${esc(gloss)}</p>` : ''}` : ''}
      <div class="g-exs">${(pg.examples || []).map(x => `<div class="g-ex">${spk(x.bn || x.ro, spkO(x))}<div>${lineHtml(x)}</div></div>`).join('')}</div></div>`;
  } else if (pg.type === 'compare') {
    S.innerHTML = `<div class="g-q g-lcard">${head}<h2 class="g-prompt">${esc(pg.title || '')}</h2>
      <div class="g-cmp">${(pg.rows || []).map(r => `<div class="g-cmpr"><div class="g-cmpc">${r.a ? `${spk(r.a.bn || r.a.ro, spkO(r.a))}<div>${lineHtml(r.a)}</div>` : ''}</div><div class="g-cmpc">${r.b ? `${spk(r.b.bn || r.b.ro, spkO(r.b))}<div>${lineHtml(r.b)}</div>` : ''}</div>${r.note ? `<p class="g-cmpn">${esc(r.note)}</p>` : ''}</div>`).join('')}</div></div>`;
  } else if (pg.type === 'dialogue') {
    const lines = pg.lines || [];
    S.innerHTML = `<div class="g-q g-lcard">${head}<h2 class="g-prompt">${esc(pg.title || 'Listen to the conversation')}</h2>
      <div class="g-row" style="justify-content:flex-start;margin-top:0"><button type="button" class="a-btn small g-playall">Play all</button><button type="button" class="a-btn small ghost g-nextline">Show next line</button></div>
      <div class="g-dlg">${lines.map((l, k) => `<div class="g-dl${l.who === 'you' ? ' me' : ''}" data-k="${k}" hidden><span class="g-dav">${avatarSvg(l.who)}</span><div class="g-dbub"><small>${esc(l.who === 'you' ? 'You' : custName(l.who))}</small>${lineHtml(l)}</div>${spk(l.bn || l.ro, spkO(l))}</div>`).join('')}</div></div>`;
    let shown = 0;
    const nextBtn = S.querySelector('.g-nextline');
    const show = async k => { if (ptok !== PAGE_TOK) return; const d = S.querySelector(`.g-dl[data-k="${k}"]`); if (!d) return; d.hidden = false; d.classList.add('g-q'); shown = Math.max(shown, k + 1); if (shown >= lines.length && nextBtn) { nextBtn.hidden = true; nextBtn.style.display = 'none'; } try { d.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); } catch (e) {} await say(lines[k].bn || lines[k].ro); };
    S.querySelector('.g-nextline').onclick = () => { if (shown < lines.length) show(shown); };
    rt.beforeNext = () => { if (ptok !== PAGE_TOK || shown >= lines.length) return false; stopAudio(); show(shown); return true; };
    let playing = false;
    // stops when the learner leaves this card (navFoot bumps PAGE_TOK)
    const ptok = PAGE_TOK;
    S.querySelector('.g-playall').onclick = async () => { if (playing) return; playing = true; for (let k = 0; k < lines.length && alive(rt) && ptok === PAGE_TOK; k++) { await show(k); if (ptok !== PAGE_TOK) break; await sleep(500); } playing = false; };
    if (lines.length) show(0);
  } else if (pg.type === 'tip') {
    S.innerHTML = `<div class="g-q g-lcard">${head}<div class="g-lintro"><div class="g-chr">${charSvg('didi', 'think')}</div><div class="g-bubble g-big1">${pg.title ? `<b style="display:block;font-family:var(--head);font-size:19px;margin-bottom:4px">${esc(pg.title)}</b>` : ''}${esc(pg.text || '')}</div></div>${(pg.examples || []).length ? `<div class="g-exs" style="display:grid;gap:8px;margin-top:12px">${pg.examples.map(e => `<div class="g-ex">${spk(e.bn || e.ro, spkO(e))}<div>${lineHtml(e)}</div></div>`).join('')}</div>` : ''}</div>`;
  } else if (pg.type === 'try') {
    const canL = !!App().canListen && typeof App().listen === 'function';
    const ans = pg.answer || {};
    S.innerHTML = `<div class="g-q g-lcard g-center">${head}<h2 class="g-prompt">${esc(pg.prompt || 'Say it in Bangla')}</h2>
      <p class="g-sub">Say it out loud${canL ? ' with the mic' : ''}, or type it in romanized Bangla.</p>
      ${canL ? `<button type="button" class="g-mic g-trymic" aria-label="Tap and speak">${I.mic}</button>` : ''}
      <div class="g-tryrow"><input class="g-in" type="text" aria-label="Your answer, in romanized Bangla" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type it in romanized Bangla"><button type="button" class="a-btn g-check">Check</button></div>
      <p class="g-heard g-tryout"></p><p class="g-vh g-trylive" role="status" aria-live="polite"></p><div class="g-tryans" hidden></div>
      <button type="button" class="g-skip g-show">Show me the answer</button></div>`;
    const inp = S.querySelector('.g-in'), out = S.querySelector('.g-tryout'), box = S.querySelector('.g-tryans');
    const showBtn = S.querySelector('.g-show');
    /* ok: 'yes' | 'close' | 'no' | null (just shown) */
    const reveal = ok => {
      box.hidden = false; showBtn.hidden = true; showBtn.style.display = 'none';
      box.className = 'g-tryans ' + (ok === 'yes' ? 'ok' : ok ? 'bad' : '');
      const lead = ok === 'yes' ? 'Yes! That’s it.' : ok === 'close' ? 'Close. Here’s how to say it:' : ok === 'no' ? 'Not quite. Here’s how to say it:' : 'Here’s how to say it:';
      // accepted, but the lesson's point was missed (valo for bhalo, bil for bilTa): one gentle note
      let gentle = '';
      if (ok === 'yes' && typed && String(typed).toLowerCase().replace(/[^a-z]/g, '') !== String(ans.ro || '').toLowerCase().replace(/[^a-z]/g, '')) { try { gentle = (App().lenientNote && App().lenientNote(ans.ro, typed, false)) || (typedSpoken && App().soundHint ? App().soundHint(ans.ro, typed) : ''); } catch (e) {} }
      // say what was missing ("ami bhalo" is fine, but it didn't ask back: apni?)
      let left = '';
      if (ok === 'close' && typed) {
        const has = String(typed).split(/\s+/).map(soundKey).filter(Boolean);
        const miss = tokens(ans.ro).filter(w => { const k = soundKey(w); return k && !has.some(h => h === k || 1 - lev(h, k) / Math.max(h.length, k.length) >= .6); });
        if (miss.length && miss.length < tokens(ans.ro).length) left = `Listen for what was missing: ${miss.map(w => w.replace(/[.,!]+$/, '')).join(' … ')}`;
      }
      if (ok && ok !== 'yes') { inp.value = ''; inp.placeholder = 'Now you: once more'; }
      box.innerHTML = `<b>${lead}</b><div class="g-ex" style="justify-content:center">${spk(ans.bn || ans.ro, spkO(ans))}<div>${lineHtml(ans)}</div></div>${left ? `<p class="g-note g-left" style="margin:6px 0 0">${esc(left)}</p>` : ''}${gentle ? `<p class="g-note g-gentle" style="margin:6px 0 0">${esc(gentle)}</p>` : ''}`;
      const lv = S.querySelector('.g-trylive'); if (lv) lv.textContent = `${lead} ${ans.ro || ''}${ans.en ? ', ' + ans.en : ''}`;
      say(ans.bn || ans.ro, spkO(ans)); if (ok === 'yes') said = true;
    };
    const grade3 = v => {
      if (fuzzyOk(v, ans, pg.accept)) return 'yes';
      const a = normRo(v); if (!a) return 'no';
      const best = [ans.ro, ans.bn].concat(pg.accept || []).filter(Boolean).map(normRo).filter(Boolean)
        .reduce((m, t) => Math.max(m, 1 - lev(a, t) / Math.max(a.length, t.length)), 0);
      return best >= NEAR ? 'close' : 'no';
    };
    let typed = '', typedSpoken = false;
    const check = (v, spoken) => {
      if (!v) { out.textContent = 'Type your answer first, or tap “Show me the answer”.'; inp.focus(); return; }
      typed = v; typedSpoken = !!spoken;
      out.textContent = spoken ? `You said: “${v}”` : `You wrote: “${v}”`;
      reveal(grade3(v));
    };
    S.querySelector('.g-check').onclick = () => check(inp.value.trim());
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); check(inp.value.trim()); } });
    showBtn.onclick = () => reveal(null);
    bindMic(S.querySelector('.g-trymic'), out, txt => { inp.value = txt; check(txt, true); return ''; });
  } else if (pg.type === 'culture') {
    const src = (pg.sources || []).filter(x => x && x.name);
    S.innerHTML = `<div class="g-q g-lcard g-cult">${head}<div class="g-culthd"><span class="g-cultm" aria-hidden="true">${CULT_MOTIF}</span><h2 class="g-prompt">${esc(pg.title || 'Did you know?')}</h2></div>
      <p class="g-ltext">${esc(pg.text || '')}</p>
      ${src.length ? `<p class="g-cultsrc">Source${src.length > 1 ? 's' : ''}: ${src.map(x => safeUrl(x.url) ? `<a href="${esc(safeUrl(x.url))}" target="_blank" rel="noopener">${esc(x.name)}</a>` : esc(x.name)).join(' · ')}</p>` : ''}</div>`;
  } else {
    S.innerHTML = `<div class="g-q g-lcard">${head}<p class="g-ltext">${esc(pg.text || '')}</p></div>`;
  }
  // first page: the lesson's illustrated title card, above the lesson title
  if (i === 0) {
    const L = lessonFor(ep); let card = '';
    try { if (window.Art && typeof Art.lessonCard === 'function') card = Art.lessonCard(ep.day) || ''; } catch (e) { card = ''; }
    const q = S.querySelector('.g-q');
    if (q) q.insertAdjacentHTML('afterbegin', `${card ? `<div class="g-lbanner">${card}</div>` : ''}<h2 class="g-ltitle">${esc(L.title || ep.title || '')}</h2>`);
  }
  const nav = await navFoot(i, n, i === n - 1 ? 'Finish lesson' : 'Next');
  return { nav, said };
}
function bindMic(mic, out, onText) {
  if (!mic) return;
  const rt = RT; let h = null, txt = '';
  mic.onclick = () => {
    if (h) { try { h.stop(); } catch (e) {} return; }
    txt = '';
    try {
      h = App().listen({
        onPartial: t => { out.textContent = '… ' + ((t && t.text) || t || ''); },
        onFinal: t => { txt = (txt + ' ' + ((t && t.text) || t || '')).trim(); },
        onEnd: why => { h = null; mic.classList.remove('on'); if (rt && rt.closed) return; if (why === 'cancelled') { out.textContent = ''; return; } if (!txt) { out.textContent = 'I didn’t catch that. Tap and try again.'; return; } const m = onText(txt); if (m !== '') out.textContent = `Heard “${txt}”. ${m || ''}`; }
      });
    } catch (e) { h = null; }
    if (h) mic.classList.add('on'); else out.textContent = 'The mic isn’t available here. Say it aloud instead.';
  };
}

/* compact word list: romanized, English, a speaker per word (named for screen readers) */
function wordList(cs) {
  return `<ul class="g-wl">${cs.map(c => `<li><span class="g-wlt"><b class="g-wlro">${esc(c.ro)}</b>${scriptSub(c.bn)}<span class="g-wlen">${esc(shortEn(c.en))}</span></span>${spk(c.bn || c.ro, { ro: c.ro }).replace(/aria-label="[^"]*"/, `aria-label="Hear ${esc(c.ro)}"`)}</li>`).join('')}</ul>`;
}
/* ---------- practice ---------- */
async function runPractice(ep) {
  const rt = openPanel('Practice');
  let items = todaysItems(ep).filter(Boolean);
  if (ep.boss) items = shuffle(items);
  const maxQ = ep.boss ? 12 : 10;
  let qs = plan(items, GAME_TYPES, maxQ).slice(0, maxQ);
  // small lessons (day 1 has 6 words) give too few questions: practise each word again in a different game
  for (let g = 0; g < 3 && qs.length < 8 && items.length; g++) {
    const more = plan(shuffle(items), shuffle(GAME_TYPES.filter(t => t !== 'match')), maxQ - qs.length);
    if (!more.length) break;
    qs = qs.concat(more).slice(0, maxQ);
  }
  // preview: today's words and the kinds of game coming, so the screen above Start is useful
  const seenW = new Set(); const words = items.map(clean).filter(c => c && c.ro && !isBlanky(c) && !seenW.has(c.id) && seenW.add(c.id));
  // every game is listed (with how many of each), so the list adds up to the count above it
  const kc = {}; qs.forEach(q => { const k = KIND[q.type] || 'Quick game'; kc[k] = (kc[k] || 0) + 1; });
  const kinds = Object.keys(kc);
  const shown = words.slice(0, 8);
  rt.stage.innerHTML = `<div class="g-q g-prep"><h2 class="g-prompt">Practice</h2><p class="g-sub">${qs.length} quick games on ${ep.boss ? 'this week’s words' : 'today’s lesson'}.</p>
    ${shown.length ? `<h3 class="g-wlh">${ep.boss ? 'Words from this week' : 'Today’s words'}</h3>${wordList(shown)}${words.length > shown.length ? `<p class="g-note">and ${words.length - shown.length} more</p>` : ''}` : ''}
    ${kinds.length ? `<h3 class="g-wlh">Games coming up</h3><ul class="g-kinds">${kinds.map(k => `<li class="g-chip" data-n="${kc[k]}">${esc(k)}${kc[k] > 1 ? ' ×' + kc[k] : ''}</li>`).join('')}</ul>` : ''}</div>`;
  await setFoot('', `<div><b style="color:var(--ink)">Ready?</b><span class="g-en">Sound on. Tap Start.</span></div>`, 'Start');
  if (!alive(rt)) return;
  const res = await runQs(rt.stage, qs, (k, n) => setProg(k / Math.max(1, n)));
  if (!alive(rt)) return;
  const ok = res.filter(r => r.ok).length;
  const st = dayState(ep); st.practice = true; st.practiceOk = ok; st.answers = (st.answers || 0) + res.length; saveDay(ep, st);
  // results: list the missed words (with a way to practise just those), or a short well-done line
  const byId = {}; qs.forEach(q => (q.items || []).forEach(c => { if (c && c.id) byId[c.id] = c; }));
  const missOf = r => [...new Set(r.filter(x => !x.ok).map(x => x.id))].map(id => byId[id]).filter(c => c && c.ro);
  let missed = missOf(res), round = 0;
  // missed words come round once more straight away, in another game: nobody has to ask for it
  if (missed.length) {
    const back = missed.slice(0, 5);
    rt.stage.innerHTML = `<div class="g-q g-prep"><h2 class="g-prompt">One more go</h2><p class="g-sub">${back.length === 1 ? 'This word' : `These ${back.length} words`} slipped. Listen, then try again.</p>${wordList(back)}</div>`;
    await setFoot('', `<div><b style="color:var(--ink)">${ok} of ${res.length} right so far</b><span class="g-en">A short second round.</span></div>`, 'Try again');
    if (!alive(rt)) return;
    const was = {}; qs.forEach(q => (q.items || []).forEach(c => { if (q.type !== 'match') was[c.id] = q.type; }));
    const types = shuffle(['listen_pick', 'meaning_pick', 'build', 'scene_pick']); // no recall yet: these words just slipped
    const rq = back.map((c, k) => ({ type: fits('number', c) ? 'number' : types.slice(k % 4).concat(types).find(t => t !== was[c.id] && fits(t, c)) || 'listen_pick', items: [c] }));
    const r2 = await runQs(rt.stage, rq, (k, n) => setProg(k / Math.max(1, n)));
    if (!alive(rt)) return;
    const still = new Set(r2.filter(x => !x.ok).map(x => x.id));
    missed = missed.filter(c => still.has(c.id) || !back.includes(c)); round = 1;
  }
  for (;;) {
    // the burst would draw over the missed-words list: only a clean sweep (or all fixed) gets it
    if (!missed.length) { try { App().celebrate && App().celebrate(); } catch (e) {} }
    const body = missed.length
      ? `<h3 class="g-wlh">${round ? 'Still tricky' : 'Words to look at again'}</h3>${wordList(missed)}<button type="button" class="a-btn ghost g-again">Practise these again</button><p class="g-sub">They also come back in review. Next, ${esc(custName(ep.customer))} is at the stall.</p>`
      : `<p class="g-sub">${round ? 'All fixed. ' : 'Clean sweep: every word right. '}Now ${esc(custName(ep.customer))} is at the stall.</p>`;
    const again = await new Promise(done => {
      stepDone(rt, ep, 'practice', `<h2 class="g-prompt">${ok} of ${res.length} right${round ? ' first time' : ''}</h2>${body}`).then(() => done(false));
      const ab = rt.stage.querySelector('.g-again'); if (ab) ab.onclick = () => done(true);
    });
    if (!alive(rt)) return;
    if (!again) break;
    hideFoot(); afterNav(); round++;
    const rq = plan(shuffle(missed.map(c => c.raw || c)), GAME_TYPES.filter(t => t !== 'match'), missed.length);
    const r2 = await runQs(rt.stage, rq, (k, n) => setProg(k / Math.max(1, n)));
    if (!alive(rt)) return;
    rq.forEach(q => (q.items || []).forEach(c => { if (c && c.id) byId[c.id] = c; }));
    missed = missOf(r2);
  }
  chain(ep, 'practice');
}

/* ---------- story: customer arrives, dialogue as animated scenes, then serve ---------- */
function storyLines(ep) {
  const l = lessonFor(ep);
  const d = l.cards.find(c => c.type === 'dialogue' && (c.lines || []).length);
  const lines = d ? d.lines.slice() : [];
  if (!lines.length && ep.greeting && ep.greeting.bn) lines.push(Object.assign({ who: ep.customer }, ep.greeting));
  return lines;
}
function lineScene(line, ep, cast) {
  const its = todaysItems(ep).map(clean).filter(c => c && c.ro && !isBlanky(c));
  // whole words only: "na" must not match inside "nam"
  const wn = t => ' ' + String(t || '').toLowerCase().replace(/[^a-zãẽĩõũæ\u0980-\u09ff]+/gi, ' ').trim() + ' ';
  const lro = wn(line.ro);
  let best = null;
  its.forEach(c => { const r = wn(c.ro); if (r.trim().length > 1 && lro.includes(r) && (!best || r.length > wn(best.ro).length)) best = c; });
  // a mother, a father or a child is the person talked about, not the one talking: that picture keeps its own people
  if (best) return { svg: sceneSvg(best, /^(child|mother|father)$/.test(sceneKey(best)) ? {} : { cast }), c: best };
  if (!hasArt()) return { svg: '', c: null };
  try { return { svg: Art.scene(Art.sceneFor({ en: line.en || '', bn: line.bn || '' }), { cast }), c: null }; } catch (e) { return { svg: '', c: null }; }
}
/* who the picture shows: [the line's speaker, the other party in the conversation]. "you" (the learner) is always
   drawn as the same figure across the whole story (one cast member who is not in today's dialogue). */
function learnerFig(lines, ep) {
  const inDlg = new Set(lines.map(x => x.who || ep.customer).concat([ep.customer]));
  return ['tourist', 'rina', 'tuhin'].find(x => !inDlg.has(x)) || 'tourist';
}
function lineCast(lines, who, ep) {
  const me = learnerFig(lines, ep), as = w => w === 'you' ? me : w;
  const others = [...new Set(lines.map(x => x.who || ep.customer))].filter(w => w !== 'you' && w !== who);
  const other = others[0] || (who === 'you' ? ep.customer : 'you');
  return [as(who), as(other)];
}
async function runStory(ep) {
  const rt = openPanel('Story');
  const st = dayState(ep);
  const lamps = lampCount();
  // 1. arrival
  setProg(.05);
  rt.stage.innerHTML = `<div class="g-q g-story"><div class="g-sceneq g-stallq">${stallSvg({ time: ep.time || 'morning', lamps, customer: ep.customer, state: 'arrive', steam: true })}</div>
    <p class="g-kind">Day ${ep.day} · ${esc(ep.title)}</p><p class="g-storytx">${esc(ep.intro || '')}</p></div>`;
  await setFoot('', `<div><b style="color:var(--ink)">${esc(capName(ep.customer))} is coming to the stall</b><span class="g-en">Watch and listen.</span></div>`, 'Watch the scene');
  if (!alive(rt)) return;
  // 2. dialogue scenes
  const lines = storyLines(ep);
  for (let k = 0; k < lines.length; k++) {
    if (!alive(rt)) return;
    setProg(.1 + .5 * k / Math.max(1, lines.length));
    const l = lines[k]; const who = l.who || ep.customer; const sc = lineScene(l, ep, lineCast(lines, who, ep));
    rt.stage.innerHTML = `<div class="g-q g-story">
      ${sc.svg ? `<div class="g-sceneq">${sc.svg}</div>` : ''}
      <div class="g-cust${who === 'you' ? ' me' : ''}"><div class="g-chr">${who === 'you' ? `<span class="g-you big">You</span>` : charSvg(who, 'talk')}</div>
        <div class="g-bubble"><b style="font-family:var(--head)">${esc(who === 'you' ? 'You' : capName(who))}</b>
          ${who === 'you' ? `<div class="g-recl"><div class="g-en">You want to say:</div><p class="g-recen">${esc(l.en || '')}</p></div>` : ''}<div class="g-storyl"${who === 'you' ? ' hidden' : ''}><div style="display:flex;gap:8px;align-items:center;justify-content:space-between"><div>${lineHtml(l)}</div>${spk(l.bn || l.ro, spkO(l, ep.customer))}</div>
          ${sc.c && normRo(sc.c.ro) !== normRo(l.ro) ? `<p class="g-note" style="text-align:left;margin-top:6px">Key words: <b>${esc(sc.c.ro)}</b> = ${esc(shortEn(sc.c.en))}</p>` : ''}</div></div></div>
      <div class="g-dots">${lines.map((_, j) => `<i class="${j <= k ? 'on' : ''}"></i>`).join('')}</div></div>`;
    if (who === 'you') {
      await setFoot('', '<div><b style="color:var(--ink)">Your line: say it from memory</b><span class="g-en">You met it in the lesson. Try it out loud, then check.</span></div>', 'Show my line');
      if (!alive(rt)) return;
      rt.stage.querySelector('.g-recl').hidden = true; rt.stage.querySelector('.g-storyl').hidden = false;
    }
    say(l.bn || l.ro, spkO(l, ep.customer));
    await setFoot('', `<div><b style="color:var(--ink)">${who === 'you' ? 'Did you get it? Say it once more' : `Line ${k + 1} of ${lines.length}`}</b><span class="g-en">${who === 'you' ? 'Listen, then copy it. You’ll need it in a moment.' : 'Tap the speaker to hear it again.'}</span></div>`, k + 1 < lines.length ? 'Next line' : 'Now you serve');
  }
  if (!alive(rt)) return;
  // 3. serve
  await runServe(rt, ep, st);
  if (!alive(rt)) return;
  setProg(1);
  chain(ep, 'story');
}
/* the conversation with the customer. visit: a friend coming back after day 30, with no day's progress to save */
async function runServe(rt, ep, st, visit) {
  const saveSt = () => { if (!visit) saveDay(ep, st); };
  setProg(visit ? .1 : .7); setTitle(ep.boss && !visit ? 'Boss' : 'Serve');
  const g = ep.greeting || {};
  rt.stage.innerHTML = `<div class="g-q g-serve">
    <p class="g-kind">${visit ? 'A friend is back' : ep.boss ? 'Boss challenge' : 'Serve the customer'}</p>
    <div class="g-cust"><div class="g-chr">${charSvg(ep.customer, 'talk')}</div>
      <div class="g-bubble"><b style="font-family:var(--head)">${esc(capName(ep.customer))}</b>
        ${g.ro || g.bn ? `<div style="display:flex;gap:8px;align-items:center;justify-content:space-between"><div>${lineHtml(g)}</div>${spk(g.bn || g.ro, spkO(g))}</div>` : ''}</div></div>
    <div class="g-mission">${I.flag}<div><b style="font-family:var(--head);font-size:18px">Your mission</b><div class="g-mtext">${esc(ep.mission || 'Serve the customer in Bangla.')}</div>${ep.boss ? '<div class="g-en">English stays hidden until you tap “Show English”. You can do it.</div>' : '<div class="g-en">Speak or type in romanized Bangla. Didi will help if you get stuck.</div>'}</div></div>
    <div class="g-chatbox"></div>
    <div class="g-center"><button type="button" class="g-skip">${visit ? 'Not today' : 'Skip the conversation for today'}</button></div></div>`;
  const box = rt.stage.querySelector('.g-chatbox');
  await new Promise(res => {
    let fired = false;
    const goal = sum => {
      if (fired || !alive(rt)) return; fired = true;
      const sk = rt.stage.querySelector('.g-skip'); if (sk) { sk.hidden = true; if (sk.parentNode) sk.parentNode.hidden = true; }
      st.story = true; st.served = true; saveSt();
      { const cf = visit ? '' : cultureFact(ep, 'story'); const sv = rt.stage.querySelector('.g-serve'); if (cf && sv) sv.insertAdjacentHTML('beforeend', cf); }
      try { App().celebrate && App().celebrate(); } catch (e) {}
      // one "Mission complete!" (in the footer), not a second banner above it
      setFoot('ok', `<div><b>Mission complete!</b><span class="g-en">You served ${ep.queue ? `${ep.queue.length + 1} customers in a row` : esc(custName(ep.customer))} in Bangla.${typeof sum === 'string' && sum ? ' ' + esc(sum) : ''}${visit ? ' Someone else comes by tomorrow.' : ' Next: light the lamps.'}</span></div>`, visit ? 'Back to the stall' : 'Next: Light the lamps').then(res);
    };
    const live = !!(window.claude && typeof window.claude.use === 'function');
    // live or offline, the conversation below opens with the customer's own greeting: don't greet twice
    rt.stage.querySelector('.g-serve').classList.add('g-solo');
    if (!live && scriptedServe(box, ep, rt, goal, visit)) {
      // offline: the dialogue log below carries the conversation, so drop the duplicate greeting bubble and the "Didi will help" line
      const tb = rt.stage.querySelector('.g-cust .g-bubble'); if (tb) tb.hidden = true;
      const me = rt.stage.querySelector('.g-mission .g-en'); if (me && !ep.boss) me.textContent = `Type${canListen() ? ' or say' : ''} your reply in romanized Bangla${ep.day >= 8 || visit ? '. Stuck? Tap “Hint” or “Show choices”.' : ', or pick one.'}`;
      // the mission line describes what this scripted conversation actually asks of you
      const mt = rt.stage.querySelector('.g-mtext'); if (mt) mt.textContent = scriptedMission(ep);
      rt.stage.querySelector('.g-skip').onclick = () => { if (fired) return; fired = true; st.story = true; st.served = false; saveSt(); res(); }; return; }
    try {
      if (App().mountChat) App().mountChat(box, { mode: ep.boss ? 'boss' : 'stall', episode: ep, compact: true, onGoal: goal });
      else box.innerHTML = '<p class="g-sub" style="padding:14px">The conversation partner is not available here. You can skip for today.</p>';
    } catch (e) { box.innerHTML = '<p class="g-sub" style="padding:14px">The conversation partner could not start. You can skip for today.</p>'; }
    rt.stage.querySelector('.g-skip').onclick = () => { if (fired) return; fired = true; st.story = true; st.served = false; saveSt(); res(); };
  });
}

/* after day 30 one customer comes back each day, all 30 days in turn, and the choices stay hidden: recall, not reading */
const VISIT_KEY = 'g2-visit';
function visitEp() {
  const eps = window.EPISODES || []; if (!eps.length) return null;
  const d = new Date(), n = Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5);
  return eps[(n * 7) % eps.length]; // steps of 7: two visits in a row never come from the same week
}
function visitHtml() {
  const ep = visitEp(); if (!ep) return '';
  const done = visitDone();
  return `<div class="g-visit">${avatarSvg(ep.customer)}<div><b>${esc(capName(ep.customer))} ${done ? 'came by today' : 'is at the stall'}</b><small>${done ? 'You served this one. Someone else comes by tomorrow.' : `“${esc(ep.title)}”, this time from memory`}</small></div>${done ? '' : `<button type="button" class="a-btn g-tovisit">Serve ${esc(custName(ep.customer))}</button>`}</div>`;
}
const visitDone = () => LS.get(VISIT_KEY, '') === todayStr();
async function runVisit() {
  const ep = visitEp(); if (!ep) return;
  const rt = openPanel('Serve'), st = dayDefault();
  await runServe(rt, ep, st, true);
  if (!alive(rt)) return;
  if (st.served) { LS.set(VISIT_KEY, todayStr()); try { App().markPlayed && App().markPlayed(); } catch (e) {} }
  closePanel();
}

function canListen() { try { return !!App().canListen && typeof App().listen === 'function'; } catch (e) { return false; } }
/* the mission text: one source (App.offline.mission), the same on the Didi tab, in the chat and here */
function scriptedMission(ep) {
  try { const O = App().offline; if (O && O.mission) { const m = O.mission(ep); if (m) return m; } } catch (e) {}
  return ep.mission || `Talk with ${custName(ep.customer)} in Bangla.`;
}
/* offline serve: when Claude can't reply (outside claude.ai), the shared offline engine (App.offline) plays today's
   conversation. Type (or say) a reply, or pick one; whatever was taught is understood. */
function scriptedServe(box, ep, rt, goal, visit) {
  const OFF = App().offline;
  if (!OFF || typeof OFF.session !== 'function') return false;
  let E; try { E = OFF.session({ mode: 'serve', episode: ep, up: Math.max(ep.day, OFF.reachedDay ? OFF.reachedDay() : 1), noHints: !!ep.boss }); } catch (e) { console.error(e); return false; }
  if (!E || E.empty) return false;
  const up = E.script.up || ep.day;
  // wrong options come only from days the learner has reached (no "chhoy" on day 2)
  const met = []; (window.EPISODES || []).filter(e => e.day <= ep.day).forEach(e => { try { todaysItems(e).forEach(x => met.push(x)); } catch (err) {} });
  const pool = met.map(clean).filter(c => c && c.ro && !isBlanky(c)).map(c => ({ ro: c.ro, bn: c.bn, en: shortEn(c.en) }));
  box.innerHTML = `<div class="g-card g-scripted"><div class="g-slog"></div><div class="g-sq"></div><p class="g-vh g-slive" role="status" aria-live="polite"></p></div>`;
  const log = box.querySelector('.g-slog'), q = box.querySelector('.g-sq'), live = box.querySelector('.g-slive');
  const hard = (ep.day || 1) >= 8 || !!ep.boss || !!visit;
  const canL = canListen();
  const total = E.steps.filter(x => x.you).length;
  const bossLine = l => lineHtml(Object.assign({}, l, { en: '' })).replace(/<div class="g-en"><\/div>$/, '') + `<button type="button" class="g-hintb g-showen">Show English</button><div class="g-en" hidden>${esc(l.en)}</div>`;
  log.addEventListener('click', e => { const b = e.target.closest('.g-showen'); if (!b) return; E.hint(); b.hidden = true; const t = b.nextElementSibling; t.hidden = false; t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); });
  const bubble = (l, me) => `<div class="g-dl${me ? ' me' : ''}"><span class="g-dav">${avatarSvg(me ? 'you' : (l.who || ep.customer))}</span><div class="g-dbub"><small>${esc(me ? 'You' : capName(l.who || ep.customer))}</small>${ep.boss && !me && l.en ? bossLine(l) : lineHtml(l)}</div>${l.bn ? spk(l.bn, (me ? spkO({ ro: l.ro }) : spkO(l, ep.customer))) : ''}</div>`;
  let busy = false, lockUntil = 0, finished = false;
  const scrollEnd = el => { try { el.scrollIntoView({ block: 'end', behavior: reduced() ? 'auto' : 'smooth' }); } catch (e) {} };
  /* the other person's lines: each shown, then spoken in that person's voice, so text and audio match */
  async function playLines(lines) {
    for (const l of lines) {
      if (!alive(rt)) return;
      log.insertAdjacentHTML('beforeend', bubble(l, false));
      live.textContent = custName(l.who || ep.customer) + ': ' + (l.ro || '');
      if (l.bn) await say(l.bn, spkO(l, ep.customer));
    }
  }
  const intentsOf = t => { try { return OFF.recognise(t, up).map(x => x.intent).filter(Boolean); } catch (e) { return []; } };
  function why(text) {
    let w = q.querySelector('.g-why'); if (!w) { q.insertAdjacentHTML('beforeend', '<p class="g-sub g-why" role="status" style="margin:10px 0 0"></p>'); w = q.querySelector('.g-why'); }
    w.textContent = text; try { w.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' }); } catch (e) {}
  }
  async function answer(text, spoken, btn) {
    if (busy || finished || Date.now() < lockUntil || !alive(rt)) return;
    text = String(text || '').trim(); if (!text) { why('Type your reply first, or pick one below.'); return; }
    busy = true;
    const s = E.current(); const r = E.reply(text, !!btn && !btn._line.ok);
    if (r.st === 'ok') {
      lockUntil = Date.now() + 400;
      q.querySelectorAll('.g-opt, .g-styped input, .g-styped button, .g-hintb').forEach(x => { x.disabled = true; });
      if (btn) { btn.classList.add('ok'); btn.insertAdjacentHTML('beforeend', vh(' (correct, your answer)')); }
      const mine = btn ? btn._line : (s && E.state.said.length && !/\.\.\.|…/.test(E.state.said[E.state.said.length - 1].ro) && OFF.lz(E.state.said[E.state.said.length - 1].ro) === OFF.lz(text) ? E.state.said[E.state.said.length - 1] : { ro: text, bn: '', en: r.heard.join('; ') });
      const tl = q.querySelector('.g-kind'); if (tl && (document.activeElement === btn || document.activeElement === document.body)) { tl.setAttribute('tabindex', '-1'); tl.focus({ preventScroll: true }); }
      if (btn && mine.bn) await say(mine.bn); else await sleep(150);
      if (!alive(rt)) return;
      log.insertAdjacentHTML('beforeend', bubble(mine, true) + (r.nudge ? `<p class="g-note g-nudge">${esc(r.nudge)}</p>` : ''));
      await sleep(250);
      await playLines(r.lines);
      busy = false;
      if (!alive(rt)) return;
      if (r.done || E.done) return end();
      turn(r.tip);
      return;
    }
    // every real Bangla line the learner says stays in the transcript, even when the turn isn't finished yet
    if (!btn && (r.st === 'part' || r.st === 'repair' || r.st === 'other')) log.insertAdjacentHTML('beforeend', bubble({ ro: text, bn: '', en: r.heard.join('; ') }, true));
    if (r.st === 'repair') {
      // "abar bolben?" / "ekTu aste": the line again (slowly for aste) with its English; no step, not wrong
      why(r.tip || '');
      for (const l of r.lines || []) { if (!alive(rt)) break; if (l.bn) await say(l.bn, Object.assign({}, spkO(l, ep.customer), { slow: !!r.slow })); }
      busy = false; return;
    }
    if (r.st === 'english') {
      busy = false;
      why(r.tip || '');
      const w = q.querySelector('.g-why'); const ln = r.say || {};
      if (w && ln.bn) { w.insertAdjacentHTML('beforeend', ' ' + spk(ln.bn, spkO({ ro: ln.ro }))); }
      return;
    }
    busy = false;
    if (btn) { E.hint(); // a wrong pick: this turn is no longer "on your own"
      btn.classList.add('bad'); btn.insertAdjacentHTML('beforeend', vh(' (your answer, not right)')); if (document.activeElement === btn) { const nx = [...q.querySelectorAll('.g-opt:not([disabled])')].find(x => x !== btn); if (nx) nx.focus(); } btn.disabled = true; }
    if (r.lines && r.lines.length) await playLines(r.lines); // she answered a question the learner asked
    const msg = r.st === 'no' ? `${E.state.prompt.length ? custName(E.state.prompt[E.state.prompt.length - 1].who || ep.customer) : custName(ep.customer)} didn’t understand “${text}”. ` + (r.tip || '') : (r.tip || '');
    why(msg.trim());
  }
  function end() {
    finished = true; q.innerHTML = '';
    const res = E.state.results, own = res.filter(x => x === 'own').length;
    goal(res.length ? `You did ${res.length} turn${res.length === 1 ? '' : 's'}: ${own === res.length ? 'all on your own' : own + ' on your own, ' + (res.length - own) + ' with help'}.` : '');
  }
  function turn(tip) {
    const s = E.current(); if (!s) return end();
    const ti = E.state.results.length + 1;
    const right = { ro: s.line.ro, bn: s.line.bn, en: s.line.en };
    const okSet = new Set(); s.groups.forEach(g => g.ok.forEach(x => okSet.add(x)));
    const other = E.steps.filter(x => x.you && x !== s).map(x => ({ ro: x.line.ro, bn: x.line.bn, en: x.line.en }));
    // a wrong option must really be wrong for this turn
    const wrong = shuffle(other).concat(shuffle(pool)).filter((x, j, a) => normRo(x.ro) !== normRo(right.ro) && a.findIndex(y => normRo(y.ro) === normRo(x.ro)) === j && !intentsOf(x.ro).some(i => okSet.has(i)) && !(s.any || []).some(k => ` ${OFF.lz(x.ro)} `.includes(` ${k} `))).slice(0, 2);
    const opts = shuffle([Object.assign({ ok: true }, right)].concat(wrong));
    const task = E.task();
    const hintTxt = ep.boss ? '' : hard ? ` <button type="button" class="g-hintb" aria-expanded="false">Hint</button><span class="g-hintt" hidden>“${esc(right.en || '')}”</span>` : (/“/.test(task || '') ? '' : ` Hint: “${esc(right.en || '')}”`);
    q.innerHTML = `<p class="g-kind" style="margin-top:12px">Your turn ${Math.min(ti, total)} of ${total}</p>
      <p class="g-sub" style="margin:0 0 8px">${task && !ep.boss ? esc(task) + '.' : 'What do you say?'}${hintTxt}</p>
      <div class="g-styped">${canL ? `<button type="button" class="g-mic g-smic" aria-label="Tap and say your reply">${I.mic}</button>` : ''}<input class="g-in" type="text" aria-label="Your reply, in romanized Bangla" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Your reply"><button type="button" class="a-btn g-scheck">Check</button></div><p class="g-heard g-sheard"></p>${hard ? '<button type="button" class="a-btn ghost small g-choices" aria-expanded="false">Stuck? Show choices</button>' : ''}<p class="g-sub g-pickl" style="margin:0 0 6px"${hard ? ' hidden' : ''}>Or pick one:</p>
      <div class="g-opts"${hard ? ' hidden' : ''}>${opts.map((o, j) => `<button type="button" class="g-opt" data-j="${j}"><span class="g-k">${j + 1}</span><span><span class="g-ob">${esc(o.ro || '')}</span>${scriptSub(o.bn)}</span></button>`).join('')}</div>`;
    // the last choice must be in view on the first turn too (long greetings on narrow phones)
    if (ti > 1) scrollEnd(q);
    else if (!hard) setTimeout(() => { if (alive(rt) && q.isConnected && q.getBoundingClientRect().bottom > innerHeight) scrollEnd(q); }, 80); // after the new screen has gone to its top
    const cb = q.querySelector('.g-choices');
    if (cb) cb.onclick = () => { E.hint(); cb.hidden = true; q.querySelector('.g-pickl').hidden = false; const op = q.querySelector('.g-opts'); op.hidden = false; op.querySelector('.g-opt').focus({ preventScroll: true }); scrollEnd(q); };
    const hb = q.querySelector('.g-hintb'); if (hb) hb.onclick = () => { E.hint(); const t = q.querySelector('.g-hintt'); t.hidden = false; hb.setAttribute('aria-expanded', 'true'); hb.hidden = true; live.textContent = 'Hint: ' + (right.en || ''); };
    const inp = q.querySelector('.g-styped .g-in'), heard = q.querySelector('.g-sheard');
    const tryText = (v, spoken) => { v = String(v || '').trim(); if (v) heard.textContent = spoken ? `You said: “${v}”` : `You wrote: “${v}”`; answer(v, spoken, null); };
    q.querySelector('.g-scheck').onclick = () => tryText(inp.value);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); tryText(inp.value); } });
    bindMic(q.querySelector('.g-smic'), heard, txt => { inp.value = txt; tryText(txt, true); return ''; });
    q.querySelectorAll('.g-opt').forEach(b => { b._line = opts[+b.dataset.j]; b.onclick = () => { if (b.disabled) return; answer(b._line.ro, false, b); }; });
    if (tip && hard) live.textContent = tip;
  }
  (async () => {
    const st = E.start();
    await playLines(st.lines);
    if (!alive(rt)) return;
    if (st.done || E.done) end(); else turn(st.tip);
  })();
  return true;
}

/* how many words one review takes: 12 on a light day, up to 26 when more are due, so old words don't pile up unseen */
const REVIEW_MIN = 12, REVIEW_MAX = 26;
/* ---------- lamps (spaced review of older words) + close ---------- */
function reviewItems(ep, extra) {
  let due = []; try { due = (App().dueItems ? App().dueItems(400) : []) || []; } catch (e) {}
  let items = due.map(id => typeof id === 'string' ? itemById(id) : id).filter(Boolean);
  const today = new Set(ep ? todaysItems(ep).map(x => x.id) : []);
  if (!extra) items = items.filter(x => !today.has(x.id));
  const dueN = items.length;
  if (extra && items.length < 8) {
    let learned = []; try { learned = (App().learnedItems ? App().learnedItems() : []) || []; } catch (e) {}
    const have = new Set(items.map(x => x.id));
    items = items.concat(shuffle(learned.filter(x => x && !have.has(x.id))));
    if (items.length < 6) items = items.concat(shuffle(POOL().filter(c => c.lv === 0 && !isBlanky(c) && !have.has(c.id))).slice(0, 8).map(c => c.raw));
  } else if (!extra && ep && items.length && items.length < 6) {
    // top up with older learned words (not today's)
    let learned = []; try { learned = (App().learnedItems ? App().learnedItems() : []) || []; } catch (e) {}
    const have = new Set(items.map(x => x.id));
    items = items.concat(shuffle(learned.filter(x => x && !have.has(x.id) && !today.has(x.id))));
  }
  const out = items.slice(0, Math.max(REVIEW_MIN, Math.min(REVIEW_MAX, dueN)));
  out.waiting = Math.max(0, dueN - out.length); out.due = dueN;
  return out;
}
async function runLamps(ep, extra) {
  const rt = openPanel(extra ? 'Extra review' : 'Light the lamps');
  const items = reviewItems(ep, extra);
  let res = [];
  if (!items.length) {
    rt.stage.innerHTML = `<div class="g-q g-done"><svg class="g-lampbig" viewBox="0 0 26 34">${lampSvg(false).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>
      <h2 class="g-prompt">No older words to review yet</h2><p class="g-sub">${ep && ep.day === 1 ? 'This is your first day! Today’s words are saved. Some of them come back for review tomorrow, and that’s when your first lamps light up.' : 'You’re all caught up. Nice.'}</p></div>`;
    // nothing left to review: closing here (the X) finishes the day just like the button does
    if (!extra && ep && RT) { RT.safeClose = true; RT.onClose = () => finishDay(ep); }
    await setFoot('ok', '<div><b>All caught up</b></div>', extra ? 'Done' : 'Close the stall');
    if (RT) RT.onClose = null;
  } else {
    const qs = plan(items, REVIEW_TYPES, REVIEW_MAX);
    rt.stage.innerHTML = `<div class="g-q g-done"><svg class="g-lampbig" viewBox="0 0 26 34">${lampSvg(true).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>
      <h2 class="g-prompt">${extra ? 'Extra review' : 'Light the lamps'}</h2>
      <p class="g-sub">${items.length} words from earlier days, ${qs.length} quick questions. Each word you recall makes its lamp brighter.</p>${items.waiting ? `<p class="g-note">${items.waiting} more can wait until tomorrow, or tap Extra review after closing.</p>` : ''}</div>`;
    await setFoot('', `<div><b style="color:var(--ink)">Ready?</b><span class="g-en">Sound on. Tap Start.</span></div>`, 'Start');
    if (!alive(rt)) return;
    res = await runQs(rt.stage, qs, (k, n) => setProg(k / Math.max(1, n)));
    if (!alive(rt)) return;
    const ok = res.filter(r => r.ok).length;
    try { App().celebrate && App().celebrate(); } catch (e) {}
    if (ep) { const st = dayState(ep); st.lampsOk = ok; st.answers = (st.answers || 0) + res.length; saveDay(ep, st); }
    if (extra) {
      const lc = lampCount();
      await setFoot('ok', `<div><b>${ok} of ${res.length} recalled</b><span class="g-en">${lc.lit} lamps lit on your stall.</span></div>`, 'Done');
    }
  }
  if (!alive(rt)) return;
  if (!ep) return closePanel();
  runClose(ep);
}
/* the close screen's tip: the episode's note, unless the lesson already taught much the same thing; then a habit tip */
const HABIT_TIPS = [
  'Say two of today’s words out loud tonight, while making tea or brushing your teeth.',
  'Tomorrow, before you start, try to remember today’s customer’s first line.',
  'Short and often beats long and rare: five minutes tomorrow keeps today’s words.',
  'When a word slips, say it in a sentence about your own day. That makes it stick.',
  'Listen to today’s conversation once more, slowly, and copy the rhythm, not just the words.',
  'Mistakes are fine. People in Dhaka will be happy you tried any Bangla at all.'
];
function closeTip(ep) {
  const note = ep && ep.didi_note; const pick1 = HABIT_TIPS[((ep && ep.day) || 1) % HABIT_TIPS.length];
  if (!note) return pick1;
  const w = t => new Set(String(t || '').toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/).filter(x => x.length > 3));
  const a = w(note); if (!a.size) return note;
  let tips = []; try { tips = lessonFor(ep).cards.filter(c => c.type === 'tip' || c.type === 'culture').map(c => c.text); } catch (e) {}
  const same = tips.some(t => { const b = w(t); if (!b.size) return false; const n = [...a].filter(x => b.has(x)).length; return n / Math.min(a.size, b.size) >= .5; });
  return same ? pick1 : note;
}
function finishDay(ep) {
  const st = dayState(ep);
  if (st.lamps) return;
  st.lamps = true; saveDay(ep, st);
  try { App().completeDay && App().completeDay({ day: ep.day, heard: st.heard || (ep.items || []).length, said: st.said || 0, served: !!st.served }); } catch (e) { console.error(e); }
}
async function runClose(ep) {
  const rt = (RT && RT.panel) ? RT : openPanel('Close the stall');
  setTitle('Close the stall'); setProg(1);
  finishDay(ep);
  const st = dayState(ep);
  const nItems = (ep.items || []).length;
  const lc = lampCount(); const w = weekInfo();
  const eps = window.EPISODES || []; const next = eps.find(e => e.day === ep.day + 1);
  rt.stage.innerHTML = `<div class="g-q">
    <div class="g-chr" style="max-width:110px;margin:0 auto">${charSvg('didi', 'happy')}</div>
    <h2 class="g-prompt g-center">Stall closed. Well done today!</h2>
    <div class="g-sum">
      <div class="g-stat"><b>${ep.boss ? '—' : (st.heard || nItems)}</b><span>${ep.boss ? 'boss day: no new words' : lc.lit ? 'new words learned' : 'new words saved for review'}</span></div>
      <div class="g-stat"><b>${st.practiceOk != null ? st.practiceOk : '—'}</b><span>practice answers right</span></div>
      ${lc.lit ? `<div class="g-stat"><b>${lc.lit}</b><span>lamps lit (of ${lc.total} met)</span></div>` : ''}
      <div class="g-stat"><b>${w.shown}/5</b><span>${w.n > 5 ? `days this week (you played ${w.n})` : 'days this week'}</span></div>
    </div>
    <p class="g-center">${st.served ? `You served ${esc(custName(ep.customer))} in Bangla.` : 'You skipped the conversation today. Try it with Didi any time.'}${st.lampsOk != null ? ` You recalled ${st.lampsOk} older word${st.lampsOk === 1 ? '' : 's'}.` : ''}</p>
    ${ep.cliff ? `<div class="g-cliff" style="margin:12px 0"><span class="g-clifftx">${esc(ep.cliff)}</span>${next ? `<b>Tomorrow: ${esc(custName(next.customer))}</b>` : ''}</div>` : ''}
    ${closeTip(ep) ? `<div class="g-mission"><span style="flex:none;width:40px">${avatarSvg('didi')}</span><div><b style="font-family:var(--head);font-size:18px">Didi's tip</b><div>${esc(closeTip(ep))}</div></div></div>` : ''}
  </div>`;
  await setFoot('ok', `<div><b>${next ? 'See you tomorrow!' : 'You finished all 30 days!'}</b><span class="g-en">Want more? Chat with Didi or try Free play.</span></div>`, 'Back to the stall');
  if (!alive(rt)) return;
  closePanel();
}

/* ---------- free play ---------- */
function knownLettersSafe(day) { try { return knownLetters(day); } catch (e) { return L0_LETTERS; } }
async function runFree(type) {
  const meta = FREE.find(f => f[0] === type) || FREE[0];
  const rt = openPanel(meta[1]);
  let items = shuffle(freeItems());
  if (type === 'number' && !items.some(it => fits('number', clean(it)))) {
    rt.stage.innerHTML = `<div class="g-q g-done"><h2 class="g-prompt">Numbers start on day 3</h2><p class="g-sub">You learn to count to five with Tuhin. Then come back and play this as often as you like.</p></div>`;
    await setFoot('', '<div></div>', 'Back to the stall');
    if (alive(rt)) closePanel();
    return;
  }
  if (type === 'reply' && !items.some(it => fits('reply', clean(it)))) {
    rt.stage.innerHTML = `<div class="g-q g-done"><h2 class="g-prompt">Quick replies start on day 2</h2><p class="g-sub">You need a few questions and answers first. Finish the next lesson, then come back.</p></div>`;
    await setFoot('', '<div></div>', 'Back to the stall');
    if (alive(rt)) closePanel();
    return;
  }
  if (type === 'word' && !wordCandidates(items).length || type === 'akkhor' && !items.some(it => { const c = clean(it); if (!c || isBlanky(c) || /\s/.test(c.bn)) return false; const n = graphemes(c.bn.replace(/[।?!,.]/g, '')).length; return n >= 2 && n <= 4; })) {
    rt.stage.innerHTML = `<div class="g-q g-done"><h2 class="g-prompt">Not enough words yet</h2><p class="g-sub">This game needs a few more of the words you have learned. Do another lesson, then come back.</p></div>`;
    await setFoot('', '<div></div>', 'Back to the stall');
    if (alive(rt)) closePanel();
    return;
  }
  const p = progress();
  let res;
  if (type === 'word') res = await Games.play.word(rt.stage, items, { level: p.level });
  else if (type === 'akkhor') res = await Games.play.akkhor(rt.stage, items, { level: p.level });
  else if (type === 'letters') { rt.stage.innerHTML = ''; res = await Games.play.letters(rt.stage, items, { letters: knownLettersSafe(p.day || 1), max: 8, onProgress: (i, n) => setProg(i / n) }); }
  else if (type === 'match') res = await Games.play.match(rt.stage, items, { rounds: 2, onProgress: (i, n) => setProg(i / n) });
  else res = await Games.play[type](rt.stage, items, { max: 8, onProgress: (i, n) => setProg(i / n) });
  if (!alive(rt)) return;
  setProg(1);
  const ok = (res || []).filter(r => r.ok).length;
  rt.stage.innerHTML = `<div class="g-q g-done"><svg class="g-lampbig" viewBox="0 0 26 34">${lampSvg(true).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg><h2 class="g-prompt">${ok} of ${(res || []).length} right</h2><p class="g-sub">${ok === (res || []).length ? 'Clean sweep!' : 'Missed words come back in your next review.'}</p>
    <div class="g-row"><button type="button" class="a-btn gold g-again">Play again</button></div></div>`;
  rt.stage.querySelector('.g-again').onclick = () => runFree(type);
  await setFoot('', '<div></div>', 'Back to the stall');
  if (alive(rt)) closePanel();
}

/* ---------- extra CSS for v2 ---------- */
const CSS2 = `
.g-vh{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;white-space:nowrap!important;border:0!important}
.g-panel h2[tabindex="-1"]:focus,.g-ltitle[tabindex="-1"]:focus,.g-title[tabindex="-1"]:focus{outline:none}
.g-panel h2[tabindex="-1"]:focus-visible,.g-ltitle[tabindex="-1"]:focus-visible{outline:3px solid var(--focus,var(--gold));outline-offset:3px;border-radius:6px}
.g-today{margin:0 0 14px;border:1.5px solid var(--line);border-top:6px solid var(--gold);background:var(--card);color:var(--ink)}
.g-today .g-title{margin:2px 0 4px}
.g-goal{margin:0 0 10px;color:var(--muted);font-size:17px}
.g-recap{margin:0 0 8px;color:var(--muted);font-size:15px;line-height:1.4}.g-recap b{color:var(--ink);font-weight:700}
.g-nowstep{display:grid;gap:2px;margin:6px 0 12px;padding:10px 12px;border-radius:14px;background:var(--g-raise);border:1.5px solid var(--line)}
.g-nowstep b{font-family:var(--head);font-size:22px;line-height:1.1}
.g-stepk{font-size:13px;font-weight:700;color:var(--g-ro);letter-spacing:.04em;text-transform:uppercase}
.g-chip.ok{background:var(--ok);border-color:var(--ok);color:var(--g-onok)}
.g-h3{font-family:var(--head);font-size:22px;margin:4px 0 4px;line-height:1.15}
/* locked steps stay readable: muted text, dashed edge, lock icon (no opacity fades) */
.g-step.locked{cursor:not-allowed;border-style:dashed;background:var(--bg)}
.g-step.locked b,.g-step.locked small,.g-step.locked .g-st,.g-step.locked .g-num{color:var(--muted)}
.g-fg[disabled]{cursor:not-allowed;opacity:1}.g-fg[disabled]:hover{border-color:var(--line)}
.g-fg.off{pointer-events:none;cursor:default}.g-fg.off:hover{border-color:var(--line)}
.g-recen{margin:2px 0 0;font-size:19px;font-weight:600;color:var(--ink)}.g-nudge{text-align:right;margin:0}.g-showen{padding:0;font-size:14px}.g-choices[hidden],.g-storyl[hidden],.g-recl[hidden],.g-serve .g-opts[hidden]{display:none}
.g-hintb{background:none;border:0;color:var(--green-ink);font-weight:700;text-decoration:underline;text-underline-offset:2px;cursor:pointer;min-height:44px;min-width:44px;font-size:16px;padding:0 6px}
.g-styped{display:flex;gap:8px;margin:0 0 10px;align-items:stretch}.g-styped .g-in{min-width:0;flex:1}
.g-styped .g-mic{flex:none;width:52px;height:52px;margin:0}.g-styped .g-mic svg{width:24px;height:24px}.g-styped .a-btn{flex:none;min-height:52px;padding:0 16px}
.g-fg.locked{border-style:dashed;background:var(--bg)}.g-fg.locked b{color:var(--muted)}.g-fg.locked .g-ic{background:var(--g-raise);color:var(--muted)}
.g-step.locked .g-num{background:transparent;border-style:dashed;border-color:var(--g-fline)}
.g-solo .g-cust{display:none}
.g-rwho{font-family:var(--head)}.g-replyq .g-listen{margin:4px 0;justify-content:flex-start}.g-replyq .g-bigsay{width:64px;height:64px}.g-words{padding:0;text-align:left}.g-words[hidden],.g-rwords[hidden]{display:none}.g-rwords:focus{outline:none}.g-rwords{margin-top:8px}.g-replyq .g-cust{margin-bottom:14px}
.g-visit{margin:0 0 14px;padding:12px 14px;border-radius:14px;background:var(--g-raise);border:1.5px solid var(--line);display:grid;grid-template-columns:52px minmax(0,1fr);gap:10px 12px;align-items:center;text-align:left}.g-visit .a-btn{grid-column:1/-1}.g-visit svg{width:52px;height:52px;display:block}.g-visit b{display:block;font-family:var(--head);font-size:18px;line-height:1.2}.g-visit small{color:var(--muted);font-size:14px}
.g-sayit{padding:12px}.g-sayit .g-shout:empty{display:none}.g-sayit .g-shout{margin:8px 0 0}
.g-ckout{font-size:17px}.g-ckout b{color:var(--g-okt)}
.g-lcard{display:grid;gap:12px}
.g-lintro{display:grid;grid-template-columns:110px minmax(0,1fr);gap:12px;align-items:end}
.g-lintro .g-chr svg{width:110px;height:auto}
.g-big1{font-size:19px;line-height:1.5}
.g-ltext{font-size:18px;line-height:1.55;margin:0}
.g-lro{font-family:var(--head);font-size:21px;font-weight:600;line-height:1.2;color:var(--ink)}
.g-pat{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-family:var(--head);font-size:20px;font-weight:700}
.g-pat span{padding:6px 12px;border-radius:12px;background:color-mix(in srgb,var(--c,var(--green)) 14%,var(--card));border:2px solid var(--c,var(--green));color:var(--ink)}
.g-pat i{font-style:normal;color:var(--muted)}
.g-patgl{margin:6px 0 0;font-family:var(--head);font-size:17px;font-weight:600;color:var(--muted)}
.g-exs{display:grid;gap:8px}
.g-ex{display:flex;gap:10px;align-items:center;color:var(--ink);background:var(--card);border:1.5px solid var(--line);border-radius:14px;padding:10px 12px;text-align:left}
.g-cmp{display:grid;gap:10px}
.g-cmpr{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;background:var(--card);border:1.5px solid var(--line);border-radius:14px;padding:10px}
.g-cmpc{display:flex;gap:8px;align-items:flex-start}
.g-cmpc .g-lro{font-size:18px}
.g-cmpn{grid-column:1/-1;margin:0;color:var(--muted);font-size:15px}
.g-dlg{display:grid;gap:10px}
.g-dl{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:8px;align-items:center}
.g-dl.me{grid-template-columns:auto minmax(0,1fr) 44px}
.g-slog{display:grid;gap:10px}
.g-dl.me .g-dav{order:3}.g-dl.me .g-dbub{order:2;background:color-mix(in srgb,var(--green) 12%,var(--card));border-radius:18px 18px 4px 18px}.g-dl.me>button{order:1}
.g-dav svg{width:44px;height:44px;display:block}
.g-dbub{background:var(--card);border:1.5px solid var(--line);border-radius:18px 18px 18px 4px;padding:8px 12px}
.g-dbub small{font-size:12px;color:var(--muted);font-weight:600}
.g-dbub .g-lro{font-size:19px}
.g-you{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:var(--green);color:var(--g-ong);font-family:var(--head);font-weight:700;font-size:14px}
.g-you.big{width:84px;height:84px;font-size:20px;margin:0 auto}
.g-recall .g-mic{margin-bottom:14px}
.g-tryrow{display:flex;gap:8px;max-width:460px;margin:0 auto;width:100%}
.g-in{flex:1;min-height:52px;font-size:18px;padding:8px 14px;border-radius:14px;border:2px solid var(--g-fline);background:var(--card);color:var(--ink)}
.g-in::placeholder{color:var(--muted);opacity:1}
.g-in:focus{outline:3px solid var(--focus,var(--gold));outline-offset:1px}
.g-heard,.g-tryans,.g-why{overflow-wrap:anywhere}.g-sheard:empty{display:none}.g-sheard{margin:0 0 8px}
.g-tryans{border-radius:14px;padding:12px;border:2px solid var(--line);display:grid;gap:8px}
.g-tryans{color:var(--ink)}.g-tryans b{font-family:var(--head)}.g-tryans.ok b{color:var(--g-okt)}.g-tryans.bad b{color:var(--g-goldt)}
.g-tryans.ok{border-color:var(--g-okt);background:color-mix(in srgb,var(--ok) 12%,var(--card))}
.g-tryans.bad{border-color:var(--gold);background:color-mix(in srgb,var(--gold) 12%,var(--card))}
.g-ldots{flex:1;justify-content:center;flex-wrap:nowrap;min-width:0;display:flex}
.g-lcount{font-family:var(--head);font-weight:700;color:var(--muted);font-size:15px;white-space:nowrap}
.g-foot .g-back{flex:0 0 auto;min-width:96px}
.g-foot .g-back[disabled]{opacity:1;color:var(--muted);border-style:dashed}
.g-story{display:grid;gap:12px}
.g-stallq{max-width:620px}
.g-storytx{font-size:18px;margin:0}
.g-cust.me{grid-template-columns:minmax(0,1fr) 96px}
.g-cust.me .g-chr{order:2}
.g-meet .g-rbig{text-align:center}
.g-wb{width:auto!important;min-width:clamp(56px,16vw,76px);padding:0 6px;font-family:var(--head);font-size:clamp(18px,5vw,24px)!important}
.g-wbk{font-family:var(--head);font-size:20px}
.g-lbanner{border-radius:var(--radius);overflow:hidden;border:1.5px solid var(--line);background:var(--g-raise);line-height:0}
.g-lbanner svg{width:100%;height:auto;display:block}
.g-ltitle{font-family:var(--head);font-size:clamp(24px,6vw,30px);line-height:1.15;margin:0;color:var(--ink);padding-inline-start:12px;border-inline-start:5px solid var(--gold)}
.g-cult{background:var(--card);border:1.5px solid var(--line);border-inline-start:6px solid var(--pink);border-radius:var(--radius);padding:16px;color:var(--ink)}
.g-cult .g-kind{color:var(--g-pinkt)}
.g-cultm{border-radius:50%;background:var(--g-raise);padding:2px}
.g-culthd{display:flex;gap:12px;align-items:center}
.g-culthd .g-prompt{margin:0}
.g-cultm{flex:none;width:52px;height:52px}
.g-cultm svg{width:52px;height:52px;display:block}
.g-cult .g-ltext{color:var(--ink)}
.g-cultsrc{margin:0;font-size:14px;color:var(--muted)}
.g-cultsrc{line-height:1.9}.g-cultsrc a{color:var(--green-ink);font-weight:600;text-decoration:underline;text-underline-offset:2px;padding:6px 0}
@media(prefers-reduced-motion:no-preference){.g-cultm svg{animation:g-sway 6s ease-in-out infinite;transform-origin:50% 50%}}
@keyframes g-sway{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
`;
const _inj = injectCss;
injectCss = function () { _inj(); if (!document.getElementById('g-css2')) { const s = document.createElement('style'); s.id = 'g-css2'; s.textContent = CSS2; document.head.appendChild(s); } };

/* day step state (app.js reads it for the header chip) */
Games.dayState = ep => dayState(ep || null);
/* Settings > Reset progress: forget every day's step state (memory and storage) */
Games.resetDays = () => {
  Object.keys(DAY_MEM).forEach(k => delete DAY_MEM[k]);
  try { Object.keys(localStorage).filter(k => /^g2-(day-|visit)/.test(k)).forEach(k => localStorage.removeItem(k)); } catch (e) {}
  if (RT && RT.panel) closePanel(true);
  setInert(false);
  if (ROOT) render();
};
Games.saveDay = saveDay;
/* internals exposed for testing */
Games._t = { STEPS, recallGrade, shortEn, ownPic, soundKey, pronTip, clean, graphemes, sentenceOf, sayScore, plan, Q, reviewItems, syllables, lessonFor, fuzzyOk, normRo, lineScene, weekHtml, sceneShowsWord, sceneKey, fits, dayState, saveDay, scriptedMission, nearWord, NEAR, PRAISE_K, cultureFact, distractors, timeMoved, numsOf, metNumbers, HOURS, REPLIES, topicOf, SYN, replyWrong, metReplies, visitEp };
})();
