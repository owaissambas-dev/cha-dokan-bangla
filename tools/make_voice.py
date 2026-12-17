#!/usr/bin/env python3
"""Make natural Bangla voice clips for every fixed line the app can speak.

Usage (from anywhere):
    pip install edge-tts            # once; ffmpeg optional but recommended (re-encodes smaller)
    python3 tools/make_voice.py            # collect + generate missing clips + write audio/manifest.js
    python3 tools/make_voice.py --dry      # only collect and print counts
    python3 tools/make_voice.py --prune    # also delete clips no longer referenced

Resumable: a clip whose final file exists is skipped, so just re-run after a failure or after
editing words.js / episodes.js / lessons.js / learn.js.

Voices (Microsoft neural, via speech.platform.bing.com): bn-BD-NabanitaNeural (female, default)
and bn-BD-PradeepNeural (male, for lines spoken by rahim, shafiq, tuhin, babul, dadu, tourist).

Per text: n = normal, s = slow (rate -30%); male lines also m / ms. Word-bank tokens from the
build game (said one by one at normal speed) and single letters get only n.

Keys. Everything the app speaks goes through App.say(text) which calls cleanSpeech(text)
(app.js) and then Voice.has/play with the raw text or the cleaned one. voice.js turns any text
into a key with Voice.key = cleanSpeech + NFC + zero-width removal + straight quotes + collapsed
spaces. To guarantee the same keys here, the collector runs in node and calls the real
voice.js Voice.key, so there is one implementation only. The TTS input is the key itself.

Collected texts (see COLLECT_JS):
  * every object with a `bn` string in WORDS, EPISODES, LESSONS (words, episode greeting /
    items / ex / akkhor, lesson examples / vocab / dialogue lines / try answers / compare rows),
    plus the variants the UI derives from it: games.js clean() (first "a / b" alternate,
    leading digits and (...) stripped), learn.js clean(), every " / " alternate, and the
    whole string ("a / b" is spoken "a, b"); "..." blanks become a pause-free gap
  * the build-game word tiles (bareTok of each sentence token)
  * episode letters (and games.js sayL: vowel signs spoken as ক + sign)
  * Bangla literals in learn.js / games.js / app.js (letter chart, numbers, Taka prices,
    Bangladesh-vs-Kolkata table, culture cards, settings test lines ...)
  Verb person forms in WORDS (ami/tumi/apni) are romanized only, so they cannot be voiced.
  Free chat lines written live by Claude are not fixed and fall back to the device voice.
"""
import argparse, asyncio, hashlib, json, os, random, shutil, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(ROOT, 'audio')
FEMALE, MALE_V = 'bn-BD-NabanitaNeural', 'bn-BD-PradeepNeural'
SLOW_RATE = '-30%'
BITRATE = '32k'  # re-encode target (edge-tts gives 48 kbps mono mp3)

COLLECT_JS = r"""
const path = require('path'), fs = require('fs');
const ROOT = process.argv[2];
global.window = global;
for (const f of ['words.js', 'episodes.js', 'lessons.js', 'voice.js']) require(path.join(ROOT, f));
const key = window.Voice.key;
const MALE = new Set(['rahim', 'shafiq', 'tuhin', 'babul', 'dadu', 'tourist']);
const out = {};   // key -> {m: male needed, full: needs slow}
const BN = /[\u0980-\u09FF]/;
function add(t, o) {
  if (t == null) return;
  const k = key(String(t));
  if (!k || !BN.test(k)) return;
  if (/^[\u0981-\u0983\u09BC-\u09CD\u09D7]+$/.test(k)) return; // a lone vowel sign / mark is not sayable
  const e = out[k] || (out[k] = { m: false, full: false });
  if (o.male) e.m = true;
  if (!o.tok) e.full = true;
}
// variants the UI derives from a data string
const gamesClean = s => String(s || '').split(/\s+\/\s+/)[0].replace(/^[০-৯]+\s+/, '').trim().replace(/\s*\(.*?\)\s*/g, ' ').trim();
const learnClean = s => String(s || '').split(' / ')[0].replace(/\(.*?\)/g, '').replace(/\.\.\./g, '').replace(/^[০-৯\s]+/, '').trim();
const bareTok = s => String(s).replace(/[।?!,.;:"'“”‘’]/g, '');
const sayL = l => /^[া-ৌ]/.test(l) ? 'ক' + l : l;
function addAll(s, o) {
  add(s, o); add(gamesClean(s), o); add(learnClean(s), o);
  String(s).split(/\s*\/\s*/).forEach(p => { add(p, o); add(gamesClean(p), o); });
  // build game tiles: tokens of non-blank sentences
  const c = gamesClean(s);
  if (!/\.\.\.|…/.test(s) && !/^-/.test(c)) { const t = c.split(/\s+/).filter(Boolean); if (t.length >= 2 && t.length <= 9) t.forEach(x => add(bareTok(x), { tok: true })); }
}
function walk(v, who) {
  if (Array.isArray(v)) { v.forEach(x => walk(x, who)); return; }
  if (!v || typeof v !== 'object') return;
  const w = v.who || who;
  if (typeof v.bn === 'string') addAll(v.bn, { male: MALE.has(w) });
  for (const [k, x] of Object.entries(v)) if (x && typeof x === 'object') walk(x, k === 'greeting' ? v.customer : w);
}
walk(window.WORDS, ''); walk(window.EPISODES, ''); walk(window.LESSONS, '');
(window.EPISODES || []).forEach(e => (e.letters || []).forEach(l => add(sayL(l), { tok: true })));
// Bangla literals in UI code
const srcFiles = ['learn.js', 'games.js', 'app.js'];
const LIT = /'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g;
const RUN = /[\u0980-\u09FF][\u0980-\u09FF \u200c\u200d।?!,]*[\u0980-\u09FF।?!]|[\u0980-\u09FF]/g;
for (const f of srcFiles) {
  const p = path.join(ROOT, f); if (!fs.existsSync(p)) continue;
  const src = fs.readFileSync(p, 'utf8');
  let m;
  while ((m = LIT.exec(src))) {
    const s = (m[1] ?? m[2] ?? m[3] ?? '').replace(/\\'/g, "'");
    if (!BN.test(s)) continue;
    const single = s.length <= 2 || [...s].length <= 2;
    if (!/[A-Za-z$<>{}=]/.test(s) && s.length <= 90) { addAll(s, { tok: single }); add(sayL(s), { tok: single }); continue; }
    (s.match(RUN) || []).forEach(r => { r = r.trim(); if (r.length <= 90) add(r, { tok: [...r].length <= 2 }); });
  }
}
// learn.js number line: "<n> টাকা"
const lsrc = fs.readFileSync(path.join(ROOT, 'learn.js'), 'utf8');
const nm = lsrc.match(/const NUMS = `([^`]*)`/);
if (nm) nm[1].split('|').forEach(x => { const bn = x.split(' ')[0]; add(bn, {}); add(bn + ' টাকা', {}); });
// settings test lines spoken with a male cast voice
const asrc = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
for (const m of asrc.matchAll(/\['(\w+)',\s*'([^']+)'\]/g)) if (MALE.has(m[1]) && BN.test(m[2])) add(m[2], { male: true });
process.stdout.write(JSON.stringify(out));
"""


def collect():
    with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False) as f:
        f.write(COLLECT_JS)
        js = f.name
    try:
        r = subprocess.run(['node', js, ROOT], capture_output=True, text=True)
        if r.returncode:
            sys.exit('collector failed:\n' + r.stderr)
    finally:
        os.unlink(js)
    return json.loads(r.stdout)


def fname(key):
    return hashlib.sha1(key.encode('utf-8')).hexdigest()[:12]


def jobs_for(texts):
    """-> manifest dict and list of (path, text, voice, rate)."""
    man, jobs = {}, []
    for k in sorted(texts):
        e = texts[k]
        h = fname(k)
        ent = {}
        variants = [('n', '', FEMALE, '+0%')]
        if e['full']:
            variants.append(('s', '-s', FEMALE, SLOW_RATE))
        if e['m']:
            variants.append(('m', '-m', MALE_V, '+0%'))
            if e['full']:
                variants.append(('ms', '-ms', MALE_V, SLOW_RATE))
        for field, suf, voice, rate in variants:
            rel = f'audio/{h}{suf}.mp3'
            ent[field] = rel
            jobs.append((os.path.join(ROOT, rel), k, voice, rate))
        man[k] = ent
    return man, jobs


HAVE_FFMPEG = shutil.which('ffmpeg') is not None


async def make_one(sem, path, text, voice, rate, stats):
    import edge_tts
    if os.path.exists(path) and os.path.getsize(path) > 0:
        stats['skip'] += 1
        return True
    proxy = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
    async with sem:
        for attempt in range(6):
            tmp = path + '.part.mp3'
            try:
                c = edge_tts.Communicate(text, voice, rate=rate, proxy=proxy)
                await c.save(tmp)
                if os.path.getsize(tmp) < 500:
                    raise RuntimeError('tiny audio')
                if HAVE_FFMPEG:
                    out = path + '.enc.mp3'
                    p = await asyncio.create_subprocess_exec(
                        'ffmpeg', '-y', '-loglevel', 'error', '-i', tmp,
                        # trim trailing silence, keep 0.15 s of it
                        '-af', 'areverse,silenceremove=start_periods=1:start_silence=0.15:start_threshold=-50dB,areverse',
                        '-ac', '1', '-ar', '24000', '-b:a', BITRATE, '-map_metadata', '-1', out)
                    await p.wait()
                    if p.returncode == 0 and os.path.getsize(out) > 300:
                        os.replace(out, path)
                        os.unlink(tmp)
                    else:
                        os.replace(tmp, path)
                else:
                    os.replace(tmp, path)
                stats['made'] += 1
                if stats['made'] % 200 == 0:
                    print(f"  made {stats['made']} ...", flush=True)
                return True
            except Exception as ex:  # network hiccup, throttling
                for t in (tmp, path + '.enc.mp3'):
                    if os.path.exists(t):
                        os.unlink(t)
                await asyncio.sleep(min(60, 2 ** attempt + random.random()))
                last = ex
        stats['fail'] += 1
        print(f'  FAILED {os.path.basename(path)} {text[:40]!r}: {last}', flush=True)
        return False


async def run_jobs(jobs, conc):
    sem = asyncio.Semaphore(conc)
    stats = {'made': 0, 'skip': 0, 'fail': 0}
    await asyncio.gather(*(make_one(sem, *j, stats) for j in jobs))
    return stats


def write_manifest(man):
    # drop variants whose file is missing (failed), so the app never points at a 404
    clean = {}
    for k, ent in man.items():
        e = {f: p for f, p in ent.items() if os.path.exists(os.path.join(ROOT, p))}
        if 'n' in e:
            clean[k] = e
    body = json.dumps(clean, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
    with open(os.path.join(AUDIO, 'manifest.js'), 'w', encoding='utf-8') as f:
        f.write('/* generated by tools/make_voice.py, do not edit. key = Voice.key(text) */\n')
        f.write('window.VOICE_MANIFEST=' + body + ';\n')
    return clean


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dry', action='store_true')
    ap.add_argument('--prune', action='store_true')
    ap.add_argument('--conc', type=int, default=6)
    a = ap.parse_args()
    texts = collect()
    man, jobs = jobs_for(texts)
    nm = sum(1 for e in texts.values() if e['m'])
    nf = sum(1 for e in texts.values() if e['full'])
    print(f'{len(texts)} texts ({nf} full lines with slow, {len(texts) - nf} tiles/letters, {nm} male), {len(jobs)} clips')
    if a.dry:
        return
    os.makedirs(AUDIO, exist_ok=True)
    stats = asyncio.run(run_jobs(jobs, a.conc))
    print(f"made {stats['made']}, already there {stats['skip']}, failed {stats['fail']}")
    if a.prune:
        want = {os.path.basename(j[0]) for j in jobs} | {'manifest.js'}
        gone = [f for f in os.listdir(AUDIO) if f not in want]
        for f in gone:
            os.unlink(os.path.join(AUDIO, f))
        print(f'pruned {len(gone)} files')
    clean = write_manifest(man)
    size = sum(os.path.getsize(os.path.join(AUDIO, f)) for f in os.listdir(AUDIO))
    print(f'manifest: {len(clean)} texts; audio/ = {size / 1e6:.1f} MB')
    if stats['fail']:
        print('some clips failed; re-run to retry them')
        sys.exit(1)


if __name__ == '__main__':
    main()
