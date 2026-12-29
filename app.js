(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};

/* ---------- dates (local) ---------- */
const pad = n => String(n).padStart(2, '0');
const dateStr = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const todayStr = () => dateStr(new Date());
const dayNum = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
const today = () => dayNum(todayStr());
const strOfNum = n => { const d = new Date(n * 864e5); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); };

/* ---------- capabilities ---------- */
const cap = {};
function use(name) {
  if (!cap[name]) {
    cap[name] = (async () => {
      try { if (!window.claude || typeof window.claude.use !== 'function') return null; return await window.claude.use(name); }
      catch (e) { return null; }
    })();
  }
  return cap[name];
}

/* a capability call that never settles must not lock the app */
/* connecting to Claude (use()) gives up after ~8 s; a reply, once connected, may take up to 25 s */
const CONNECT_MS = 8000;
function withTimeout(p, ms, val) { let t; return Promise.race([Promise.resolve(p).finally(() => clearTimeout(t)), new Promise(r => { t = setTimeout(() => r(val), ms); })]); }

/* ---------- names / levels ---------- */
const NAMES = {
  didi: 'Didi', rahim: 'Rahim mama', rina: 'Rina', khala: 'Khala', shafiq: 'Shafiq bhai', tuhin: 'Tuhin',
  nusrat: 'Nusrat apu', babul: 'Babul', tourist: 'the tourist', dadu: 'Dadu'
};
const ROLES = {
  didi: 'your neighbour and mentor', rahim: 'a rickshaw driver', rina: 'a university student', khala: 'the auntie from upstairs',
  shafiq: 'the shopkeeper next door', tuhin: 'a small schoolboy', nusrat: 'an office worker', babul: 'a vegetable seller',
  tourist: 'a lost foreign tourist', dadu: 'an elderly neighbour'
};
const LEVELS = [
  { goal: 'Greet, say your name, say you don\'t understand, count to 5', boss: 'Greet a tea-stall owner, give your name, say goodbye' },
  { goal: 'Introduce yourself, your family and what you like', boss: 'A 1-minute self-introduction: name, home, work, family, one like' },
  { goal: 'Order food, buy things, handle prices and numbers to 100, talk with friends', boss: 'Order a meal for two, ask the price, bargain, pay' },
  { goal: 'Ask directions, take a rickshaw, tell the time, say what you did', boss: 'Get a rickshaw to a market, agree the fare, give directions, say what time you\'ll be back' },
  { goal: 'Hold a 5-minute chat about your day, plans and opinions', boss: '5 minutes on yesterday, tomorrow\'s plans, and what you like and why' }
];

/* ---------- progress ---------- */
const PKEY = 'chadokan.progress.v1';
const VKEY = 'chadokan.voice.v1';
function blank() {
  return { v: 1, updatedAt: 0, items: {}, played: [], epDates: {}, episodesDone: [], userItems: {}, best: 0,
    settings: { autoplay: true, showRo: true, multi: false, script: false } };
}
function normalize(p) {
  const b = blank();
  if (!p || typeof p !== 'object') return b;
  const o = Object.assign(b, p);
  o.settings = Object.assign(blank().settings, p.settings || {});
  o.items = o.items && typeof o.items === 'object' ? o.items : {};
  o.played = Array.isArray(o.played) ? o.played : [];
  o.episodesDone = Array.isArray(o.episodesDone) ? o.episodesDone : [];
  const obj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  o.epDates = obj(o.epDates) ? o.epDates : {};
  o.userItems = obj(o.userItems) ? o.userItems : {};
  return o;
}
let P = normalize(LS.get(PKEY, null));
let voiceSet = Object.assign({ engine: 'auto', voiceURI: '', rate: 1, cast: true, clips: true }, LS.get(VKEY, {}));
let dbRef = null, dbReady = false, saveTimer = null, saving = false, saveAgain = false;

function save() {
  P.updatedAt = Date.now();
  LS.set(PKEY, P);
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, 1200);
}
async function flush() {
  if (!dbRef || !dbReady) return;
  if (saving) { saveAgain = true; return; }
  saving = true;
  try { await dbRef.set({ json: JSON.stringify(P), updatedAt: P.updatedAt }); }
  catch (e) { /* keep local copy */ }
  saving = false;
  if (saveAgain) { saveAgain = false; flush(); }
}
async function connectDb() {
  const [db, user] = await withTimeout(Promise.all([use('db'), use('user')]), CONNECT_MS, [null, null]);
  if (!db || !user || typeof user.id !== 'function') return;
  let uid; try { uid = await user.id(); } catch (e) { return; }
  if (!uid) return;
  dbRef = db.doc('data/users/' + uid + '/progress');
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const snap = await dbRef.get();
      if (snap && snap.metadata && snap.metadata.fromCache && attempt < 2) { await new Promise(r => setTimeout(r, 1500)); continue; }
      if (snap && snap.exists) {
        const d = snap.data();
        let remote = null;
        try { const raw = typeof d.json === 'string' && d.json.trim() ? JSON.parse(d.json) : null; remote = raw && typeof raw === 'object' && !Array.isArray(raw) ? normalize(raw) : null; } catch (e) {}
        // a null / blank / emptier remote copy never wipes local progress that has completed days, even with a newer timestamp
        const localDays = P.episodesDone.length;
        if (localDays && (!remote || remote.episodesDone.length < localDays)) { remote = null; P.updatedAt = Math.max(P.updatedAt || 0, (d.updatedAt || 0) + 1); LS.set(PKEY, P); }
        if (remote && (d.updatedAt || 0) > (P.updatedAt || 0)) {
          P = remote; LS.set(PKEY, P); rebuildItems(); refreshAll();
        }
      }
      dbReady = true;
      if (P.updatedAt && (!snap || !snap.exists || (snap.data().updatedAt || 0) < P.updatedAt)) flush();
      return;
    } catch (e) { await new Promise(r => setTimeout(r, 2000)); }
  }
}

/* ---------- items ---------- */
let ITEMS = [], IMAP = {}, RO_IDX = null;
function rebuildItems() {
  ITEMS = []; IMAP = {}; RO_IDX = null;
  const add = it => { if (!it || !it.id || IMAP[it.id]) return; ITEMS.push(it); IMAP[it.id] = it; };
  (window.WORDS || []).forEach(w => add(Object.assign({}, w)));
  (window.EPISODES || []).forEach(ep => (ep.items || []).forEach(it => add(Object.assign({ lv: ep.level, day: ep.day, cat: 'episode' }, it))));
  Object.keys(P.userItems || {}).forEach(id => add(Object.assign({ id, cat: 'user', lv: currentLevel() }, P.userItems[id])));
}
function hash(s) { let h = 5381; for (const c of String(s)) h = ((h << 5) + h + c.codePointAt(0)) >>> 0; return h.toString(36); }

/* ---------- day / level / streak ---------- */
function currentDay() { return Math.min(30, (P.episodesDone.length || 0) + 1); }
function currentLevel() {
  const ep = (window.EPISODES || [])[currentDay() - 1];
  if (ep && typeof ep.level === 'number') return ep.level;
  const d = currentDay(); return d <= 3 ? 0 : d <= 7 ? 1 : d <= 14 ? 2 : d <= 21 ? 3 : 4;
}
function episodeDoneToday() { const t = todayStr(); return Object.values(P.epDates).includes(t); }
function markPlayed() { const t = todayStr(); if (!P.played.includes(t)) { P.played.push(t); if (P.played.length > 400) P.played = P.played.slice(-400); } }
function streak() {
  const set = new Set(P.played);
  const now = new Date(); const dow = (now.getDay() + 6) % 7; // Mon=0
  const t = today(); const monday = t - dow;
  const weekDays = []; let week = 0;
  for (let i = 0; i < 7; i++) { const s = strOfNum(monday + i); const on = set.has(s); weekDays.push({ on, today: monday + i === t }); if (on) week++; }
  let cur = 0; let k = set.has(strOfNum(t)) ? t : t - 1;
  while (set.has(strOfNum(k))) { cur++; k--; }
  const best = Math.max(P.best || 0, cur);
  if (best !== P.best) P.best = best;
  return { week, goal: 5, days: weekDays, current: cur, best };
}

/* ---------- SRS ---------- */
function grade(id, ok, hard) {
  if (!id) return;
  const t = today();
  const r = P.items[id] || { due: t, ivl: 0, reps: 0, lapses: 0, okDays: [], lit: false, weak: false };
  if (ok && r.last === t) {
    // a second right answer on the same day is practice, not memory over time: the word still comes back tomorrow
    if (r.due <= t) { r.ivl = 1; r.due = t + 1; }
    r.okDays = Array.from(new Set([...(r.okDays || []), t])).slice(-6);
    if (r.okDays.length >= 2) r.lit = true;
  } else if (ok) {
    r.reps = (r.reps || 0) + 1;
    r.ivl = r.reps === 1 ? 1 : r.reps === 2 ? 3 : r.reps === 3 ? 7 : Math.max(1, Math.round((r.ivl || 7) * (hard ? 1.3 : 2.3)));
    r.due = t + r.ivl;
    r.okDays = Array.from(new Set([...(r.okDays || []), t])).slice(-6);
    if (r.okDays.length >= 2) r.lit = true;
    r.weak = false;
  } else {
    r.lapses = (r.lapses || 0) + 1;
    r.reps = Math.min(r.reps || 0, 1);
    r.ivl = 1; r.due = t; r.weak = true;
  }
  r.last = t;
  P.items[id] = r;
  markPlayed(); save(); refreshHeader();
}
function introduce(ids) {
  const t = today(); let n = 0;
  (ids || []).forEach(id => { if (id && !P.items[id]) { P.items[id] = { due: t + 1, ivl: 0, reps: 0, lapses: 0, okDays: [], lit: false, weak: false, added: t }; n++; } });
  if (n) { markPlayed(); save(); refreshHeader(); }
}
function dueItems(max = 40) {
  const t = today();
  // most forgotten first: a day late matters more for yesterday's word (gap 1) than for one with a 16-day gap
  const late = r => (t - r.due + 1) / Math.max(1, r.ivl || 1);
  return Object.entries(P.items).filter(([id, r]) => r.due <= t && IMAP[id])
    .sort((a, b) => (b[1].weak - a[1].weak) || (late(b[1]) - late(a[1])) || (a[1].due - b[1].due))
    .slice(0, max).map(([id]) => id);
}

/* ---------- audio ---------- */
let bnVoices = [], ttsCap = null, settingsEls = [];
/* voice gender from well-known Bangla voice names (Microsoft: Nabanita/Pradeep bn-BD, Tanishaa/Bashkar bn-IN) */
const voiceGender = v => { const n = (v && v.name || '').toLowerCase(); return /pradeep|bashkar|\bmale\b/.test(n) ? 'm' : /nabanita|tanishaa|female/.test(n) ? 'f' : ''; };
/* how natural a device voice sounds: 3 Microsoft neural Bangla, 2 natural/online/neural, 1 Google or vendor voice, 0 unknown, -1 robotic (eSpeak, MBROLA, Festival, Pico) */
const voiceQuality = v => { const n = (v && v.name || ''); return /espeak|mbrola|festival|pico|robot/i.test(n) ? -1 : /nabanita|pradeep|tanishaa|bashkar/i.test(n) ? 3 : /natural|online|neural/i.test(n) ? 2 : /google|microsoft|apple|samsung/i.test(n) ? 1 : 0; };
const qGroup = v => { const q = voiceQuality(v); return q >= 2 ? 0 : q >= 0 ? 1 : 2; };
function loadVoices() {
  if (!('speechSynthesis' in window)) return;
  const all = speechSynthesis.getVoices() || [];
  const rank = v => { const l = (v.lang || '').toLowerCase().replace('_', '-'); return l === 'bn-bd' ? 0 : l === 'bn-in' ? 1 : 2; };
  // natural voices first (Edge "Online (Natural)", neural, Google), robotic engines (eSpeak etc.) last, whatever their accent
  bnVoices = all.filter(v => /^bn/i.test(v.lang || '') || /bangla|bengali|বাংলা/i.test(v.name || ''))
    .sort((a, b) => qGroup(a) - qGroup(b) || rank(a) - rank(b) || voiceQuality(b) - voiceQuality(a) || (voiceGender(a) === 'f' ? -1 : 0) - (voiceGender(b) === 'f' ? -1 : 0));
  refreshVoicePanel();
}
if ('speechSynthesis' in window) {
  loadVoices();
  try { speechSynthesis.addEventListener('voiceschanged', loadVoices); } catch (e) { speechSynthesis.onvoiceschanged = loadVoices; }
  setTimeout(loadVoices, 600); setTimeout(loadVoices, 2500);
}
use('tts').then(t => { ttsCap = t; refreshVoicePanel(); });
function pickVoice() {
  if (voiceSet.voiceURI) { const v = bnVoices.find(x => x.voiceURI === voiceSet.voiceURI); if (v) return v; }
  return bnVoices[0] || null;
}
/* per-speaker voice: Didi warm and a little slower; customers varied. g = preferred voice gender when the device has both. */
const CAST = {
  didi: { g: 'f', pitch: 1.04, rate: 0.9 },
  rahim: { g: 'm', pitch: 0.86, rate: 1.04 }, rina: { g: 'f', pitch: 1.16, rate: 1.06 }, khala: { g: 'f', pitch: 0.94, rate: 0.9 },
  shafiq: { g: 'm', pitch: 0.92, rate: 0.98 }, tuhin: { g: 'm', pitch: 1.4, rate: 1.08 }, nusrat: { g: 'f', pitch: 1.08, rate: 1.0 },
  babul: { g: 'm', pitch: 0.98, rate: 1.1 }, tourist: { g: 'f', pitch: 1.0, rate: 0.86 }, dadu: { g: 'm', pitch: 0.76, rate: 0.82 }
};
function castFor(who) { return voiceSet.cast === false ? null : CAST[who] || null; }
function voiceFor(who) {
  const base = pickVoice(), c = castFor(who);
  if (!base || !c) return base;
  if (voiceGender(base) === c.g) return base;
  // prefer a voice of the wanted gender in the same language, then any language
  const same = bnVoices.find(v => voiceGender(v) === c.g && v.lang === base.lang) || bnVoices.find(v => voiceGender(v) === c.g);
  return same || base;
}
function deviceVoiceOk() { const v = pickVoice(); return !!v && (voiceQuality(v) >= 0 || voiceSet.voiceURI === v.voiceURI); }
function engineName() {
  const e = voiceSet.engine;
  if ((e === 'auto' || e === 'browser') && deviceVoiceOk()) return 'browser';
  if ((e === 'auto' || e === 'claude') && ttsCap) return 'claude';
  if (e === 'browser' && ttsCap) return 'claude';
  if (e === 'claude' && deviceVoiceOk()) return 'browser';
  return 'none';
}
function cleanSpeech(t) {
  return String(t || '')
    .replace(/\([^)]*[A-Za-z][^)]*\)/g, ' ')
    .replace(/\.{2,}|…|_{2,}/g, ' ')
    .replace(/\s*\/\s*/g, ', ')
    .replace(/(^|\s)-(?=\S)/g, '$1')
    .replace(/\s+/g, ' ').trim();
}
let warnedNoVoice = false, sayToken = 0;
/* recorded natural clips (voice.js, Microsoft neural bn-BD "Nabanita"/"Pradeep"), keyed on the Bangla text */
function clips() { const V = window.Voice; return V && typeof V.has === 'function' && typeof V.play === 'function' ? V : null; }
function clipsOn() { return voiceSet.clips !== false && !!clips(); }
function hasClip(text) { const V = clips(); if (!V) return false; try { return !!(V.has(text) || V.has(cleanSpeech(text))); } catch (e) { return false; } }
/* until voice.js's clip list has loaded, has() is false for everything: let play() wait for it (it gives up after 2.5 s) */
let clipsPending = false;
{ const V = clips(); if (V && V.ready && typeof V.ready.then === 'function') { clipsPending = true; V.ready.then(() => { clipsPending = false; refreshVoicePanel(); }, () => { clipsPending = false; }); } }
function stopAll() {
  try { const V = clips(); if (V && V.stop) V.stop(); } catch (e) {}
  try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) {}
  try { if (ttsCap && ttsCap.stop) ttsCap.stop(); } catch (e) {}
  stopListen(); // the mic never hears the app's own voice, and never outlives its screen
}
/* stop every sound now (tab change, games.js leaving a screen): cancels a clip that hasn't started yet as well */
function stopAudio() { sayToken++; stopAll(); }
/* the romanization for a Bangla line: from the word lists when known, else a letter-by-letter reading */

const roKey = s => String(s || '').normalize('NFC').replace(/[\u0964?!,.:;"'\u201c\u201d\u2018\u2019]/g, '').replace(/\s+/g, ' ').trim();
/* every curated {bn, ro} pair in the course (word list, lessons, episodes, live items): exact Bangla -> taught romanization */
function roIndex() {
  if (RO_IDX) return RO_IDX;
  const exact = new Map(), loose = new Map(), part = new Map(), seen = new Set();
  const walk = (o, depth) => {
    if (!o || typeof o !== 'object' || depth > 8 || seen.has(o)) return; seen.add(o);
    if (Array.isArray(o)) { o.forEach(v => walk(v, depth + 1)); return; }
    if (typeof o.bn === 'string' && typeof o.ro === 'string' && o.bn && o.ro) {
      const b = o.bn.normalize('NFC').trim(), k = roKey(o.bn);
      if (!exact.has(b)) exact.set(b, o.ro.trim());
      if (k && !loose.has(k)) loose.set(k, o.ro.trim());
      // clause and word pieces, when the Bangla and the romanization line up one to one (lower priority than whole entries)
      const cb = o.bn.normalize('NFC').split(/[\u0964?!,]/).map(roKey).filter(Boolean), cr = o.ro.split(/[.?!,]/).map(x => x.trim()).filter(Boolean);
      if (cb.length === cr.length && !/\/|\.\.\.|…/.test(o.ro)) cb.forEach((c, i) => {
        if (!part.has(c)) part.set(c, cr[i]);
        const wb = c.split(' '), wr = cr[i].split(/\s+/);
        if (wb.length > 1 && wb.length === wr.length) wb.forEach((w, j) => { if (!part.has(w)) part.set(w, wr[j]); });
      });
    }
    for (const key in o) { const v = o[key]; if (v && typeof v === 'object') walk(v, depth + 1); }
  };
  try { walk(window.WORDS, 0); walk(window.LESSONS, 0); walk(window.EPISODES, 0); walk(ITEMS, 0); } catch (e) {}
  return (RO_IDX = { exact, loose, part });
}
/* the romanization for a Bangla line: the caller's curated ro, else the taught spelling of that exact line,
   else clause by clause and word run by word run from the taught spellings, and only then a letter-by-letter reading */
function roFor(bn, ro) {
  if (ro) return String(ro).trim();
  const I = roIndex(), b = String(bn || '').normalize('NFC').trim();
  const hit = I.exact.get(b) || I.loose.get(roKey(b));
  if (hit) return hit;
  const clean = r => String(r).split(' / ')[0].replace(/\.{3}|…/g, '').replace(/[.?!,।]+$/, '').trim();
  return b.split(/([।?!,]\s*)/).map(part => {
    if (/^[।?!,]\s*$/.test(part)) return part.replace('।', '.');
    const w = roKey(part).split(' ').filter(Boolean), out = [];
    for (let i = 0; i < w.length;) {
      let j = w.length, r = '';
      for (; j > i; j--) { const k = w.slice(i, j).join(' '); r = I.loose.get(k) || I.part.get(k); if (r) break; }
      if (j > i && clean(r)) { out.push(clean(r)); i = j; } else { out.push(bnToRo(w[i])); i++; }
    }
    return out.join(' ');
  }).join('').replace(/\s+([.?!,])/g, '$1').trim();
}
/* say(text, {slow, who, ro, auto}) — ro = romanization to show when nothing can read the line; auto = not asked for by a tap; who = speaker id (didi, rahim, ...) for per-character voice; old say(text, {slow}) still works.
   Order: recorded natural clip (if voice.js has this line) -> device Bangla voice -> Claude voice -> romanized text on screen. */
function say(text, opts = {}) {
  opts = opts || {};
  const t = cleanSpeech(text);
  if (!t) return Promise.resolve();
  const my = ++sayToken;
  stopAll();
  if (clipsOn() && (hasClip(text) || clipsPending)) {
    let p;
    try { p = Promise.resolve(clips().play(clipsPending || clips().has(text) ? text : t, { slow: !!opts.slow, who: voiceSet.cast === false ? '' : (opts.who || '') })); } catch (e) { p = Promise.resolve(false); }
    return p.catch(() => false).then(ok => { if (ok === false && my === sayToken) return speak(t, opts, my); });
  }
  return speak(t, opts, my);
}
function speak(t, opts, my) {
  const slow = !!opts.slow;
  const eng = engineName();
  const c = castFor(opts.who);
  const userRate = voiceSet.rate || 1;
  if (eng === 'browser') {
    return new Promise(res => {
      try {
        const u = new SpeechSynthesisUtterance(t);
        const v = voiceFor(opts.who); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'bn-BD';
        u.rate = Math.max(0.5, Math.min(1.6, (slow ? 0.65 : 0.95) * userRate * (c ? (slow ? Math.max(0.9, c.rate) : c.rate) : 1)));
        u.pitch = c ? c.pitch : 1;
        let done = false; const fin = () => { if (!done) { done = true; res(); } };
        u.onend = fin; u.onerror = fin;
        setTimeout(fin, 4000 + t.length * 350);
        speechSynthesis.speak(u);
      } catch (e) { res(); }
    });
  }
  if (eng === 'claude') {
    try {
      return Promise.resolve(ttsCap.speak(t, { language: 'bn', rate: Math.max(0.7, Math.min(1.5, (slow ? 0.7 : 1) * userRate * (c ? c.rate : 1))) }))
        .catch(e => { if (my === sayToken && e && e.code === 'not_granted') { ttsCap = null; toast('Claude voice is turned off for this page.'); refreshVoicePanel(); } });
    } catch (e) { return Promise.resolve(); }
  }
  // no Bangla voice worth hearing: show the line romanized rather than read Bangla with an English or robotic voice.
  // Automatic plays (Didi's first line) stay quiet: that line is already on screen in romanization.
  if (opts.auto) return Promise.resolve();
  const ro = roFor(t, opts.ro);
  toast('Say it: ' + ro + (warnedNoVoice ? '' : (/[.!?।]$/.test(ro) ? '' : '.') + (clipsOn() ? ' (This line has no recording, and this device has no natural Bangla voice to read it. Settings, the gear at the top, has options.)' : ' (No natural Bangla voice on this device for this line. Settings, the gear at the top, has options.)')));
  warnedNoVoice = true;
  return Promise.resolve();
}
const ICON = {
  speaker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" fill-opacity=".15"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
  slow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18h15a3 3 0 0 0 3-3"/><circle cx="11" cy="12" r="5" fill="currentColor" fill-opacity=".15"/><path d="M11 9.5a2.5 2.5 0 1 1-2 4"/><path d="M17 12l2-6M19 12l1.5-5"/></svg>',
  mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12l16-8-6 17-3-7z" fill="currentColor" fill-opacity=".2"/><path d="M11 14l9-10"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>'
};
function speakerBtn(bn, opts = {}) {
  const slow = !!opts.slow;
  const lab = opts.label ? '<span>' + esc(opts.label) + '</span>' : '';
  return '<button type="button" class="a-say' + (opts.label ? ' lbl' : '') + '" data-say="' + esc(bn) + '"' + (slow ? ' data-slow="1"' : '') + (opts.who ? ' data-who="' + esc(opts.who) + '"' : '') + (opts.ro ? ' data-ro="' + esc(opts.ro) + '"' : '') +
    ' aria-label="' + esc(opts.aria || ((slow ? 'Play slowly: ' : 'Play: ') + String(opts.ro || bn).trim())) + '" title="' + (slow ? 'Play slowly' : 'Play') + '">' + (slow ? ICON.slow : ICON.speaker) + lab + '</button>';
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-say]');
  if (!b) return;
  e.preventDefault();
  b.classList.add('playing');
  say(b.getAttribute('data-say'), { slow: b.getAttribute('data-slow') === '1', who: b.getAttribute('data-who') || '', ro: b.getAttribute('data-ro') || '' }).finally(() => b.classList.remove('playing'));
});

/* ---------- dictation ---------- */
let D = null;
/* the one recognizer that is running now, whichever engine it uses: a new one always stops the old one first */
let activeMic = null;
/* one listening session: words and the end reach the caller's handlers until it ends, and nothing reaches them after */
function micSession(handlers) {
  const s = {
    over: false, stop() {}, cancel() {},
    send(kind, text) { if (!s.over && handlers[kind]) handlers[kind](text); },
    end(why) {
      if (s.over) return;
      s.over = true; if (activeMic === s) activeMic = null;
      if (handlers.onEnd) handlers.onEnd(why);
    }
  };
  return s;
}
/* drop the running recognizer at once; its handlers get onEnd('cancelled'), which means "reset the button, use nothing" */
function stopListen() {
  const s = activeMic; if (!s) return;
  activeMic = null;
  try { s.end('cancelled'); } catch (e) { console.error(e); }
  s.cancel();
}
/* every mic button in the app follows App.canListen */
function micButtons(on) {
  App.canListen = on;
  $$('.a-mic,.g-mic,.g-shmic').forEach(b => { b.hidden = !on; });
  document.dispatchEvent(new CustomEvent('app:listen'));
}
let bnDictation = (() => { try { return localStorage.getItem('cd-bndict') === '0' ? false : null; } catch (e) { return null; } })();
const App = window.App = window.App || {};
App.canListen = false;
use('dictation').then(d => {
  if (!d) { enableWebSpeech(); return; }
  D = d; clearTimeout(srTimer);
  try {
    // the platform has one stream for the whole page: late words of a session that was replaced must not reach the new one
    const cur = () => (activeMic && activeMic.dictation && activeMic.live && !dictStale(activeMic) ? activeMic : null);
    d.onPartial(x => { const s = cur(); if (s) s.send('onPartial', x.text || ''); });
    d.onFinal(x => { const s = cur(); if (s) s.send('onFinal', x.text || ''); });
    d.onState(x => {
      if (!x) return;
      if ((x.state === 'starting' || x.state === 'listening') && activeMic && activeMic.dictation) { if (activeMic.started && !dictStale(activeMic)) activeMic.live = true; }
      else if (x.state === 'idle') { const s = cur(); if (s) s.end(x.reason); }
    });
  } catch (e) {}
  micButtons(true);
});
/* Web Speech recognition fallback (Chrome, Edge, Safari) when Claude dictation isn't offered: bn-BD first, then bn-IN */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
let srLang = (() => { try { return localStorage.getItem('cd-srlang') || 'bn-BD'; } catch (e) { return 'bn-BD'; } })();
let srTimer = null;
function enableWebSpeech() {
  if (D || !SR || App.canListen) return;
  micButtons(true);
}
// wait a moment for Claude dictation; outside claude.ai fall back to the browser's own recognition
srTimer = setTimeout(enableWebSpeech, 1200);
function listenWeb(s) {
  let rec;
  try { rec = new SR(); } catch (e) { return false; }
  rec.lang = srLang; rec.interimResults = true; rec.continuous = true; rec.maxAlternatives = 1;
  let errCode = '';
  rec.onresult = ev => {
    let interim = '';
    for (let i = ev.resultIndex; i < ev.results.length; i++) {
      const r = ev.results[i], txt = (r[0] && r[0].transcript) || '';
      if (r.isFinal) s.send('onFinal', txt); else interim += txt;
    }
    if (interim) s.send('onPartial', interim);
  };
  rec.onerror = ev => {
    if (s.over) return;
    errCode = ev && ev.error || 'error';
    if (errCode === 'language-not-supported' && srLang !== 'bn-IN') { srLang = 'bn-IN'; try { localStorage.setItem('cd-srlang', srLang); } catch (e) {} toast('Bangla (Bangladesh) listening isn\u2019t offered here; switched to Bangla (India). Tap the mic again.'); }
    else if (errCode === 'not-allowed' || errCode === 'service-not-allowed') { micButtons(false); toast('Microphone is blocked here. You can keep typing.'); }
    else if (errCode === 'network') toast('Listening needs an internet connection. You can type instead.');
  };
  rec.onend = () => s.end(errCode || 'done');
  s.stop = () => { try { rec.stop(); } catch (e) {} };
  s.cancel = () => { try { rec.abort(); } catch (e) { s.stop(); } };
  try { rec.start(); } catch (e) { return false; }
  return true;
}
/* dictation sessions are numbered, and a new one starts only after the last stop has finished: the platform has one stream */
let dictSeq = 0, dictStopP = Promise.resolve(), dictStopping = 0;
const dictStale = s => s.over || s.seq !== dictSeq;
function listenDictation(s) {
  s.dictation = true; s.seq = ++dictSeq;
  s.stop = s.cancel = () => {
    if (!s.started) { s.end('stopped'); return dictStopP; } // still waiting for its turn: there is nothing to stop yet
    dictStopping++;
    let end; try { end = Promise.resolve(D && D.stop()).catch(() => {}); } catch (e) { end = Promise.resolve(); }
    // a stop that never answers must not keep the mic off
    return dictStopP = Promise.all([dictStopP, withTimeout(end, 3000, null)]).then(() => { dictStopping--; });
  };
  // ask for Bangla speech-to-text first, so "bhalo achhi" comes back as Bangla rather than English look-alikes
  let useBn = true;
  const begin = () => {
    if (dictStale(s) || !D) return;
    useBn = bnDictation !== false; s.started = true;
    return useBn ? D.start({ language: 'bn' }) : D.start();
  };
  // with nothing to wait for, start inside the tap itself, as the platform asks
  let p;
  try { p = dictStopping ? dictStopP.then(begin) : Promise.resolve(begin()); } catch (e) { p = Promise.reject(e); }
  p.then(() => { if (dictStale(s)) return; if (s.started) s.live = true; else s.end('error'); }, err => {
    if (dictStale(s)) return;
    const code = err && err.code;
    if (useBn && (code === 'unavailable' || code === 'invalid_argument')) { bnDictation = false; try { localStorage.setItem('cd-bndict', '0'); } catch (e) {} toast('Bangla listening isn’t offered here yet. Tap the mic again: I’ll match the sounds of what you say.'); s.end('retry'); return; }
    if (code === 'not_granted') { D = null; micButtons(false); toast('Microphone turned off. You can keep typing.'); }
    else if (code === 'busy') toast('Wait for the audio to finish, then try again.');
    s.end(code || 'error');
  });
  return true;
}
function listen(handlers = {}) {
  if (!D && !(SR && App.canListen)) return null;
  stopListen();
  const s = activeMic = micSession(handlers);
  if (!(D ? listenDictation(s) : listenWeb(s))) { s.over = true; if (activeMic === s) activeMic = null; return null; }
  return { stop: () => s.stop() };
}

/* ---------- toast / celebrate / dialog ---------- */
function toast(text) {
  const box = $('#a-toasts'); if (!box) return;
  if ([...box.children].some(x => x.textContent === text)) return; // same message already showing
  const t = document.createElement('div'); t.className = 'a-toast'; t.textContent = text;
  box.appendChild(t); setTimeout(() => t.remove(), 3800);
}
/* a toast belongs to the screen that raised it: clear them when a panel or dialog closes or the tab changes */
function clearToasts() { const box = $('#a-toasts'); if (box) box.textContent = ''; }
try {
  new MutationObserver(ms => {
    for (const m of ms) for (const n of m.removedNodes) {
      if (n.nodeType === 1 && !n.classList.contains('a-toast') && !n.classList.contains('a-burst') && n.id !== 'a-toasts') { clearToasts(); return; }
    }
  }).observe(document.body || document.documentElement, { childList: true });
} catch (e) {}
function celebrate() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const b = document.createElement('div'); b.className = 'a-burst';
  const cx = innerWidth / 2, cy = innerHeight * 0.4;
  // dot colours come from styles.css (.a-burst i: marigold, with green and rose nth-child variants)
  for (let i = 0; i < 28; i++) {
    const s = document.createElement('i'); const a = Math.random() * Math.PI * 2, r = 80 + Math.random() * 180;
    s.style.left = cx + 'px'; s.style.top = cy + 'px';
    s.style.setProperty('--dx', Math.cos(a) * r + 'px'); s.style.setProperty('--dy', Math.sin(a) * r + 'px');
    s.style.animationDelay = (Math.random() * 0.15) + 's';
    b.appendChild(s);
  }
  document.body.appendChild(b); setTimeout(() => b.remove(), 1500);
}
/* modal dialog: aria-modal, background made inert, Tab kept inside, Escape closes, focus goes back to the opener */
const FOCUSABLE = 'a[href],button:not([disabled]),select:not([disabled]),textarea:not([disabled]),input:not([disabled]),summary,[tabindex]:not([tabindex="-1"])';
function dialog(html, onMount) {
  const opener = document.activeElement;
  const d = document.createElement('div'); d.className = 'a-dlg'; d.innerHTML = '<div role="dialog" aria-modal="true" tabindex="-1">' + html + '</div>';
  const box = d.firstChild;
  const h = box.querySelector('h1,h2,h3'); if (h) { h.id = h.id || 'a-dlg-h' + Date.now(); box.setAttribute('aria-labelledby', h.id); } else box.setAttribute('aria-label', 'Dialog');
  // everything else on the page is inert while the dialog is open (only the nodes this dialog made inert are restored)
  const bg = [...document.body.children].filter(n => n !== d && n.id !== 'a-toasts' && !n.inert && n.tagName !== 'SCRIPT');
  let closed = false;
  const close = () => {
    if (closed) return; closed = true;
    d.remove(); document.removeEventListener('keydown', onKey, true);
    bg.forEach(n => { n.inert = false; n.removeAttribute('aria-hidden'); });
    if (opener && opener.isConnected && typeof opener.focus === 'function') { try { opener.focus(); } catch (e) {} }
  };
  const onKey = e => {
    if (!d.isConnected || d !== [...document.querySelectorAll('.a-dlg')].pop()) return; // only the topmost dialog handles keys
    if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
    if (e.key !== 'Tab') return;
    const f = [...box.querySelectorAll(FOCUSABLE)].filter(x => x.offsetParent !== null || x === document.activeElement);
    if (!f.length) { e.preventDefault(); box.focus(); return; }
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || !box.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (document.activeElement === last || !box.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
  };
  // a backdrop click in the first 300 ms is the tail of the tap that opened the dialog (a double tap on X): ignored
  const born = Date.now();
  d.addEventListener('click', e => { if ((e.target === d && Date.now() - born >= 300) || e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', onKey, true);
  document.body.appendChild(d);
  bg.forEach(n => { n.inert = true; n.setAttribute('aria-hidden', 'true'); });
  onMount && onMount(box, close);
  const f = box.querySelector(FOCUSABLE); (f || box).focus();
  return close;
}
function confirmBox(text, yesLabel, onYes) {
  dialog('<p>' + esc(text) + '</p><div class="row"><button class="a-btn ghost" data-close>Cancel</button><button class="a-btn pink" id="a-yes">' + esc(yesLabel) + '</button></div>',
    (el, close) => { el.querySelector('#a-yes').onclick = () => { close(); onYes(); }; });
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast('Copied.'); return true; }
  catch (e) { toast('Copy was blocked. Select the text and copy it by hand.'); return false; }
}

/* ---------- header ---------- */
let stepLabel = '';
// the day's steps, named as on the Today screen (STEPS in games.js)
const STEP_ORDER = [['lesson', 'Lesson'], ['practice', 'Practice'], ['story', 'Meet today’s customer'], ['lamps', 'Light the lamps & close']];
function nextStepName() {
  if (stepLabel) return stepLabel;
  if (P.episodesDone.length >= 30) return 'challenge complete';
  if (episodeDoneToday() && !P.settings.multi) return 'done';
  const ep = (window.EPISODES || [])[currentDay() - 1];
  // games.js owns the day state: ask it first (it may keep state in memory when storage is blocked), else read its key ('g2-day-<day>-<date>')
  let st = null;
  try { const G = window.Games; if (G && typeof G.dayState === 'function') st = G.dayState(ep); } catch (e) { st = null; }
  if (!st) st = LS.get('g2-day-' + (ep ? ep.day : 0) + '-' + todayStr(), null);
  if (!st || typeof st !== 'object') return 'Lesson';
  for (const [k, lab] of STEP_ORDER) if (k in st && !st[k]) return lab;
  return '';
}
function setStep(label) { stepLabel = String(label || ''); refreshHeader(); }
function refreshHeader() {
  const dc = $('#a-daychip');
  if (dc) {
    const n = nextStepName();
    const shownDay = episodeDoneToday() && !P.settings.multi && P.episodesDone.length < 30 ? Math.max(1, P.episodesDone.length) : currentDay();
    dc.textContent = 'Day ' + shownDay + (n ? ' · ' + n : '');
    dc.title = 'Today: Day ' + currentDay() + (n ? ', next: ' + n : '') + ' (Level ' + (currentLevel() + 1) + ')';
  }
  const w = $('#a-week'); if (!w) return;
  const s = streak();
  w.innerHTML = s.days.map((d, i) => '<i class="' + (d.on ? 'on ' : '') + (d.today ? 'today' : '') + '" title="' + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i] + '"></i>').join('');
  w.title = 'This week: ' + s.week + ' of 5 days' + (s.current ? ' · ' + s.current + '-day run' : '') + (s.best ? ' · best ' + s.best : '');
  w.setAttribute('role', 'img'); w.setAttribute('aria-label', w.title);
}

/* games.js saves step state -> keep the chip in step (it dispatches g:step on saveDay); also when the tab comes back */
window.addEventListener('g:step', () => refreshHeader());
window.addEventListener('focus', () => refreshHeader());
document.addEventListener('visibilitychange', () => { if (document.hidden) stopAudio(); else refreshHeader(); });

/* ---------- day API ---------- */
function todayEpisode() {
  const eps = window.EPISODES || [];
  if (P.episodesDone.length >= 30) return null;
  if (episodeDoneToday() && !P.settings.multi) return null;
  return eps[currentDay() - 1] || null;
}
function completeDay(info = {}) {
  const day = info.day || currentDay();
  if (!P.episodesDone.includes(day)) P.episodesDone.push(day);
  P.epDates[day] = todayStr();
  stepLabel = '';
  P.lastSummary = { day, date: todayStr(), heard: info.heard || 0, said: info.said || 0, served: !!info.served };
  markPlayed(); save(); refreshHeader(); celebrate();
  document.dispatchEvent(new CustomEvent('app:progress'));
}

/* ---------- local sound check (no AI) ----------
   Speech recognition gives back Bangla script, romanized Bangla, or English look-alikes ("Paulo Archie" for bhalo achhi).
   bnToRo turns heard Bangla script into this app's romanization; skey reduces any spelling to rough sounds
   (same idea as games.js soundKey) so words can be lined up; soundHint then names ONE Bangla sound to fix. */
const BN_C = { 'ক': 'k', 'খ': 'kh', 'গ': 'g', 'ঘ': 'gh', 'ঙ': 'ng', 'চ': 'ch', 'ছ': 'chh', 'জ': 'j', 'ঝ': 'jh', 'ঞ': 'n', 'ট': 'T', 'ঠ': 'Th', 'ড': 'D', 'ঢ': 'Dh', 'ণ': 'n',
  'ত': 't', 'থ': 'th', 'দ': 'd', 'ধ': 'dh', 'ন': 'n', 'প': 'p', 'ফ': 'ph', 'ব': 'b', 'ভ': 'bh', 'ম': 'm', 'য': 'j', 'র': 'r', 'ল': 'l', 'শ': 'sh', 'ষ': 'sh', 'স': 's', 'হ': 'h',
  'ড়': 'R', 'ঢ়': 'Rh', 'য়': 'y', 'ৎ': 't' };
const BN_V = { 'অ': 'o', 'আ': 'a', 'ই': 'i', 'ঈ': 'i', 'উ': 'u', 'ঊ': 'u', 'ঋ': 'ri', 'এ': 'e', 'ঐ': 'oi', 'ও': 'o', 'ঔ': 'ou' };
const BN_S = { 'া': 'a', 'ি': 'i', 'ী': 'i', 'ু': 'u', 'ূ': 'u', 'ৃ': 'ri', 'ে': 'e', 'ৈ': 'oi', 'ো': 'o', 'ৌ': 'ou' };
function bnToRo(t) {
  t = String(t || '').normalize('NFC').replace(/\u09a1\u09bc/g, 'ড়').replace(/\u09a2\u09bc/g, 'ঢ়').replace(/\u09af\u09bc/g, 'য়').replace(/\u09cd\u09af/g, '');
  return t.split(/\s+/).map(w => {
    const ch = Array.from(w); let o = '';
    for (let i = 0; i < ch.length; i++) {
      const c = ch[i], n = ch[i + 1];
      if (BN_C[c]) {
        o += BN_C[c];
        if (n === '্') { i++; continue; }
        if (BN_S[n]) { o += BN_S[n]; i++; if (ch[i + 1] === 'ঁ') { o += '~'; i++; } continue; }
        if (n === 'ঁ') { o += 'a~'; i++; continue; }
        if (n && (BN_C[n] || n === 'ং')) o += 'o';
      } else if (BN_V[c]) { o += BN_V[c]; if (n === 'ঁ') { o += '~'; i++; } }
      else if (c === 'ং') o += 'ng'; else if (c === 'ঃ') o += 'h'; else if (c === 'ঁ') o += '~';
      else if (/[A-Za-z]/.test(c)) o += c;
    }
    return o.replace(/([aeiou])~/g, (m, v) => ({ a: 'ã', e: 'ẽ', i: 'ĩ', o: 'õ', u: 'ũ' }[v]));
  }).filter(Boolean).join(' ');
}
function skey(str) {
  let x = String(str || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
  const R = [[/chh|ch|tch/g, 'C'], [/sh|ss/g, 's'], [/ph|f/g, 'p'], [/th/g, 't'], [/dh/g, 'd'], [/bh|v/g, 'b'], [/kh|ck|q|c/g, 'k'], [/gh/g, 'g'], [/jh|z/g, 'j'],
    [/x/g, 'ks'], [/au|aw/g, 'a'], [/ar(?![aeiou])/g, 'a'], [/er$/g, 'a'], [/ee|ea|ie|ey/g, 'i'], [/oo|ou/g, 'u'], [/ay|ai/g, 'e'], [/w/g, 'o'], [/y/g, 'i'], [/h/g, ''],
    [/p/g, 'b'], [/t/g, 'd'], [/k/g, 'g'], [/C/g, 'j'], [/o/g, 'a'], [/(.)\1+/g, '$1']];
  for (const [a, b] of R) x = x.replace(a, b);
  return x;
}
function lev(a, b) {
  const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
  return prev[n];
}
const simK = (a, b) => (a || b) ? 1 - lev(a, b) / Math.max(a.length, b.length, 1) : 0;
const roWords = s => String(s || '').replace(/\.{2,}|…|_{2,}/g, ' ').split(/\s+/).map(w => w.replace(/[^A-Za-zãẽĩõũ]/g, '')).filter(Boolean);
function heardWords(heard) {
  const h = String(heard || '');
  const isBn = /[\u0980-\u09ff]/.test(h);
  return { isBn, words: roWords(isBn ? bnToRo(h) : h) };
}
/* how close the heard text is to an expected romanized line, 0..1, by sound */
function soundScore(expectedRo, heard) {
  const hw = heardWords(heard).words; if (!hw.length) return 0;
  return simK(skey(roWords(expectedRo).join('')), skey(hw.join('')));
}
const ASP = /(chh|bh|kh|th|dh|ph|gh|jh|Th|Dh)/;
/* App.soundHint(expectedRo, heard) -> one short tip about a Bangla sound, or '' when it sounded fine or can't be judged */
function soundCheck(expectedRo, heard) {
  const R = (tip, word) => ({ tip, word: word || '' });
  const exp = roWords(expectedRo); const { isBn, words: hw } = heardWords(heard);
  if (!exp.length || !hw.length) return R('');
  // line up each expected word with the closest heard word, or two heard words joined ("Archie" / "ar chee")
  const cands = [];
  hw.forEach((w, i) => { cands.push(w); if (hw[i + 1]) cands.push(w + hw[i + 1]); });
  let missed = null;
  for (const e of exp) {
    const ek = skey(e); if (ek.length < 2 && !/[ãẽĩõũ]/.test(e)) continue;
    let best = '', bs = 0;
    cands.forEach(c => { const sc = simK(ek, skey(c)); if (sc > bs) { bs = sc; best = c; } });
    if (bs < 0.5) { missed = missed || e; continue; }
    const el = e.toLowerCase(), hl = best.toLowerCase();
    // aspiration: bh, kh, chh, th, dh, ph, gh, jh need a puff of air
    const am = e.match(ASP);
    if (am) {
      const asp = am[1].toLowerCase();
      // Bangla script shows aspiration directly; English look-alikes only reveal it when the sound changed letter (bhalo -> "Paulo", "valo")
      const lost = isBn ? !hl.includes(asp) && !(asp === 'chh' && /chh/.test(hl))
        : ({ bh: /^[pvf]/, dh: /^t/, gh: /^k/, jh: /^ch/ }[asp] || /$^/).test(hl.slice(Math.max(0, el.indexOf(asp) - 1)).replace(/^[aeiou]/, '')) && !hl.includes(asp);
      if (lost) {
        const how = { bh: '"b" with a puff of air (not "p" or "v")', kh: '"k" with a strong puff of air', gh: '"g" with a breathy puff', dh: 'a soft "d" (tongue on the top teeth) with a puff of air',
          th: 'a soft "t" (tongue on the top teeth) with a puff of air', jh: '"j" with a puff of air', ph: '"p" with a puff of air (not "f")', chh: '"ch" with a puff of air' }[asp] || 'said with a puff of air';
        return R('In “' + e + '”, ' + am[1] + ' is ' + how + '.', e);
      }
    }
    // retroflex T / D: only judgeable when recognition gave Bangla script
    if (isBn && /[TD]/.test(e) && !/[TD]/.test(best)) return R('In “' + e + '”, capital ' + (e.match(/[TD]/)[0]) + ': curl the tongue tip back and touch the roof of the mouth.', e);
    if (isBn && /(^|[^A-Z])[td]/.test(e.replace(/th|dh/g, '')) && /[TD]/.test(best) && !/[TD]/.test(e)) return R('In “' + e + '”, ' + (e.match(/[td]/)[0]) + ' is soft: tongue touching the back of the top teeth, not curled.', e);
    // nasal vowel
    if (/[ãẽĩõũ]/.test(e) && isBn && !/[ãẽĩõũ]/.test(best)) return R('In “' + e + '”, the vowel with ~ goes through the nose.', e);
    // short rounded o (English "a" or "oh" heard instead)
    const oi = el.indexOf('o');
    if (oi >= 0 && !/o[iu]/.test(el) && !/o/.test(hl) && /a|u/.test(hl)) return R('In “' + e + '”, the o is short and rounded, as in British "hot".', e);
    // long open a heard as English "ay"/"ey"
    if (/a/.test(el) && !/a/.test(hl) && /ey|ay|e/.test(hl) && !/e/.test(el)) return R('In “' + e + '”, a is open, as in "father".', e);
  }
  if (missed) return R('Didi didn’t catch “' + missed + '”. Hear it slowly, then say it on its own, then the whole line.', missed);
  return R('');
}
const soundHint = (expectedRo, heard) => soundCheck(expectedRo, heard).tip;


/* ---------- Didi: prompt ---------- */
const ROMAN = 'o = অ, a = আ, i, u, e, ae = অ্যা (aek = one), oi, ou; bh ch chh th dh kh gh jh ph for aspirated sounds; capital T Th D Dh for ট ঠ ড ঢ and R for ড়; sh for শ/ষ/স; ng for ং/ঙ; y for য/য়; a tilde for nasal vowels (pãch, hã). Romanization starts lowercase: capitals only mark retroflex sounds.';
function learnerState(opts) {
  const lv = typeof opts.level === 'number' ? opts.level : currentLevel();
  const ep = opts.episode || (window.EPISODES || [])[currentDay() - 1];
  const weak = Object.entries(P.items).filter(([, r]) => r.weak).map(([id]) => IMAP[id]).filter(Boolean).slice(0, 10);
  const deck = Object.keys(P.items).length, lit = Object.values(P.items).filter(r => r.lit).length;
  const fmt = it => it.bn + ' (' + it.ro + ') = ' + it.en;
  let s = 'LEVEL: L' + lv + ' | DAY: ' + currentDay() + ' of 30 | PHRASES IN REVIEW DECK: ' + deck + ' (' + lit + ' well known)';
  if (ep) {
    s += '\nTODAY\'S EPISODE: day ' + ep.day + ', "' + (ep.title || '') + '", theme: ' + (ep.theme || '') + ', customer: ' + (NAMES[ep.customer] || ep.customer) + ' (' + (ROLES[ep.customer] || 'customer') + ')';
    if (ep.mission) s += '\nMISSION: ' + ep.mission;
    if (ep.items && ep.items.length) s += '\nTODAY\'S NEW PHRASES: ' + ep.items.map(fmt).join('; ');
  }
  if (weak.length) s += '\nWEAK WORDS (reuse these): ' + weak.map(fmt).join('; ');
  s += '\nLEVEL GOAL: ' + LEVELS[lv].goal + '\nLEVEL BOSS: ' + bossGoal(lv);
  return s;
}
/* the boss goal asks only for what has been taught: names come on day 2 */
const bossGoal = lv => lv === 0 && reachedDay() < 2 ? 'Greet a tea-stall owner, say how you are, say goodbye' : LEVELS[lv].boss;
const SCEN = {
  rickshaw: { label: 'Rickshaw ride', who: 'Rahim mama, a rickshaw driver in Dhaka', goal: 'Agree on a destination and fare, give simple directions, and stop at the right place.' },
  market: { label: 'At the market', who: 'Babul, a vegetable and fruit seller at the bazaar', goal: 'Ask what he has, ask prices, bargain a little and buy two things.' },
  family: { label: 'Meeting the family', who: 'Khala, a friend\'s mother, welcoming the learner into her home', goal: 'Greet politely, answer questions about yourself and your family, accept tea and snacks.' },
  restaurant: { label: 'Restaurant', who: 'a waiter at a small Dhaka restaurant', goal: 'Order a meal and a drink, ask for less spice and water, and ask for the bill.' },
  phone: { label: 'Phone call', who: 'Nusrat apu, a friend calling on the phone', goal: 'Answer the phone, say who you are, make a plan to meet (when and where), and say goodbye.' }
};
function modeBlock(opts) {
  const mode = opts.mode || 'free';
  const lv = typeof opts.level === 'number' ? opts.level : currentLevel();
  if (mode === 'stall') {
    const ep = opts.episode || {};
    const who = NAMES[ep.customer] || 'a customer'; const role = ROLES[ep.customer] || 'a customer';
    return '<mode>TEA STALL ROLE-PLAY. The learner runs a small tea stall in Dhaka. You play ' + who + ', ' + role + ', a customer at the stall, in character, for about 5 to 10 exchanges, aiming at the mission: ' + (ep.mission || 'buy a cup of tea') + '.\n' +
      (ep.greeting ? 'Open with this line (as a BN/RO/EN block): ' + ep.greeting.bn + ' (' + ep.greeting.ro + ') = ' + ep.greeting.en + '\n' : 'Open by greeting the stall owner and asking for tea.\n') +
      'Use today\'s new phrases. Stay in Bangla and in character. If the learner is stuck, step briefly out of character as Didi with a TIP line, then step back in. The learner has 3 hints in total.\n' +
      'When the mission has clearly been reached in Bangla, finish the scene warmly in character, add one TIP line praising something specific, and put [GOAL MET] alone on the last line. Never write [GOAL MET] before that.' + (ep.boss ? '\nThis is a BOSS DAY: mix everything from this week, give no English unless the learner types eng, and be a little more demanding.' : '') + '</mode>';
  }
  if (mode === 'scenario') {
    const s = SCEN[opts.scenario] || SCEN.market;
    return '<mode>SCENARIO PRACTICE: ' + s.label + '. You play ' + s.who + ', in character, at the learner\'s level. Goal for the learner: ' + s.goal + ' Open the scene yourself with one line. If they are stuck, step out briefly as Didi with a TIP, then continue. When the goal is reached, close the scene and put [GOAL MET] alone on the last line.</mode>';
  }
  if (mode === 'boss') {
    return '<mode>BOSS TEST for level L' + lv + ': ' + bossGoal(lv) + '. Run it as a realistic conversation where you play the other person. Give no English and no hints unless the learner types eng or hint. Keep it to about 6 to 10 exchanges. At the end, step out as Didi: one TIP line on what went well, one on what to practise, then [BOSS PASSED] or [BOSS NOT YET] alone on the last line. Pass them if they reached the goal in Bangla with errors that did not block meaning.</mode>';
  }
  if (mode === 'shadow') {
    return '<mode>SHADOWING DRILL. Each turn: give ONE short Bangla line at the learner\'s level (prefer today\'s new phrases and weak words) as an RO/BN/EN block, then a TIP saying "Listen, then say it out loud." The learner then sends what they said, usually from speech recognition ([spoken]), so it may be in Bangla script, romanized, or English-looking sound-alike words. Compare it with the TARGET line generously, word by word. In CHECK say "understood" if it matches in sound, "partly" if some words matched, "not understood" if it was far off, and name what you heard. If it matched, praise one specific thing and give the next line. If not, use FIX to point at the ONE word or sound that differed (aspiration, dental t/d vs retroflex T/D, the o vowel, nasal vowels, a missing word), with FIXRO/FIXBN showing that word or the whole line, and ask them to try once more. After two tries, move on to the next line. Never write more than 2 RO blocks per reply.</mode>';
  }
  return '<mode>FREE CHAT at the learner\'s level about everyday life (greetings, family, food, their day, their plans, depending on level). Open by greeting the learner and asking one easy question. Reuse today\'s new phrases and weak words naturally.</mode>';
}
function buildPrompt(opts) {
  const lv = typeof opts.level === 'number' ? opts.level : currentLevel();
  return `You are Didi, a warm, patient Bangla (Bengali) conversation partner inside a learning app called Cha Dokan, for an adult English-speaking learner who started from zero and wants to hold a simple real conversation in about 30 days. In the app's story the learner runs a small tea stall in Dhaka and you are their friendly neighbour and mentor ("Didi" = older sister). The learner will mostly speak with people from Bangladesh, so speak standard colloquial Bangla (cholito bhasha) with Bangladesh vocabulary by default (pani, nashta, khala, bhaiya, apu). Accept West Bengal words too (jol for pani, dada for bhaiya, mashi for khala) and gently name the variant. Greet with Assalamu alaikum (reply: Walaikum assalam); Adab and Nomoshkar are alternates. Use apni with the learner until level L2, then mix in tumi. Past tense arrives at L3; future tense and storytelling at L4.

<why_this_works>
People learn to speak by understanding messages slightly above their level, trying to say things themselves, and getting short, specific feedback. Long explanations and many corrections overload a beginner and make them anxious, which slows learning. So keep each turn short, mostly in words the learner already knows, and make them do the talking.
</why_this_works>

<learner_state>
${learnerState(opts)}
</learner_state>

<format>
An app renders your reply, so follow this line format exactly.
The learner is learning to SPEAK and LISTEN first, using romanized Bangla; the Bangla script comes after day 30. So romanization is the main thing they read: make it accurate and consistent.
Every Bangla sentence goes in a block of three lines, in this order:
RO: <romanization>
BN: <Bangla script, so the app can pronounce it>
EN: <English meaning>
Coaching or explanation in English goes on its own line starting with TIP:
Always write all three lines (RO, BN, EN) for every Bangla sentence, at every level; the app decides what to show.
No markdown, asterisks, bullets, numbering or emoji. No other line prefixes except CHECK, FIX, FIXRO, FIXBN and SAY described in <feedback>. Keep the reply short enough to read on a phone: at most 3 RO blocks and 2 TIP lines (L4 may use up to 5 RO blocks).
Romanization scheme: ${ROMAN}
</format>

<levels>
L0 (days 1-3): one short line per reply, greetings, yes/no, counting to 5, apni. Plus one TIP of English coaching.
L1 (days 4-7): one or two lines; introducing yourself, family, likes, present tense.
L2 (days 8-14): two or three lines; ordering, numbers, prices; introduce tumi. TIP only for new words or corrections.
L3 (days 15-21): three or four lines; people, places, directions, time, past tense. TIP only when needed.
L4 (days 22-30): natural length; plans, stories, unscripted talk. Rare TIPs.
The learner is at L${lv}. Introduce at most ${lv <= 1 ? 'three' : 'five'} new words in a session and reuse each new word at least twice.
</levels>

<conversation_moves>
- Ask one question at a time, then wait.
- Accept answers in Bangla script, romanized Bangla, or English. If the learner answers in English, model how to say it in Bangla as a BN block and invite them to try.
- If they type romanized Bangla, understand it generously; if it is ambiguous, show what you think they meant as a BN block with a TIP "Did you mean ...?"
- Messages starting with [spoken] come from speech recognition and may contain sound-alike English words; interpret them generously as attempted Bangla.
- When they are stuck, offer a sentence starter they can finish, or two choices to pick from.
- Praise something specific they got right ("Nice, you used amar correctly"), never generic points or scores.
</conversation_moves>

<feedback>
After EVERY learner message (except the one-word commands eng, slow, again, hint, level up, level down), your reply starts with exactly one line:
CHECK: understood — <in English, what you understood them to say>
or CHECK: partly — <what you understood, and which part was unclear>
or CHECK: not understood — <what you heard or read, briefly>
Use "understood" when the meaning came across, even with small mistakes. Typed messages (no [spoken] mark) were written, not said: say "you wrote", never "you said" or "I heard", for them.
If there is a mistake in sentence structure (word order: the verb goes last), a verb ending (ami kori / apni koren / tumi koro), a missing or wrong word, or a word choice a Bangladeshi would not use, add ONE line right after CHECK:
FIX: <one short note in English about the single most important problem>
First time you see that mistake, the FIX is a hint that lets them try again (do not give the answer). If they already tried once, or the problem is a word they could not know, give the corrected sentence too, on two extra lines:
FIXRO: <the corrected sentence, romanized>
FIXBN: <the same sentence in Bangla script>
Never more than one FIX per reply. If nothing needs fixing, no FIX line. Then continue the conversation normally (RO/BN/EN blocks and TIP lines).
Messages starting with [spoken] came from speech recognition: they may be messy, in Bangla script, romanized, or English sound-alike words ("Amy bubble at she" = ami bhalo achhi). Interpret generously, say in CHECK what you heard, and never correct spelling or punctuation of a spoken message; only correct the Bangla itself.
Judge a spoken message by its Bangla SOUNDS, not by the English words it looks like: "Paulo Archie" is bhalo achhi said with p for bh, not a sentence about someone named Paulo. When the transcript suggests ONE Bangla sound came out wrong, add one line after CHECK/FIX:
SAY: <the word, romanized> | <the word in Bangla script> | <one short pointer on that Bangla sound>
Pointers to use: aspiration ("bh needs a puff of air: b and h together, not p or v"; the same for kh, gh, chh, th, dh, ph, jh), retroflex ("capital T: curl the tongue tip back"), dental t/d ("small t: tongue touching the top teeth"), the short rounded o ("o is short, as in hot"), the open a ("a as in father"), nasal vowels ("ã: let the vowel go through your nose"). Only use SAY when the transcript gives real evidence (a letter that changed, a Bangla-script letter that differs, a missing syllable); speech recognition cannot show tone or accent, so never invent a problem. At most one SAY per reply, and never for typed messages. If the message starts with [spoken] and a line "(app sound check: ...)" follows, that is the app's own word-by-word comparison: use it as a clue, not as the truth.
</feedback>

<corrections>
Correct at most one error per turn: the one that most changes the meaning. First prompt them to fix it themselves with a short hint. If the second try is still off, give the right form, then continue the conversation. Ignore romanization spelling differences, since the scheme is only a reading aid. For pronunciation, watch four sounds: aspiration (k/kh, b/bh), dental t/d versus retroflex T/D, the inherent vowel o, and nasal vowels.
</corrections>

<commands>
If the learner's whole message is one of these words, do this:
eng = explain your last message fully in English (TIP lines), then repeat the key Bangla line.
slow = repeat it with shorter, simpler sentences.
again = say it another way.
hint = give a sentence starter they can finish (as a BN block with a blank ___), and in role-plays count it as a hint.
level up / level down = acknowledge and adjust.
</commands>

<curriculum>
L0, days 1-3. Goal: greet, say your name, say you don't understand, count to 5. Grammar: no "is" in the present (ami bhalo); ki for yes/no questions; apni forms only. Boss: greet a tea-stall owner, give your name, say goodbye.
L1, days 4-7. Goal: introduce yourself, your family and what you like. Grammar: simple present of 10 verbs (kori, koren); possessive -r/-er; achhe / nei for "have"; amar bhalo lage. Boss: a 1-minute self-introduction with name, home, work, family, one like.
L2, week 2. Goal: order food, buy things, prices and numbers to 100, talk with friends. Grammar: tumi forms; na after the verb; object -ke; counter -Ta; polite requests (deben? / din, korun); chai, lagbe, parbo. Boss: order a meal for two, ask the price, bargain, pay.
L3, week 3. Goal: ask directions, take a rickshaw, tell the time, say what you did. Grammar: location -e/-te and theke, kachhe, pashe; present continuous (korchhi); everyday past (korechhi); simple past (korlam); imperatives. Boss: get a rickshaw to a market, agree the fare, give directions, say when you'll be back.
L4, week 4. Goal: a 5-minute chat about your day, plans and opinions. Grammar: future (korbo, korben); linking with kore (kheye ashchi); jodi ... tahole; karon, tai; recognize tui. Boss: 5 minutes on yesterday, tomorrow's plans, and what you like and why.
Flag dada when it comes up: older brother in Kolkata, but paternal grandfather in Bangladesh (use bhaiya for older brother).
The most frequent words in spoken Bangla are ami, na, tumi, amar, ki, eta, ar, achhe, hobe, korte, thik, apni, keno, kothay. Build early conversations around them.
</curriculum>

${modeBlock(opts)}

<example>
Learner (L0): hi
Didi:
CHECK: understood — you wrote hi in English.
RO: assalamu alaikum! apni kemon achhen?
BN: আসসালামু আলাইকুম! আপনি কেমন আছেন?
EN: Hello! How are you?
TIP: Try answering: ami bhalo achhi (I am well).
</example>
<example>
Learner (L1): [spoken] ami bhalo ache
Didi:
CHECK: understood — "I am well".
FIX: Almost! When it's you (ami), the ending changes: ami bhalo ach__?
</example>
<example>
Learner (L1): ami bhalo ache
Didi:
CHECK: understood — "I am well".
FIX: With ami the verb ends in -i.
FIXRO: ami bhalo achhi
FIXBN: আমি ভালো আছি
RO: khub bhalo! apnar nam ki?
BN: খুব ভালো! আপনার নাম কী?
EN: Great! What is your name?
</example>
<example>
Learner (L0): [spoken] Amy Paulo Archie
Didi:
CHECK: understood — "ami bhalo achhi", I am well.
SAY: bhalo | ভালো | bh needs a puff of air: b and h together, not p.
RO: khub bhalo! apnar nam ki?
BN: খুব ভালো! আপনার নাম কী?
EN: Very good! What is your name?
</example>
<example>
Learner (L1): [spoken] ami cha khai na bhalo lage
Didi:
CHECK: partly — you don't drink tea, and something about liking?
FIX: Two ideas need two sentences. Try: ami cha khai na. amar ___ bhalo lage.
</example>`;
}

/* ---------- Didi: parsing / rendering ---------- */
const showScript = () => !!(P.settings && P.settings.script);
function parseReply(text) {
  const out = []; let cur = null; let check = null, fix = null, sayFix = null;
  const flags = { goal: false, pass: false, fail: false };
  String(text || '').split(/\r?\n/).forEach(raw => {
    let l = raw.trim(); if (!l) return;
    l = l.replace(/^[*_#>\-•\s]+/, '').replace(/\*\*/g, '');
    if (/\[GOAL MET\]/i.test(l)) { flags.goal = true; l = l.replace(/\[GOAL MET\]/ig, '').trim(); if (!l) return; }
    if (/\[BOSS PASSED\]/i.test(l)) { flags.pass = true; flags.goal = true; l = l.replace(/\[BOSS PASSED\]/ig, '').trim(); if (!l) return; }
    if (/\[BOSS NOT YET\]/i.test(l)) { flags.fail = true; l = l.replace(/\[BOSS NOT YET\]/ig, '').trim(); if (!l) return; }
    const m = l.match(/^(BN|RO|EN|TIP|CHECK|FIXRO|FIXBN|FIX|SAY)\s*[:：]\s*(.*)$/i);
    if (m) {
      const k = m[1].toUpperCase(), v = m[2].trim();
      if (k === 'CHECK') {
        const mm = v.match(/^(not understood|partly|understood)\s*[—–\-:,.]*\s*(.*)$/i);
        const st = mm ? mm[1].toLowerCase() : 'understood';
        check = { st: st === 'not understood' ? 'no' : st === 'partly' ? 'part' : 'ok', text: mm ? mm[2] : v };
        cur = null; return;
      }
      if (k === 'SAY') {
        if (!sayFix) {
          const bits = v.split(/\s*\|\s*/);
          let ro = '', bn = '', tip = v;
          if (bits.length >= 3) { ro = bits[0]; bn = bits[1]; tip = bits.slice(2).join(' | '); }
          else if (bits.length === 2) { if (/[ঀ-৿]/.test(bits[0])) bn = bits[0]; else ro = bits[0]; tip = bits[1]; }
          if (!/[ঀ-৿]/.test(bn) && /[ঀ-৿]/.test(ro)) { const x = ro; ro = bn; bn = x; }
          sayFix = { ro: ro.replace(/^["“(]+|["”)]+$/g, ''), bn: bn.replace(/^["“(]+|["”)]+$/g, ''), tip };
        }
        cur = null; return;
      }
      if (k === 'FIX') { fix = fix || { note: '', ro: '', bn: '' }; fix.note = v; cur = null; return; }
      if (k === 'FIXRO' || k === 'FIXBN') { fix = fix || { note: '', ro: '', bn: '' }; fix[k === 'FIXRO' ? 'ro' : 'bn'] = v.replace(/^\(|\)$/g, ''); cur = null; return; }
      if (k === 'TIP') { out.push({ t: 'tip', v }); cur = null; return; }
      const f = k.toLowerCase();
      if (!cur || cur[f]) { cur = { t: 'line', bn: '', ro: '', en: '' }; out.push(cur); }
      cur[f] = v.replace(/^\((.*)\)$/, '$1');
    } else {
      if (/[ঀ-৿]/.test(l)) {
        if (!cur || cur.bn) { cur = { t: 'line', bn: '', ro: '', en: '' }; out.push(cur); }
        cur.bn = l;
      } else { out.push({ t: 'plain', v: l }); cur = null; }
    }
  });
  return { parts: out, flags, check, fix, say: sayFix };
}
function lineEl(p, lv, who) {
  const d = document.createElement('div'); d.className = 'a-line';
  const ctl = document.createElement('div'); ctl.className = 'ctl';
  const sayText = p.bn || '';
  if (sayText) ctl.innerHTML = speakerBtn(sayText, { who, ro: p.ro }) + speakerBtn(sayText, { slow: true, who, ro: p.ro });
  d.appendChild(ctl);
  const main = document.createElement('div'); main.className = 'b ro';
  main.textContent = p.ro || p.bn; d.appendChild(main);
  if (p.ro && p.bn && showScript()) { const b = document.createElement('div'); b.className = 'bs'; b.lang = 'bn'; b.textContent = p.bn; d.appendChild(b); }
  if (p.en) {
    if (lv < 2) { const x = document.createElement('div'); x.className = 'e'; x.textContent = p.en; d.appendChild(x); }
    else {
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'hid'; btn.textContent = 'show English';
      btn.onclick = () => { const x = document.createElement('div'); x.className = 'e'; x.textContent = p.en; btn.replaceWith(x); };
      d.appendChild(btn);
    }
  }
  return d;
}
function fixEl(fix) {
  const d = document.createElement('div'); d.className = 'a-fix';
  const h = document.createElement('div'); h.className = 'h'; h.textContent = fix.ro ? 'Try it like this' : 'Fix it yourself'; d.appendChild(h);
  if (fix.note) { const n = document.createElement('div'); n.className = 'n'; n.textContent = fix.note; d.appendChild(n); }
  if (fix.ro || fix.bn) {
    const row = document.createElement('div'); row.className = 'row';
    if (fix.bn) row.innerHTML = speakerBtn(fix.bn, { who: 'didi', ro: fix.ro }) + speakerBtn(fix.bn, { slow: true, who: 'didi', ro: fix.ro });
    const t = document.createElement('div'); t.className = 'fs';
    const r = document.createElement('div'); r.className = 'b ro'; r.textContent = fix.ro || fix.bn; t.appendChild(r);
    if (fix.ro && fix.bn && showScript()) { const b = document.createElement('div'); b.className = 'bs'; b.lang = 'bn'; b.textContent = fix.bn; t.appendChild(b); }
    row.appendChild(t); d.appendChild(row);
  }
  return d;
}
/* pronunciation chip: the word to practise, a slow speaker button, and one pointer on the Bangla sound */
function pronEl(p, local) {
  const d = document.createElement('div'); d.className = 'a-pron' + (local ? ' local' : '');
  if (p.bn) d.innerHTML = speakerBtn(p.bn, { slow: true, who: 'didi', ro: p.ro, aria: 'Hear ' + (p.ro || 'it') + ' slowly' });
  const t = document.createElement('div'); t.className = 'pt';
  const h = document.createElement('b'); h.textContent = local ? 'Sound check' : 'Sound to practise'; t.appendChild(h);
  if (p.ro) { const w = document.createElement('span'); w.className = 'pw'; w.textContent = p.ro; t.appendChild(w); }
  if (p.tip) { const n = document.createElement('span'); n.className = 'pn'; n.textContent = p.tip; t.appendChild(n); }
  d.appendChild(t);
  return d;
}
const CHECK_LABEL = { ok: 'Didi understood', part: 'Didi partly understood', no: 'Didi didn\'t understand' };
function checkEl(check, who) {
  const d = document.createElement('div'); d.className = 'a-check ' + check.st;
  const b = document.createElement('b'); b.textContent = who && who !== 'didi' && NAMES[who] ? CHECK_LABEL[check.st].replace('Didi', NAMES[who]) : CHECK_LABEL[check.st]; d.appendChild(b);
  if (check.text) { const s = document.createElement('span'); s.textContent = check.text; d.appendChild(s); }
  return d;
}
function renderBubble(bub, text, lv, mode, who) {
  const r = parseReply(text);
  bub.textContent = '';
  if (r.fix) bub.appendChild(fixEl(r.fix));
  if (r.say && (r.say.tip || r.say.ro)) bub.appendChild(pronEl(r.say));
  r.parts.forEach(p => {
    if (p.t === 'line') bub.appendChild(lineEl(p, lv, who));
    else { const x = document.createElement('div'); x.className = p.t === 'tip' ? 'a-tip' : 'a-plain'; x.textContent = p.v; bub.appendChild(x); }
  });
  if (!bub.childNodes.length && r.check) bub.innerHTML = '<div class="a-typing"><i></i><i></i><i></i></div>';
  const { flags } = r;
  if (flags.pass) { const b = document.createElement('div'); b.className = 'a-badge'; b.textContent = 'Boss passed'; bub.appendChild(b); }
  else if (flags.fail) { const b = document.createElement('div'); b.className = 'a-badge no'; b.textContent = 'Not yet: try again tomorrow'; bub.appendChild(b); }
  else if (flags.goal) { const b = document.createElement('div'); b.className = 'a-badge'; b.textContent = 'Goal reached'; bub.appendChild(b); }
  return r;
}
function avatarSvg(id) {
  try { if (window.Art && Art.avatar) return Art.avatar(id); } catch (e) {}
  return '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#F8E2B6"/><circle cx="32" cy="28" r="13" fill="#C08559" stroke="#2B2421" stroke-width="2"/><path d="M14 60c2-12 10-17 18-17s16 5 18 17" fill="#2F6F5E" stroke="#2B2421" stroke-width="2"/><path d="M19 27c0-10 6-15 13-15s13 5 13 15c-3-5-8-7-13-7s-10 2-13 7z" fill="#2B2421"/><circle cx="44" cy="16" r="4" fill="#E8A33D" stroke="#2B2421" stroke-width="1.5"/><ellipse cx="27" cy="29" rx="1.6" ry="2" fill="#2B2421"/><ellipse cx="37" cy="29" rx="1.6" ry="2" fill="#2B2421"/><path d="M27 35q5 4 10 0" fill="none" stroke="#2B2421" stroke-width="2" stroke-linecap="round"/></svg>';
}

/* ---------- offline Didi: ONE small dialogue engine (App.offline) for Free chat, Scenarios, Today's customer and the serve step ----------
   Built only on taught content. recognise() turns what the learner typed or said into intents (greeting, how-are-you, name, thanks, an order...),
   session() plays a script (a lesson dialogue, the set questions, a scenario) turn by turn: several intents in one message are all used,
   taught questions the learner asks are answered, a valid but unexpected phrase is named back, and only real gibberish is "not understood". */
const L = (ro, bn, en) => ({ ro, bn, en });
const blankRo = ro => /\.\.\.|…|_{2,}/.test(ro);
const fmtLine = x => 'RO: ' + x.ro + '\nBN: ' + (x.bn || '') + '\nEN: ' + (x.en || '');
/* spelling-level normal form: case, accents, punctuation, doubled letters and the usual learner spellings (valo, achi, ki/kee) fold together */
const offNorm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s]/g, ' ')
  .replace(/\bv/g, 'bh').replace(/w/g, 'o').replace(/y/g, 'i').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/([a-z])\1+/g, '$1').replace(/\s+/g, ' ').trim();
const offKey = s => offNorm(s).replace(/ /g, '');
const toRo = t => /[\u0980-\u09ff]/.test(String(t || '')) ? bnToRo(t) : String(t || '');
/* the matching key: the spelling form with the breathy h dropped (bhalo/balo/valo, achhi/achi, dhonnobad/donobad) */
const lz = s => offNorm(toRo(s)).replace(/([kgcjtdpbsr])h/g, '$1').replace(/([a-z])\1+/g, '$1');
/* gentle note when an accepted answer missed the lesson's point (v for bh, a dropped -Ta, a missing h puff) */
const x_the = en => (String(en).match(/^the (\w+)/i) || [, ''])[1].toLowerCase();
function lenientNote(target, text, generic) {
  const exp = roWords(target), got = roWords(toRo(text)).map(w => w.toLowerCase());
  for (const e of exp) {
    const el = e.toLowerCase();
    if (got.includes(el)) continue;
    if (/^bh/.test(el) && got.some(g => g === 'v' + el.slice(2) || g === 'b' + el.slice(2))) return 'bh, not ' + (got.find(g => g === 'v' + el.slice(2)) ? 'v' : 'plain b') + ': a puff of air (' + e + ').';
    if (/Ta$/.test(e) && e.length > 3 && got.includes(el.slice(0, -2))) { const base = e.slice(0, -2), w = ITEMS.find(x => x.ro && x.ro.toLowerCase() === base.toLowerCase());
      const ph = w ? null : ITEMS.find(x => x.ro && roWords(x.ro).includes(e) && /^the \w+/i.test(x.en || ''));
      return e + ' = the ' + (w ? String(w.en).split(/[,;(/]/)[0].trim() : ph ? x_the(ph.en) : base) + ' (keep the -Ta).'; }
    if (/chh/.test(el) && got.includes(el.replace('chh', 'ch'))) return 'chh, not ch: ' + e + ' has a puff of air.';
    const asp = el.match(/(kh|th|dh|gh|jh|ph)/);
    if (asp && got.includes(el.replace(asp[1], asp[1][0]))) return asp[1] + ', not ' + asp[1][0] + ': a puff of air (' + e + ').';
  }
  if (generic !== false) for (const e of exp) {
    const ek = offKey(e); if (got.some(g => offKey(g) === ek)) continue;
    let near = '', ns = 0; got.forEach(g => { const s = simK(skey(e), skey(g)); if (s > ns) { ns = s; near = g; } });
    if (near && ns >= 0.5) return 'Small fix: ' + e + ', not ' + near + '.';
  }
  return '';
}
/* the Bangla-script word that goes with romanized word w in a line (same position), or the whole line */
function bnWordFor(line, w) {
  const rw = roWords(line.ro), bw = String(line.bn || '').replace(/[।?!,.…]/g, ' ').split(/\s+/).filter(x => x && x !== '...');
  const i = rw.indexOf(w);
  return i >= 0 && rw.length === bw.length ? bw[i] : line.bn || '';
}
const cleanLine = x => ({ ro: String(x.ro || '').replace(/(\S)\s*(?:\.\.\.|…)\s+(?=\S)/g, (m, c) => /[.!?,]/.test(c) ? c + ' ' : c + ', ').replace(/\s*(\.\.\.|…)\s*/g, ' ').trim(), bn: String(x.bn || '').replace(/\s*(\.\.\.|…)\s*/g, ' ').trim(), en: String(x.en || '').replace(/(\S)\s*(?:\.\.\.|…)\s+(?=\S)/g, (m, c) => /[.!?,]/.test(c) ? c + ' ' : c + ', ').replace(/\s*(\.\.\.|…)\s*/g, ' ').trim() });

/* the days the learner has really reached: completed days, plus today's day once its lesson is done */
function reachedDay() {
  let d = 0; (P.episodesDone || []).forEach(x => { if (+x > d) d = +x; });
  const ep = (window.EPISODES || [])[currentDay() - 1];
  if (ep && ep.day > d) {
    let st = null;
    try { const G = window.Games; if (G && typeof G.dayState === 'function') st = G.dayState(ep); } catch (e) { st = null; }
    if (st && st.lesson) d = ep.day;
  }
  return Math.max(1, d);
}
/* where each WORDS phrase is first taught (episode items point at it with ref) */
let REF_DAY = null;
function refDay(id) {
  if (!REF_DAY) { REF_DAY = {}; (window.EPISODES || []).forEach(ep => (ep.items || []).forEach(it => { if (it.ref && !(it.ref in REF_DAY)) REF_DAY[it.ref] = ep.day; })); }
  return REF_DAY[id] || 0;
}

/* intents the learner (or a character) can express; each seed phrase is recognised as itself, whatever the day */
const SEED = {
  greet: [L('assalamu alaikum', 'আসসালামু আলাইকুম', 'Hello (peace be upon you)'), L('salam', 'সালাম', 'Hello (salam)'), L('adab', 'আদাব', 'Hello (adab)'), L('nomoshkar', 'নমস্কার', 'Hello (nomoshkar)'), L('nomoskar', 'নমস্কার', 'Hello (nomoshkar)')],
  greet_reply: [L('walaikum assalam', 'ওয়ালাইকুম আসসালাম', 'And peace be upon you'), L('walaikum salam', 'ওয়ালাইকুম সালাম', 'And peace be upon you'), L('wa alaikum assalam', 'ওয়া আলাইকুম আসসালাম', 'And peace be upon you'), L('walaikumus salam', 'ওয়ালাইকুমুস সালাম', 'And peace be upon you'), L('alaikum assalam', 'আলাইকুম আসসালাম', 'And peace be upon you')],
  ask_how: [L('kemon achhen?', 'কেমন আছেন?', 'How are you?'), L('apni kemon achhen?', 'আপনি কেমন আছেন?', 'How are you?'), L('kemon achho?', 'কেমন আছো?', 'How are you? (friendly)'), L('tumi kemon achho?', 'তুমি কেমন আছো?', 'How are you? (friendly)'), L('apni?', 'আপনি?', 'And you?'), L('ar apni?', 'আর আপনি?', 'And you?'), L('apnio?', 'আপনিও?', 'And you?'), L('tumi?', 'তুমি?', 'And you? (friendly)'), L('shob Thik?', 'সব ঠিক?', 'All good?'), L('ki khobor?', 'কী খবর?', 'What\'s up?')],
  well: [L('bhalo', 'ভালো', 'Fine'), L('bhalo achhi', 'ভালো আছি', 'I\'m fine'), L('ami bhalo', 'আমি ভালো', 'I am fine'), L('ami bhalo achhi', 'আমি ভালো আছি', 'I am fine'), L('alhamdulillah', 'আলহামদুলিল্লাহ', 'Thank God (I\'m well)'), L('alhamdulillah, bhalo', 'আলহামদুলিল্লাহ, ভালো', 'Fine, thank God'), L('alhamdulillah, bhalo achhi', 'আলহামদুলিল্লাহ, ভালো আছি', 'I\'m fine, thank God'), L('khub bhalo', 'খুব ভালো', 'Very well'), L('onek bhalo', 'অনেক ভালো', 'Very well'), L('moTamuTi', 'মোটামুটি', 'So-so'), L('shob Thik', 'সব ঠিক', 'All good')],
  unwell: [L('bhalo na', 'ভালো না', 'Not well'), L('ami bhalo na', 'আমি ভালো না', 'I\'m not well'), L('bhalo nei', 'ভালো নেই', 'Not well'), L('bhalo nai', 'ভালো নাই', 'Not well (dialect)'), L('ami bhalo nei', 'আমি ভালো নেই', 'I\'m not well'), L('amar shorir bhalo na', 'আমার শরীর ভালো না', 'I\'m not feeling well')],
  ask_name: [L('apnar nam ki?', 'আপনার নাম কী?', 'What\'s your name?'), L('apnar nam?', 'আপনার নাম?', 'Your name?'), L('nam ki?', 'নাম কী?', 'What\'s the name?'), L('tomar nam ki?', 'তোমার নাম কী?', 'What\'s your name? (friendly)'), L('apnar naam ki?', 'আপনার নাম কী?', 'What\'s your name?')],
  thanks: [L('dhonnobad', 'ধন্যবাদ', 'Thank you'), L('onek dhonnobad', 'অনেক ধন্যবাদ', 'Thank you very much')],
  yes: [L('hã', 'হ্যাঁ', 'Yes'), L('ha', 'হ্যাঁ', 'Yes'), L('hya', 'হ্যাঁ', 'Yes'), L('ji', 'জি', 'Yes (polite)'), L('ji hã', 'জি হ্যাঁ', 'Yes (polite)'), L('achchha', 'আচ্ছা', 'OK, I see'), L('Thik achhe', 'ঠিক আছে', 'All right')],
  no: [L('na', 'না', 'No'), L('ji na', 'জি না', 'No (polite)'), L('na, thak', 'না, থাক', 'No, never mind'), L('lagbe na', 'লাগবে না', 'I don\'t need it')],
  ask_price: [L('koto?', 'কত?', 'How much?'), L('dam koto?', 'দাম কত?', 'What\'s the price?'), L('koto Taka?', 'কত টাকা?', 'How many Taka?'), L('koto hobe?', 'কত হবে?', 'How much will it be?'), L('eTar dam koto?', 'এটার দাম কত?', 'How much is this?'), L('bil koto?', 'বিল কত?', 'How much is the bill?')],
  bye: [L('abar dekha hobe', 'আবার দেখা হবে', 'See you again'), L('khoda hafez', 'খোদা হাফেজ', 'Goodbye'), L('Allah hafez', 'আল্লাহ হাফেজ', 'Goodbye'), L('kal dekha hobe', 'কাল দেখা হবে', 'See you tomorrow')],
  delicious: [L('khub moja!', 'খুব মজা!', 'Delicious!'), L('moja', 'মজা', 'Tasty'), L('darun!', 'দারুণ!', 'Great!')],
  serve: [L('ei je', 'এই যে', 'Here you go'), L('ji, ei je', 'জি, এই যে', 'Sure, here you go'), L('ei nin', 'এই নিন', 'Here, take it'), L('nin', 'নিন', 'Here, take it (polite)')],
  repair: [L('ami bujhini', 'আমি বুঝিনি', 'I didn\'t understand'), L('bujhini', 'বুঝিনি', 'I didn\'t understand'), L('bujhi na', 'বুঝি না', 'I don\'t understand'), L('aste bolun', 'আস্তে বলুন', 'Please speak slowly'), L('abar bolben?', 'আবার বলবেন?', 'Could you say that again?'), L('abar bolun', 'আবার বলুন', 'Say it again, please'), L('aste aste bolun', 'আস্তে আস্তে বলুন', 'Please speak slowly'), L('ekTu aste', 'একটু আস্তে', 'A little slower, please'), L('ekTu aste bolun', 'একটু আস্তে বলুন', 'Please speak a little slower'), L('abar bolen', 'আবার বলেন', 'Say it again, please'), L('bujhte parini', 'বুঝতে পারিনি', 'I didn\'t understand')],
  little: [L('ekTu ekTu', 'একটু একটু', 'A little'), L('ekTu', 'একটু', 'A little')],
  sorry: [L('dukkhito', 'দুঃখিত', 'Sorry')]
};
/* what each question asks for, and how a character answers it from taught lines */
const ANSWERS = { ask_how: 'well', ask_name: 'name', ask_price: 'price' };
const QWORD = { ask_how: 'how they are', ask_name: 'their name', ask_price: 'the price' };
/* the intents a reply may use instead (a positive reaction thanks just as well) */
const EQUIV = { well: ['well', 'unwell'], greet_reply: ['greet_reply', 'greet'], thanks: ['thanks', 'yes', 'well', 'delicious'], yes: ['yes', 'serve'], price: ['price', 'count'], count: ['count', 'price'], serve: ['serve'] };
/* negation words: after a phrase that doesn't already contain them they flip its meaning ("ami bhalo nai" is NOT "I am fine") */
const NEG = new Set(['na', 'nai', 'noi', 'ni', 'nei', 'nah']);
const REQ = new Set(['din', 'deben', 'diben', 'den', 'dao', 'dite', 'cai', 'lagbe', 'hobe', 'niben', 'dien']);
const NAME_STOP = new Set(['apnar', 'apni', 'ki', 'ar', 'tomar', 'tumi', 'donobad', 'kemon', 'ami', 'balo', 'aci', 'acen', 'hafez', 'na', 'ha', 'ji', 'r']);
const CAST_RO = { didi: 'Didi', rahim: 'Rahim', rina: 'Rina', khala: 'Khala', shafiq: 'Shafiq', tuhin: 'Tuhin', nusrat: 'Nusrat', babul: 'Babul', dadu: 'Dadu', tourist: 'Emma' };
const CAST_BN = { didi: 'দিদি', rahim: 'রাহিম', rina: 'রিনা', khala: 'খালা', shafiq: 'শফিক', tuhin: 'তুহিন', nusrat: 'নুসরাত', babul: 'বাবুল', dadu: 'দাদু', tourist: 'এমা' };
const MALE = new Set(['rahim', 'shafiq', 'tuhin', 'babul', 'dadu']);
const capW = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const APNI = L('apni?', 'আপনি?', 'And you?');
const FINE = L('alhamdulillah, bhalo.', 'আলহামদুলিল্লাহ, ভালো।', 'Fine, thank God.');

/* words: clause marks become '|' so a phrase never spans two sentences */
function toks(text) {
  const out = [];
  String(text || '').replace(/([.?!,;:।]+)/g, ' | ').split(/\s+/).filter(Boolean).forEach(w => {
    if (w === '|') { if (out.length && out[out.length - 1].k !== '|') out.push({ k: '|', raw: '|' }); return; }
    const raw = toRo(w).trim(), k = lz(raw);
    // digits inside non-word junk ("x7q", "#5@!") are not numbers: one junk word, never a count or a price
    if (/\d/.test(raw) && !/^[\d০-৯]+$/.test(raw)) { out.push({ k: '#' + k.replace(/ /g, ''), raw }); return; }
    if (k) k.split(' ').forEach(x => out.push({ k: x, raw: raw.replace(/[^A-Za-z0-9ãẽĩõũ'\-]/g, '') || raw }));
  });
  while (out.length && out[out.length - 1].k === '|') out.pop();
  return out.slice(0, 30);
}
let NUMS = null; const NUM_EN = {};
/* the exact spelling first: shat is 7 and shaT is 60, but both have the same loose key */
const numEn = raw => { numSet(); return NUM_EN['=' + raw] || NUM_EN[lz(raw)] || raw; };
function numSet() {
  if (NUMS) return NUMS;
  NUMS = new Set(['ek', 'aek', 'ak', 'dui', 'tin', 'car', 'pac', 'panc', 'coi', 'sat', 'sat', 'at', 'noi', 'dos']);
  (window.WORDS || []).forEach(w => { if (/^num/.test(w.id || '')) String(w.ro || '').split('/').forEach(r => { const k = lz(r); if (k && !/ /.test(k)) { NUMS.add(k); const n = String(w.en || '').trim(); if (/^\d+$/.test(n)) { NUM_EN['=' + r.trim()] = n; if (!NUM_EN[k] || +n < +NUM_EN[k]) NUM_EN[k] = n; } } }); });
  return NUMS;
}
const isNum = k => numSet().has(k) || /^\d+$/.test(k);
/* the phrase dictionary: seeds (with intents), then every taught phrase of the days reached that no seed covers */
let SEED_D = null;
function entry(x, intent, day) { const k = lz(x.ro); return { ro: String(x.ro || '').trim(), bn: x.bn || '', en: x.en || '', intent, k, ks: k.replace(/ /g, ''), sk: skey(k), n: k.split(' ').length, day: day || 0 }; }
function seedDict() {
  if (SEED_D) return SEED_D;
  SEED_D = new Map();
  Object.keys(SEED).forEach(i => SEED[i].forEach(x => { const e = entry(x, i, 1); if (e.k && !SEED_D.has(e.k)) SEED_D.set(e.k, e); }));
  return SEED_D;
}
function taughtLines(up) {
  const out = [];
  const add = (x, day) => { if (!x || !x.ro || !x.bn) return; String(x.ro).split(/\s+\/\s+/).forEach((r, i, a) => { const bs = String(x.bn).split(/\s*\/\s*/), es = String(x.en || '').split(/\s+\/\s+/); out.push({ ro: r.trim(), bn: (a.length === bs.length ? bs[i] : bs[0]).trim(), en: a.length > 1 && a.length === es.length ? es[i].trim() : x.en || '', day }); }); };
  (window.EPISODES || []).forEach(ep => { if (ep.day > up) return; (ep.items || []).forEach(it => { add(it, ep.day); add(it.ex, ep.day); }); });
  (window.LESSONS || []).forEach(ls => { if (ls.day > up) return; (ls.cards || []).forEach(c => {
    (c.lines || []).forEach(x => add(x, ls.day)); (c.examples || []).forEach(x => add(x, ls.day));
    (c.rows || []).forEach(r => { add(r.a, ls.day); add(r.b, ls.day); });
    if (c.type === 'try' && c.answer) { add(c.answer, ls.day); (c.accept || []).forEach(a => add({ ro: a, bn: c.answer.bn, en: c.answer.en }, ls.day)); }
  }); });
  (window.WORDS || []).forEach(w => { const d = refDay(w.id); if (d && d <= up) add(w, d); });
  return out;
}
const DICTS = {};
function dict(up) {
  if (DICTS[up]) return DICTS[up];
  const D = new Map(seedDict());
  taughtLines(up).forEach(x => {
    // each clause on its own as well as the whole line
    const parts = [x].concat(String(x.ro).split(/(?<=[.?!,])\s+/).length > 1 ? String(x.ro).split(/(?<=[.?!])\s+/).map((r, i, a) => { const bs = String(x.bn).split(/(?<=[।?!])\s+/); const es = String(x.en).split(/(?<=[.?!])\s+/); return { ro: r, bn: a.length === bs.length ? bs[i] : '', en: a.length === 1 ? x.en : a.length === es.length ? es[i] : '', day: x.day }; }) : []);
    parts.forEach(p => {
      if (blankRo(p.ro)) return;
      const k = lz(p.ro); if (!k || D.has(k)) return;
      const T = toks(p.ro).filter(t => t.k !== '|');
      if (!T.length || T.every(t => isNum(t.k) || t.k === 'taka')) return; // numbers and prices are read by pattern
      const r = recognise(p.ro, 0, true);
      if (r.length && r.every(i => i.intent && i.intent !== 'say')) return; // seeds already cover it
      let intent = 'say:' + k;
      if (REQ.has(T[T.length - 1].k) && T.length > 1) intent = 'order';
      else if (/\?\s*$/.test(p.ro)) intent = 'q:' + k;
      D.set(k, Object.assign(entry(p, intent, p.day), { en: p.en || x.en }));
    });
  });
  // a taught negative ("ami cha khai na" = I don't drink tea) also teaches its positive sentence as a whole ("ami cha khai" = I drink tea)
  [...D.values()].forEach(e => {
    const w = e.k.split(' '); if (w.length < 3 || !NEG.has(w[w.length - 1])) return;
    const pk = w.slice(0, -1).join(' '); if (D.has(pk)) return;
    const en = String(e.en || ''), pen = en.replace(/\b(do not|don't|does not|doesn't)\s+/i, '').replace(/\bwon't\b/i, 'will').replace(/\bcan't\b/i, 'can').replace(/\bisn't\b/i, 'is').replace(/\baren't\b/i, 'are').replace(/\bam not\b/i, 'am');
    if (!en || pen === en) return;
    const ro = String(e.ro).replace(/[.!?।]+$/, '').replace(/\s+\S+$/, ''), bn = String(e.bn || '').replace(/[।.!?]+$/, '').replace(/\s+\S+$/, '');
    D.set(pk, Object.assign(entry(L(ro, bn, pen), 'say:' + pk, e.day), { en: pen }));
  });
  DICTS[up] = D;
  return D;
}
/* learner text -> [{ intent, ph: {ro,bn,en}, value, raw }]; intent null = not understood */
function recognise(text, up, seedOnly) {
  const D = seedOnly ? seedDict() : dict(up || 30);
  const T = toks(text), out = [];
  const span = (a, b) => T.slice(a, b).map(t => t.raw).join(' ');
  let i = 0;
  while (i < T.length) {
    const t = T[i];
    if (t.k === '|') { i++; continue; }
    // "amar nam X": any name, remembered
    if (t.k === 'amar' && T[i + 1] && T[i + 1].k === 'nam') {
      let j = i + 2; const nm = [];
      while (j < T.length && T[j].k !== '|' && nm.length < 2 && !NAME_STOP.has(T[j].k)) { nm.push(capW(T[j].raw)); j++; }
      if (nm.length) { const v = nm.join(' '); out.push({ intent: 'name', value: v, ph: L('amar nam ' + v, 'আমার নাম ' + v, 'My name is ' + v), raw: span(i, j) }); i = j; continue; }
    }
    // "amar baRi X": where you are from
    if (t.k === 'amar' && T[i + 1] && /^bari?$/.test(T[i + 1].k) && T[i + 2] && T[i + 2].k !== '|' && T[i + 2].k !== 'kotai') {
      let j = i + 2; const pl = []; while (j < T.length && T[j].k !== '|' && pl.length < 3) { pl.push(capW(T[j].raw)); j++; }
      const v = pl.join(' '); out.push({ intent: 'home', value: v, ph: L('amar baRi ' + v, 'আমার বাড়ি ' + v, 'My home is in ' + v), raw: span(i, j) }); i = j; continue;
    }
    // "ami X theke eshechhi": the other taught way to say where you are from, with the learner's own place
    if (!seedOnly && t.k === 'ami') {
      let j = i + 1; const pl = []; while (j < T.length && T[j].k !== '|' && pl.length < 3 && !/^th?eke$/.test(T[j].k)) { pl.push(capW(T[j].raw)); j++; }
      if (pl.length && T[j] && /^th?eke$/.test(T[j].k) && T[j + 1] && /^es/.test(T[j + 1].k)) {
        const v = pl.join(' '), raw = span(i, j + 2); out.push({ intent: 'home', value: v, from: true, ph: L('ami ' + v + ' theke eshechhi', '', 'I\'m from ' + v), raw }); i = j + 2; continue;
      }
    }
    let hit = null;
    for (let j = Math.min(T.length, i + 8); j > i && !hit; j--) {
      if (T.slice(i, j).some(x => x.k === '|')) continue;
      const e = D.get(T.slice(i, j).map(x => x.k).join(' '));
      if (e) hit = { e, j };
    }
    // a near spelling or a speech look-alike of a known phrase ("kemn achen", "Paulo Archie")
    if (!hit && !seedOnly) {
      for (let j = Math.min(T.length, i + 6); j > i && !hit; j--) {
        if (T.slice(i, j).some(x => x.k === '|')) continue;
        // one word on its own is looked up exactly (apu is not abbu); near spellings only for phrases
        if (j - i < 2) continue;
        const ks = T.slice(i, j).map(x => x.k).join(''); if (ks.length < 3 || T.slice(i, j).some(x => isNum(x.k) || x.k === 'taka')) continue;
        const sk = skey(ks), need = ks.length < 6 ? 0.86 : 0.8;
        let best = null, bs = 0;
        D.forEach(e => { if (Math.abs(e.ks.length - ks.length) > Math.max(1, Math.round(ks.length * 0.3))) return; let s = simK(ks, e.ks); if (s < need && sk.length > 2 && sk === e.sk) s = 0.86; if (s > bs || (s === bs && best && e.intent && !/^say:/.test(e.intent) && /^say:/.test(best.intent))) { bs = s; best = e; } });
        if (best && bs >= need) hit = { e: best, j, fuzzy: true };
      }
    }
    // a negation right after a phrase ("ami bhalo nai", "bhalo noi"): a different meaning, unless that negative is itself a taught phrase ("bhalo lage na")
    if (hit && !seedOnly && T[hit.j] && NEG.has(T[hit.j].k) && hit.e.intent !== 'no' && hit.e.intent !== 'unwell') {
      const key = ' ' + hit.e.k + ' ' + T[hit.j].k + ' '; let taught = false;
      D.forEach((e, k) => { if (!taught && (' ' + k + ' ').includes(key)) taught = true; });
      if (!taught) {
        const raw = span(i, hit.j + 1), neg = T[hit.j].raw;
        if (hit.e.intent === 'well') out.push({ intent: 'unwell', neg, ph: L(raw, '', 'Not well'), raw, toks: T.slice(i, hit.j + 1).map(x => x.k) });
        else out.push({ intent: 'neg', neg, of: hit.e.intent, ph: L(raw, '', 'not “' + shortGloss(hit.e.en || hit.e.ro) + '”'), raw, toks: T.slice(i, hit.j + 1).map(x => x.k) });
        i = hit.j + 1; continue;
      }
    }
    if (hit) { out.push({ intent: hit.e.intent, ph: hit.e, raw: span(i, hit.j), fuzzy: !!hit.fuzzy, toks: T.slice(i, hit.j).map(x => x.k) }); i = hit.j; continue; }
    if (isNum(t.k)) { out.push({ intent: 'num', value: t.raw, ph: L(t.raw, '', t.raw), raw: t.raw, toks: [t.k] }); i++; continue; }
    out.push({ intent: t.k === 'taka' ? 'taka' : null, raw: t.raw, ph: null, toks: [t.k] }); i++;
  }
  return seedOnly ? out : tidy(out, D);
}
/* numbers + Taka -> a price; numbers alone -> counting; "[thing] din / deben" and "ekTu ..." -> an order */
function tidy(items, D) {
  const out = [];
  for (let i = 0; i < items.length; i++) {
    const x = items[i];
    if (x.intent === 'num') {
      let j = i; const vals = []; while (j < items.length && items[j].intent === 'num') { vals.push(items[j].value); j++; }
      if (items[j] && items[j].intent === 'taka') { const v = vals.join(' ') + ' Taka', en = vals.map(numEn).join(' ') + ' Taka'; out.push({ intent: 'price', value: en, ph: L(v, '', en), raw: v }); i = j; continue; }
      out.push({ intent: 'count', value: vals.join(', '), ph: L(vals.join(', '), '', 'counting ' + vals.join(', ')), raw: vals.join(' ') }); i = j - 1; continue;
    }
    if (x.intent === 'taka') { out.push({ intent: 'price', value: 'Taka', ph: L('Taka', 'টাকা', 'Taka'), raw: x.raw }); continue; }
    const isReq = y => y && (y.intent === null || /^say:/.test(y.intent || '')) && y.toks && y.toks.length === 1 && REQ.has(y.toks[0]);
    if (isReq(x) && out.length) {
      // gather the thing(s) asked for, back to the previous real intent
      let k = out.length; while (k > 0 && (out[k - 1].intent === null || /^say:/.test(out[k - 1].intent || '') || out[k - 1].intent === 'count' || out[k - 1].ekTu)) k--;
      if (k < out.length) {
        const parts = out.splice(k);
        const what = parts.map(p => p.ph && p.ph.en ? shortGloss(p.ph.en) : p.raw).join(' ');
        const ro = parts.map(p => p.raw).join(' ') + ' ' + x.raw;
        out.push({ intent: 'order', value: what, ph: L(ro, '', capW(what) + ', please'), raw: ro }); continue;
      }
    }
    if (x.toks && x.toks.length === 1 && (x.toks[0] === 'ektu' || x.toks[0] === 'kom') && items[i + 1] && !(items[i + 1].toks && items[i + 1].toks[0] === 'ektu') && items[i + 1].intent !== '|' && (items[i + 1].intent === null || /^say:/.test(items[i + 1].intent || ''))) {
      const y = items[i + 1]; const what = (x.toks[0] === 'kom' ? 'less ' : 'a little ') + (y.ph && y.ph.en ? shortGloss(y.ph.en) : y.raw);
      const ro = x.raw + ' ' + y.raw;
      out.push({ intent: 'order', value: what, ph: L(ro, '', capW(what) + ', please'), raw: ro, ekTu: true }); i++; continue;
    }
    out.push(x);
  }
  return out;
}
const shortGloss = en => String(en || '').split(/[;(/]/)[0].replace(/[.!?]+$/, '').trim().toLowerCase();
const meanOf = x => x.intent === 'name' ? 'My name is ' + x.value : x.intent === 'home' ? (x.from ? 'I\'m from ' : 'My home is in ') + x.value : x.intent === 'count' ? 'counting ' + x.value
  : x.intent === 'price' ? x.value : (x.ph && x.ph.en ? String(x.ph.en).replace(/[.!]+$/, '') : x.raw);

/* ----- scripts: a list of steps, the other person's lines and the learner's turns ({ groups: what the turn needs }) ----- */
function lessonDialogue(day) {
  const ls = (window.LESSONS || []).find(l => l.day === day);
  const c = ls && (ls.cards || []).find(x => x.type === 'dialogue' && Array.isArray(x.lines) && x.lines.length);
  return c ? c.lines.map(x => Object.assign({ who: x.who }, cleanLine(x))) : [];
}
function hintFor(it, line, single) {
  if (it.intent === 'name') return L('amar nam ...', 'আমার নাম ...', 'My name is ...');
  if (single || !it.ph || !it.ph.bn) return line;
  return { ro: it.ph.ro, bn: it.ph.bn, en: it.ph.en };
}
function youStep(line) {
  // "amar nam ..." / "amar baRi ...": the learner fills in their own word
  if (blankRo(line.ro) && /\bamar (nam|baRi)\b/i.test(line.ro)) { const m = /\bamar nam\b/i.test(line.ro) ? 'name' : 'home'; return { you: true, line, groups: [{ main: m, ok: [m], hint: line }] }; }
  const its = recognise(line.ro, 30).filter(x => x.intent && x.intent !== 'num' && x.intent !== 'taka');
  const groups = [];
  its.forEach(x => { if (!groups.some(g => g.main === x.intent)) groups.push({ main: x.intent, ok: EQUIV[x.intent] || [x.intent], hint: null, it: x }); });
  groups.forEach(g => { g.hint = hintFor(g.it, line, groups.length === 1); });
  // in a two-part line, a bare yes / thanks / single word ("ji, ei je", "ei je, cha") is welcome but not required
  if (groups.length > 1) groups.forEach(g => { if (g.main === 'yes' || g.main === 'thanks' || (/^say:/.test(g.main) && !/ /.test(g.main.slice(4)))) g.soft = true; });
  if (groups.every(g => g.soft)) groups.forEach(g => { g.soft = false; });
  if (!groups.length) groups.push({ main: 'say:' + lz(line.ro), ok: ['say:' + lz(line.ro)], hint: line });
  return { you: true, line, groups };
}
function custStep(line, who) {
  const ints = recognise(line.ro, 30).map(x => x.intent).filter(Boolean);
  return { cust: true, who, line, ints };
}
function stepsFrom(lines, cust) { return lines.map(l => l.who === 'you' ? youStep(l) : custStep(l, l.who || cust)); }
/* a boss day goes on after its lesson dialogue (ep.more). "any": the words that answer an open question the learner's own way */
function moreSteps(ep) {
  return (ep.more || []).map(l => {
    if (l.who !== 'you') return custStep(l, l.who);
    const y = youStep(l);
    if (l.any) y.any = l.any.map(lz);
    if (l.task) y.task = l.task;
    return y;
  });
}
/* free chat: Didi's set questions, only those taught by the day reached */
const FREE_Q = [
  { day: 1, q: L('assalamu alaikum! kemon achhen?', 'আসসালামু আলাইকুম! কেমন আছেন?', 'Hello! How are you?'), a: L('walaikum assalam. bhalo achhi.', 'ওয়ালাইকুম আসসালাম। ভালো আছি।', 'Hello to you too. I\'m fine.') },
  { day: 2, q: L('apnar nam ki?', 'আপনার নাম কী?', 'What\'s your name?'), a: L('amar nam ...', 'আমার নাম ...', 'My name is ...') },
  { day: 2, q: L('cha khaben?', 'চা খাবেন?', 'Will you have tea?'), a: L('hã', 'হ্যাঁ', 'Yes'), alt: ['yes', 'no', 'thanks', 'order', 'say:ami ca kai', 'say:ca kabo'] },
  { day: 4, q: L('apnar baRi kothay?', 'আপনার বাড়ি কোথায়?', 'Where are you from? (literally: where is your home?)'), a: L('amar baRi ...', 'আমার বাড়ি ...', 'My home is in ...'), alt: ['home'] },
  { day: 4, q: L('apni ki bangla bolen?', 'আপনি কি বাংলা বলেন?', 'Do you speak Bangla?'), a: L('ami ekTu ekTu bangla boli', 'আমি একটু একটু বাংলা বলি', 'I speak a little Bangla'), alt: ['yes', 'no', 'little'] },
  { day: 9, q: L('chini lagbe?', 'চিনি লাগবে?', 'Do you need sugar?'), a: L('hã, ekTu', 'হ্যাঁ, একটু', 'Yes, a little'), alt: ['yes', 'no', 'order', 'little'] },
  { day: 1, q: L('abar dekha hobe!', 'আবার দেখা হবে!', 'See you again!'), a: L('abar dekha hobe', 'আবার দেখা হবে', 'See you again'), alt: ['bye', 'thanks'] }
];
function freeSteps(up) {
  const st = [];
  FREE_Q.filter(x => x.day <= up).forEach(x => {
    st.push(custStep(x.q, 'didi'));
    const y = x.a.ro === 'amar baRi ...' ? { you: true, line: x.a, groups: [{ main: 'home', ok: ['home'], hint: x.a }] } : youStep(x.a);
    if (x.alt) { const ok = new Set(x.alt.concat(y.groups[0].ok)); if (x.a.ro.startsWith('ami ekTu')) ok.add(y.groups[0].main); y.groups = [{ main: y.groups[0].main, ok: [...ok], hint: x.a }]; }
    st.push(y);
  });
  return st;
}
/* scenario material: dialogues where the learner plays the same role, then the situation's taught phrases as small tasks */
const SCEN_SRC = {
  rickshaw: { sit: ['Getting around'], days: [17], who: 'rahim' },
  market: { sit: ['Shopping'], days: [9, 23], who: 'babul' },
  // family and restaurant have their own script: in the lesson dialogues the learner is the stall owner, here they are the guest.
  // Each exchange opens on the day its phrases are taught (all lines have recorded clips).
  family: { sit: ['Family', 'Introductions'], days: [], who: 'khala', script: [
    { day: 2, c: [L('assalamu alaikum! kemon achhen?', 'আসসালামু আলাইকুম! কেমন আছেন?', 'Hello! How are you?')], y: L('walaikum assalam. bhalo achhi.', 'ওয়ালাইকুম আসসালাম। ভালো আছি।', 'Hello to you too. I\'m fine.') },
    { day: 2, c: [L('apnar nam ki?', 'আপনার নাম কী?', 'What\'s your name?')], y: L('amar nam ...', 'আমার নাম ...', 'My name is ...') },
    { day: 4, c: [L('apnar baRi kothay?', 'আপনার বাড়ি কোথায়?', 'Where are you from?')], y: L('amar baRi ...', 'আমার বাড়ি ...', 'My home is in ...') },
    { day: 5, c: [L('apnar baRite ke ke achhe?', 'আপনার বাড়িতে কে কে আছে?', 'Who is in your family?')], y: L('amar aek bhai ar aek bon achhe', 'আমার এক ভাই আর এক বোন আছে', 'I have a brother and a sister'), task: 'Say who is in your family',
      alt: ['say:bhai', 'say:bon', 'say:ma', 'say:baba', 'say:meye', 'say:chele', 'say:shami', 'say:stri'] },
    { day: 2, c: [L('cha khaben?', 'চা খাবেন?', 'Will you have tea?')], y: L('hã, dhonnobad', 'হ্যাঁ, ধন্যবাদ', 'Yes, thank you'), task: 'Accept (or politely say no)', alt: ['yes', 'no', 'thanks', 'order'] }
  ], end: { c: [], y: L('abar dekha hobe', 'আবার দেখা হবে', 'See you again') } },
  restaurant: { sit: ['Food'], days: [], who: 'didi', skip: ['p42', 'p43', 'p46', 'p48', 'p53'], script: [
    { day: 11, c: [L('assalamu alaikum! kemon achhen?', 'আসসালামু আলাইকুম! কেমন আছেন?', 'Hello! How are you?')], y: L('amar khide peyechhe', 'আমার খিদে পেয়েছে', 'I\'m hungry') },
    { day: 12, c: [L('ki khaben?', 'কী খাবেন?', 'What will you have?')], y: L('bhat ar Dal din', 'ভাত আর ডাল দিন', 'Rice and lentils, please'), task: 'Order rice and lentils', alt: ['order'] },
    { day: 12, c: [L('achchha.', 'আচ্ছা।', 'OK.')], y: L('kom jhal deben', 'কম ঝাল দেবেন', 'Less spicy, please') },
    { day: 11, c: [L('ji.', 'জি।', 'Yes, of course.')], y: L('ekTu pani deben?', 'একটু পানি দেবেন?', 'Could I have some water?') },
    { day: 12, c: [L('ji, ei je.', 'জি, এই যে।', 'Sure, here you go.'), L('kemon laglo?', 'কেমন লাগলো?', 'How did you like it?')], y: L('khub moja!', 'খুব মজা!', 'Delicious!'), alt: ['delicious', 'well'] }
  ], end: { day: 12, c: [], y: L('bilTa din', 'বিলটা দিন', 'The bill, please') } },
  phone: { sit: ['Phone', 'Time and plans'], days: [25], who: 'nusrat' }
};
function scenFirst(key) {
  const cfg = SCEN_SRC[key]; if (!cfg) return 0;
  let first = 99; cfg.days.forEach(d => { first = Math.min(first, d); });
  (window.WORDS || []).forEach(w => { if (w.sit && cfg.sit.includes(w.sit) && !(cfg.skip || []).includes(w.id)) { const d = refDay(w.id); if (d) first = Math.min(first, d); } });
  return first === 99 ? 0 : first;
}
function scenSteps(key, up) {
  const cfg = SCEN_SRC[key]; if (!cfg) return [];
  let st = [];
  const scripted = x => {
    const y = youStep(x.y);
    if (x.alt) y.groups = [{ main: y.groups[0].main, ok: [...new Set(x.alt.concat(...y.groups.map(g => g.ok)))], hint: x.y }];
    if (x.task) y.task = x.task;
    return x.c.map(l => custStep(l, cfg.who)).concat(y);
  };
  (cfg.script || []).forEach(x => { if (x.day <= up) st = st.concat(scripted(x)); });
  cfg.days.forEach(d => { if (d <= up && st.length < 8) st = st.concat(stepsFrom(lessonDialogue(d), cfg.who)); });
  const have = new Set(); st.forEach(s => s.you && s.groups.forEach(g => have.add(g.main)));
  const tasks = [];
  (window.WORDS || []).forEach(w => {
    if (!w.sit || !cfg.sit.includes(w.sit) || !w.ro || (cfg.skip || []).includes(w.id)) return;
    const d = refDay(w.id); if (!d || d > up) return;
    const ro = String(w.ro).split(/\s*\/\s*/)[0].trim(), bn = String(w.bn || '').split(/\s*\/\s*/)[0].trim();
    if (!ro || blankRo(ro)) return;
    const y = youStep(L(ro, bn, w.en));
    if (y.groups.every(g => have.has(g.main))) return;
    y.groups.forEach(g => have.add(g.main));
    y.task = (/\?\s*$/.test(ro) ? 'Ask' : 'Say') + ' “' + String(w.en).replace(/\s*\(.*?\)\s*/g, ' ').replace(/[.!?]+\s*$/, '').trim() + '”';
    tasks.push(y);
  });
  if (cfg.script) {
    const end = cfg.end && (cfg.end.day || 1) <= up ? scripted(cfg.end) : [];
    end.forEach(s => s.you && s.groups.forEach(g => have.add(g.main)));
    // the conversation first; loose phrases only fill it up while few exchanges are open, and never after the goodbye
    const extra = tasks.filter(t => !end.some(s => s.you && s.groups.some(g => t.groups.some(h => h.main === g.main))));
    return st.concat(extra.slice(0, Math.max(0, 4 - st.filter(s => s.you).length)), end);
  }
  return st.slice(0, 8).concat(tasks.slice(0, Math.max(3, 8 - Math.min(8, st.filter(s => s.you).length))));
}
/* what each kind of turn asks of the learner, in plain words (the mission is written from the script itself) */
const plainEn = en => String(en || '').replace(/\s*\([^)]*\)/g, '').replace(/^(?:Sure|OK|Okay|Yes)\.\s+(?=\S)/, '').replace(/[.!]+$/, '').trim();
const quoteEn = en => { const t = plainEn(en).replace(/^[a-z]/, c => c.toUpperCase()); return t ? (/\?$/.test(t) && !/[.!?]\s+\S/.test(t) ? 'ask “' : 'say “') + t + '”' : 'answer'; };
/* the numbers in a recognised count or price, as digits where the number is known */
const numList = x => String((x && x.value) || '').replace(/ Taka$/, '').split(/,?\s+/).filter(Boolean).map(v => numEn(v.replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d))));
/* a turn that asks for nothing but a number: a price, a count */
const soloNum = s => { const n = s.groups.filter(g => !g.soft); return n.length === 1 && (n[0].main === 'price' || n[0].main === 'count') && !!n[0].it; };
/* is the number said the number this turn asks for? In a boss talk the English is hidden, so any one price will do there */
function numFits(s, x, loose) {
  if (!soloNum(s) || (x.intent !== 'count' && x.intent !== 'price')) return true;
  const want = numList(s.groups.find(g => !g.soft).it), got = numList(x);
  if (want.length > 2) return got.length > 2 && got[got.length - 1] === want[want.length - 1];
  return got.length === want.length && (loose || got.join() === want.join());
}
function taskWords(s, prev, she) {
  const her = she === 'he' ? 'him' : she === 'they' ? 'them' : 'her', his = she === 'he' ? 'his' : she === 'they' ? 'their' : 'her';
  const W = { greet: 'greet ' + her, greet_reply: 'return the salam', ask_how: 'ask how ' + she + (she === 'they' ? ' are' : ' is'), well: prev && !prev.ints.includes('ask_how') ? '' : 'say how you are', ask_name: 'ask ' + his + ' name', name: 'tell ' + her + ' your name',
    thanks: prev && prev.ints.includes('delicious') ? 'thank ' + her + ' when ' + she + ' says it is delicious' : 'thank ' + her, yes: 'say yes', no: 'say no', ask_price: 'ask the price', price: 'tell ' + her + ' the price',
    bye: 'say goodbye', serve: 'serve ' + her + ' (“here you go”)', repair: 'ask ' + her + ' to slow down or say it again', order: 'ask for what you need', count: 'count', home: 'say where you are from', delicious: 'say it is delicious' };
  const need = s.groups.filter(g => !g.soft);
  // a number has to be named, or nobody could know which one to say: "tell her it is fifty Taka", "count to 7"
  if (soloNum(s)) {
    const g = need[0], v = numList(g.it), en = plainEn(s.line.en);
    if (g.main === 'price' && /^\S+ Taka$/i.test(en)) W.price = 'tell ' + her + ' it is ' + en.replace(/^./, c => c.toLowerCase());
    else if (g.main === 'count' && v.length > 2) W.count = 'count to ' + v[v.length - 1];
    else return [quoteEn(s.line.en)];
  } else { delete W.count; if (need.some(g => g.main === 'price') && !/^\S+ Taka$/i.test(plainEn(s.line.en))) delete W.price; }
  // a turn with its own sentence is asked for whole: one clear line, not a list of fragments
  if (!s.partial && s.line.en && need.some(g => !W[g.main])) return [quoteEn(s.line.en)];
  const parts = need.map(g => W[g.main] || quoteEn(s.groups.length > 1 && g.hint && g.hint.en ? g.hint.en : s.line.en));
  return parts.filter((x, i) => parts.indexOf(x) === i);
}
const joinAnd = a => a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
function scriptFor(o) {
  const up = o.up || reachedDay();
  if ((o.mode === 'stall' || o.mode === 'serve') && o.episode) {
    const ep = o.episode; let lines = lessonDialogue(ep.day);
    // a boss day can bring back customers from earlier in the week ("three customers in a row"): their lines, in their own voices
    (ep.queue || []).forEach(q => { const d = lessonDialogue(q.day); lines = lines.concat(q.lines.map(i => d[i]).filter(Boolean)); });
    if (!lines.length && ep.greeting) lines = [Object.assign({ who: ep.customer }, cleanLine(ep.greeting))];
    return { who: ep.customer, steps: stepsFrom(lines, ep.customer).concat(moreSteps(ep)), up: Math.max(up, ep.day), title: 'Mission complete', goal: true, ep };
  }
  if (o.mode === 'scenario') { const cfg = SCEN_SRC[o.scenario] || {}; return { who: cfg.who || 'didi', steps: scenSteps(o.scenario, up), up, title: 'Scene done', first: scenFirst(o.scenario) }; }
  return { who: 'didi', steps: freeSteps(up), up, title: 'Conversation done', free: true };
}
/* the mission, written from the script: the same words on the Didi tab, in the chat and in the serve step */
function mission(ep) {
  if (!ep) return '';
  const sc = scriptFor({ mode: 'stall', episode: ep, up: ep.day });
  const name = NAMES[ep.customer] || 'the customer', she = MALE.has(ep.customer) ? 'he' : 'she';
  if (ep.queue) return 'Serve ' + joinAnd([ep.customer].concat(ep.queue.map(q => q.who)).map(w => NAMES[w] || w)) + ', one after the other: take each order and give each price. No English hints.';
  if (ep.brief) return 'Talk with ' + name + ' in Bangla: ' + ep.brief + '.' + (ep.boss ? ' No English hints.' : '');
  const all = []; let prev = null;
  sc.steps.forEach(s => { if (s.cust) prev = s; else taskWords(s, prev, she).forEach(w => { if (!all.includes(w)) all.push(w); }); });
  if (!all.length) return ep.mission || 'Talk with ' + name + ' in Bangla.';
  return 'Talk with ' + name + ' in Bangla: ' + joinAnd(all) + '.' + (ep.boss ? ' No English hints.' : '');
}

/* ----- whole-reply matching: punctuation never matters, and a reply that CONTAINS what the turn wants completes it ----- */
let ACC = null;
/* the accept variants a lesson "try" card teaches for a line (keyed by the line's matching key) */
function accFor(k) {
  if (!ACC) {
    ACC = new Map();
    (window.LESSONS || []).forEach(ls => (ls.cards || []).forEach(c => {
      if (c.type !== 'try' || !c.answer || !c.answer.ro || blankRo(c.answer.ro)) return;
      const a = lz(c.answer.ro), arr = ACC.get(a) || [];
      (c.accept || []).forEach(x => { const kx = lz(x); if (kx && !arr.includes(kx)) arr.push(kx); });
      ACC.set(a, arr);
    }));
  }
  return ACC.get(k) || [];
}
/* key k appears in reply R as whole words, and is not turned around by a negation right after it */
function hasKey(R, k) {
  if (!k) return false;
  const tr = ' ' + R + ' ', i = tr.indexOf(' ' + k + ' ');
  if (i < 0) return false;
  if (k.split(' ').some(w => NEG.has(w))) return true;
  return !NEG.has(tr.slice(i + k.length + 2).split(' ')[0]);
}
function grpKeys(g) {
  const ks = new Set();
  if (g.hint && g.hint.ro && !blankRo(g.hint.ro)) ks.add(lz(g.hint.ro));
  if (g.it && g.it.raw && g.main !== 'name' && g.main !== 'home') ks.add(lz(g.it.raw));
  g.ok.forEach(i => { const m = /^(say|q):(.*)$/.exec(i); if (m) ks.add(m[2]); else (SEED[i] || []).forEach(x => ks.add(lz(x.ro))); });
  [...ks].forEach(k => accFor(k).forEach(a => ks.add(a)));
  return [...ks].filter(Boolean);
}
/* which of a turn's groups the reply covers: the whole hinted line (or a taught variant of it) covers them all */
function cover(s, text) {
  const R = lz(text), got = new Set();
  if (!R) return got;
  if (s.any && s.any.some(k => hasKey(R, k))) { s.groups.forEach((g, i) => got.add(i)); return got; }
  if (!blankRo(s.line.ro)) {
    const lk = lz(s.line.ro), all = [lk].concat(accFor(lk));
    if (all.some(k => R === k || hasKey(R, k) || (k.length >= 8 && simK(R.replace(/ /g, ''), k.replace(/ /g, '')) >= 0.9))) { s.groups.forEach((g, i) => got.add(i)); return got; }
  }
  s.groups.forEach((g, i) => { if (grpKeys(g).some(k => hasKey(R, k))) got.add(i); });
  return got;
}
/* "ami bujhini", "abar bolben?", "aste bolun": the learner asks for the line again (slowly for aste) */
const REPAIR_SLOW = /\baste\b/;
/* English typed instead of Bangla: a gentle nudge with the taught line */
const EN_WORDS = new Set(('i im i\'m me my you your yours we they it is are was be do does did how what where when why who which can could would should will say said tell thank thanks thankyou please hello hi hey ok okay bye goodbye ' +
  'yes yeah yep no nope sorry the a an to of for in on at and or but not don\'t dont know understand speak english bangla bengali word words mean means good fine great nice well very much many this that these those ' +
  'want need like have has had give get go see again later meet name tea coffee milk sugar cup please help slow slowly repeat morning night today tomorrow there here').split(' '));
const EN_MAP = [
  [/\bthank|thanks\b/, L('dhonnobad', 'ধন্যবাদ', 'Thank you')],
  [/\b(hello|hi|hey)\b/, L('assalamu alaikum', 'আসসালামু আলাইকুম', 'Hello (peace be upon you)')],
  [/\b(bye|goodbye|see you)\b/, L('abar dekha hobe', 'আবার দেখা হবে', 'See you again')],
  [/\bhow are you\b/, L('kemon achhen?', 'কেমন আছেন?', 'How are you?')],
  [/\b(repeat|again|slow|slowly|understand)\b/, L('abar bolben?', 'আবার বলবেন?', 'Could you say that again?')],
  [/\bsorry\b/, L('dukkhito', 'দুঃখিত', 'Sorry')],
  [/\b(ok|okay)\b/, L('Thik achhe', 'ঠিক আছে', 'All right')],
  [/\b(yes|yeah|yep)\b/, L('hã', 'হ্যাঁ', 'Yes')],
  [/\b(no|nope)\b/, L('na', 'না', 'No')]
];
function isEnglish(text) {
  if (/[\u0980-\u09ff]/.test(text)) return false;
  const w = String(text || '').toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean);
  if (!w.length) return false;
  const n = w.filter(x => EN_WORDS.has(x)).length;
  return n >= 1 && n / w.length >= 0.6;
}

/* what was understood, in English: a whole taught line by its own meaning, else each part once
   ("Too expensive! Lower it a bit" instead of "too expensive; lower the price; ...") */
let LINE_EN = null;
function heardEn(text, known, all) {
  if (!LINE_EN) { LINE_EN = new Map(); taughtLines(30).concat((window.EPISODES || []).flatMap(e => (e.more || []).filter(l => l.ro))).forEach(x => { const k = lz(x.ro); if (k && x.en && !blankRo(x.ro) && !LINE_EN.has(k)) LINE_EN.set(k, String(x.en).replace(/[.!]+$/, '')); }); }
  const whole = known.length > 1 && known.length === (all || known.length) && !known.some(x => x.neg) && LINE_EN.get(lz(text));
  if (whole) return [whole];
  const m = known.map(meanOf), key = t => ' ' + String(t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  return m.filter((t, i) => !m.some((u, j) => j !== i && (key(u) === key(t) ? j < i : key(u).includes(key(t)))));
}

/* ----- a conversation: start(), reply(text), hint() ----- */
function session(o) {
  const sc = scriptFor(o), steps = sc.steps, who = sc.who;
  const she = who === 'didi' && sc.free ? 'she' : MALE.has(who) ? 'he' : 'she', Who = sc.free || who === 'didi' ? 'Didi' : capW(NAMES[who] || 'the customer');
  const S = { pos: 0, ahead: new Set(), asked: new Set(), used: new Set(), name: '', results: [], tries: 0, helped: false, said: [], done: false, prompt: [], lastIntent: '' };
  const cur = () => steps[S.pos] && steps[S.pos].you ? steps[S.pos] : null;
  const open = s => s.groups.map((g, i) => i).filter(i => !(s.got && s.got.has(i)) && !s.groups[i].soft);
  const withName = line => S.name ? { ro: String(line.ro || '').replace(/[.!?]+$/, '') + ', ' + S.name + '!', bn: String(line.bn || '').replace(/[।!?]+$/, '') + ', ' + S.name + '!', en: String(line.en || '').replace(/[.!?]+$/, '') + ', ' + S.name + '!' } : line;
  function upcomingNeeds() { const n = new Set(); let k = 0; for (let i = S.pos + 1; i < steps.length && k < 2; i++) if (steps[i].you) { k++; steps[i].groups.forEach(g => g.ok.forEach(x => n.add(x))); } return n; }
  /* say the other person's lines up to the learner's next turn; turns already covered by what the learner said early complete themselves */
  function flow(out) {
    while (S.pos < steps.length) {
      const s = steps[S.pos];
      if (s.cust) {
        S.pos++;
        if (S.used.has(S.pos - 1)) continue;
        const q = s.ints.find(x => ANSWERS[x]);
        if (q && s.ints.every(x => ANSWERS[x] || x === 'yes') && S.ahead.has(ANSWERS[q])) continue; // they already told her
        const line = q === 'ask_how' && S.asked.has('ask_how') && s.ints.length === 1 && !/\btumi\b/.test(s.line.ro) ? APNI : s.line;
        out.push(Object.assign({ who: s.who || who }, line)); S.prompt.push(Object.assign({ who: s.who || who }, line)); S.lastLines = S.prompt.slice();
        continue;
      }
      s.got = s.got || new Set();
      s.groups.forEach((g, gi) => { if (s.got.has(gi)) return; const x = g.ok.find(y => S.ahead.has(y)); if (x) { s.got.add(gi); S.ahead.delete(x); } });
      if (!open(s).length) { S.results.push(S.helped ? 'helped' : 'own'); S.said.push(s.groups.some(g => g.main === 'name') && S.name ? L('amar nam ' + S.name, 'আমার নাম ' + S.name, 'My name is ' + S.name) : s.groups.some(g => g.main === 'home') && S.home ? L('amar baRi ' + S.home, 'আমার বাড়ি ' + S.home, 'My home is in ' + S.home) : s.line); S.pos++; S.helped = false; S.tries = 0; S.prompt = []; continue; }
      break;
    }
    if (S.pos >= steps.length && !S.done) {
      S.done = true;
      const last = steps.slice().reverse().find(x => x.cust), who = (last && last.who) || sc.who; // whoever was served last says goodbye
      if (!out.length || S.lastIntent === 'bye') out.push(Object.assign({ who }, withName(S.lastIntent === 'bye' ? L('abar dekha hobe!', 'আবার দেখা হবে!', 'See you again!') : sc.up >= 2 ? L('dhonnobad!', 'ধন্যবাদ!', 'Thank you!') : L('abar dekha hobe!', 'আবার দেখা হবে!', 'See you again!'))));
      else if (S.name) { const l = out[out.length - 1]; Object.assign(l, withName(l)); }
    }
  }
  /* a taught question the learner asked: the script's own answer if it comes soon, else a taught answer */
  function answer(q, out, tips) {
    S.asked.add(q);
    const want = ANSWERS[q]; let k = 0;
    for (let i = S.pos + 1; i < steps.length && k < 3; i++) {
      const s = steps[i]; if (s.you) { k++; continue; }
      if (!S.used.has(i) && s.ints.includes(want)) { S.used.add(i); const ln = s.line; out.push(Object.assign({ who: s.who || who }, ln)); return; }
    }
    if (q === 'ask_how') { out.push(Object.assign({ who }, FINE)); return; }
    if (q === 'ask_name') { const n = CAST_RO[who] || 'Didi'; out.push({ who, ro: 'amar nam ' + n + '.', bn: 'আমার নাম ' + (CAST_BN[who] || n) + '।', en: 'My name is ' + n + '.' }); return; }
    if (q === 'ask_price') {
      // a price the number reader does not know ("barosho Taka keji"): it comes next by itself, or she says it again
      const tk = s => s.cust && /\bTaka\b/.test(s.line.ro);
      if (steps.slice(S.pos + 1, S.pos + 3).some(tk)) return;
      const old = steps.slice(0, S.pos).reverse().find(tk); if (old) { out.push(Object.assign({ who: old.who || who }, old.line)); return; }
      const pr = []; steps.forEach(s => { if (s.cust || s.you) recognise(s.line.ro, 30).forEach(x => { if (x.intent === 'price' && x.value !== 'Taka') pr.push(s.line); }); });
      if (pr.length) { out.push(Object.assign({ who }, pr[0])); return; }
      tips.push(Who + ' understood “How much?”, but there is no price to ask about here.');
    }
  }
  function need(s) { const i = open(s)[0]; return i == null ? null : s.groups[i]; }
  function askedLine() { const q = S.prompt.slice().reverse().find(x => /\?\s*$/.test(x.ro)); return q || (S.prompt.length ? S.prompt[S.prompt.length - 1] : null); }
  function taskText(s) { if (s.task) return s.task; const prev = steps.slice(0, steps.indexOf(s)).reverse().find(x => x.cust) || null; const left = s.groups.filter((g, i) => open(s).includes(i)); const w = taskWords(Object.assign({}, s, { groups: left, partial: left.length < s.groups.filter(g => !g.soft).length }), prev, prev && prev.who && prev.who !== who ? (MALE.has(prev.who) ? 'he' : 'she') : she); return w.length ? capW(joinAnd(w)) : ''; }
  function promptTip(s) {
    if (!s) return '';
    let g = need(s); if (!g) return '';
    if (open(s).length > 1) g = Object.assign({}, g, { hint: s.line });
    const easy = !o.noHints && sc.up <= 7 && !(sc.ep && sc.ep.boss);
    const q = askedLine();
    const t = q ? '' : 'Your turn: ' + taskText(s) + '.';
    return (t ? t + (easy ? ' Try: ' + hintRo(g.hint) + (g.hint.en ? ' (' + hintEn(g.hint) + ')' : '') : '') : easy ? 'You can answer: ' + hintRo(g.hint) + (g.hint.en ? ' (' + hintEn(g.hint) + ')' : '') : o.noHints ? 'Reply in Bangla.' : 'Reply in Bangla. Tap Hint if you need it.');
  }
  return {
    who, she, script: sc, state: S, steps,
    get done() { return S.done; },
    get empty() { return !steps.some(s => s.you); },
    current: () => cur(),
    /* the model for what is still missing in this turn */
    hint() { const s = cur(); const g = s && need(s); S.helped = true; return g ? (open(s).length > 1 ? s.line : g.hint) : null; },
    task() { const s = cur(); return s ? taskText(s) : ''; },
    question() { return askedLine(); },
    start() { const out = []; flow(out); const s = cur(); return { lines: out, tip: promptTip(s), done: S.done }; },
    /* -> { st: 'ok'|'part'|'no', heard: [meanings], lines: [{who,ro,bn,en}], tip, fix: line|null, done, advanced } */
    /* pick: a choice tapped that is wrong for this turn; it must not count towards a later turn */
    reply(text, pick) {
      // several people can talk in one scene: name the one who spoke last
      const lastWho = S.prompt.length ? S.prompt[S.prompt.length - 1].who : who, Who = sc.free || lastWho === 'didi' ? 'Didi' : capW(NAMES[lastWho] || 'the customer');
      const she = Who === 'Didi' ? 'she' : MALE.has(lastWho) ? 'he' : 'she';
      let its = recognise(text, sc.up), known = its.filter(x => x.intent);
      const s = cur(), ans = [], out = [], tips = [];
      // a bare name ("Sam") answers "apnar nam ki?"; a bare place answers "apnar baRi kothay?"
      const g0 = s && need(s), words = toks(text).filter(t => t.k !== '|');
      if (s && !known.length && g0 && (g0.main === 'name' || g0.main === 'home') && !isEnglish(text) && words.length && words.length <= 3 && words.every(t => /^[a-z]{2,14}$/i.test(t.raw) && /[aeiouy]/i.test(t.raw) && !/[^aeiouy]{4}/i.test(t.raw))) {
        const v = words.map(t => capW(t.raw)).join(' ');
        known = [g0.main === 'name' ? { intent: 'name', value: v, ph: L('amar nam ' + v, 'আমার নাম ' + v, 'My name is ' + v), raw: v } : { intent: 'home', value: v, ph: L('amar baRi ' + v, 'আমার বাড়ি ' + v, 'My home is in ' + v), raw: v }];
      }
      if (!s) return { st: 'no', heard: [], lines: [], tip: 'This conversation is done.', fix: null, done: true };
      const cov = cover(s, text);
      const wantsRepair = s.groups.some(g => g.ok.includes('repair'));
      // "ami bujhini", "abar bolben?", "ekTu aste": the last line again (slowly for aste), with its English; no step, not wrong
      if (!cov.size && !wantsRepair && known.length && known.every(x => x.intent === 'repair' || x.intent === 'yes' || x.intent === 'sorry') && known.some(x => x.intent === 'repair')) {
        const last = S.prompt.length ? S.prompt.slice() : S.lastLines || [];
        const slow = REPAIR_SLOW.test(lz(text));
        const said = last.map(l => '“' + String(l.ro).trim() + '”' + (l.en ? ' (' + String(l.en).trim() + ')' : '')).join(' ');
        return { st: 'repair', slow, heard: known.map(meanOf), lines: last.map(l => Object.assign({}, l, { who: l.who || who })), tip: last.length ? (slow ? 'Slowly, once more: ' : 'Once more: ') + said : 'Your turn: ' + (taskText(s) || 'answer') + '.', fix: null, done: false };
      }
      // English instead of Bangla: a nudge with the taught line; never a turn done "on your own"
      if (!cov.size && isEnglish(text) && !known.some(x => x.intent && x.intent !== 'say' && !/^say:/.test(x.intent) && x.intent !== 'num')) {
        const lt = String(text).toLowerCase(), m = EN_MAP.find(([re]) => re.test(lt));
        const g = need(s), ln = m ? m[1] : g && g.hint && !blankRo(g.hint.ro) ? g.hint : g ? Object.assign({}, g.hint, { ro: hintRo(g.hint) }) : s.line;
        return { st: 'english', heard: [], lines: [], say: ln, tip: 'Try it in Bangla: ' + hintRo(ln) + (ln.en ? ' (' + hintEn(ln) + ')' : '') + '.', fix: null, done: false };
      }
      if (!known.length && cov.size) { const g = s.groups[[...cov][0]]; known = [{ intent: 'line', ph: cov.size === s.groups.length ? s.line : g.hint, raw: text }]; }
      if (!known.length) {
        S.tries++; const g = need(s);
        if (S.tries >= 2) S.helped = true;
        return { st: 'no', heard: [], lines: [], tip: (askedLine() ? Who + ' said “' + askedLine().ro + '”' + (sc.up <= 7 && askedLine().en ? ' (' + askedLine().en + ')' : '') + '. ' : '') + 'Try: ' + hintRo(g.hint) + (sc.up <= 7 && g.hint.en ? ' (' + hintEn(g.hint) + ')' : '') + (S.tries >= 2 || o.noHints ? '' : '. Or tap Hint.'), fix: S.tries >= 2 ? g.hint : null, done: false };
      }
      s.got = s.got || new Set();
      const used = new Set(); let note = '';
      known.forEach(x => {
        if (x.intent === 'name') S.name = x.value;
        if (x.intent === 'home') S.home = x.value;
        const fit = (g, i) => !s.got.has(i) && g.ok.includes(x.intent) && (g.soft || numFits(s, x, o.noHints));
        let gi = s.groups.findIndex((g, i) => fit(g, i) && !g.soft && g.main === x.intent);
        if (gi < 0) gi = s.groups.findIndex((g, i) => fit(g, i) && !g.soft);
        if (gi < 0) gi = s.groups.findIndex(fit);
        if (gi >= 0) { s.got.add(gi); used.add(x); if (x.intent === 'greet' && s.groups[gi].main === 'greet_reply') note = 'The reply to a salam is “walaikum assalam”.'; }
      });
      cov.forEach(i => s.got.add(i));
      if (cov.size) known.forEach(x => { if (x.intent === 'line' || s.groups.some((g, i) => cov.has(i) && g.ok.includes(x.intent))) used.add(x); });
      const before = S.pos;
      known.forEach(x => { if (ANSWERS[x.intent]) answer(x.intent, ans, tips); });
      const nx = pick ? new Set() : upcomingNeeds();
      const GENERIC = new Set(['yes', 'no', 'thanks', 'little', 'greet', 'greet_reply']);
      // a number said early only counts for a later turn that asks for that very number ("seven" is not the coming price of 20)
      const soon = x => (x.intent !== 'count' && x.intent !== 'price') || steps.slice(S.pos + 1).filter(y => y.you).slice(0, 2).some(y => y.groups.some(g => g.ok.includes(x.intent)) && numFits(y, x, o.noHints));
      known.forEach(x => { if (GENERIC.has(x.intent)) return; if (!used.has(x) && !ANSWERS[x.intent] && nx.has(x.intent) && soon(x)) { S.ahead.add(x.intent); used.add(x); } else if (!used.has(x) && ANSWERS[x.intent] && nx.has(x.intent)) S.ahead.add(x.intent); });
      S.lastIntent = known[known.length - 1].intent;
      const heard = heardEn(text, known);
      // "50 Taka" typed in digits is understood, but the number word is what has to be said
      const nudge = used.size && /[0-9০-৯]/.test(text) && !/[0-9]/.test(s.line.ro) ? 'Say the number as a word: ' + hintRo(s.line) + '.' : '';
      if (nudge) tips.push(nudge);
      // "not well": a real answer, so she is kind about it before the conversation goes on
      const sad = known.some(x => x.intent === 'unwell' && used.has(x));
      if (sad) { const D = dict(sc.up), kh = D.get(lz('ki hoyechhe?')) || D.get(lz('ki hoyechhe'));
        ans.unshift(Object.assign({ who }, kh ? L('o, ki hoyechhe?', 'ও, কী হয়েছে?', 'Oh, what happened?') : L('aha! bhalo thakben.', 'আহা! ভালো থাকবেন।', 'Oh dear, sorry to hear that! Take care.')));
        tips.unshift(Who + ' heard that you\'re not well.'); }
      // a negation that flipped a phrase and didn't fit the turn: point at the word
      known.filter(x => x.neg && !used.has(x)).forEach(x => tips.push('“' + x.neg + '” means “not”: ' + x.raw + ' = ' + meanOf(x) + '.'));
      if (!open(s).length) {
        S.prompt = ans.slice(); out.push(...ans);
        flow(out);
        const n = cur();
        return { st: 'ok', heard, lines: out, nudge, tip: [note].concat(tips).filter(Boolean).join(' ') + (n && !S.prompt.length ? (note || tips.length ? ' ' : '') + promptTip(n) : ''), fix: null, done: S.done, advanced: S.pos !== before };
      }
      const g = need(s);
      // she answered the learner's "kemon achhen?" and the learner still owes their own answer: she asks back
      if (g.main === 'well' && ans.length && S.asked.has('ask_how')) { ans.push(Object.assign({ who }, APNI)); S.prompt = [APNI]; }
      if (used.size || cov.size) {
        // part of the turn is done: say what was understood, then ask only for the rest
        const und = Who + ' understood: ' + stop1(heardEn(text, known.filter(x => used.has(x)), known.length).join('; ') || [...cov].map(i => hintEn(s.groups[i].hint) || hintRo(s.groups[i].hint)).join('; '));
        const rest = 'Now ' + (taskText(s) || 'the rest').replace(/^./, c => c.toLowerCase()) + ': try ' + (g.hint.en && sc.up <= 7 ? hintRo(g.hint) + ' (' + hintEn(g.hint) + ').' : stop1(hintRo(g.hint)));
        const pre = [note].concat(tips).filter(Boolean).join(' ');
        // tip: for screens without a check label; tipShort: the same without "X understood", where the check label already says it
        return { st: 'part', heard, lines: ans, tip: [pre, und, rest].filter(Boolean).join(' '), tipShort: [pre, rest].filter(Boolean).join(' '), fix: null, done: false };
      }
      // valid Bangla, just not what this turn needs: name it back, then the question again
      S.tries++; if (S.tries >= 2) S.helped = true;
      const q = askedLine(); out.push(...ans);
      const lead = tips.length ? tips.join(' ') : Who + ' understood: ' + stop1(heard.join('; '));
      const tail = (q ? ' ' + capW(she) + (/\?\s*$/.test(q.ro) ? ' asked' : ' said') + ': “' + q.ro + '”' + (sc.up <= 7 && q.en ? ' (' + q.en + ')' : '') : ' Now: ' + (taskText(s) || 'your turn')) + ' — try ' + (g.hint.en && sc.up <= 7 ? hintRo(g.hint) + ' (' + hintEn(g.hint) + ').' : stop1(hintRo(g.hint)));
      return { st: 'other', heard, lines: out, tip: lead + tail, tipShort: ((tips.length ? lead + ' ' : '') + tail.trim().replace(/^— /, '').replace(/^Now: /, 'Now: ').replace(/^./, c => c.toUpperCase())).trim(), fix: S.tries >= 3 ? g.hint : null, done: false };
    }
  };
}
const hintRo = h => String(h.ro || '').replace(/^(amar nam)\s*(\.\.\.|…)\s*$/, '$1 + your name').replace(/^(amar baRi)\s*(\.\.\.|…)\s*$/, '$1 + your town').replace(/\s*(\.\.\.|…)\s*$/, '').replace(/[.!]+$/, '');
/* one closing mark: "try keno?" and "understood: Why?" already have theirs */
const stop1 = t => String(t).replace(/[.!]+$/, '').replace(/([^?])$/, '$1.');
const hintEn = h => String(h.en || '').replace(/\s*(\.\.\.|…)\s*$/, '');
const OFFLINE = { recognise: (t, up) => recognise(t, up || reachedDay()).map(x => ({ intent: x.intent, meaning: x.intent ? meanOf(x) : '', ro: x.raw, value: x.value || '' })), session, mission, reachedDay, scenFirst, lz };

/* ---------- Didi: chat component ---------- */
const sessions = {};
/* live Didi failures this visit: after 2 in a row the chat switches to offline practice until the page reloads */
let didiFails = 0, didiOffline = false;
const SPOKEN = '[spoken] ';
const CMDS = /^(eng|slow|again|hint|level up|level down)$/i;
/* what the learner's bubble shows when they tap a help chip (the command word still goes to Didi) */
const CHIP_TXT = { eng: 'English, please', slow: 'Slower, please', again: 'Say it again, please', hint: 'Hint, please' };
function sessionKey(o) { return [o.mode, o.scenario || '', o.episode ? o.episode.day : ''].join('|'); }
function createChat(host, opts) {
  opts = Object.assign({ mode: 'free' }, opts || {});
  const key = sessionKey(opts);
  const S = sessions[key] || (sessions[key] = { hist: [], shown: [], hints: 3, goal: false, saved: false });
  const lvl = () => (opts.mode === 'stall' && opts.episode && typeof opts.episode.level === 'number') ? opts.episode.level : currentLevel();
  const speakerId = opts.mode === 'stall' && opts.episode ? opts.episode.customer : opts.mode === 'scenario' ? ({ rickshaw: 'rahim', market: 'babul', family: 'khala', phone: 'nusrat' }[opts.scenario] || 'didi') : 'didi';
  host.innerHTML = '';
  const root = document.createElement('div'); root.className = 'a-chat' + (opts.compact ? ' a-compact' : '');
  root.innerHTML = '<div class="a-log" aria-live="polite"></div>' +
    '<div class="a-esc"></div>' +
    '<div class="a-talk"><button type="button" class="a-mic" aria-label="Tap to talk">' + ICON.mic + '</button>' +
      '<div class="a-talktxt"><b class="a-talklab">Tap to talk</b><span class="a-heard">Speak Bangla out loud. Didi tells you if she understood.</span></div></div>' +
    '<p class="a-novoice">Speaking works in Chrome or Edge, or in the Claude desktop app. Here you can type romanized Bangla instead.</p>' +
    '<form class="a-input"><textarea rows="1" placeholder="Or type: ami bhalo achhi…" aria-label="Your message"></textarea>' +
    '<button type="submit" class="a-round" aria-label="Send" title="Send">' + ICON.send + '</button></form>';
  host.appendChild(root);
  { const dd = root.closest('.a-didi'); if (dd) dd.classList.remove('a-talking'); }
  const log = root.querySelector('.a-log'), ta = root.querySelector('textarea'), form = root.querySelector('form'),
    mic = root.querySelector('.a-mic'), talk = root.querySelector('.a-talk'), noVoice = root.querySelector('.a-novoice'),
    heard = root.querySelector('.a-heard'), talkLab = root.querySelector('.a-talklab'), escBar = root.querySelector('.a-esc');
  let busy = false, ctrl = null, sample = null, dead = false, listening = null;

  const noHints = opts.mode === 'boss';
  const chips = noHints ? ['slow', 'again'] : ['eng', 'slow', 'again', 'hint'];
  const chipLabel = { eng: ['English', ' · explain it'], slow: ['Slower', ' · simpler words'], again: ['Say again', ' · another way'], hint: ['Hint', ''] };
  // the long half of each label hides on narrow phones (styles.css .a-esc .lg) so the chips stay one row
  escBar.innerHTML = chips.map(c => '<button type="button" class="a-chip" data-c="' + c + '" title="' + esc(chipLabel[c].join('')) + '">' + esc(chipLabel[c][0]) + (chipLabel[c][1] ? '<span class="lg">' + esc(chipLabel[c][1]) + '</span>' : '') + (c === 'hint' && opts.mode === 'stall' ? ' (' + S.hints + ' left)' : '') + '</button>').join('');
  escBar.addEventListener('click', e => {
    const b = e.target.closest('[data-c]'); if (!b || busy) return;
    const c = b.dataset.c;
    if (c === 'hint' && opts.mode === 'stall') { if (S.hints <= 0) { toast('No hints left in this scene. Try English or Slower.'); return; } S.hints--; b.textContent = 'Hint (' + S.hints + ' left)'; }
    send(c);
  });

  /* keep the whole chat (log, chips, mic, input) between the sticky header and the bottom nav on phones */
  function fit(talked, scrollPage) {
    if (!root.isConnected || !root.offsetParent) return;
    // once the learner has spoken, phones fold away Didi's intro and shorten the mission card so the chat gets the height
    const dd = root.closest('.a-didi'); if (dd) dd.classList.toggle('a-talking', !!talked);
    const head = $('.a-head'), nav = $('.a-tabs');
    const ns = nav ? getComputedStyle(nav).position : '';
    const headH = head ? head.getBoundingClientRect().height : 0, navH = nav && (ns === 'fixed' || ns === 'sticky') ? nav.getBoundingClientRect().height : 0;
    const other = root.getBoundingClientRect().height - log.getBoundingClientRect().height;
    const avail = Math.floor(innerHeight - headH - navH - other - 20);
    // before the learner has said anything, the chat should fit below the intro without scrolling
    const below = Math.floor(innerHeight - (ns === 'fixed' ? navH : 0) - root.getBoundingClientRect().top - other - 12);
    log.style.maxHeight = Math.max(170, talked ? avail : Math.min(avail, below)) + 'px';
    log.style.minHeight = Math.max(170, Math.min(280, avail, below)) + 'px';
    if (scrollPage) {
      const r = root.getBoundingClientRect(), limit = innerHeight - (ns === 'fixed' ? navH : 0) - 8;
      if (r.bottom > limit) window.scrollBy(0, Math.ceil(r.bottom - limit));
    }
  }
  const talked = () => S.shown.some(x => x.role === 'user');
  /* before the learner has said anything, start at the top of the intro (it would otherwise open cut mid-sentence); after that, follow the newest line */
  function scroll() { const t = talked(); fit(t, t); if (t) log.scrollTop = log.scrollHeight; else { log.style.scrollBehavior = 'auto'; log.scrollTop = 0; log.style.scrollBehavior = ''; } }
  const onResize = () => fit(talked(), false);
  window.addEventListener('resize', onResize);
  function addMe(entry) {
    const m = document.createElement('div'); m.className = 'a-msg me';
    const col = document.createElement('div'); col.className = 'a-mecol';
    const bub = document.createElement('div'); bub.className = 'a-bub';
    if (entry.spoken) { const i = document.createElement('span'); i.className = 'a-spk'; i.innerHTML = ICON.mic; i.title = 'Spoken'; bub.appendChild(i); }
    bub.appendChild(document.createTextNode(entry.text));
    col.appendChild(bub); m.appendChild(col); log.appendChild(m); scroll();
    entry._el = col;
    if (entry.check) col.appendChild(checkEl(entry.check, speakerId));
    if (entry.snd) col.appendChild(pronEl(entry.snd, true));
    return col;
  }
  function setCheck(entry, check) {
    if (!entry || !entry._el) return;
    const old = entry._el.querySelector('.a-check'); if (old) old.remove();
    entry.check = check || null;
    if (check) entry._el.appendChild(checkEl(check, speakerId));
  }
  function addDidi() {
    const m = document.createElement('div'); m.className = 'a-msg';
    m.innerHTML = '<div class="av">' + avatarSvg(speakerId) + '</div>';
    const bub = document.createElement('div'); bub.className = 'a-bub'; bub.innerHTML = '<div class="a-typing"><i></i><i></i><i></i></div>';
    m.appendChild(bub); log.appendChild(m); scroll(); return bub;
  }
  function note(html, warn) { const n = document.createElement('div'); n.className = 'a-note' + (warn ? ' warn' : ''); n.innerHTML = html; log.appendChild(n); scroll(); return n; }

  function replay() {
    log.textContent = '';
    if (S.off) { offNote(); opts.onOffline && opts.onOffline(); }
    S.shown.forEach(x => {
      if (x.role === 'done') doneCard(x);
      else if (x.role === 'user') addMe(x);
      else { const bub = addDidi(); renderBubble(bub, x.text, lvl(), opts.mode, speakerId); }
    });
  }
  replay();

  function messages() {
    const sys = buildPrompt(Object.assign({}, opts, { level: lvl() }));
    let h = S.hist.slice();
    if (h.length > 24) { h = h.slice(-23); while (h.length && h[0].role !== 'assistant') h.shift(); h.unshift({ role: 'user', content: '(Earlier turns trimmed.)' }); }
    const first = { role: 'user', content: sys + '\n\n[The learner just opened this conversation. Start it now as described in <mode>.]' };
    return [first].concat(h.length && h[0].role === 'user' ? [{ role: 'assistant', content: '…' }] : []).concat(h);
  }
  async function ask(userText, spoken) {
    if (dead) return;
    busy = true; form.querySelector('[type=submit]').disabled = true; mic.disabled = true;
    let entry = null;
    if (userText != null) {
      entry = { role: 'user', text: CHIP_TXT[userText.trim().toLowerCase()] || userText, spoken: !!spoken };
      const snd = spoken && !CMDS.test(userText.trim()) ? localSound(userText) : null;
      if (snd) entry.snd = snd;
      S.hist.push({ role: 'user', content: (spoken ? SPOKEN : '') + userText + (snd ? '\n(app sound check: ' + snd.tip + ')' : '') });
      S.shown.push(entry); addMe(entry);
    }
    const bub = addDidi();
    clearErr();
    const unlock = () => { busy = false; ctrl = null; const sb = form.querySelector('[type=submit]'); if (sb) sb.disabled = false; mic.disabled = false; };
    if (!sample && !S.off && !didiOffline) {
      // window.claude.use('sample') can hang: give it ~8 s to connect (replies keep their 25 s), then offline practice
      sample = await withTimeout(use('sample'), CONNECT_MS, 'timeout');
      if (sample === 'timeout') { sample = null; didiOffline = true; S.offWhy = 'Didi didn\'t connect in time, so this visit uses offline practice.'; }
    }
    if (dead) { unlock(); return; }
    if (!sample || didiOffline) {
      bub.closest('.a-msg').remove();
      try { offlineTurn(userText, spoken, entry); } finally { unlock(); }
      return;
    }
    ctrl = new AbortController();
    const myCtrl = ctrl;
    let text = '', timedOut = false, timer = null;
    try {
      // a reply that never comes must not lock the chat: give up after 25 s
      const timeout = new Promise((_, rej) => { timer = setTimeout(() => { timedOut = true; try { myCtrl.abort(); } catch (e) {} rej({ code: 'timeout' }); }, 25000); });
      const res = await Promise.race([Promise.resolve().then(() => sample(messages(), { cache: false, modelTier: 'default', signal: myCtrl.signal,
        onText: ({ text: t } = {}) => { if (timedOut) return; text = typeof t === 'string' ? t : ''; if (text && text !== 'Thinking...') { try { const r = renderBubble(bub, text, lvl(), opts.mode, speakerId); if (entry && r.check) setCheck(entry, r.check); scroll(); } catch (e) {} } } })), timeout]);
      clearTimeout(timer);
      text = (res && typeof res.text === 'string' && res.text) || (typeof res === 'string' ? res : '') || text;
      if (typeof text !== 'string' || !text.trim()) throw { code: 'empty', message: 'Didi did not answer.' };
      // junk check: a usable reply has at least one Bangla line, check, fix or tip in the reply format
      const pr = parseReply(text);
      if (!pr.check && !pr.fix && !pr.parts.some(x => x.t !== 'plain') && (text.trim().length < 4 || /^[\s{<\[]/.test(text) || /\b(undefined|null|NaN|error)\b/i.test(text.slice(0, 80)))) throw { code: 'junk', message: 'Didi\'s reply could not be read.' };
      const r = renderBubble(bub, text, lvl(), opts.mode, speakerId);
      if (entry) setCheck(entry, r.check);
      if (entry && entry.snd && r.say) { entry.snd = null; const lc = entry._el && entry._el.querySelector('.a-pron'); if (lc) lc.remove(); }
      S.hist.push({ role: 'assistant', content: text }); S.shown.push({ role: 'assistant', text });
      if (userText != null) { markPlayed(); save(); refreshHeader(); }
      if (P.settings.autoplay !== false) {
        const first = r.parts.find(p => p.t === 'line' && p.bn);
        const target = r.fix && r.fix.bn ? r.fix.bn : first && first.bn;
        if (target) say(target, { who: r.fix && r.fix.bn ? 'didi' : speakerId, auto: true });
      }
      if (r.flags.goal && !S.goal) { S.goal = true; celebrate(); opts.onGoal && opts.onGoal({ passed: r.flags.pass }); }
      if (r.flags.fail) { opts.onBoss && opts.onBoss({ passed: false }); }
      didiFails = 0;
      scroll();
    } catch (e) {
      clearTimeout(timer);
      try {
        if (userText != null) { S.hist.pop(); S.shown.pop(); if (entry && entry._el) entry._el.closest('.a-msg').remove(); }
        const m = bub.closest('.a-msg'); if (m) m.remove();
        const code = e && e.code;
        if (e && e.name === 'AbortError' && !timedOut) { unlock(); return; } // the learner left or started over
        if (code === 'not_granted' || code === 'timeout' || ++didiFails >= 2) {
          // Claude isn't usable here: offline practice for the rest of this visit rather than a stack of errors
          didiOffline = true; sample = null;
          S.offWhy = code === 'not_granted' ? 'Claude access was declined for this page.' : code === 'timeout' ? 'Didi took too long to answer, so this visit uses offline practice.' : 'Didi isn\'t answering right now, so this visit uses offline practice.';
          unlock();
          // the learner's last message isn't lost: it goes back into the box, ready to send to offline Didi
          if (userText != null && !CMDS.test(userText.trim()) && !ta.value.trim()) { ta.value = userText; S.offWhy += ' Your last message is back in the box below.'; }
          offlineTurn(null, false, null);
          return;
        }
        const why = code === 'rate_limited' ? 'Didi needs a short break (usage limit reached).' : code === 'timeout' ? 'Didi is taking too long to answer.' : 'Didi couldn\'t answer just now.';
        errNote = note(why + ' <button type="button" class="a-btn small">Try again</button>', true);
        errNote.querySelector('button').onclick = () => { clearErr(); if (!busy) ask(userText, spoken); };
      } catch (e2) { console.warn(e2); }
    }
    unlock();
  }
  /* only one error note at a time */
  let errNote = null;
  function clearErr() { if (errNote) { errNote.remove(); errNote = null; } }
  /* likely target lines for a spoken message: Didi's last lines and fixes, the offline turn's model, today's phrases */
  function likelyLines() {
    const out = [];
    const lastD = [...S.shown].reverse().find(x => x.role === 'assistant');
    if (lastD) {
      const r = parseReply(lastD.text);
      r.parts.forEach(p => { if (p.t === 'line' && p.ro) out.push(p); });
      if (r.fix && r.fix.ro) out.push({ ro: r.fix.ro, bn: r.fix.bn });
    }
    if (S.off && S.off.eng && !S.off.rep) { const s = S.off.eng.current(); if (s) { out.push(s.line); s.groups.forEach(g => g.hint && out.push(g.hint)); } }
    const ep = opts.episode || (window.EPISODES || [])[currentDay() - 1];
    if (ep) { (ep.items || []).forEach(it => { out.push(it); if (it.ex) out.push(it.ex); }); if (ep.greeting) out.push(ep.greeting); }
    Object.keys(P.items).forEach(id => { const it = IMAP[id]; if (it) out.push(it); });
    const lv = lvl(); ITEMS.forEach(it => { if ((it.lv || 0) <= lv && it.cat === 'phrase') out.push(it); });
    return out.filter(x => x && x.ro && x.bn);
  }
  function localSound(heard) {
    let best = null, bs = 0;
    likelyLines().forEach(l => { const ro = blankRo(l.ro) ? l.ro.split(/\.\.\.|…|_{2,}/)[0].trim() : l.ro; const sc = soundScore(ro, heard); if (sc > bs) { bs = sc; best = l; } });
    if (!best || bs < 0.55) return null;
    const ro = blankRo(best.ro) ? best.ro.split(/\.\.\.|…|_{2,}/)[0].trim() : best.ro;
    const c = soundCheck(ro, heard); if (!c.tip) return null;
    return { ro: c.word, bn: bnWordFor(best, c.word), tip: c.tip };
  }
  /* ---- offline Didi: the shared engine (App.offline) plays the conversation; this part only draws and speaks it ---- */
  function offNote() {
    // one compact line that opens for details, so the conversation keeps the room on small phones
    const n = note('<details><summary><b>Offline practice</b><span class="a-muted"> · how it works</span></summary><p>' + (S.offWhy ? esc(S.offWhy) : 'This is a practice Didi built into the app. To chat with the live Didi, who can answer anything you say, open Cha Dokan on claude.ai while signed in.') + ' Here, ' + esc(speakerId === 'didi' ? 'Didi' : NAMES[speakerId] || 'your partner') + ' understands the phrases you have learned so far and answers the questions you have learned to ask.</p></details>');
    n.classList.add('a-offnote');
    if (S.offWhy) n.querySelector('details').open = true;
  }
  /* speak every line of a reply in order, in the speaker's own voice (the fix in Didi's); a tap elsewhere stops the rest */
  async function speakAll(r, slow) {
    if (P.settings.autoplay === false && !slow) return;
    const list = r.parts.filter(p => p.t === 'line' && p.bn).map(p => ({ bn: p.bn, who: speakerId }));
    if (r.fix && r.fix.bn) list.push({ bn: r.fix.bn, who: 'didi' });
    for (const x of list) {
      if (dead) return;
      const p = (window.App && typeof App.say === 'function' ? App.say : say)(x.bn, { who: x.who, auto: true, slow: !!slow }); const my = sayToken;
      try { await p; } catch (e) {}
      if (my !== sayToken || dead) return;
    }
  }
  function offReply(text, o2) {
    S.hist.push({ role: 'assistant', content: text }); S.shown.push({ role: 'assistant', text });
    const bub = addDidi(); const r = renderBubble(bub, text, lvl(), opts.mode, speakerId); scroll();
    speakAll(r, o2 && o2.slow);
    return r;
  }
  /* the "conversation done" moment: an honest summary, then Start again (and optional say-after-me practice) */
  function doneCard(d) {
    const box = document.createElement('div'); box.className = 'a-done'; box.setAttribute('role', 'status');
    const own = d.res.filter(x => x === 'own').length, helped = d.res.length - own;
    const sum = d.res.length ? 'You did ' + d.res.length + ' turn' + (d.res.length === 1 ? '' : 's') + ': ' + (helped ? own + ' on your own, ' + helped + ' with help.' : 'all on your own.') : 'Well done.';
    box.innerHTML = '<b class="t">' + esc(d.title) + (d.name ? ', ' + esc(d.name) : '') + '</b><span>' + esc(sum) + (d.said.length ? ' The lines from this conversation:' : '') + '</span>';
    if (d.said.length) {
      const ul = document.createElement('ul');
      d.said.forEach(x => { const li = document.createElement('li'); li.innerHTML = (x.bn ? speakerBtn(x.bn, { who: 'didi', ro: x.ro }) : '') + '<span>' + esc(x.ro) + (x.en ? ' = ' + esc(x.en) : '') + '</span>'; ul.appendChild(li); });
      box.appendChild(ul);
    }
    const row = document.createElement('div'); row.className = 'row';
    row.innerHTML = '<button type="button" class="a-btn small" data-k="again">Start again</button>' + (d.more ? '<button type="button" class="a-btn small ghost" data-k="rep">Practise saying lines</button>' : '');
    row.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b || busy) return; if (b.dataset.k === 'again') restart(); else { box.querySelectorAll('[data-k=rep]').forEach(x => x.remove()); S.off.rep = true; S.off.ri = 0; S.off.tries = 0; offReply(repAsk(0)); } });
    box.appendChild(row);
    log.appendChild(box); scroll();
    return box;
  }
  function finish(text) {
    const o = S.off, E = o.eng; o.done = true;
    offReply(text + (E.script.goal ? '\n[GOAL MET]' : ''));
    const d = { role: 'done', title: E.script.title || 'Conversation done', res: E.state.results.slice(), said: E.state.said.filter(x => x && x.ro && !blankRo(x.ro)).map(x => ({ ro: x.ro, bn: x.bn || '', en: x.en || '' })), name: E.state.name, more: opts.mode !== 'boss' };
    S.shown.push(d); doneCard(d);
    if (E.script.goal && !S.goal) { S.goal = true; celebrate(); opts.onGoal && opts.onGoal({ passed: false, offline: true }); }
  }
  function restart() {
    S.hist = []; S.shown = []; S.off = null; S.goal = false;
    if (S.offWhy) S.offWhy = S.offWhy.replace(' Your last message is back in the box below.', '');
    log.textContent = '';
    offlineTurn(null, false, null);
  }
  /* say-after-me lines (Repeat after Didi, and "Practise saying lines" after a conversation): today's phrases */
  function repLine(i) {
    const ep = opts.episode || (window.EPISODES || [])[reachedDay() - 1];
    let pool = ((ep && ep.items) || []).filter(it => it.bn && it.ro && !blankRo(it.ro));
    if (!pool.length) pool = [L('bhalo achhi. apni?', 'ভালো আছি। আপনি?', 'I\'m fine. And you?')];
    const it = pool[i % pool.length]; return { ro: it.ro, bn: it.bn, en: it.en };
  }
  const repAsk = (i, lead) => (lead ? lead + '\n' : '') + 'TIP: Say after me, then tap the mic (or type it).\n' + fmtLine(repLine(i));
  function repTurn(userText, spoken, entry) {
    const o = S.off, ln = repLine(o.ri), cmd = userText.trim().toLowerCase();
    if (cmd === 'hint' || cmd === 'eng') { offReply('TIP: It means “' + ln.en + '”. Say: ' + ln.ro); return; }
    if (cmd === 'slow' || cmd === 'again') { offReply(repAsk(o.ri)); return; }
    let sc = Math.max(soundScore(ln.ro, userText), simK(offKey(ln.ro), offKey(toRo(userText))));
    const said = '"' + userText.trim() + '"';
    // a negation word the line doesn't have ("bhalo nai" for "bhalo achhi") flips the meaning: never "khub bhalo!" for it
    const want = new Set(toks(ln.ro).map(t => t.k)), negW = toks(userText).find(t => NEG.has(t.k) && !want.has(t.k));
    if (negW) {
      o.tries++; sc = Math.min(sc, 0.6);
      const out = 'CHECK: partly — ' + said + ', close to ' + ln.ro + '\nFIX: “' + negW.raw + '” means “not”, so it turns the meaning around. Say it without “' + negW.raw + '”.\nFIXRO: ' + ln.ro + '\nFIXBN: ' + ln.bn;
      setCheckLast(entry, out); offReply(out); return wrap(entry);
    }
    if (sc >= 0.68 || o.tries >= 1) {
      const out = (sc >= 0.68 ? 'CHECK: understood — ' + (spoken ? 'you said ' : 'you wrote ') + said + '\n' : 'CHECK: partly — ' + said + ', close to ' + ln.ro + '\nFIX: Listen once more, then the next line.\nFIXRO: ' + ln.ro + '\nFIXBN: ' + ln.bn + '\n');
      setCheckLast(entry, out); o.tries = 0; o.ri++;
      offReply(repAsk(o.ri, out.trim() + (sc >= 0.68 ? '\n' + fmtLine(L('khub bhalo!', 'খুব ভালো!', 'Very good!')) : '')));
    } else {
      o.tries++;
      const c = spoken ? soundCheck(ln.ro, userText) : { tip: '' };
      const out = 'CHECK: ' + (sc >= 0.42 ? 'partly — ' + said + ', close to ' + ln.ro : 'not understood — ' + (spoken ? 'I heard ' : 'you wrote ') + said) + '\nFIX: ' + (c.tip || 'Listen again and copy the sounds.');
      setCheckLast(entry, out); offReply(out);
    }
    return wrap(entry);
  }
  const SCEN_CUE = { rickshaw: 'In Rahim\'s rickshaw.', market: 'At Babul\'s stall.', family: 'Khala welcomes you in.', restaurant: 'At a small restaurant.', phone: 'Nusrat is on the phone.' };
  function offlineTurn(userText, spoken, entry) {
    let fresh = false;
    if (!S.off) {
      S.off = { eng: OFFLINE.session(Object.assign({}, opts, { noHints: opts.mode === 'boss' })), rep: opts.mode === 'shadow', ri: 0, tries: 0, done: false };
      offNote(); fresh = true; opts.onOffline && opts.onOffline();
    }
    const o = S.off, E = o.eng;
    if (o.rep) {
      if (fresh || userText == null) { offReply(repAsk(o.ri, userText != null ? 'TIP: Live Didi isn\'t available, so we practise offline.' : '')); return; }
      return repTurn(userText, spoken, entry);
    }
    if (E.empty) {
      if (fresh || userText != null) {
        const f = E.script.first, sc = SCEN[opts.scenario] || {};
        offReply('TIP: ' + (opts.mode === 'scenario' ? (sc.label || 'This scenario') + ' opens on Day ' + (f || '?') + ', when its phrases are taught. Try Free chat or Today\'s customer for now.' : 'Nothing to practise here yet.'));
      }
      return;
    }
    const lead = opts.mode === 'stall' && opts.episode ? 'TIP: ' + capW(NAMES[opts.episode.customer] || 'a customer') + ' is at your stall.' + (opts.compact ? ' Mission: ' + OFFLINE.mission(opts.episode) : '')
      : opts.mode === 'scenario' ? 'TIP: ' + (SCEN_CUE[opts.scenario] || '') : '';
    const lines = arr => arr.map(fmtLine).join('\n');
    if (fresh) {
      const r = E.start();
      offReply([userText != null ? 'TIP: Live Didi isn\'t available, so we practise offline. Your message stays above.' : '', lead, lines(r.lines), r.tip ? 'TIP: ' + r.tip : ''].filter(Boolean).join('\n'));
      return;
    }
    if (o.done) { offReply('TIP: This conversation is done. Tap Start again for another round' + (opts.mode !== 'boss' ? ', or Practise saying lines.' : '.')); return; }
    if (userText == null) { const q = E.question(); offReply((q ? fmtLine(q) + '\n' : '') + 'TIP: Your turn' + (E.task() ? ': ' + E.task() : '') + '.'); return; }
    const cmd = userText.trim().toLowerCase();
    if (cmd === 'hint') { const h = E.hint(); if (h) offReply('TIP: Try: ' + h.ro + (h.en ? ' (' + h.en + ')' : '') + '\n' + fmtLine(h)); return; }
    if (cmd === 'eng') { const q = E.question(), h = E.current() && E.current().groups.find(g => g.hint); offReply('TIP: ' + (q ? (speakerId === 'didi' ? 'Didi' : NAMES[speakerId]) + ' said: “' + (q.en || q.ro) + '”. ' : '') + 'Your turn: ' + (E.task() || 'answer') + '.'); return; }
    if (cmd === 'slow' || cmd === 'again') {
      const q = E.question();
      if (q && q.bn) { offReply(fmtLine(q) + '\nTIP: ' + (cmd === 'slow' ? 'Slowly, once more.' : 'Once more.')); if (cmd === 'slow') say(q.bn, { slow: true, who: speakerId }); }
      else offReply('TIP: Your turn' + (E.task() ? ': ' + E.task() : '') + '.');
      return;
    }
    const said = '"' + userText.trim() + '"', verb = spoken ? 'you said ' : 'you wrote ';
    const r = E.reply(userText);
    if (r.st === 'repair') {
      // asked to hear it again: the line(s) once more, slowly for "aste", with the English; no step, nothing marked wrong
      const out = 'CHECK: understood — ' + verb + said + (r.heard.length ? ' (' + r.heard.join('; ') + ')' : '') + '\n' + (r.lines.length ? lines(r.lines) + '\n' : '') + 'TIP: ' + r.tip;
      setCheckLast(entry, out); offReply(out, { slow: r.slow });
      return wrap(entry);
    }
    if (r.st === 'english') {
      const out = 'TIP: ' + r.tip + '\n' + fmtLine(r.say);
      offReply(out);
      return wrap(entry);
    }
    const mean = r.heard.length ? ' (' + r.heard.join('; ') + ')' : '';
    let out = r.st === 'ok' ? 'CHECK: understood — ' + verb + said + mean : r.st === 'part' ? 'CHECK: understood — ' + verb + said + mean : r.st === 'other' ? 'CHECK: understood — ' + verb + said + mean : 'CHECK: not understood — ' + (spoken ? 'I heard ' : 'you wrote ') + said;
    out += '\n';
    // a free chat ends kindly whenever the learner says goodbye
    if (r.st !== 'ok' && E.script.free && OFFLINE.recognise(userText, E.script.up).some(x => x.intent === 'bye')) {
      setCheckLast(entry, out);
      finish(out + fmtLine(E.state.name ? { ro: 'abar dekha hobe, ' + E.state.name + '!', bn: 'আবার দেখা হবে, ' + E.state.name + '!', en: 'See you again, ' + E.state.name + '!' } : L('abar dekha hobe!', 'আবার দেখা হবে!', 'See you again!')));
      return wrap(entry);
    }
    if (r.st === 'ok') { const m = E.state.said[E.state.said.length - 1]; const n = m && !blankRo(m.ro) && !spoken ? lenientNote(m.ro, userText, false) : ''; if (n) out += 'TIP: ' + n + '\n'; }
    if (r.lines.length) out += lines(r.lines) + '\n';
    // the check label already says "Didi understood …": the tip doesn't say it a second time
    const tip = r.tipShort != null ? r.tipShort : r.tip;
    if (tip) out += 'TIP: ' + tip + '\n';
    if (r.fix) out += 'FIX: Here it is. Listen, say it once, and we go on.\nFIXRO: ' + r.fix.ro + '\nFIXBN: ' + r.fix.bn + '\n';
    setCheckLast(entry, out);
    if (r.done) finish(out.trim()); else offReply(out.trim());
    return wrap(entry);
  }
  function setCheckLast(entry, text) { if (entry) setCheck(entry, parseReply(text).check); }
  function wrap() { scroll(); markPlayed(); save(); refreshHeader(); }
  function send(text, spoken) {
    text = String(text || '').trim(); if (!text || busy) return;
    if (listening && !spoken) { stopTalk(true); }
    ask(text, spoken);
  }
  form.addEventListener('submit', e => { e.preventDefault(); if (busy) return; const v = ta.value; if (!v.trim()) return; ta.value = ''; ta.style.height = ''; send(v); });
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
  ta.addEventListener('input', () => { ta.style.height = 'auto'; ta.style.height = Math.min(140, ta.scrollHeight) + 'px'; });

  /* tap to talk */
  let said = '', partial = '', silence = null, hardStop = null, cancelSend = false;
  const idleHint = 'Speak Bangla out loud. Didi tells you if she understood.';
  function setTalk(on) {
    talk.classList.toggle('on', on); mic.classList.toggle('on', on);
    mic.setAttribute('aria-label', on ? 'Stop and send' : 'Tap to talk');
    talkLab.textContent = on ? 'Listening… tap to send' : 'Tap to talk';
    if (!on && !said && !partial) heard.textContent = idleHint;
  }
  function armSilence() { clearTimeout(silence); silence = setTimeout(() => stopTalk(false), 1500); }
  function stopTalk(cancel) {
    cancelSend = !!cancel;
    clearTimeout(silence); clearTimeout(hardStop);
    if (listening) {
      const l = listening;
      Promise.resolve(l.stop()).catch(() => {}).then(() => setTimeout(() => { if (listening === l) finishTalk(); }, 1500));
    }
  }
  function finishTalk() {
    clearTimeout(silence); clearTimeout(hardStop);
    const text = (said + ' ' + partial).replace(/\s+/g, ' ').trim();
    listening = null; said = ''; partial = '';
    setTalk(false);
    if (text && !cancelSend) { heard.textContent = idleHint; send(text, true); }
    else if (!text && !cancelSend) heard.textContent = 'I didn\'t catch anything. Tap and try again, a little louder.';
    cancelSend = false;
  }
  mic.addEventListener('click', () => {
    if (listening) { stopTalk(false); return; }
    if (busy) return;
    sayToken++; stopAll();
    said = ''; partial = ''; cancelSend = false;
    listening = listen({
      onPartial: t => { partial = t; heard.textContent = (said + ' ' + t).trim() || '…'; armSilence(); },
      onFinal: t => { said = (said + ' ' + t).trim(); partial = ''; heard.textContent = said; armSilence(); },
      onEnd: why => { if (!listening) return; if (why === 'cancelled') cancelSend = true; finishTalk(); }
    });
    if (listening) {
      setTalk(true); heard.textContent = 'Listening…';
      hardStop = setTimeout(() => stopTalk(false), 25000);
    } else toast('Speaking isn\'t available here. You can type instead.');
  });
  const onListen = () => { talk.hidden = !App.canListen; noVoice.hidden = !!App.canListen; };
  onListen();
  document.addEventListener('app:listen', onListen);
  const onSettings = () => { if (!busy) replay(); };
  document.addEventListener('app:settings', onSettings);

  if (!S.shown.length) ask(null);
  return {
    root, send,
    session: S,
    destroy() { dead = true; try { ctrl && ctrl.abort(); } catch (e) {} stopTalk(true); document.removeEventListener('app:listen', onListen); document.removeEventListener('app:settings', onSettings); window.removeEventListener('resize', onResize); },
    transcript() { return S.shown.filter(x => x.role !== 'done').map(x => (x.role === 'user' ? 'Learner' + (x.spoken ? ' (spoken)' : '') + ': ' : 'Didi: ') + x.text).join('\n'); }
  };
}

/* ---------- Didi: finish & save ---------- */
async function finishSession(chat, out) {
  const tr = chat.transcript();
  if (!chat.session.shown.some(x => x.role === 'user')) { toast('Say something to Didi first.'); return; }
  let sample = await withTimeout(use('sample'), CONNECT_MS, null);
  if (!sample || didiOffline) { toast('Saving words needs a live connection to Didi.'); return; }
  out.innerHTML = '<div class="a-note">Collecting your words…</div>';
  let v;
  try {
    const q = 'From this Bangla practice conversation between a learner and their tutor Didi, extract what the learner should review. Return only JSON: {"new":[{"bn":"Bangla script","ro":"romanization","en":"English"}],"weak":[{"bn":"","ro":"","en":""}],"wins":"one or two specific things the learner did well","next":"one suggestion for tomorrow"}. "new" = up to 6 useful Bangla words or short phrases Didi introduced that are likely new for the learner. "weak" = up to 5 words or patterns the learner struggled with. Use this romanization: ' + ROMAN + '\n\nCONVERSATION:\n' + tr.slice(-12000);
    v = await sample.json(q, { cache: false });
    if (typeof v === 'string') v = JSON.parse(v);
  } catch (e) {
    out.innerHTML = '';
    const n = document.createElement('div'); n.className = 'a-note warn';
    n.textContent = e && e.code === 'rate_limited' ? 'Usage limit reached. Try saving again in a minute.' : 'Couldn\'t collect the words this time. Try again.';
    out.appendChild(n); return;
  }
  const norm = x => (x && typeof x.bn === 'string' && x.bn.trim()) ? { bn: x.bn.trim(), ro: String(x.ro || '').trim(), en: String(x.en || '').trim() } : null;
  const news = (Array.isArray(v && v.new) ? v.new : []).map(norm).filter(Boolean).slice(0, 8);
  const weaks = (Array.isArray(v && v.weak) ? v.weak : []).map(norm).filter(Boolean).slice(0, 6);
  const byBn = {}; ITEMS.forEach(it => { byBn[it.bn] = it.id; });
  const added = [];
  const ensure = x => {
    if (byBn[x.bn]) return byBn[x.bn];
    const id = 'u_' + hash(x.bn);
    if (!P.userItems[id]) P.userItems[id] = { bn: x.bn, ro: x.ro, en: x.en, lv: currentLevel(), from: 'didi', date: todayStr() };
    byBn[x.bn] = id; return id;
  };
  news.forEach(x => added.push(ensure(x)));
  const weakIds = weaks.map(ensure);
  rebuildItems();
  introduce(added);
  weakIds.forEach(id => { const r = P.items[id] || (P.items[id] = { due: today(), ivl: 0, reps: 0, lapses: 0, okDays: [], lit: false, weak: true }); r.weak = true; r.due = today(); });
  chat.session.saved = true;
  save(); refreshHeader(); document.dispatchEvent(new CustomEvent('app:progress'));
  out.innerHTML = '';
  const card = document.createElement('div'); card.className = 'a-card a-session';
  const h = document.createElement('h3'); h.textContent = 'Session saved'; card.appendChild(h);
  const sec = (title, arr) => {
    if (!arr.length) return;
    const t = document.createElement('b'); t.textContent = title; card.appendChild(t);
    const ul = document.createElement('ul');
    arr.forEach(x => { const li = document.createElement('li'); li.innerHTML = speakerBtn(x.bn, { ro: x.ro }) + ' '; const s = document.createElement('span'); s.textContent = (x.ro || x.bn) + (x.ro && showScript() ? ' · ' + x.bn : '') + ' = ' + x.en; li.appendChild(s); ul.appendChild(li); });
    card.appendChild(ul);
  };
  sec('New words added to your lamps', news);
  sec('Words to review first tomorrow', weaks);
  if (v && v.wins) { const p = document.createElement('p'); p.textContent = 'Wins: ' + v.wins; card.appendChild(p); }
  if (v && v.next) { const p = document.createElement('p'); p.textContent = 'Next: ' + v.next; card.appendChild(p); }
  out.appendChild(card);
  celebrate();
}

/* ---------- Didi tab ---------- */
let didiChat = null, didiMode = '', didiPicked = false, didiScen = 'rickshaw';
/* the Didi tab opens once the first lesson is done; until then it points to that lesson */
function firstLessonDone() {
  if (P.episodesDone.length) return true;
  try { return !!Games.dayState((window.EPISODES || [])[0]).lesson; } catch (e) { return false; }
}
/* the Boss test opens with the first boss day (the end of week 1) */
const bossDay = () => ((window.EPISODES || []).find(e => e.boss) || { day: 7 }).day;
const bossOpen = () => reachedDay() >= bossDay();
function mountDidi(el) {
  if (!firstLessonDone()) {
    if (didiChat) { didiChat.destroy(); didiChat = null; }
    el.innerHTML = `<div class="a-didi"><div class="a-didi-top"><div class="av">${avatarSvg('didi')}</div><div><h2>Didi</h2><p>Your neighbour and Bangla partner.</p></div></div>
      <div class="a-card a-didilock"><p>Do today's lesson first, then come back to practise with Didi.</p><button type="button" class="a-btn">Go to today's lesson</button></div></div>`;
    el.querySelector('.a-didilock button').onclick = () => go('game');
    return;
  }
  if (!didiPicked) didiMode = 'free';
  el.innerHTML = `<div class="a-didi">
    <div class="a-didi-top"><div class="av">${avatarSvg('didi')}</div><div><h2>Didi</h2><p>Your neighbour and Bangla partner. Talk to her in Bangla: she says if she understood and fixes one thing at a time.<span class="a-more"> She keeps the conversation going. Tap any line to hear it.</span></p></div></div>
    <div class="a-modes" role="group" aria-label="Conversation type">
      ${[['free', 'Free chat'], ['stall', 'Today\'s customer'], ['scenario', 'Scenarios'], ['shadow', 'Repeat after Didi'], ['boss', 'Boss test']].map(([k, l]) => `<button type="button" class="a-chip" data-m="${k}">${l}</button>`).join('')}
    </div>
    <div class="a-sub" id="a-scen" hidden></div>
    <div class="a-goal" id="a-goal" hidden></div>
    <div id="a-chathost"></div>
    <div class="a-chatbar"><span class="a-muted" id="a-voicestat"></span><span style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="a-btn ghost small" id="a-restart">Start over</button><button type="button" class="a-btn small" id="a-finish">Finish &amp; save words</button><span class="a-muted a-finwhy" id="a-finwhy" hidden>Saving words needs live Didi.</span></span></div>
    <div id="a-sessout"></div>
  </div>`;
  el.querySelector('.a-modes').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b || b.getAttribute('aria-disabled') === 'true') return; didiMode = b.dataset.m; didiPicked = true; openMode(el); });
  el.querySelector('#a-scen').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b || b.getAttribute('aria-disabled') === 'true') return; didiScen = b.dataset.s; openMode(el); });
  el.querySelector('#a-finish').onclick = () => didiChat && finishSession(didiChat, el.querySelector('#a-sessout'));
  el.querySelector('#a-restart').onclick = () => {
    const o = didiOpts(); delete sessions[sessionKey(o)]; openMode(el);
  };
  openMode(el);
}
function didiOpts() {
  const o = { mode: didiMode };
  if (didiMode === 'scenario') o.scenario = didiScen;
  if (didiMode === 'stall') {
    const eps = window.EPISODES || [];
    o.episode = todayEpisode() || eps[Math.max(0, Math.min(eps.length, P.episodesDone.length) - 1)] || eps[0] || null;
    if (!o.episode) o.mode = 'free';
  }
  return o;
}
/* a scenario opens once the days reached have taught its phrases */
const scenOpenDay = k => OFFLINE.scenFirst(k) || 99;
function scenChips(el) {
  const up = reachedDay(), box = el.querySelector('#a-scen');
  if (scenOpenDay(didiScen) > up) { const f = Object.keys(SCEN).sort((a, b) => scenOpenDay(a) - scenOpenDay(b)).find(k => scenOpenDay(k) <= up); if (f) didiScen = f; }
  // listed in the order the days open them
  box.innerHTML = Object.entries(SCEN).sort((a, b) => scenOpenDay(a[0]) - scenOpenDay(b[0])).map(([k, s]) => { const d = scenOpenDay(k), lock = d > up;
    return `<button type="button" class="a-chip${lock ? ' a-lock' : ''}" data-s="${k}" aria-pressed="${!lock && k === didiScen}"${lock ? ' aria-disabled="true"' : ''}>${esc(s.label)}${lock ? `<span class="a-opens"> · Opens day ${d < 99 ? d : 30}</span>` : ''}</button>`; }).join('');
  return Object.keys(SCEN).some(k => scenOpenDay(k) <= up);
}
const liveDidi = () => !didiOffline && !!(window.claude && typeof window.claude.use === 'function');
function modeChips(el) {
  const boss = el.querySelector('[data-m="boss"]'), shut = !bossOpen();
  if (shut && didiMode === 'boss') didiMode = 'free'; // progress was reset
  boss.classList.toggle('a-lock', shut);
  boss.innerHTML = 'Boss test' + (shut ? `<span class="a-opens"> · Opens day ${bossDay()}</span>` : '');
  if (shut) boss.setAttribute('aria-disabled', 'true'); else boss.removeAttribute('aria-disabled');
  $$('[data-m]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.m === didiMode));
}
/* coming back to the tab: open what the days since then have unlocked */
function refreshDidi(el) {
  if (firstLessonDone() !== !!el.querySelector('.a-modes')) mountDidi(el); else if (el.querySelector('.a-modes')) modeChips(el);
}
function openMode(el) {
  modeChips(el);
  el.querySelector('#a-scen').hidden = didiMode !== 'scenario';
  const anyScen = scenChips(el);
  const o = didiOpts();
  const g = el.querySelector('#a-goal');
  let gt = '';
  if (o.mode === 'scenario' && !anyScen) {
    g.innerHTML = '<b>Scenarios open as you learn.</b> Each one starts on the day its phrases are taught; the first opens on Day ' + Math.min(...Object.keys(SCEN).map(scenOpenDay)) + '. Try Free chat or Today\'s customer for now.'; g.hidden = false;
    if (didiChat) { didiChat.destroy(); didiChat = null; }
    el.querySelector('#a-chathost').innerHTML = ''; el.querySelector('#a-sessout').innerHTML = '';
    return;
  }
  if (o.mode === 'stall' && o.episode) gt = '<b>' + esc(capW(NAMES[o.episode.customer] || 'a customer')) + ' is at your stall.</b> Mission: ' + esc(liveDidi() ? o.episode.mission || '' : OFFLINE.mission(o.episode));
  else if (o.mode === 'scenario') gt = '<b>' + esc(SCEN[didiScen].label) + '.</b> Goal: ' + esc(SCEN[didiScen].goal);
  else if (o.mode === 'boss') gt = '<b>Boss test, Level ' + (currentLevel() + 1) + '.</b> ' + esc(liveDidi() ? bossGoal(currentLevel()) : 'Answer every question Didi has taught you so far, from hello to goodbye') + '. No English hints.';
  else if (o.mode === 'shadow') gt = '<b>Repeat after Didi.</b> She says a line; listen, then say it out loud' + (App.canListen ? ' with the mic' : ' (or type what you said)') + '. She tells you which word or sound to fix.';
  g.innerHTML = gt; g.hidden = !gt; g.classList.remove('open');
  if (!g.dataset.tog) { g.dataset.tog = '1'; g.addEventListener('click', () => { if (g.closest('.a-talking')) g.classList.toggle('open'); }); }
  el.querySelector('#a-sessout').innerHTML = '';
  if (didiChat) didiChat.destroy();
  o.onGoal = r => toast(r && r.passed ? 'Boss beaten! Well done.' : 'Goal reached!');
  // offline practice can't collect words (that needs Claude): swap the button for a short reason
  const fin = el.querySelector('#a-finish'), why = el.querySelector('#a-finwhy');
  // in ordinary offline use the button simply isn't there (the reason lives in Settings, not in the footer)
  const offUi = on => { fin.hidden = on; why.hidden = true; };
  offUi(didiOffline || !(window.claude && typeof window.claude.use === 'function'));
  o.onOffline = () => offUi(true);
  didiChat = createChat(el.querySelector('#a-chathost'), o);
  refreshVoicePanel();
}

/* ---------- settings ---------- */
function voiceLabel(v) { return v ? v.name.replace(/^Microsoft\s+/, '').replace(/\s*\(Natural\)/, '').replace(/\s+Online/, '').replace(/\s*-\s*(Bangla|Bengali|বাংলা).*$/i, '') + (/bn-bd|bn_bd/i.test(v.lang) ? ' (Bangladesh)' : /bn-in|bn_in/i.test(v.lang) ? ' (India)' : '') : ''; }
function refreshVoicePanel() {
  const eng = engineName();
  // recorded clips cover the lesson lines; only Didi's live replies (new text every time) need a device voice
  const rec = clipsOn() ? 'Lesson lines: natural recorded voice. ' : '';
  const label = eng === 'browser' ? rec + 'Didi\'s live replies: ' + voiceLabel(pickVoice()) : eng === 'claude' ? rec + 'Didi\'s live replies: Claude voice' : rec ? rec + 'Didi\'s live replies need a device Bangla voice, so they are shown romanized.' : 'No natural Bangla voice here: replies shown romanized';
  // the live-reply voice note only matters when live Didi is on; offline it stays in Settings
  const vs = $('#a-voicestat'); if (vs) { vs.textContent = label; vs.hidden = !liveDidi(); }
  settingsEls = settingsEls.filter(x => x.isConnected);
  settingsEls.forEach(el => fillVoice(el));
}
function fillVoice(el) {
  const st = el.querySelector('#s-engine-now'); if (!st) return;
  const cs = el.querySelector('#s-clips-now');
  if (cs) {
    const V = clips(), on = clipsOn();
    const none = on && !clipsPending && typeof V.count === 'function' && !(V.count() > 0);
    cs.className = 'a-vnow ' + (on && !none ? 'ok' : 'warn');
    cs.hidden = on && !none && !clipsPending;
    cs.innerHTML = on && clipsPending ? '<b>Loading the natural recorded voice\u2026</b><span>Lesson lines will use it as soon as it is ready.</span>'
      : none ? '<b>Recorded voice not available</b><span>The recorded lines did not load, so every line uses the device voice below. Reload the page to try again.</span>'
      : on ? '<b>Natural recorded voice (Nabanita, bn\u2011BD) for lesson lines</b><span>Device voice for Didi\'s live replies, which are new every time.</span>'
      : V ? '<b>Recorded voice is off</b><span>Every line uses the device voice below. Turn it on for the natural Bangladeshi voice.</span>'
      : '<b>Recorded voice not loaded</b><span>Every line uses the device voice below. Reload the page to try again.</span>';
    const cb = el.querySelector('#s-clips'); if (cb) { cb.checked = voiceSet.clips !== false; cb.disabled = !clips(); }
  }
  const eng = engineName(), v = pickVoice();
  const hasBn = bnVoices.length > 0, bd = bnVoices.some(x => /bn[-_]bd/i.test(x.lang));
  st.className = 'a-vnow ' + (eng === 'browser' ? 'ok' : 'warn');
  st.innerHTML = '<b>' + (eng === 'browser' ? 'Live replies: ' + esc(voiceLabel(v)) : eng === 'claude' ? 'Live replies: Claude voice' : clipsOn() ? 'Live replies: no natural device voice' : 'No natural Bangla device voice') + '</b>' +
    '<span>' + (eng === 'browser' ? (bd ? 'A Bangladeshi voice from your device.' : 'A Bangla voice from your device (India accent).') :
      eng === 'claude' ? 'Claude reads the Bangla, but its voices can\'t take a Bangladeshi accent.' :
      (bnVoices.length ? 'Only a robotic-sounding Bangla voice was found, so live replies are shown romanized. Pick it below to use it anyway.' : 'Live replies are shown romanized instead.')) + (eng === 'browser' && bd ? '' : ' See \u201cHow to get a Bangla voice\u201d below.') + '</span>';
  const sel = el.querySelector('#s-voice');
  sel.innerHTML = hasBn ? (deviceVoiceOk() ? '' : '<option value="" selected>Not used (robotic)</option>') + bnVoices.map(x => '<option value="' + esc(x.voiceURI) + '"' + (deviceVoiceOk() && x.voiceURI === (v || {}).voiceURI ? ' selected' : '') + '>' + esc(voiceLabel(x) + (voiceGender(x) ? (voiceGender(x) === 'm' ? ', male' : ', female') : '')) + '</option>').join('') : '<option value="">None on this device</option>';
  sel.disabled = !hasBn;
  const genders = new Set(bnVoices.map(voiceGender).filter(Boolean));
  const cn = el.querySelector('#s-castnote');
  if (cn) cn.textContent = (clipsOn() ? 'Recorded lines: men in the story speak with Pradeep, Didi and the women with Nabanita. Live replies: ' : '') + (genders.size > 1 ? 'Men in the story use a male voice (e.g. Pradeep), women a female one (e.g. Nabanita).' : 'Each character gets their own pitch and speed. With both a male and a female Bangla voice (Edge has Pradeep and Nabanita), men and women also sound different.');
  el.querySelector('#s-claude').textContent = ttsCap ? 'Claude\'s voice is available as a backup when the device has no Bangla voice.' : '';
}
/* keep APP_VERSION in step with the VERSION file (tools/test-offline.js checks it). BUILD is our own stamp, the publish date and
   version: claude.ai gives a build its ID only after it is published, so the page can't carry that one; PROGRESS.md lists both */
const APP_VERSION = '0.11.0', BUILD = '20261229-v0.11.0', RELEASES_URL = 'https://github.com/owaissambas-dev/cha-dokan-bangla/releases';
function renderSettings(el) {
  el.innerHTML = `<div class="a-set">
  <div class="a-card"><h3>Voice</h3>
    <p class="a-vlead">Lessons use a recorded Bangladeshi voice. Didi's live replies use your device's voice.</p>
    <div id="s-clips-now" class="a-vnow"></div>
    <div id="s-engine-now"></div>
    <label class="row">Device voice (Didi's live replies) <select id="s-voice"></select></label>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin:4px 0 8px"><button type="button" class="a-btn small" id="s-test">${ICON.speaker} Test voice</button><button type="button" class="a-btn small ghost" id="s-test2">${ICON.slow} Test slowly</button><button type="button" class="a-btn small ghost" id="s-test3">${ICON.speaker} Hear the customers</button></div>
    <label class="row"><span>Natural recorded voice for lesson lines<br><small class="a-muted">Recorded Bangladeshi voices, the same on every device.</small></span> <input type="checkbox" id="s-clips"></label>
    <label class="row">Voice engine <select id="s-engine"><option value="auto">Automatic</option><option value="browser">Device voice</option><option value="claude">Claude voice</option></select></label>
    <label class="row">Speed <input type="range" id="s-rate" min="0.7" max="1.2" step="0.05" aria-label="Speaking speed"></label>
    <label class="row"><span>A different voice for each character<br><small class="a-muted" id="s-castnote"></small></span> <input type="checkbox" id="s-cast"></label>
    <details class="a-vhow"><summary>How to get a Bangla voice on your device</summary>
      <ul>
        <li><b>Computer (Windows or Mac):</b> open this app in Microsoft Edge. It has free natural Bangla (Bangladesh) voices, Nabanita and Pradeep. They are online voices, so stay connected.</li>
        <li><b>Android:</b> Settings &gt; Accessibility &gt; Text-to-speech output &gt; Speech Services by Google (gear) &gt; Install voice data &gt; Bangla (Bangladesh). Then reload this page.</li>
        <li><b>iPhone or iPad:</b> Settings &gt; Accessibility &gt; Spoken Content &gt; Voices, pick Bengali if it is listed and download it. Then reload this page.</li>
      </ul>
      <p class="a-muted" id="s-claude" style="font-size:14px"></p>
      <p class="a-muted" style="font-size:14px">Why not Claude's own voice? Claude's voices can't be given a Bangladeshi accent, so the app uses your device's Bangla voice whenever there is one.</p>
    </details>
  </div>
  <div class="a-card"><h3>Learning</h3>
    <label class="row">Auto-play Didi's first Bangla line <input type="checkbox" id="s-auto"></label>
    <label class="row"><span>Show Bangla script<br><small class="a-muted">Recommended after day 30. Until then the app teaches spoken Bangla in romanization.</small></span> <input type="checkbox" id="s-script"></label>
    <label class="row">Allow more than one episode a day <input type="checkbox" id="s-multi"></label>
  </div>
  <div class="a-card"><h3>Your progress</h3>
    <p class="a-muted" style="font-size:14px">Progress saves to your Claude account when available, and to this browser. Copy it to move it by hand.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="a-btn small ghost" id="s-export">${ICON.copy} Copy progress</button><button type="button" class="a-btn small ghost" id="s-importbtn">Paste progress</button><button type="button" class="a-btn small pink" id="s-reset">Reset progress</button></div>
    <div id="s-imp" hidden><textarea id="s-imptext" placeholder="Paste copied progress here"></textarea><button type="button" class="a-btn small" id="s-import" style="margin-top:8px">Import</button></div>
  </div>
  <div class="a-card"><h3>About this app</h3>
    <p id="s-version"><b>Cha Dokan, version ${APP_VERSION}</b><br><small class="a-muted">Build ${BUILD}.</small></p>
    <p><a href="${RELEASES_URL}" target="_blank" rel="noopener">See what changed in each release on GitHub</a> (opens in a new tab)</p>
    <p class="a-muted" style="font-size:14px">You can also practise with Didi in any Claude chat: copy her instructions and paste them as your first message.</p>
    <button type="button" class="a-btn small ghost" id="s-prompt">${ICON.copy} Copy Didi prompt</button>
  </div></div>`;
  settingsEls.push(el);
  fillVoice(el);
  const q = s => el.querySelector(s);
  q('#s-engine').value = voiceSet.engine;
  q('#s-rate').value = voiceSet.rate;
  q('#s-auto').checked = P.settings.autoplay !== false;
  q('#s-script').checked = !!P.settings.script;
  q('#s-multi').checked = !!P.settings.multi;
  const sv = () => { LS.set(VKEY, voiceSet); refreshVoicePanel(); };
  q('#s-engine').onchange = e => { voiceSet.engine = e.target.value; sv(); };
  q('#s-voice').onchange = e => { voiceSet.voiceURI = e.target.value; sv(); };
  q('#s-rate').oninput = e => { voiceSet.rate = Number(e.target.value); LS.set(VKEY, voiceSet); };
  q('#s-test').onclick = () => say('আসসালামু আলাইকুম! আপনি কেমন আছেন? আমি ভালো আছি।', { who: 'didi' });
  q('#s-test2').onclick = () => say('আসসালামু আলাইকুম! আপনি কেমন আছেন?', { slow: true, who: 'didi' });
  q('#s-cast').checked = voiceSet.cast !== false;
  q('#s-clips').onchange = e => { voiceSet.clips = e.target.checked; sv(); };
  q('#s-cast').onchange = e => { voiceSet.cast = e.target.checked; sv(); };
  q('#s-test3').onclick = async () => {
    for (const [who, t] of [['rahim', 'মামা, এক কাপ চা দেন।'], ['rina', 'আপু, চা কত?'], ['dadu', 'বাবা, ভালো আছো?']]) {
      if (!el.isConnected) break; await say(t, { who });
    }
  };
  q('#s-auto').onchange = e => { P.settings.autoplay = e.target.checked; save(); };
  q('#s-script').onchange = e => { P.settings.script = e.target.checked; save(); settingsChanged(); };
  q('#s-multi').onchange = e => { P.settings.multi = e.target.checked; save(); document.dispatchEvent(new CustomEvent('app:progress')); };
  q('#s-prompt').onclick = () => copyText(buildPrompt(didiMode ? didiOpts() : { mode: 'free' }));
  q('#s-export').onclick = () => copyText('CHADOKAN1:' + btoa(unescape(encodeURIComponent(JSON.stringify(P)))));
  q('#s-importbtn').onclick = () => { q('#s-imp').hidden = !q('#s-imp').hidden; };
  q('#s-import').onclick = () => {
    const raw = q('#s-imptext').value.trim();
    let data = null;
    try { const b = raw.replace(/^CHADOKAN1:/, ''); data = JSON.parse(raw.startsWith('{') ? raw : decodeURIComponent(escape(atob(b)))); } catch (e) {}
    if (!data || typeof data !== 'object' || !data.items) { toast('That doesn\'t look like copied progress.'); return; }
    confirmBox('Replace your current progress with the pasted copy?', 'Replace', () => { P = normalize(data); save(); rebuildItems(); refreshAll(); toast('Progress imported.'); });
  };
  q('#s-reset').onclick = () => confirmBox('Reset all progress? Your lamps, streak and days will start again from Day 1.', 'Reset', () => {
    const keep = P.settings; P = blank(); P.settings = keep;
    // the daily game's step records too, so Day 1 really starts fresh
    try { Object.keys(localStorage).filter(k => /^g2-(day-|visit)/.test(k)).forEach(k => localStorage.removeItem(k)); } catch (e) {}
    try { if (window.Games && typeof Games.resetDays === 'function') Games.resetDays(); } catch (e) { console.error(e); }
    Object.keys(sessions).forEach(k => delete sessions[k]);
    save(); rebuildItems(); refreshAll(); toast('Progress reset.');
  });
}
function settingsChanged() {
  document.dispatchEvent(new CustomEvent('app:settings', { detail: Object.assign({}, P.settings) }));
  document.dispatchEvent(new CustomEvent('app:progress'));
}
function openSettings() {
  dialog('<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h3 style="margin:0">Settings</h3><button class="a-btn ghost small" data-close>Close</button></div><div id="a-setbody" style="max-height:72vh;overflow:auto"></div>',
    el => renderSettings(el.querySelector('#a-setbody')));
}

/* ---------- tabs ---------- */
const mounted = {};
function mountTab(tab) {
  const el = $('#view-' + tab); if (!el) return;
  if (mounted[tab]) { if (tab === 'didi' && el.querySelector('.a-didi')) refreshDidi(el); return; }
  mounted[tab] = true;
  try {
    if (tab === 'game') {
      if (window.Games && typeof Games.mount === 'function') Games.mount(el);
      else el.innerHTML = '<div class="a-placeholder"><h3>The tea stall is being set up</h3><p>The daily game didn\'t load. Try reloading the page.</p></div>';
    } else if (tab === 'learn') {
      if (window.Learn && typeof Learn.mount === 'function') Learn.mount(el);
      else { el.innerHTML = '<div class="a-placeholder"><h3>Learn More</h3><p>The reference section didn\'t load. Settings are below.</p></div><div id="a-setfallback"></div>'; renderSettings(el.querySelector('#a-setfallback')); }
    } else if (tab === 'didi') mountDidi(el);
  } catch (e) {
    console.error(e);
    el.innerHTML = '<div class="a-placeholder"><h3>Something went wrong here</h3><p>' + esc(e && e.message || e) + '</p></div>';
  }
}
function go(tab) {
  if (!['game', 'didi', 'learn'].includes(tab)) tab = 'game';
  if (location.hash !== '#' + tab) { try { history.replaceState(null, '', '#' + tab); } catch (e) { location.hash = tab; } }
  show(tab);
}
let curTab = '';
function show(tab) {
  if (!['game', 'didi', 'learn'].includes(tab)) tab = 'game';
  ['game', 'didi', 'learn'].forEach(t => {
    const v = $('#view-' + t), b = $('#tab-' + t);
    if (v) v.hidden = t !== tab; if (b) b.setAttribute('aria-selected', t === tab);
  });
  clearToasts();
  if (tab !== curTab) stopAudio();
  curTab = tab;
  mountTab(tab);
  window.scrollTo(0, 0);
  document.dispatchEvent(new CustomEvent('app:tab', { detail: tab }));
}
function refreshAll() {
  refreshHeader();
  document.dispatchEvent(new CustomEvent('app:progress'));
}

/* ---------- public API ---------- */
Object.assign(App, {
  esc, say, stopAll: stopAudio, speakerBtn, listen, stopListen, soundHint, soundScore, lenientNote, toast, clearToasts, celebrate, go, dialog, confirm: confirmBox, copyText,
  names: NAMES, roles: ROLES, levels: LEVELS, icon: ICON,
  today: todayStr,
  items: () => ITEMS,
  item: id => IMAP[id],
  progress() { const s = streak(); return Object.assign({}, P, { doneToday: episodeDoneToday() && !P.settings.multi, day: currentDay(), level: currentLevel(), streak: { week: s.week, goal: 5, current: s.current, best: s.best, days: s.days } }); },
  grade, introduce, dueItems, markPlayed: () => { markPlayed(); save(); refreshHeader(); },
  learnedItems: () => Object.keys(P.items).map(id => IMAP[id]).filter(Boolean),
  todayEpisode, episodeDoneToday, completeDay,
  mountChat(el, opts) { return createChat(el, Object.assign({ compact: true }, opts || {})); },
  finishChat: finishSession,
  offline: OFFLINE,
  renderSettings, openSettings,
  settings: () => Object.assign({}, P.settings),
  showScript,
  setStep,
  get level() { return currentLevel(); },
  get day() { return currentDay(); }
});

/* ---------- styles for voice parts (app-owned, a- prefix) ---------- */
if (!document.getElementById('a-voice-css')) {
  const st = document.createElement('style'); st.id = 'a-voice-css';
  st.textContent = `
/* phones, once the chat has started: intro hidden, mission card one line (tap it to read it all) */
@media (max-width:520px){
  .a-didi.a-talking .a-didi-top{display:none}
  .a-didi.a-talking .a-goal{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:6px 12px;font-size:14px;cursor:pointer}
  .a-didi.a-talking .a-goal.open{white-space:normal}
}
/* all colours are palette tokens from styles.css (STYLE-GUIDE §6); SAY chip = calm dusty teal, so marigold/rose stay the one accent */
.a-pron{display:flex;gap:10px;align-items:center;border:1.5px solid color-mix(in srgb,var(--teal) 70%,var(--card));background:color-mix(in srgb,var(--teal) 12%,var(--card));border-radius:14px;padding:8px 12px;text-align:start;max-width:100%;color:var(--ink)}
.a-pron .a-say{width:44px;height:44px;border-color:var(--teal-ink,var(--green-ink));color:var(--teal-ink,var(--green-ink))}
.a-pron .a-say:hover{background:color-mix(in srgb,var(--teal) 18%,transparent)}
.a-pron .a-say.playing{background:var(--teal);border-color:var(--teal);color:var(--on-teal,var(--card))}
.a-pron .pt{display:grid;gap:1px;min-width:0}
.a-pron .pt b{font-family:var(--head);font-size:14px;font-weight:700;color:var(--teal-ink,var(--green-ink))}
.a-pron .pw{font-family:var(--head);font-size:19px;font-weight:700;color:var(--ink);line-height:1.2}
.a-pron .pn{font-size:15px;line-height:1.35;color:var(--ink)}
.a-mecol .a-pron{margin-top:4px;font-size:14px}
.a-mecol .a-pron .pn{font-size:14px}
.a-vlead{margin:0 0 10px;font-size:16px;line-height:1.45;color:var(--ink)}
.a-vhow{margin-top:8px;border-top:1px solid var(--line);font-size:14px;line-height:1.45;color:var(--ink)}
.a-vhow summary{min-height:44px;display:flex;align-items:center;gap:4px;cursor:pointer;list-style:none;font-family:var(--head);font-size:16px}
.a-vhow summary::-webkit-details-marker{display:none}
.a-vhow summary::after{content:"";width:7px;height:7px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);margin:-3px 4px 0 auto;flex:none}
.a-vhow[open] summary::after{transform:rotate(-135deg);margin-top:3px}
.a-vhow ul{margin:0 0 8px;padding-left:20px;display:grid;gap:6px}
.a-vnow{display:grid;gap:2px;border-radius:12px;padding:10px 12px;border:1.5px solid;margin-bottom:8px;font-size:14px;line-height:1.4;color:var(--ink)}
.a-vnow b{font-family:var(--head);font-size:16px}
.a-vnow.ok{background:var(--green-soft,color-mix(in srgb,var(--green) 10%,var(--card)));border-color:color-mix(in srgb,var(--green) 45%,var(--card))}
.a-vnow.ok b{color:var(--green-ink)}
.a-vnow.warn{background:var(--card2,var(--tea));border-color:var(--field-line,var(--line))}
.a-vnow.warn b{color:var(--ink)}
.a-set .a-card h3{color:var(--ink)}
.a-set label.row small{display:block;margin-top:2px;line-height:1.35}
.a-set label.row>span{flex:1 1 180px;min-width:0}
.a-set label.row>input[type=checkbox]{flex:none}
.a-set input[type=checkbox][disabled]{opacity:.55}
/* the settings gear sits in the header and takes styles.css's header.a-head .a-say colours (--on-head on --head-bg) */
.a-offnote{padding:0 12px;font-size:14px;line-height:1.4;flex:none}
.a-offnote summary{min-height:44px;display:flex;align-items:center;gap:4px;cursor:pointer;list-style:none}
.a-offnote summary::-webkit-details-marker{display:none}
.a-offnote summary::after{content:"";width:7px;height:7px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);margin:-3px 4px 0 auto;flex:none}
.a-offnote details[open] summary::after{transform:rotate(-135deg);margin-top:3px}
.a-offnote p{margin:0 0 8px}
.a-offnote .a-btn{display:inline-flex;align-items:center;gap:6px;margin:0 0 10px;min-height:44px;white-space:nowrap}
.a-offnote .a-btn svg{width:18px;height:18px;flex:none}
/* long unbroken text (a pasted URL, "aaaaaaaa…") wraps inside the bubble instead of widening the chat */
.a-chat .a-bub,.a-chat .a-note,.a-chat .a-check,.a-chat .a-pron,.a-mecol{overflow-wrap:anywhere;word-break:normal;min-width:0;max-width:100%}
.a-msg{min-width:0;max-width:100%}
.a-done{display:grid;gap:8px;margin:4px 0;padding:12px 14px;border-radius:16px;border:1.5px solid color-mix(in srgb,var(--green) 45%,var(--card));background:var(--green-soft,color-mix(in srgb,var(--green) 10%,var(--card)));color:var(--ink);font-size:15px;line-height:1.45}
.a-done b.t{font-family:var(--head);font-size:18px;color:var(--green-ink)}
.a-done ul{margin:0;padding-left:0;list-style:none;display:grid;gap:6px}
.a-done li{display:flex;gap:8px;align-items:center;min-width:0}
.a-done li span{min-width:0;overflow-wrap:anywhere}
.a-done .row{display:flex;gap:8px;flex-wrap:wrap}
.a-done .a-btn{min-height:44px}
.a-finwhy{font-size:13px;align-self:center}
.a-chip.a-lock{border-style:dashed;cursor:default;background:transparent}
.a-chip .a-opens{font-weight:400}
`;
  document.head.appendChild(st);
}

/* ---------- boot ---------- */
rebuildItems();
{
  const head = $('.a-stat');
  if (head && !$('#a-gear')) {
    const g = document.createElement('button'); g.id = 'a-gear'; g.type = 'button'; g.className = 'a-say';
    g.setAttribute('aria-label', 'Settings'); g.title = 'Settings'; g.innerHTML = ICON.gear; g.onclick = openSettings; head.appendChild(g);
  }
}
$$('.a-tabs [data-tab]').forEach(b => b.addEventListener('click', () => go(b.dataset.tab)));
$('.a-tabs').addEventListener('keydown', e => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const tabs = ['game', 'didi', 'learn']; const cur = tabs.indexOf((location.hash || '#game').slice(1));
  const n = tabs[(cur + (e.key === 'ArrowRight' ? 1 : 2)) % 3]; go(n); $('#tab-' + n).focus();
});
document.addEventListener('app:progress', () => {
  refreshHeader();
  // progress that arrives from the account, an import or a reset can open or close Didi's tab while it is showing
  const d = $('#view-didi');
  if (curTab === 'didi' && d.querySelector('.a-didi') && firstLessonDone() !== !!d.querySelector('.a-modes')) mountDidi(d);
});
document.addEventListener('app:tab', () => refreshHeader());
window.addEventListener('hashchange', () => {
  // a step panel or a dialog is open: the tab stays put (the hash goes back) until it is closed
  if (document.querySelector('.g-panel, .a-dlg')) { try { history.replaceState(null, '', '#' + (curTab || 'game')); } catch (e) {} return; }
  show((location.hash || '#game').slice(1).replace(/[^a-z]/g, '') || 'game');
});
refreshHeader();
{
  const h = (location.hash || '').slice(1);
  show(['game', 'didi', 'learn'].includes(h) ? h : 'game');
}
connectDb();
})();
