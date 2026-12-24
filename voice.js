/* Natural recorded voice for every fixed Bangla line in the app. Owner: voice-clips agent.
 * Clips are made ahead of time by tools/make_voice.py (Microsoft neural voices: bn-BD Nabanita,
 * female, and bn-BD Pradeep, male) and listed in audio/manifest.js, which this file injects.
 *
 *   Voice.key(text)            normalised lookup key (same as make_voice.py uses)
 *   Voice.has(text)            true if a clip exists (false until the manifest has loaded)
 *   Voice.play(text, {slow, who}) -> Promise<boolean>   true = played (or was cut off by a newer
 *                              play/stop); false = no clip, blocked autoplay, network/decode error.
 *                              On false, App should fall back to device speech.
 *   Voice.stop()               stop the current clip
 *   Voice.ready                Promise that settles when the manifest has loaded (or failed)
 *   Voice.count()              number of texts with clips
 *
 * Key = cleanSpeech(text) (an exact copy of app.js's, so the raw data string and the cleaned
 * string give the same key), then Unicode NFC, zero-width chars (ZWJ/ZWNJ/ZWSP/BOM) removed,
 * curly quotes made straight and whitespace collapsed. If that exact key is missing, a loose key
 * (all punctuation incl. danda removed) is tried, so "চা।" still finds "চা".
 */
(() => {
  const W = window;
  const MALE = new Set(['rahim', 'shafiq', 'tuhin', 'babul', 'dadu', 'tourist']);

  function cleanSpeech(t) { // keep identical to app.js cleanSpeech
    return String(t || '')
      .replace(/\([^)]*[A-Za-z][^)]*\)/g, ' ')
      .replace(/\.{2,}|…|_{2,}/g, ' ')
      .replace(/\s*\/\s*/g, ', ')
      .replace(/(^|\s)-(?=\S)/g, '$1')
      .replace(/\s+/g, ' ').trim();
  }
  function key(t) {
    return cleanSpeech(String(t == null ? '' : t).normalize('NFC'))
      .replace(/[\u200B-\u200D\u2060\uFEFF]/g, '')
      .replace(/[“”]/g, '"').replace(/[‘’]/g, "'")
      .replace(/\s+/g, ' ').trim();
  }
  const loose = k => k.replace(/[।॥?!,.;:"'—–\-]/g, ' ').replace(/\s+/g, ' ').trim();

  let M = null, LOOSE = null;
  function index() {
    if (LOOSE || !M) return;
    LOOSE = Object.create(null);
    for (const k of Object.keys(M)) { const l = loose(k); if (l && !(l in LOOSE)) LOOSE[l] = k; }
  }
  function entry(text) {
    M = M || W.VOICE_MANIFEST || null;
    if (!M) return null;
    const k = key(text);
    if (!k) return null;
    if (Object.prototype.hasOwnProperty.call(M, k)) return M[k];
    index();
    const lk = LOOSE[loose(k)];
    return lk ? M[lk] : null;
  }

  // base URL = folder of this script, so audio/ resolves next to voice.js
  let base = '';
  try {
    const cs = document.currentScript && document.currentScript.src;
    if (cs) base = cs.replace(/[^/]*([?#].*)?$/, '');
  } catch (e) {}

  // Packed clips (tools/pack_audio.py): audio-packs/index.js maps 'audio/x.mp3' -> [pack, offset, length].
  const PACK = Object.create(null), URLS = Object.create(null), BUF = Object.create(null);
  function loadPackIndex() {
    if (W.VOICE_PACKS || typeof document === 'undefined') return;
    try {
      const s = document.createElement('script');
      s.src = base + 'audio-packs/index.js'; s.async = true;
      (document.head || document.documentElement).appendChild(s);
    } catch (e) {}
  }
  loadPackIndex();
  // after the first tap, fetch the packs quietly one by one so later clips start instantly
  let warmed = false;
  function warm() {
    if (warmed || !W.VOICE_PACKS) return; warmed = true;
    const ids = [...new Set(Object.values(W.VOICE_PACKS).map(r => r[0]))];
    const next = () => { const g = ids.shift(); if (g != null) pack(g).then(next, next); };
    next();
  }
  try { W.addEventListener('pointerdown', warm, { once: true, passive: true }); W.addEventListener('keydown', warm, { once: true }); } catch (e) {}
  function pack(g) {
    if (!PACK[g]) PACK[g] = fetch(base + 'audio-packs/pack-' + g + '.bin').then(r => { if (!r.ok) throw new Error('pack ' + r.status); return r.arrayBuffer(); }).then(b => (BUF[g] = b));
    PACK[g].catch(() => { delete PACK[g]; });
    return PACK[g];
  }
  // -> Promise<url>; a packed clip becomes a blob: URL (cached), anything else the plain file path
  function resolveSrc(src) {
    const P = W.VOICE_PACKS, ref = P && P[src];
    if (!ref) return Promise.resolve(/^(https?:|data:|blob:|\/)/.test(src) ? src : base + src);
    if (URLS[src]) return Promise.resolve(URLS[src]);
    return pack(ref[0]).then(buf => (URLS[src] = URL.createObjectURL(new Blob([buf.slice(ref[1], ref[1] + ref[2])], { type: 'audio/mpeg' }))));
  }

  const ready = new Promise(res => {
    if (W.VOICE_MANIFEST) { res(true); return; }
    if (typeof document === 'undefined') { res(false); return; }
    try {
      const s = document.createElement('script');
      s.src = base + 'audio/manifest.js';
      s.async = true;
      s.onload = () => { M = W.VOICE_MANIFEST || null; LOOSE = null; res(!!M); };
      s.onerror = () => res(false);
      (document.head || document.documentElement).appendChild(s);
    } catch (e) { res(false); }
  });

  let audio = null, token = 0, finishCur = null;
  function stop() {
    token++;
    if (finishCur) { const f = finishCur; finishCur = null; f(true); }
    if (audio) { try { audio.pause(); } catch (e) {} }
  }

  async function play(text, opts) {
    opts = opts || {};
    stop();
    const my = token;
    if (!M && !W.VOICE_MANIFEST) {
      await Promise.race([ready, new Promise(r => setTimeout(r, 2500))]);
      if (my !== token) return true;
    }
    const e = entry(text);
    if (!e) return false;
    const male = MALE.has(opts.who);
    let src, rate = 1;
    if (opts.slow) {
      src = (male && e.ms) || e.s;
      if (!src) { src = (male && e.m) || e.n; rate = 0.75; }
    } else src = (male && e.m) || e.n;
    if (!src) return false;
    if (typeof Audio === 'undefined') return false;
    if (!audio) { audio = new Audio(); audio.preload = 'auto'; }
    const a = audio;
    return new Promise(resolve => {
      let done = false, timer = 0;
      const fin = ok => {
        if (done) return; done = true;
        clearTimeout(timer);
        a.onended = a.onerror = a.onloadedmetadata = null;
        if (finishCur === fin) finishCur = null;
        resolve(ok);
      };
      finishCur = fin;
      try {
        a.onended = () => fin(true);
        a.onerror = () => fin(false);
        a.onloadedmetadata = () => {
          clearTimeout(timer);
          const d = isFinite(a.duration) ? a.duration : 10;
          timer = setTimeout(() => fin(true), (d / rate) * 1000 + 2500);
        };
        timer = setTimeout(() => fin(false), 8000); // nothing loaded in 8 s
        const go = url => {
          if (done) return;
          a.src = url;
          a.playbackRate = rate;
          try { a.preservesPitch = true; a.webkitPreservesPitch = true; } catch (er) {}
          const p = a.play();
          if (p && p.catch) p.catch(() => fin(my !== token)); // autoplay block or decode error -> false
        };
        const P = W.VOICE_PACKS, ref = P && P[src];
        if (ref && !URLS[src] && BUF[ref[0]]) URLS[src] = URL.createObjectURL(new Blob([BUF[ref[0]].slice(ref[1], ref[1] + ref[2])], { type: 'audio/mpeg' }));
        if (!ref || URLS[src]) go(URLS[src] || (/^(https?:|data:|blob:|\/)/.test(src) ? src : base + src)); // sync: keeps the tap's permission to play
        else resolveSrc(src).then(go, () => fin(false));
      } catch (er) { fin(false); }
    });
  }

  W.Voice = {
    key,
    has: text => !!entry(text),
    play,
    stop,
    ready,
    count: () => { M = M || W.VOICE_MANIFEST || null; return M ? Object.keys(M).length : 0; },
    isMale: who => MALE.has(who)
  };
})();
