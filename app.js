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
  o.epDates = o.epDates || {};
  o.userItems = o.userItems || {};
  return o;
}
let P = normalize(LS.get(PKEY, null));
let voiceSet = Object.assign({ engine: 'auto', voiceURI: '', rate: 1 }, LS.get(VKEY, {}));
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
  const [db, user] = await Promise.all([use('db'), use('user')]);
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
        try { remote = normalize(JSON.parse(d.json)); } catch (e) {}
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
let ITEMS = [], IMAP = {};
function rebuildItems() {
  ITEMS = []; IMAP = {};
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
  if (ok) {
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
  return Object.entries(P.items).filter(([id, r]) => r.due <= t && IMAP[id])
    .sort((a, b) => (b[1].weak - a[1].weak) || (a[1].due - b[1].due))
    .slice(0, max).map(([id]) => id);
}

/* ---------- audio ---------- */
let bnVoices = [], ttsCap = null, settingsEls = [];
function loadVoices() {
  if (!('speechSynthesis' in window)) return;
  const all = speechSynthesis.getVoices() || [];
  const rank = v => { const l = (v.lang || '').toLowerCase().replace('_', '-'); return l === 'bn-bd' ? 0 : l === 'bn-in' ? 1 : 2; };
  bnVoices = all.filter(v => /^bn/i.test(v.lang || '') || /bangla|bengali|বাংলা/i.test(v.name || ''))
    .sort((a, b) => rank(a) - rank(b) || (/nabanita|pradeep|natural|online|google/i.test(b.name) - /nabanita|pradeep|natural|online|google/i.test(a.name)));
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
function engineName() {
  const e = voiceSet.engine;
  if ((e === 'auto' || e === 'browser') && pickVoice()) return 'browser';
  if ((e === 'auto' || e === 'claude') && ttsCap) return 'claude';
  if (e === 'browser' && ttsCap) return 'claude';
  if (e === 'claude' && pickVoice()) return 'browser';
  return 'none';
}
function cleanSpeech(t) {
  return String(t || '')
    .replace(/\([^)]*[A-Za-z][^)]*\)/g, ' ')
    .replace(/\.{2,}|…/g, ' ')
    .replace(/\s*\/\s*/g, ', ')
    .replace(/(^|\s)-(?=\S)/g, '$1')
    .replace(/[A-Za-z]+/g, m => m)
    .replace(/\s+/g, ' ').trim();
}
let warnedNoVoice = false, sayToken = 0;
function say(text, opts = {}) {
  const slow = !!opts.slow;
  const t = cleanSpeech(text);
  if (!t) return Promise.resolve();
  const my = ++sayToken;
  const eng = engineName();
  if (eng === 'browser') {
    return new Promise(res => {
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(t);
        const v = pickVoice(); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'bn-BD';
        u.rate = (slow ? 0.65 : 0.95) * (voiceSet.rate || 1);
        let done = false; const fin = () => { if (!done) { done = true; res(); } };
        u.onend = fin; u.onerror = fin;
        setTimeout(fin, 4000 + t.length * 350);
        speechSynthesis.speak(u);
      } catch (e) { res(); }
    });
  }
  if (eng === 'claude') {
    try {
      if (opts.fromClick === false) {}
      return ttsCap.speak(t, { language: 'bn', rate: Math.max(0.7, Math.min(1.5, (slow ? 0.7 : 1) * (voiceSet.rate || 1))) })
        .catch(e => { if (my === sayToken && e && e.code === 'not_granted') { ttsCap = null; toast('Claude voice is turned off for this page.'); } });
    } catch (e) { return Promise.resolve(); }
  }
  if (!warnedNoVoice) { warnedNoVoice = true; toast('No Bangla voice on this device yet. Open Settings (gear, top right) for options.'); }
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
  return '<button type="button" class="a-say' + (opts.label ? ' lbl' : '') + '" data-say="' + esc(bn) + '"' + (slow ? ' data-slow="1"' : '') +
    ' aria-label="' + (slow ? 'Play slowly' : 'Play') + '" title="' + (slow ? 'Play slowly' : 'Play') + '">' + (slow ? ICON.slow : ICON.speaker) + lab + '</button>';
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-say]');
  if (!b) return;
  e.preventDefault();
  b.classList.add('playing');
  say(b.getAttribute('data-say'), { slow: b.getAttribute('data-slow') === '1' }).finally(() => b.classList.remove('playing'));
});

/* ---------- dictation ---------- */
let D = null, curListen = null;
let bnDictation = (() => { try { return localStorage.getItem('cd-bndict') === '0' ? false : null; } catch (e) { return null; } })();
const App = window.App = window.App || {};
App.canListen = false;
use('dictation').then(d => {
  D = d; if (!d) return;
  App.canListen = true;
  try {
    d.onPartial(x => { if (curListen && curListen.onPartial) curListen.onPartial(x.text || ''); });
    d.onFinal(x => { if (curListen && curListen.onFinal) curListen.onFinal(x.text || ''); });
    d.onState(x => { if (x && x.state === 'idle' && curListen) { const c = curListen; curListen = null; c.onEnd && c.onEnd(x.reason); } });
  } catch (e) {}
  $$('.a-round.mic').forEach(b => b.hidden = false);
  document.dispatchEvent(new CustomEvent('app:listen'));
});
function listen(handlers = {}) {
  if (!D) return null;
  if (curListen && curListen.onEnd) { try { curListen.onEnd('replaced'); } catch (e) {} }
  curListen = handlers;
  let p;
  // ask for Bangla speech-to-text first, so "bhalo achhi" comes back as Bangla rather than English look-alikes
  const useBn = bnDictation !== false;
  try { p = useBn ? D.start({ language: 'bn' }) : D.start(); } catch (e) { curListen = null; return null; }
  Promise.resolve(p).catch(err => {
    const c = curListen; curListen = null;
    if (useBn && err && (err.code === 'unavailable' || err.code === 'invalid_argument')) { bnDictation = false; try { localStorage.setItem('cd-bndict', '0'); } catch (e) {} toast('Bangla listening isn’t offered here yet. Tap the mic again: I’ll match the sounds of what you say.'); c && c.onEnd && c.onEnd('retry'); return; }
    if (err && err.code === 'not_granted') { App.canListen = false; D = null; $$('.a-round.mic').forEach(b => b.hidden = true); toast('Microphone turned off. You can keep typing.'); }
    else if (err && err.code === 'busy') toast('Wait for the audio to finish, then try again.');
    c && c.onEnd && c.onEnd(err && err.code || 'error');
  });
  return { stop() { try { return D && D.stop(); } catch (e) {} } };
}

/* ---------- toast / celebrate / dialog ---------- */
function toast(text) {
  const box = $('#a-toasts'); if (!box) return;
  const t = document.createElement('div'); t.className = 'a-toast'; t.textContent = text;
  box.appendChild(t); setTimeout(() => t.remove(), 3800);
}
function celebrate() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const b = document.createElement('div'); b.className = 'a-burst';
  const cx = innerWidth / 2, cy = innerHeight * 0.4;
  const cols = ['#f5b82e', '#e8417a', '#2bb3b1', '#ffd970'];
  for (let i = 0; i < 28; i++) {
    const s = document.createElement('i'); const a = Math.random() * Math.PI * 2, r = 80 + Math.random() * 180;
    s.style.left = cx + 'px'; s.style.top = cy + 'px'; s.style.background = cols[i % 4];
    s.style.setProperty('--dx', Math.cos(a) * r + 'px'); s.style.setProperty('--dy', Math.sin(a) * r + 'px');
    s.style.animationDelay = (Math.random() * 0.15) + 's';
    b.appendChild(s);
  }
  document.body.appendChild(b); setTimeout(() => b.remove(), 1500);
}
function dialog(html, onMount) {
  const d = document.createElement('div'); d.className = 'a-dlg'; d.innerHTML = '<div role="dialog" aria-modal="true">' + html + '</div>';
  const close = () => { d.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', onKey);
  document.body.appendChild(d);
  onMount && onMount(d.firstChild, close);
  const f = d.querySelector('button,select,textarea,input'); f && f.focus();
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
const STEP_ORDER = [['lesson', 'Lesson'], ['practice', 'Practice'], ['akkhor', 'Warm-up'], ['story', 'Story'], ['meet', 'Story'], ['serve', 'Story'], ['lamps', 'Review'], ['review', 'Review'], ['close', 'Close the stall']];
function nextStepName() {
  if (stepLabel) return stepLabel;
  if (P.episodesDone.length >= 30) return 'challenge complete';
  if (episodeDoneToday() && !P.settings.multi) return 'done for today';
  const ep = (window.EPISODES || [])[currentDay() - 1];
  const st = LS.get('g-day-' + (ep ? ep.day : 0) + '-' + todayStr(), null);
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
    dc.title = 'Today: Day ' + currentDay() + (n ? ', next: ' + n : '') + ' (level L' + currentLevel() + ')';
  }
  const w = $('#a-week'); if (!w) return;
  const s = streak();
  w.innerHTML = s.days.map((d, i) => '<i class="' + (d.on ? 'on ' : '') + (d.today ? 'today' : '') + '" title="' + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i] + '"></i>').join('');
  w.title = 'This week: ' + s.week + ' of 5 days' + (s.current ? ' · ' + s.current + '-day run' : '') + (s.best ? ' · best ' + s.best : '');
  w.setAttribute('aria-label', w.title);
}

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
  s += '\nLEVEL GOAL: ' + LEVELS[lv].goal + '\nLEVEL BOSS: ' + LEVELS[lv].boss;
  return s;
}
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
    return '<mode>BOSS TEST for level L' + lv + ': ' + LEVELS[lv].boss + '. Run it as a realistic conversation where you play the other person. Give no English and no hints unless the learner types eng or hint. Keep it to about 6 to 10 exchanges. At the end, step out as Didi: one TIP line on what went well, one on what to practise, then [BOSS PASSED] or [BOSS NOT YET] alone on the last line. Pass them if they reached the goal in Bangla with errors that did not block meaning.</mode>';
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
No markdown, asterisks, bullets, numbering or emoji. No other line prefixes except CHECK, FIX, FIXRO, FIXBN described in <feedback>. Keep the reply short enough to read on a phone: at most 3 RO blocks and 2 TIP lines (L4 may use up to 5 RO blocks).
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
or CHECK: not understood — <what you heard, briefly>
Use "understood" when the meaning came across, even with small mistakes.
If there is a mistake in sentence structure (word order: the verb goes last), a verb ending (ami kori / apni koren / tumi koro), a missing or wrong word, or a word choice a Bangladeshi would not use, add ONE line right after CHECK:
FIX: <one short note in English about the single most important problem>
First time you see that mistake, the FIX is a hint that lets them try again (do not give the answer). If they already tried once, or the problem is a word they could not know, give the corrected sentence too, on two extra lines:
FIXRO: <the corrected sentence, romanized>
FIXBN: <the same sentence in Bangla script>
Never more than one FIX per reply. If nothing needs fixing, no FIX line. Then continue the conversation normally (RO/BN/EN blocks and TIP lines).
Messages starting with [spoken] came from speech recognition: they may be messy, in Bangla script, romanized, or English sound-alike words ("Amy bubble at she" = ami bhalo achhi). Interpret generously, say in CHECK what you heard, and never correct spelling or punctuation of a spoken message; only correct the Bangla itself. Because English look-alike words show how the learner actually sounded, also give one short pronunciation pointer when a sound was clearly off (in FIX or after CHECK): which sound, and how to say it (e.g. "bh needs a puff of air", "capital T: curl the tongue back", "o is short as in hot").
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
CHECK: understood — you said hi in English.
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
Learner (L1): [spoken] ami cha khai na bhalo lage
Didi:
CHECK: partly — you don't drink tea, and something about liking?
FIX: Two ideas need two sentences. Try: ami cha khai na. amar ___ bhalo lage.
</example>`;
}

/* ---------- Didi: parsing / rendering ---------- */
const showScript = () => !!(P.settings && P.settings.script);
function parseReply(text) {
  const out = []; let cur = null; let check = null, fix = null;
  const flags = { goal: false, pass: false, fail: false };
  String(text || '').split(/\r?\n/).forEach(raw => {
    let l = raw.trim(); if (!l) return;
    l = l.replace(/^[*_#>\-•\s]+/, '').replace(/\*\*/g, '');
    if (/\[GOAL MET\]/i.test(l)) { flags.goal = true; l = l.replace(/\[GOAL MET\]/ig, '').trim(); if (!l) return; }
    if (/\[BOSS PASSED\]/i.test(l)) { flags.pass = true; flags.goal = true; l = l.replace(/\[BOSS PASSED\]/ig, '').trim(); if (!l) return; }
    if (/\[BOSS NOT YET\]/i.test(l)) { flags.fail = true; l = l.replace(/\[BOSS NOT YET\]/ig, '').trim(); if (!l) return; }
    const m = l.match(/^(BN|RO|EN|TIP|CHECK|FIXRO|FIXBN|FIX)\s*[:：]\s*(.*)$/i);
    if (m) {
      const k = m[1].toUpperCase(), v = m[2].trim();
      if (k === 'CHECK') {
        const mm = v.match(/^(not understood|partly|understood)\s*[—–\-:,.]*\s*(.*)$/i);
        const st = mm ? mm[1].toLowerCase() : 'understood';
        check = { st: st === 'not understood' ? 'no' : st === 'partly' ? 'part' : 'ok', text: mm ? mm[2] : v };
        cur = null; return;
      }
      if (k === 'FIX') { fix = fix || { note: '', ro: '', bn: '' }; fix.note = v; cur = null; return; }
      if (k === 'FIXRO' || k === 'FIXBN') { fix = fix || { note: '', ro: '', bn: '' }; fix[k === 'FIXRO' ? 'ro' : 'bn'] = v.replace(/^\(|\)$/g, ''); cur = null; return; }
      if (k === 'TIP') { out.push({ t: 'tip', v }); cur = null; return; }
      const f = k.toLowerCase();
      if (!cur || cur[f]) { cur = { t: 'line', bn: '', ro: '', en: '' }; out.push(cur); }
      cur[f] = v.replace(/^\(|\)$/g, '');
    } else {
      if (/[ঀ-৿]/.test(l)) {
        if (!cur || cur.bn) { cur = { t: 'line', bn: '', ro: '', en: '' }; out.push(cur); }
        cur.bn = l;
      } else { out.push({ t: 'plain', v: l }); cur = null; }
    }
  });
  return { parts: out, flags, check, fix };
}
function lineEl(p, lv) {
  const d = document.createElement('div'); d.className = 'a-line';
  const ctl = document.createElement('div'); ctl.className = 'ctl';
  const sayText = p.bn || '';
  if (sayText) ctl.innerHTML = speakerBtn(sayText) + speakerBtn(sayText, { slow: true });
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
    if (fix.bn) row.innerHTML = speakerBtn(fix.bn) + speakerBtn(fix.bn, { slow: true });
    const t = document.createElement('div'); t.className = 'fs';
    const r = document.createElement('div'); r.className = 'b ro'; r.textContent = fix.ro || fix.bn; t.appendChild(r);
    if (fix.ro && fix.bn && showScript()) { const b = document.createElement('div'); b.className = 'bs'; b.lang = 'bn'; b.textContent = fix.bn; t.appendChild(b); }
    row.appendChild(t); d.appendChild(row);
  }
  return d;
}
const CHECK_LABEL = { ok: 'Didi understood', part: 'Didi partly understood', no: 'Didi didn\'t understand' };
function checkEl(check) {
  const d = document.createElement('div'); d.className = 'a-check ' + check.st;
  const b = document.createElement('b'); b.textContent = CHECK_LABEL[check.st]; d.appendChild(b);
  if (check.text) { const s = document.createElement('span'); s.textContent = check.text; d.appendChild(s); }
  return d;
}
function renderBubble(bub, text, lv, mode) {
  const r = parseReply(text);
  bub.textContent = '';
  if (r.fix) bub.appendChild(fixEl(r.fix));
  r.parts.forEach(p => {
    if (p.t === 'line') bub.appendChild(lineEl(p, lv));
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
  return '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="#f5b82e"/><circle cx="32" cy="28" r="13" fill="#a8683f" stroke="#2a1f1a" stroke-width="2.5"/><path d="M14 60c2-12 10-17 18-17s16 5 18 17" fill="#167a66" stroke="#2a1f1a" stroke-width="2.5"/><path d="M19 27c0-10 6-15 13-15s13 5 13 15c-3-5-8-7-13-7s-10 2-13 7z" fill="#2a1f1a"/><circle cx="27" cy="29" r="1.8" fill="#2a1f1a"/><circle cx="37" cy="29" r="1.8" fill="#2a1f1a"/><path d="M27 35q5 4 10 0" fill="none" stroke="#2a1f1a" stroke-width="2" stroke-linecap="round"/></svg>';
}

/* ---------- Didi: chat component ---------- */
const sessions = {};
const SPOKEN = '[spoken] ';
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
  const log = root.querySelector('.a-log'), ta = root.querySelector('textarea'), form = root.querySelector('form'),
    mic = root.querySelector('.a-mic'), talk = root.querySelector('.a-talk'), noVoice = root.querySelector('.a-novoice'),
    heard = root.querySelector('.a-heard'), talkLab = root.querySelector('.a-talklab'), escBar = root.querySelector('.a-esc');
  let busy = false, ctrl = null, sample = null, dead = false, listening = null;

  const noHints = opts.mode === 'boss';
  const chips = noHints ? ['slow', 'again'] : ['eng', 'slow', 'again', 'hint'];
  const chipLabel = { eng: 'eng · explain in English', slow: 'slow · simpler', again: 'again · say it another way', hint: 'hint' };
  escBar.innerHTML = chips.map(c => '<button type="button" class="a-chip" data-c="' + c + '">' + esc(chipLabel[c]) + (c === 'hint' && opts.mode === 'stall' ? ' (' + S.hints + ' left)' : '') + '</button>').join('');
  escBar.addEventListener('click', e => {
    const b = e.target.closest('[data-c]'); if (!b || busy) return;
    const c = b.dataset.c;
    if (c === 'hint' && opts.mode === 'stall') { if (S.hints <= 0) { toast('No hints left in this scene. Try eng or slow.'); return; } S.hints--; b.textContent = 'hint (' + S.hints + ' left)'; }
    send(c);
  });

  function scroll() { log.scrollTop = log.scrollHeight; }
  function addMe(entry) {
    const m = document.createElement('div'); m.className = 'a-msg me';
    const col = document.createElement('div'); col.className = 'a-mecol';
    const bub = document.createElement('div'); bub.className = 'a-bub';
    if (entry.spoken) { const i = document.createElement('span'); i.className = 'a-spk'; i.innerHTML = ICON.mic; i.title = 'Spoken'; bub.appendChild(i); }
    bub.appendChild(document.createTextNode(entry.text));
    col.appendChild(bub); m.appendChild(col); log.appendChild(m); scroll();
    entry._el = col;
    if (entry.check) col.appendChild(checkEl(entry.check));
    return col;
  }
  function setCheck(entry, check) {
    if (!entry || !entry._el) return;
    const old = entry._el.querySelector('.a-check'); if (old) old.remove();
    entry.check = check || null;
    if (check) entry._el.appendChild(checkEl(check));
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
    S.shown.forEach(x => {
      if (x.role === 'user') addMe(x);
      else { const bub = addDidi(); renderBubble(bub, x.text, lvl(), opts.mode); }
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
      S.hist.push({ role: 'user', content: (spoken ? SPOKEN : '') + userText });
      entry = { role: 'user', text: userText, spoken: !!spoken }; S.shown.push(entry); addMe(entry);
    }
    const bub = addDidi();
    if (!sample) sample = await use('sample');
    if (!sample) {
      bub.closest('.a-msg').remove();
      if (userText != null) { S.hist.pop(); }
      fallbackNote(); busy = false; form.querySelector('[type=submit]').disabled = false; mic.disabled = false; return;
    }
    ctrl = new AbortController();
    let text = '';
    try {
      const res = await sample(messages(), { cache: false, modelTier: 'default', signal: ctrl.signal,
        onText: ({ text: t }) => { text = t || ''; if (text && text !== 'Thinking...') { const r = renderBubble(bub, text, lvl(), opts.mode); if (entry && r.check) setCheck(entry, r.check); scroll(); } } });
      text = (res && res.text) || text;
      if (!text.trim()) throw { code: 'empty', message: 'Didi did not answer.' };
      const r = renderBubble(bub, text, lvl(), opts.mode);
      if (entry) setCheck(entry, r.check);
      S.hist.push({ role: 'assistant', content: text }); S.shown.push({ role: 'assistant', text });
      if (userText != null) { markPlayed(); save(); refreshHeader(); }
      if (P.settings.autoplay !== false) {
        const first = r.parts.find(p => p.t === 'line' && p.bn);
        const target = r.fix && r.fix.bn ? r.fix.bn : first && first.bn;
        if (target) say(target);
      }
      if (r.flags.goal && !S.goal) { S.goal = true; celebrate(); opts.onGoal && opts.onGoal({ passed: r.flags.pass }); }
      if (r.flags.fail) { opts.onBoss && opts.onBoss({ passed: false }); }
      scroll();
    } catch (e) {
      if (userText != null) { S.hist.pop(); S.shown.pop(); if (entry && entry._el) entry._el.closest('.a-msg').remove(); }
      bub.closest('.a-msg').remove();
      const code = e && e.code;
      if (code === 'not_granted') note('Claude access was declined for this page, so Didi can\'t reply. Reload the page and allow it to chat.', true);
      else if (code === 'rate_limited') note('Didi needs a short break (usage limit reached). Try again in a minute or two.', true);
      else if (e && e.name === 'AbortError') {}
      else {
        const n = note('Didi couldn\'t answer just now. <button type="button" class="a-btn small">Try again</button>', true);
        n.querySelector('button').onclick = () => { n.remove(); ask(userText, spoken); };
      }
    }
    busy = false; ctrl = null; const sb = form.querySelector('[type=submit]'); if (sb) sb.disabled = false; mic.disabled = false;
  }
  function fallbackNote() {
    const n = note('<b>Didi needs Claude to reply.</b> Live chat works when this app is opened inside claude.ai or the Claude app. If you are there and still see this, reload the page. You can also copy Didi\'s full instructions into a Claude chat. <div style="margin-top:8px"><button type="button" class="a-btn small ghost">' + ICON.copy + ' Copy Didi prompt</button></div>', true);
    n.querySelector('button').onclick = () => copyText(buildPrompt(Object.assign({}, opts, { level: lvl() })));
  }
  function send(text, spoken) {
    text = String(text || '').trim(); if (!text || busy) return;
    if (listening && !spoken) { stopTalk(true); }
    ask(text, spoken);
  }
  form.addEventListener('submit', e => { e.preventDefault(); const v = ta.value; ta.value = ''; ta.style.height = ''; send(v); });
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
    try { if ('speechSynthesis' in window) speechSynthesis.cancel(); if (ttsCap) ttsCap.stop(); } catch (e) {}
    said = ''; partial = ''; cancelSend = false;
    listening = listen({
      onPartial: t => { partial = t; heard.textContent = (said + ' ' + t).trim() || '…'; armSilence(); },
      onFinal: t => { said = (said + ' ' + t).trim(); partial = ''; heard.textContent = said; armSilence(); },
      onEnd: () => { if (listening) finishTalk(); }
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
    destroy() { dead = true; try { ctrl && ctrl.abort(); } catch (e) {} stopTalk(true); document.removeEventListener('app:listen', onListen); document.removeEventListener('app:settings', onSettings); },
    transcript() { return S.shown.map(x => (x.role === 'user' ? 'Learner' + (x.spoken ? ' (spoken)' : '') + ': ' : 'Didi: ') + x.text).join('\n'); }
  };
}

/* ---------- Didi: finish & save ---------- */
async function finishSession(chat, out) {
  const tr = chat.transcript();
  if (!chat.session.shown.some(x => x.role === 'user')) { toast('Say something to Didi first.'); return; }
  const sample = await use('sample');
  if (!sample) { toast('Saving words needs Claude access.'); return; }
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
    arr.forEach(x => { const li = document.createElement('li'); li.innerHTML = speakerBtn(x.bn) + ' '; const s = document.createElement('span'); s.textContent = (x.ro || x.bn) + (x.ro && showScript() ? ' · ' + x.bn : '') + ' = ' + x.en; li.appendChild(s); ul.appendChild(li); });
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
let didiChat = null, didiMode = 'free', didiScen = 'rickshaw';
function mountDidi(el) {
  el.innerHTML = `<div class="a-didi">
    <div class="a-didi-top"><div class="av">${avatarSvg('didi')}</div><div><h2>Didi</h2><p>Your neighbour and Bangla partner. Talk to her in Bangla: she says if she understood and fixes one thing at a time.<span class="a-more"> She keeps the conversation going. Tap any line to hear it.</span></p></div></div>
    <div class="a-modes" role="group" aria-label="Conversation type">
      ${[['free', 'Free chat'], ['stall', 'Today\'s customer'], ['scenario', 'Scenarios'], ['boss', 'Boss test'], ['shadow', 'Shadowing']].map(([k, l]) => `<button type="button" class="a-chip" data-m="${k}" aria-pressed="${k === didiMode}">${l}</button>`).join('')}
    </div>
    <div class="a-sub" id="a-scen" hidden>${Object.entries(SCEN).map(([k, s]) => `<button type="button" class="a-chip" data-s="${k}" aria-pressed="${k === didiScen}">${esc(s.label)}</button>`).join('')}</div>
    <div class="a-goal" id="a-goal" hidden></div>
    <div id="a-chathost"></div>
    <div class="a-chatbar"><span class="a-muted" id="a-voicestat"></span><span style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="a-btn ghost small" id="a-restart">Start over</button><button type="button" class="a-btn small" id="a-finish">Finish &amp; save words</button></span></div>
    <div id="a-sessout"></div>
  </div>`;
  el.querySelector('.a-modes').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; didiMode = b.dataset.m; openMode(el); });
  el.querySelector('#a-scen').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; didiScen = b.dataset.s; openMode(el); });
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
function openMode(el) {
  $$('[data-m]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.m === didiMode));
  $$('[data-s]', el).forEach(b => b.setAttribute('aria-pressed', b.dataset.s === didiScen));
  el.querySelector('#a-scen').hidden = didiMode !== 'scenario';
  const o = didiOpts();
  const g = el.querySelector('#a-goal');
  let gt = '';
  if (o.mode === 'stall' && o.episode) gt = '<b>' + esc(NAMES[o.episode.customer] || 'Customer') + ' is at your stall.</b> Mission: ' + esc(o.episode.mission || '');
  else if (o.mode === 'scenario') gt = '<b>' + esc(SCEN[didiScen].label) + '.</b> Goal: ' + esc(SCEN[didiScen].goal);
  else if (o.mode === 'boss') gt = '<b>Boss test, level L' + currentLevel() + '.</b> ' + esc(LEVELS[currentLevel()].boss) + '. No English hints.';
  else if (o.mode === 'shadow') gt = '<b>Shadowing.</b> Didi says a line; listen, then say it out loud' + (App.canListen ? ' with the mic' : ' (or type what you said)') + '. She tells you which word or sound to fix.';
  g.innerHTML = gt; g.hidden = !gt;
  el.querySelector('#a-sessout').innerHTML = '';
  if (didiChat) didiChat.destroy();
  o.onGoal = r => toast(r && r.passed ? 'Boss beaten! Well done.' : 'Goal reached!');
  didiChat = createChat(el.querySelector('#a-chathost'), o);
  refreshVoicePanel();
}

/* ---------- settings ---------- */
function refreshVoicePanel() {
  const eng = engineName();
  const label = eng === 'browser' ? 'Bangla voice: ' + (pickVoice() ? pickVoice().name : 'device') : eng === 'claude' ? 'Bangla voice: Claude voice' : 'No Bangla voice found on this device';
  const vs = $('#a-voicestat'); if (vs) vs.textContent = label;
  settingsEls = settingsEls.filter(x => x.isConnected);
  settingsEls.forEach(el => fillVoice(el));
}
function fillVoice(el) {
  const st = el.querySelector('#s-engine-now'); if (!st) return;
  const eng = engineName();
  st.textContent = eng === 'browser' ? 'Using your device voice: ' + (pickVoice() ? pickVoice().name + ' (' + pickVoice().lang + ')' : '') :
    eng === 'claude' ? 'Using Claude voice (reads Bangla text; quality may vary).' : 'No Bangla voice found yet.';
  const sel = el.querySelector('#s-voice');
  sel.innerHTML = bnVoices.length ? bnVoices.map(v => '<option value="' + esc(v.voiceURI) + '"' + (v.voiceURI === (pickVoice() || {}).voiceURI ? ' selected' : '') + '>' + esc(v.name + ' · ' + v.lang) + '</option>').join('') : '<option value="">None detected</option>';
  sel.disabled = !bnVoices.length;
  el.querySelector('#s-claude').textContent = ttsCap ? 'Claude voice is available as a fallback.' : 'Claude voice is not available in this view.';
}
function renderSettings(el) {
  el.innerHTML = `<div class="a-set">
  <div class="a-card"><h3>Voice</h3>
    <p class="a-muted" id="s-engine-now"></p>
    <label class="row">Voice engine <select id="s-engine"><option value="auto">Automatic</option><option value="browser">Device voice</option><option value="claude">Claude voice</option></select></label>
    <label class="row">Device Bangla voice <select id="s-voice"></select></label>
    <label class="row">Speed <input type="range" id="s-rate" min="0.7" max="1.2" step="0.05"></label>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="a-btn small" id="s-test">${ICON.speaker} Test voice</button><button type="button" class="a-btn small ghost" id="s-test2">${ICON.slow} Test slowly</button></div>
    <p class="a-muted" id="s-claude"></p>
    <p class="a-muted" style="font-size:14px">Best Bangladesh voices: Microsoft Edge on Windows or Mac has natural Bangla (Bangladesh) voices, Nabanita and Pradeep. On Android, Chrome uses Google's Bangla voice (install "Bangla" in Google Speech Services if it's missing). iPhones and some Macs have no Bangla voice, so the app falls back to Claude's voice where it can.</p>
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
  q('#s-test').onclick = () => say('আসসালামু আলাইকুম! আপনি কেমন আছেন? আমি ভালো আছি।');
  q('#s-test2').onclick = () => say('আসসালামু আলাইকুম! আপনি কেমন আছেন?', { slow: true });
  q('#s-auto').onchange = e => { P.settings.autoplay = e.target.checked; save(); };
  q('#s-script').onchange = e => { P.settings.script = e.target.checked; save(); settingsChanged(); };
  q('#s-multi').onchange = e => { P.settings.multi = e.target.checked; save(); document.dispatchEvent(new CustomEvent('app:progress')); };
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
    const keep = P.settings; P = blank(); P.settings = keep; save(); rebuildItems(); refreshAll(); toast('Progress reset.');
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
  if (mounted[tab]) return;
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
function show(tab) {
  if (!['game', 'didi', 'learn'].includes(tab)) tab = 'game';
  ['game', 'didi', 'learn'].forEach(t => {
    const v = $('#view-' + t), b = $('#tab-' + t);
    if (v) v.hidden = t !== tab; if (b) b.setAttribute('aria-selected', t === tab);
  });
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
  esc, say, speakerBtn, listen, toast, celebrate, go, dialog, confirm: confirmBox, copyText,
  names: NAMES, roles: ROLES, levels: LEVELS, icon: ICON,
  today: todayStr,
  items: () => ITEMS,
  item: id => IMAP[id],
  progress() { const s = streak(); return Object.assign({}, P, { doneToday: episodeDoneToday() && !P.settings.multi, day: currentDay(), level: currentLevel(), streak: { week: s.week, goal: 5, current: s.current, best: s.best, days: s.days } }); },
  grade, introduce, dueItems,
  learnedItems: () => Object.keys(P.items).map(id => IMAP[id]).filter(Boolean),
  todayEpisode, episodeDoneToday, completeDay,
  mountChat(el, opts) { return createChat(el, Object.assign({ compact: true }, opts || {})); },
  finishChat: finishSession,
  renderSettings, openSettings,
  settings: () => Object.assign({}, P.settings),
  showScript,
  setStep,
  get level() { return currentLevel(); },
  get day() { return currentDay(); }
});

/* ---------- boot ---------- */
rebuildItems();
{
  const head = $('.a-stat');
  if (head && !$('#a-gear')) {
    const g = document.createElement('button'); g.id = 'a-gear'; g.type = 'button'; g.className = 'a-say'; g.style.borderColor = 'rgba(255,255,255,.5)'; g.style.color = '#fff';
    g.setAttribute('aria-label', 'Settings'); g.title = 'Settings'; g.innerHTML = ICON.gear; g.onclick = openSettings; head.appendChild(g);
  }
}
$$('.a-tabs [data-tab]').forEach(b => b.addEventListener('click', () => go(b.dataset.tab)));
$('.a-tabs').addEventListener('keydown', e => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const tabs = ['game', 'didi', 'learn']; const cur = tabs.indexOf((location.hash || '#game').slice(1));
  const n = tabs[(cur + (e.key === 'ArrowRight' ? 1 : 2)) % 3]; go(n); $('#tab-' + n).focus();
});
document.addEventListener('app:progress', () => refreshHeader());
document.addEventListener('app:tab', () => refreshHeader());
window.addEventListener('hashchange', () => show((location.hash || '#game').slice(1).replace(/[^a-z]/g, '') || 'game'));
refreshHeader();
{
  const h = (location.hash || '').slice(1);
  show(['game', 'didi', 'learn'].includes(h) ? h : 'game');
}
connectDb();
})();
