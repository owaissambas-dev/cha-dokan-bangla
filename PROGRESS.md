# Cha Dokan app — progress checklist (shared)

## Handoff — v0.11.0 (Dec 29)
See "Review run 15" in the review log. Branch claude/project-thread-3rsc08, PR to main. It contains PRs 10 to 13 (v0.7.1 to v0.10.0); none is merged: momo has not answered the merge cards. The next run starts from this branch if it is still open. Test: `node tools/test-offline.js` 255 checks pass (web fonts stubbed).
- Build stamp 20261229-v0.11.0 = claude.ai build 1798541378-674a. PR 14 to main.
- `more` in episodes.js now works on any day, not only boss days; `task` is the line above the reply box. Use the story's words and record the lines.
- Wrong options: TOPICS (by picture) and SYN in games.js. Two lines that could both be right go in the same SYN group.
- Audio in the shared project folder is not byte-identical to the repo (the folder adds data to sound files, which breaks the packs). Take audio from the repo only.
- Telling the time: Q.clock and HOURS in games.js; it runs inside the Numbers game on item d18_6.

## Handoff — v0.10.0 (Dec 28)
See "Review run 14" in the review log. Branch claude/project-thread-a3hl3l, PR to main. It contains PR 10 (v0.7.1), PR 11 (v0.8.0) and PR 12 (v0.9.0); none is merged: momo has not answered the merge cards. The next run starts from this branch if it is still open. Test: `node tools/test-offline.js` 249 passed, 0 failed (web fonts stubbed).
- Build stamp 20261228-v0.10.0 = claude.ai build 1798455106-a075. PR 13 to main.
- Quick replies: a new pair goes in REPLIES in games.js. Give it a tag for what it answers; two lines that could both be right must share a tag.
- After day 30: runVisit in games.js, one episode a day (key g2-visit holds the date it was done).
- The offline conversation checks numbers with numFits in app.js. In boss talks any single price passes, because the English is hidden.

## Handoff — v0.9.0 (Dec 27)
See "Review run 13" in the review log. Branch claude/project-thread-o9rgt5, PR to main. It contains PR 10 (v0.7.1) and PR 11 (v0.8.0); none is merged: momo has not answered the merge cards. The next run starts from this branch if it is still open. Test: `node tools/test-offline.js` 235 passed, 0 failed (web fonts stubbed).
- Build stamp 20261227-v0.9.0 = claude.ai build 1798368687-7a8c. PR 12 to main.
- Numbers: NUMBER in games.js lists the numbers the Numbers game can ask; an item takes part when its words are all in that list. A new number word needs its line there.
- Recording works again: tools/make_voice.py reaches Microsoft's voice service (its Python needs certifi pointed at ~/.ccr/ca-bundle.crt here). It rewrites audio/manifest.js without the 13 older lines the code no longer names, so they were merged back in.

## Handoff — v0.8.0 (Dec 26)
See "Review run 12" in the review log. Branch claude/project-thread-67p6o7, PR to main. It is built on PR 10 (v0.7.1) and contains it. Neither is merged: momo's card about merging PR 10 has no answer yet. The next run starts from this branch if it is still open. Test: `node tools/test-offline.js` 223 passed, 0 failed (web fonts stubbed).
- Build stamp 20261226-v0.8.0 = claude.ai build 1798282018-3927. PR 11 to main.
- Boss days can go on after the lesson dialogue: `more` in episodes.js (see CONTRACT.md). Use only lines that have a recorded clip.

## Handoff — v0.7.1 (Dec 25)
The judges' edit list for build 1798195706-b14b (= v0.7.0, the newest code; 1798113139-34fb = v0.6.0) is applied, all 8 items. momo pasted it by hand; the daily run could not read the judges' channel. Test: `node tools/test-offline.js` 195 passed, 0 failed (web fonts stubbed). Live Didi and a real mic not tested.
- Build stamp 20261225-v0.7.1 = claude.ai build 1798199262-ae91. PR 10 to main.
- Settings shows our own stamp (BUILD in app.js, date and version): claude.ai gives a build its ID only after publishing. Update BUILD with APP_VERSION and VERSION every release.
- The Didi tab is locked behind the first lesson (was: opened on Today's customer).
- Dictation starts inside the tap when nothing is stopping, else after the last stop (3 s limit).

## Handoff — v0.7.0 (Dec 25)
See "Review run 11" in the review log. Branch claude/project-thread-yd2dr8, PR to main. Test: `node tools/test-offline.js` 185 passed, 0 failed.

## Handoff — v0.6.0 (Dec 24)
PRs 5, 6 and 7 (v0.3.0 to v0.5.0) are merged. v0.6.0 is on claude/project-thread-vs9mwo with a PR to main. Test: `node tools/test-offline.js` 175 passed, 0 failed.

## Handoff — run 10 (v0.5.0, Dec 24)
See "Review run 10" in the review log. Branch claude/project-thread-vs9mwo, stacked on PR 6 (v0.4.0), which is stacked on PR 5 (v0.3.0): merge 5, then 6, then this one. Test: `node tools/test-offline.js` 153 passed, 0 failed; `ONLY=sweep,v04` runs some groups, so they can run side by side.

## Handoff — run 9 (v0.4.0, Dec 23)
Review run 9 is done; see "Review run 9" in the review log for what changed and what is open. The branch is claude/project-thread-q7n09s, stacked on PR 5 (v0.3.0): merge PR 5 first. Test: `node tools/test-offline.js` 145 passed, 0 failed.

## Handoff — run 5 (v0.3.0, Dec 23)
Run 5 ("Finish the Bangla app and pass five judges") is DONE; the lock is released. All five independent judges approved (learner 8, language 8.5, design 8, accessibility 9, QA 9). Shared style guide: STYLE-GUIDE.md (replaces ART-STYLE.md). Offline test: `node tools/test-offline.js` 138 passed, 0 failed.
Open non-blocking ideas from the last judges: build-the-sentence should accept natural word-order variants (ami dupure bhat khai); Free chat swaps "apni?" into a later question (app.js ask_how substitution); "Meeting the family" scenario roles reversed; Restaurant scenario is a drill, not a dialogue; "50 taka" digits pass without nudging the number word; serve feedback below the fold at 420x900; same culture card repeats across day-1 step screens; avatars crop Didi's bun; remove unused legacy colour code from art.js.

## Handoff — issue #2

Local draft on `issue-2-dev-setup` pins Playwright and documents setup.
Use the checkout root. The artifact paths below are historical.

| Check | Recorded result |
|---|---|
| Locked dependencies | `npm ci` succeeded with Playwright 1.62.1 |
| Playwright-managed Chromium | Download blocked by HTTP 403. Pinned browser untested |
| Restricted suite on system Chromium 156.0.8078.79 | **114 passed, 24 failed** (console checks), exit 1 |
| Same browser and restrictions with `OFFLINE_FONTS=1` | **138 passed, 0 failed**, exit 0. Web typography untested |
| Two targeted negative probes with offline fonts | Each **21 passed, 1 failed**, exit 1 as expected |
| Separate smoke check on the same browser | Exit 0 with one resource error |

All loopback servers stopped. The remaining check is to run the suite
with the managed browser once its download is available.

The later full run reused the restricted suite command below with the Node
line changed to `OFFLINE_FONTS=1 CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium node - test-results/offline-fonts <<'JS'`.
A prior targeted trace linked the blocked stylesheet in `index.html` to
`net::ERR_FAILED` on load and reload. The original run lacked per-error URLs.

For each negative probe, a temporary in-memory runner executed only the
existing `sweep` with the same restrictions on port 8803. On the first page
it requested `/negative-missing-probe.css` (HTTP 404) or threw
`Error('negative-js-probe')` at DOMContentLoaded. Both triggered the existing
`sweep console errors` assertion. Neither probe is part of the normal suite.

<details>
<summary>Dependency setup and browser download attempts</summary>

From the repository root in Codex, these commands exited 0 in order.

```sh
npm install --package-lock-only --registry=https://registry.npmjs.org/ --ignore-scripts --no-audit --no-fund --fetch-retries=0
npm ci --registry=https://registry.npmjs.org/ --ignore-scripts --no-audit --no-fund --fetch-retries=0
node_modules/.bin/playwright install --dry-run chromium
node_modules/.bin/playwright install --dry-run chromium-headless-shell
```

Retained package-lock.json. npm installed playwright and playwright-core
1.62.1. Both dry runs included FFmpeg v1011 alongside Chromium 151.0.7922.34
(revision 1234). `ls -ld ~/.cache/ms-playwright/ffmpeg-1011` reported no such
directory. After approval for bundled FFmpeg, `node_modules/.bin/playwright install chromium`
exited 1 on the initial invocation and both later invocations. Each invocation
made five download attempts (one initial request and four automatic retries).
Every attempt returned HTTP 403 `Domain forbidden` for
`https://cdn.playwright.dev/builds/cft/151.0.7922.34/linux64/chrome-linux64.zip`.
The installer never reached FFmpeg or Chrome Headless Shell.

</details>

<details>
<summary>Restricted suite command and console failures</summary>

Chromium 156.0.8078.79 via Playwright 1.62.1 completed with **114 passed,
24 failed**, exit 1. All 24 failures were console checks reporting
`Failed to load resource: net::ERR_FAILED`. The temporary wrapper aborted
non-loopback requests. Google Fonts was the only blocked origin logged,
consistent with those errors. The console messages did not identify individual
URLs. No other assertions failed. The executable override alone does not
restrict network access. This was the exact repo-root command in Bash.

```sh
set -e
python3 -m http.server 8802 --bind 127.0.0.1 2>/dev/null &
pid=$!
trap 'kill "$pid"; wait "$pid" || true' EXIT
sleep 1
kill -0 "$pid"
CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium node - test-results <<'JS'
const { chromium } = require('playwright');
const launch = chromium.launch.bind(chromium);
chromium.launch = async options => {
  const b = await launch({ ...options, args: [
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1',
    '--disable-background-networking'
  ] });
  console.log('Chromium', b.version());
  const context = b.newContext.bind(b);
  const blocked = new Set();
  b.newContext = async opts => {
    const ctx = await context({ ...opts, serviceWorkers: 'block' });
    await ctx.route('**/*', r => {
      const origin = new URL(r.request().url()).origin;
      if (origin === 'http://localhost:8802') return r.continue();
      if (!blocked.has(origin)) console.log('Blocked', origin);
      blocked.add(origin);
      return r.abort();
    });
    return ctx;
  };
  return b;
};
require('./tools/test-offline.js');
JS
```

</details>

<details>
<summary>Earlier system Chromium smoke check and loopback command</summary>

Direct file navigation failed with ERR_BLOCKED_BY_ADMINISTRATOR. The first
loopback attempt failed with ERR_NAME_NOT_RESOLVED because the temporary
resolver rule also blocked loopback. The following repo-root command allowed
only the local server and used Playwright as a driver for system Chromium.

```sh
set -e
python3 -m http.server 8802 --bind 127.0.0.1 &
pid=$!
trap 'kill "$pid"; wait "$pid" || true' EXIT
sleep 1
kill -0 "$pid"
node --input-type=commonjs <<'JS'
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/chromium',
    args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', '--disable-background-networking'] });
  try {
    const p = await b.newPage({ serviceWorkers: 'block' });
    p.setDefaultTimeout(5000);
    p.on('pageerror', e => console.error(e.message));
    p.on('console', m => { if (m.type() === 'error') console.error(m.text()); });
    const root = 'http://127.0.0.1:8802/';
    await p.route('**/*', r => r.request().url().startsWith(root) ? r.continue() : r.abort());
    await p.goto(root + 'index.html');
    await p.locator('#view-game .g-big').waitFor();
    console.log(b.version(), await p.innerText('#view-game .g-big'));
    await p.click('#tab-learn');
    await p.locator('#view-learn button').first().waitFor();
    console.log((await p.innerText('#view-learn')).slice(0, 50));
  } finally { await b.close(); }
})();
JS
```

Exit 0 with Chromium 156.0.8078.79. Local requests returned HTTP 200.
“Start today’s lesson” appeared and clicking Learn More showed Lessons,
Reading romanization and Grammar cheat sheet. No page exceptions were logged.
One console resource error (net::ERR_FAILED) occurred with external requests
blocked. Its URL was not logged. The exit trap stopped the server.

</details>

## Original artifact notes

Source of truth for the code: /mnt/project-files/cha-dokan-app/ (published artifact slug fc3f9717-712b-4d84-a67e-dc1db56ab919).
Team contract: CONTRACT.md in the same folder (read the "v2 changes" section).

## Owner: thread "Build the Bangla learning web app" — DONE (11:16 UTC, published version 1797419732-44aa).
Files being rewritten: games.js, app.js, learn.js, styles.css, index.html, new lessons.js, episodes.js (small edits).
- [x] Romanized-first everywhere; Bangla script hidden by default (setting), script section moved to "after day 30"
- [x] Daily lesson before games (lessons.js, 30 lessons: vocab + one grammar point each, slow ramp)
- [x] Clear "Today: step k of 4" flow: Lesson → Practice → Story (customer + animations + Didi roleplay) → Review & close
- [x] Didi: voice-first (tap-to-talk), CHECK/FIX feedback on understanding and sentence structure every turn
- [x] Republish + test

## Review run 3 (started early at momo's request, Dec 16 18:21 UTC): DONE 18:30 UTC. App files are free to edit again.

## Later / for the scheduled finishing task (after the section above says DONE)
- [ ] games.js: v2 romanized-first pass on question renderers was cut off midway; audit every game type (incl. Free play word builder, scene_pick, build, say) so nothing needs script unless App.showScript()
- [ ] Episode romanization lowercases names (e.g. "amar nam rahim"); capitalise proper names (Rahim, Rina, Dhaka) without breaking the retroflex-capital rule
- [x] Add favicon (404 on load) (review run 1, Dec 16)
- [ ] Test Didi live in claude.ai (sample capability) and tune prompt
- [ ] Test Bangla voice engines on Edge / Android / iPhone; consider pre-recorded audio if no device voice

## momo's queued requests (Dec 16, 11:15 UTC) — scheduled review runs: start these on run 3 or later (after 2 runs have logged a review), in this order
- [~] 1. ART STYLE OVERHAUL (run 3: ART-STYLE.md written; person() redrawn with elbows, egg heads, ears, noses, eye whites, brows, chappals, shading, fabric patterns; stall redrawn as a Dhaka lane with rickshaw-art panel, signboard, wires, balconies, parked rickshaw; scene cards get paper texture and painted frame. Still to do in later runs: objects/props in the 90 word scenes (cups, food, calendars) to the same style, distinct pictures for reply phrases, avatars check). momo: current art "looks too AI generated", "like circles, too simple", not captivating, doesn't pull you into the setting. Keep it animated and still simple, but give it a defined, deliberate art style that fits the Bangladeshi tea-stall world (e.g. a consistent shape language, line weight, palette, textures/patterns drawn from rickshaw art, characters with distinct silhouettes, a real stall/street backdrop). First write a short style guide (in this folder, ART-STYLE.md), then redraw art.js characters and scenes to it over one or more runs. Before/after screenshots in the run's reply.
- [ ] 2. DEEP RESEARCH ON APP UI + GRAPHIC DESIGN (after 1 is done). momo asked for heavy research into graphic design and user interface for apps (layout, type, colour, hierarchy, spacing, motion, touch targets, accessibility, onboarding, learning-app patterns). Use the deep-research skill (momo asked for it), save the report as DESIGN-RESEARCH.md here, turn it into a concrete checklist, and apply it to the app over the following runs.

## momo's added requests (Dec 16, 18:11 UTC, via coordinator) — for the coming review runs and the art style overhaul
- [~] A. ANIMATION POSE CHECK (run 3: salam arm fixed: elbow bends outward and the gesture lifts from a lowered hand to the forehead, no longer swinging behind the head; arm() now enforces elbows outward/down for every pose; Dadu's stick stays in a low hand or leans beside him; beards no longer cover mouths. Keep checking every run with the ART-STYLE.md checklist) (every review run + during the art overhaul): step through each scene and character animation and flag poses that make no physical sense. Known: on the "salam" (hello) card the man's raised hand bends back behind his head (art.js hello scene, 'ar-salam' arm). Fix the joint limits/keyframes so arms and heads move naturally.
- [~] B. VOICE MATCHING ON BANGLA SOUNDS (run 3: dictation now asks for Bangla (language 'bn') first and falls back with a note if not offered; say-it scoring adds a sound key so English look-alikes match ("Paulo Archie" scores 0.95 for bhalo achhi); a missed try names one word and how to say it (puff of air, curled T/D, nasal, short o); Didi's prompt asks for one pronunciation pointer from spoken input. Needs a live test in claude.ai with a real mic): speech recognition returns English words ("bhalo achhi" heard as "Paulo Archie"). Compare by sound, not spelling: set recognition lang to bn-BD (fall back to bn-IN), and when a transcript comes back in English words, map it phonetically (e.g. a simple sound-alike normaliser: p/b, v/bh, ch/chh, drop vowels length) before scoring in sayScore/fuzzyOk. Didi must also give PRONUNCIATION feedback (which sound was off, e.g. "bh needs a puff of air"), not only CHECK: understood.
- [~] C. COLOUR (run 3: Lessons 'Coming up' badge dark-on-dark fixed; full colour-theory research still to come with request 2): colours clash and some areas are dark on dark (e.g. "Coming up" badges on the Learn > Lessons list). Research colour theory for web/app design in depth (palette roles, contrast ratios WCAG AA, light/dark pairs, accent use, rickshaw-art palette) as part of request 2 (DESIGN-RESEARCH.md) and apply it in the art/design overhaul. Fix the dark-on-dark badges as soon as found.
- [ ] D. LESSONS SECTION LOOKS PLAIN (after the art overhaul): give each lesson a title card with a drawing introducing its topic, and make Learn > Lessons more appealing than a list (illustrated cards, level groupings, progress).
- [ ] E. CULTURE FUN FACTS (Dec 16, 18:19 UTC): add short fun facts about Bangladeshi culture and tradition as breaks during lessons (e.g. a 'culture' card between vocab and pattern, or on the close screen / story intro, wherever they fit best). Topics: wedding ceremonies (gaye holud, akht/biye, bou-bhat), what men and women usually wear (lungi, panjabi, shari, salwar kameez, hijab, tupi), how families live (joint families, elders, guests and food), festivals (Pohela Boishakh, Eid, Durga Puja), everyday etiquette. Research online first from trusted sources (encyclopedias, Banglapedia, cultural/travel institutions) and include what people from Bangladesh say about their culture; keep each fact 1–2 sentences, respectful, and tied to the day's words where possible. Note sources in a short CULTURE-SOURCES.md.
- [~] F. DIDI'S VOICE SOUNDS LIKE A GENERIC AI VOICE (run 3 findings: the Claude voice in claude.ai offers only 4 voice names (buttery, airy, glassy, rounded), a 0.7–1.5 rate and a language tag, and says non-English text may be read in one voice for that language, so it can't be given a South Asian accent. The best real Bangladeshi sound is the device's own voice: Microsoft Edge has free natural bn-BD voices (Nabanita, female; Pradeep, male) and Chrome/Android have Google Bangla; the app already prefers a device Bangla voice and now ranks Nabanita/Pradeep first. Next: a clearer Settings hint ('For a Bangladeshi voice open in Edge'), per-speaker voice/pitch for customers, or recorded clips for the fixed lesson lines) (Dec 16, 18:22 UTC): make it fit the tea stall with a South Asian sound. Options to check: prefer a bn-BD voice, then bn-IN, then an en-IN voice for any English (Didi's English glosses); tune pitch/rate per speaker (Didi warm, slightly slower; customers varied); check what the claude.ai tts capability offers (voices/languages); pre-recorded or generated audio clips for the fixed lesson lines as a fallback. Report what is possible to momo.

## Review log

### Review run 1 — Dec 16, 11:20 UTC (first-time learner, headless Chrome 420x900, light + dark)
Ratings before fixes: UX 7/10 (clear Today card and 4-step flow, but small layout bugs and a dead end in the customer chat outside claude.ai) · Learning 6.5/10 (good lesson shape: intro, words with scenes, one pattern, dialogue, your turn; but day-1 practice was only 3 questions and the try-it hint leaked an answer) · Interface 7.5/10 (warm, consistent, both themes readable; art is simple, see momo's queued art overhaul).
Issues found:
- [x] BUG: lesson footer progress dots wrapped into a 3-column blob on 13-card lessons (now a "10 / 13" counter when >8 cards)
- [x] BUG: after finishing day 1 the header said "Day 2 · done for today" and Learn marked day 2 "Today" (now "Day 1 · done for today", Learn says day 2 opens tomorrow / "Tomorrow")
- [x] BUG: favicon 404
- [x] Story step dead-ends outside claude.ai ("Didi needs Claude") with only Skip: added an offline pick-your-reply roleplay from today's dialogue (live Didi chat still used whenever window.claude is available)
- [x] Day-1 practice had only 3 questions for 6 new words: practice now tops up to 8+ questions, each word again in a different game
- [x] "Your turn" input placeholder showed "e.g. ami bhalo achhi" (gives away / misleads): now "Type it in romanized Bangla"
- [x] Labels: "Continue: Story: today's customer" double colon (step renamed "Meet today's customer"); dialogue "Next line" vs footer "Next" ambiguous (now "Show next line")
- [x] Lesson 1 "Didi's tip" on romanized spelling is a dense wall of rules for a zero-Bangla learner: split into 3-4 tap-through mini cards with audio examples (run 2: 3 tip cards, each with tap-to-hear examples)
- [x] Pattern card "No word for am/is" then shows "bhalo achhi" without saying what achhi is: add a one-line note (run 2)
- [x] Offline roleplay repeats the greeting (top bubble + first log line); mission text still says "Didi will help if you get stuck" offline (run 2)
- [x] Word builder distractor syllables can look like English ("fish" from "ofish"): filter distractors that are English words (run 2: blocklist of common short English words)
- [x] Close screen "0 lamps lit (of 6 met)" on day 1 reads as failure: say "first lamps light tomorrow" (run 2: "6 lamps ready to light: remember them tomorrow")
- [ ] Still open from Later: romanized-first audit of every game type, proper-name capitals, live Didi test in claude.ai, device voice tests
Ratings after fixes: UX 8/10 · Learning 7.5/10 · Interface 7.5/10. Published version 1797420404-6ac9. Tested day 1 end to end (lesson, practice, offline serve, lamps, close), day 2 return, Learn, Settings, light and dark; no console errors.

### Review run 2 — Dec 16, 15:40 UTC (first-time learner, headless Chrome 420x900, light + dark; day 1 end to end, day 2 return end to end, Learn, Conversation tab, Free play, Word builder)
Ratings before fixes: UX 7.5/10 (Today card and 4 steps are obvious, back/close work, no console errors; offline serve hid each new set of reply options below the fold, build-the-sentence let you check after one tile and called it "Close") · Learning 7/10 (good lesson shape and real spacing on day 2, but multiple-choice and fill-the-gap distractors came from words the learner had never met, so most answers could be found by ruling out strangers; lesson 1 spelling tip was a wall of rules) · Interface 7.5/10 (warm and consistent; dark mode Free play icons were near invisible; word pictures showed Bangla script in speech bubbles, against romanized-first).
Issues found:
- [x] BUG (dark): Free play icons dark green on dark brown, near invisible: icon colour now switches to light teal in dark mode
- [x] BUG: word scenes drew Bangla script (salam bubble, abar, dokan, ki?, eTa/oTa, Bangla digits on price tags and numbers): all romanized / Latin digits now (Taka sign kept; "learn" scene keeps its alphabet letters on purpose)
- [x] LEARNING: distractors from unmet words made questions guessable: listen/find/picture/fill-the-gap/build distractors now prefer words already in the learner's deck
- [x] UX: build-the-sentence Check was enabled after one tile and said "Close" for any wrong order: button reads "Tap the words in order" / "Add 2 more words" until the sentence is complete; "Close" only when at most one word is out of place
- [x] UX: offline serve did not scroll to the new reply options; now scrolls each turn into view, and a wrong pick explains what it meant ("Not that one: X means Y. You want to say Z.")
- [x] Plus the 5 run-1 items ticked above (spelling tip cards, achhi note, duplicate greeting, offline mission text, close-screen lamps, English-looking word-builder tiles)
- [x] (run 4: intro card compacted, mode chips one scrolling row, chat box in view at 420x900) Conversation tab: Didi chat input sits below the fold on a 900px phone (header card + mode chips take the space); make the input sticky or collapse the intro card
- [x] (run 4: reads "Conversation" on screens under 520px, full label on wider ones) Bottom nav label "Conversation Partner" wraps to two lines at 420px; consider a shorter label or smaller type on narrow screens
- [x] (run 4: any pattern with " = " shows chips for the parts and the meaning on its own line) Pattern chip on day 1 reads "bhalo = I (am) fine" as one chip; split pattern into ami + bhalo with the gloss under it
- [x] (run 4: new hello_reply (hand on chest) and thank_god scenes; questions get a small "?" bubble; "aek kap cha din" uses the give scene) Two pairs of day-1 words share an identical picture (assalamu/walaikum, bhalo achhi/alhamdulillah): give the reply versions their own pose
- [ ] Practice and lamps games in headless Chrome had no Bangla voice, so audio could not be judged here (still open in Later)
- [ ] Still open from Later: proper-name capitals (careful: capital R means ড়), romanized-first audit of every game type (none found needing script this run), live Didi test in claude.ai, device voice tests
Ratings after fixes: UX 8.5/10 · Learning 8/10 · Interface 8/10. Published version 1797436001-0ed2 (games.js, art.js, lessons.js). Re-tested day 1 and day 2 end to end in light and dark, Free play and Word builder: no console errors.
Next run (run 3) starts momo's queued request 1, the art style overhaul (ART-STYLE.md first).

### Review run 3 — Dec 16, 18:21–18:30 UTC (started early at momo's request)
Focus: momo's queued request 1 (art style), pose fixes (A), voice matching (B), plus one colour fix (C).
Done:
- [x] ART-STYLE.md (shape language, line, palette, patterns, setting, motion rules, per-run art checklist)
- [x] Characters redrawn in person(): two-segment arms with elbows that always bend outward or down, egg-shaped heads with ears, nose, eye whites, mood brows, chappal sandals, flat shadow side, fabric folds and kantha/sari/lungi patterns, signature details (Didi's marigold and nose pin, Rahim's band knot, Tuhin's school tie). All 90 word scenes pick this up automatically.
- [x] Stall redrawn as a Dhaka lane (balconies, water tanks, washing line, hotel sign, shutters, pole and wires, brick paving, parked rickshaw; stall with rusty tin roof, painted cha dokan signboard, chips packets, banana bunch, clay chula, rickshaw-art panel with rosettes and peacock eyes). Before/after: screens/run3-stall-before-after.png, screens/run3-characters-before-after.png
- [x] Pose fixes: salam arm, stick, beards over mouths; parked rickshaw wheels no longer spin
- [x] Voice: Bangla dictation first, sound-alike matching, pronunciation tips in Say it and shadowing, Didi pronunciation pointer, Bangladeshi device voices ranked first
- [x] Lessons list 'Coming up' badge readable in dark mode
Tested: character/scene/stall gallery; day 1 lesson + practice in light; home and Learn in light and dark; no console errors. Version 1797445719-24b3.
Ratings now: UX 8.5/10 · Learning 8/10 · Interface 8.5/10 (art is far more defined; props in word scenes still the old simple style).
Next: finish the art overhaul on props and word scenes, then request 2 (design + colour research), then D (illustrated lesson cards), E (culture facts), F (voice options in Settings).

### Review run 4 — Dec 16, 20:35–20:50 UTC (scheduled; first-time learner, headless Chrome 420x900, light + dark)
Lock check: build thread DONE, run 3 DONE, "Keep finishing" thread only waiting on momo for the GitHub repo (no repo attached yet), so the project folder stayed the source of truth.
Tested: day 1 end to end (lesson 15 cards, 12-answer practice, story, offline serve, lamps, close), day 2 return (home, lesson word cards), Conversation tab, Learn > Lessons, light and dark. No console errors.
Ratings before fixes: UX 8.5/10 (clear today flow and back/close everywhere; Didi's chat box sat under the bottom nav, nav label wrapped, tomorrow's teaser hidden under the close-screen footer) · Learning 8/10 (good shape and spacing; but 21 lesson-word pairs across the 30 days share one picture, incl. 2 pairs on day 1; story pictures showed random people instead of the story's customer; pattern chip mixed words and meaning) · Interface 8.5/10 (run 3 art reads well in both themes).
Issues found:
- [x] LEARNING: day 1 hello/reply and fine/thank-God pairs had identical pictures: new scenes hello_reply and thank_god
- [x] LEARNING: question and answer pairs shared a picture (apnar nam ki? / amar nam rahim and ~10 more): questions now carry a "?" bubble (Art.scene(key, {ask}))
- [x] STORY: dialogue pictures showed generic people (a man in lungi, a woman in hijab) while Didi was talking: Art.scene(key, {cast}) now swaps the first person for the line's speaker/customer, so Didi (or Rahim, etc.) is in every story picture
- [x] Pattern card: "bhalo = I (am) fine" chip split into ami + bhalo with "= I (am) fine" under it
- [x] Conversation tab: chat box below the fold; nav label wrapped (see ticks above)
- [x] Close screen: "Tomorrow: Rahim mama" teaser sat under the footer: moved above Didi's tip, smaller Didi
- [x] Say it aloud (no mic): "I said it / Not yet" stayed tappable after answering: hidden once answered
- [x] Practice result "8 of 12 right" after "9 quick games" read oddly: now "8 of 12 answers right"
- [ ] 19 same-picture pairs remain where neither is a question (e.g. day 8 rong cha / chini chhaRa, day 10 numbers, day 19 sick x3, day 22 festival x3, day 26 like): give them their own scenes in the props pass of the art overhaul
- [ ] Episode romanization lowercases names ("amar nam rahim") (still open from Later)
- [ ] Learn > Lessons still a plain list (request D); culture facts (E); design research (request 2)
Ratings after fixes: UX 9/10 · Learning 8.5/10 · Interface 8.5/10. Version 1797454006-9dfc (app.js, art.js, episodes.js, games.js, index.html, styles.css).
Next run: art props pass (word-scene objects + the remaining same-picture pairs), then request 2 (design and colour research), D, E, F.


### Review run 9 — Dec 23, 10:35 UTC (scheduled; full run, v0.4.0)
Lock check: run 5 is DONE. Its PR 5 (v0.3.0) is still open, waiting on momo to say who merges it, so v0.4.0 is built on that branch and its own PR is stacked on PR 5.
Tested in headless Chrome (420x900 light and dark, plus 360 wide): days 1, 2, 9 and 20 end to end (lesson, practice, story, serve, lamps, close), every free game, Didi modes and scenarios, Learn, Settings. No console errors. Speech was stubbed, so live Didi and the mic were not tested.
Ratings before fixes: UX 8.5/10 (clear daily flow; Didi's scenario chips pushed the chat box off screen) · Learning 8/10 (many answers could be guessed by length, wrong answers were never spoken, "not" could be marked right) · Interface 8.5/10 (price tag drawing broken, a few loose layouts).
Issues found and fixed:
- [x] BUG (learning): "Your turn" accepted the opposite meaning ("ami eTa nebo na" for "ami eTa nebo")
- [x] BUG (learning): Meeting the family scenario: Khala, the host, ordered tea from her guest. Family and Restaurant now have their own scripts where the learner is the guest, using taught lines with recorded clips
- [x] BUG (learning): "ami <place> theke eshechhi", the taught answer, was not accepted for "apnar baRi kothay?"
- [x] LEARNING: wrong options now have a similar length and shape ("alu" next to "ma", not next to a whole sentence); the gap game no longer offers a word already in the sentence
- [x] LEARNING: a wrong answer now plays the right answer aloud
- [x] LEARNING: "Close" on Your turn says which word was missing and invites another try
- [x] LEARNING: story lines marked "You" ask the learner to say them out loud
- [x] LEARNING: build the sentence accepts a moved time word (ami dupure bhat khai)
- [x] UX: scenario chips stay on one scrolling row; lesson and story titles no longer cut off
- [x] UX: the same culture card no longer repeats across day-1 screens; no sombre history beside "Lesson done!"
- [x] INTERFACE: Taka price tags redrawn inside the tag; closing stats on one row; lamp count on one line; example word cards fit the screen
Still open:
- [ ] Live test in claude.ai: live Didi and a real mic
- [ ] Free chat swaps "apni?" into a later question (not reproduced this run)
- [ ] "50 taka" in digits passes without nudging the number word
- [ ] Serve feedback can land below the fold at 420x900
- [ ] The bargaining picture shows 100/80 Taka while the day 9 dialogue says 30/25/20
- [ ] Missed practice questions only come back if the learner taps "Practise these again"
- [ ] Avatars crop Didi's bun; unused legacy colour code in art.js
Ratings after fixes: UX 9/10 · Learning 8.5/10 · Interface 9/10. Offline suite: 145 passed, 0 failed.

### Five-judge review fixes — Dec 24, 11:42 UTC (v0.6.0)
momo sent eight fixes from the five-judge review of build 1798109155-4b03 (v0.5.0); all line references matched. PRs 5, 6 and 7 were merged to main first, on momo's word; v0.6.0 is a separate PR.
- [x] All eight done; see CHANGELOG v0.6.0
- Choices: day 9 still ends at 20 Taka, the number that day teaches (Babul 25, you 15, he 20, agreed). Boss test opens on day 7, the first boss day. Settings shows the app version, plus the reviewed build ID, because a build's own ID exists only after it is published
- Voice: the speech service was not reachable from this session, so the six changed lines were joined from existing recordings of the same voices (words cut at silent points, joins not listened to). To replace them with fresh takes, delete these clips and run tools/make_voice.py, then tools/pack_audio.py: files dated with this commit in audio/
- Tests: 175 passed, 0 failed (new `v06` group: 19). Settings, Didi tab, header and day 9 lesson checked at 360 px, light and dark
- [ ] Still open: live Didi and the mic in claude.ai itself; GitHub has no releases yet, so the Settings link opens an empty page

### Review run 10 — Dec 24, 10:35 UTC (scheduled; full run, v0.5.0)
Lock check: free. PRs 5 (v0.3.0) and 6 (v0.4.0) are still open, waiting on momo's answer about who merges, so v0.5.0 is stacked on PR 6.
Tested in headless Chrome, light and dark, before the fixes: days 1, 4, 14 and 22 end to end, all Didi modes, most Learn pages, Settings. After the fixes: days 1, 4 (375 wide), 9 and 14 end to end. Live Didi and the mic were tested with a simulated Claude reply and simulated dictation only. No page errors.
Ratings before fixes: UX 8/10 (clear daily flow, but later days' missions were garbled) · Learning 7.5/10 (review spacing broke when a word was asked twice in a day; no recall during a 16-card lesson) · Interface 9/10 (consistent in both themes; small layout faults).
Issues found and fixed:
- [x] BUG (learning): each right answer on the same day pushed a word further out, so practising twice could skip tomorrow's review. Same-day repeats no longer move it past tomorrow, and a word missed today stays marked weak
- [x] BUG (UX): missions and "Your turn" tasks were stitched from fragments ("say “I have a job (chakri = job, ... Day 6)”"). 26 missions rewritten in plain words; each turn asks for one whole sentence; the hint no longer repeats the task
- [x] LEARNING: two quick checks inside the lesson (one by ear, one from English), with another try after a miss
- [x] LEARNING: up to 5 missed practice words come round once more automatically, in another game
- [x] LEARNING: day 14 promised three customers and had one; now Babul, Tuhin and Nusrat come in turn (6 turns, all recorded lines)
- [x] UX: "Say it" buttons fit on the word cards; the serve screen starts higher, so reply choices need less scrolling; the title is no longer cut off
- [x] UX: with live Didi, the customer greeted you twice in the serve step
- [x] UX: offline Boss test described a meal order but asked other questions; its goal now matches
- [x] INTERFACE: bargaining picture shows 30 then 25 Taka like the day 9 dialogue; the price tag has no clashing number; card counter instead of squeezed dots; no "(lit. ...)" in game prompts
Still open:
- [ ] Real test in claude.ai: live Didi replies and a real mic (needs a person)
- [ ] Free chat swaps "apni?" into a later question (not reproduced)
- [ ] "50 taka" in digits passes without nudging the number word
- [ ] Bosses on days 7, 21 and 30 are still short (2 turns each)
- [ ] On long turns (day 4) the third reply choice can still sit below the fold
- [ ] Avatars crop Didi's bun; unused legacy colour code in art.js
Ratings after fixes: UX 9/10 · Learning 8.5/10 · Interface 9/10. Offline suite: 153 passed, 0 failed (web fonts stubbed).

### Review run 11 — Dec 25, 10:35 UTC (scheduled; full run, v0.7.0)
Lock check: free. All earlier PRs (5 to 8) are merged; repo main and the live app were identical (v0.6.0).
Judges' fix list: fetch_project_timeline is not available in this thread, so the bangla-app-judges channel was NOT read and no list was applied. momo pastes new lists into the project chat for now.
Tested in headless Chrome: all 30 days played in a row by a simulated learner with the clock moved a day each time (420 light and 360 dark, at 95%, 85% and 70% right), screenshots of days 1, 2, 7 and 8 looked at, all Didi modes and all Learn pages in light and dark. No page errors, nothing off screen. Speech was stubbed; live Didi and a real mic were not tested.
Ratings before fixes: UX 9/10 (clear from first tap to closing the stall, every day) · Learning 7.5/10 (review was fixed at 12 words a day, so old words piled up unseen: 105 of 182 overdue on day 30) · Interface 9/10 (consistent in both themes).
Issues found and fixed:
- [x] BUG (learning): review never caught up. "Light the lamps" now takes 12 to 26 words depending on how many are due, and the words closest to being forgotten come first. Same simulated learner: about 40 overdue on day 30, mostly 10 to 25 a day before that
- [x] LEARNING: nothing in review asked for recall without choices, and "Mark as said" left a word due. New game "From memory" (say or type, one hint, a second try) replaces "Say it aloud" in review and is in Free play
- [x] LEARNING: "How are you?" and "you" did not say polite or friendly, so kemon achhen / kemon achho and apni / tumi could not be told apart
- [x] LEARNING: lesson quick checks put a one-word answer next to whole sentences
- [x] Small: "Delicious!. Try again", tasks starting with "Sure.", Didi's bun cropped in her avatar, day chip on three lines at 360 px
Still open:
- [ ] Real test in claude.ai: live Didi replies and a real mic (needs a person)
- [ ] Free chat swaps "apni?" into a later question (not reproduced)
- [ ] "50 taka" in digits passes without nudging the number word
- [ ] Bosses on days 7, 21 and 30 are still short (2 turns each)
- [ ] On long turns the third reply choice can still sit below the fold
- [ ] Unused legacy colour code in art.js
Ratings after fixes: UX 9/10 · Learning 8.5/10 · Interface 9/10. Offline suite: 185 passed, 0 failed (web fonts stubbed).

### Review run 12 — Dec 26, 10:35 UTC (scheduled; full run, v0.8.0)
Lock check: free. PR 10 (v0.7.1) is open and unanswered, so v0.8.0 is built on it and not merged either.
Judges' fix list: fetch_project_timeline is not available here, so the bangla-app-judges channel was NOT read. The coordinator saw no newer list from momo; the last one (Dec 25) is in v0.7.1.
Tested in headless Chrome: day 1 end to end, days 4, 7, 12, 16, 21 and 30 in part (light or dark, 360 or 420 wide), all Didi modes and all Learn pages in light, dark and at 1280 wide. No page errors. Speech was stubbed; live Didi and a real mic were not tested.
Ratings before fixes: UX 9/10 (clear from first tap to closing the stall) · Learning 8/10 (little speaking from memory: the story showed your lines, choices were always in view, bosses had 2 turns) · Interface 9/10 (consistent in both themes, small slips).
Issues found and fixed:
- [x] LEARNING: bosses on days 7, 21 and 30 had 2 turns each, though day 30 promises a long talk. Now 5, 5 and 6, with new questions and free answers
- [x] LEARNING: the story showed your line at once. Now English first, say it from memory, then the line
- [x] LEARNING: from day 8 the reply choices wait behind "Show choices". This also ends the third choice sitting below the fold on those days
- [x] BUG (learning): boss days said "no English hints" but showed the English under every line. Now "Show English"
- [x] BUG (learning): "What fits the picture?" could offer both kemon achhen and bhalo achhi for one picture
- [x] BUG: the lost tourist is a woman but had a man's voice; in group scenes "Babul understood" was said for someone else
- [x] LEARNING: "50 Taka" in digits now gives the number word
- [x] Small: "Tomorrow" on day 30, "the tourist" in lower case, "maf korben ami", a stray circle in the price builder, desktop tab on two lines
Still open:
- [ ] Real test in claude.ai: live Didi replies and a real mic (needs a person)
- [ ] Days 4 to 7: on long turns the third reply choice can still sit below the fold
- [ ] Unused legacy colour code in art.js
- Closed: "Free chat swaps apni? into a later question" is intended (she asks back after you asked her)
Ratings after fixes: UX 9/10 · Learning 9/10 · Interface 9/10. Offline suite: 223 passed, 0 failed (web fonts stubbed).

### Review run 13 — Dec 27, 10:35 UTC (scheduled; full run, v0.9.0)
Lock check: free. PRs 10 and 11 are open and unanswered, so v0.9.0 is built on them and not merged either.
Judges' fix list: fetch_project_timeline is not available here, so the bangla-app-judges channel was NOT read. The coordinator saw no list newer than Dec 25, which is in v0.7.1.
Tested in headless Chrome: days 1, 2, 10, 13, 17 and 26 (lesson and practice), then days 3, 10 and 14 from first tap to closing the stall after the fixes; a learner back after 12 days; the app after day 30; all 30 lessons read as text. Light and dark, 360 and 420 wide. No page errors. Speech was stubbed; live Didi, a real mic and the sound of the new clips were not checked by ear.
Ratings before fixes: UX 9/10 (clear every day, but no clear next step after day 30) · Learning 8/10 (numbers only as strings, wrong number pictures, no "he" or "she") · Interface 9/10 (consistent in both themes).
Issues found and fixed:
- [x] LEARNING: numbers were only asked as strings ("six, seven, eight"), so a price could not be recognised on its own. New game "Numbers", by ear and from the digits
- [x] BUG (learning): the pictures for 6 to 8, 9 to 10 and 80 showed 1 to 5, also in "What fits the picture?"; "biscuit" showed a bowl of sweets; "He looks like you" showed a boy with a kite
- [x] LEARNING: no lesson taught he and she, and "she" on day 26 reads like the English word. Card on day 13, note on day 26
- [x] UX: after day 30 the home screen had three equal buttons and Lessons still said "Today: Day 30". Now today's review comes first, with its word count
- [x] Small: "How do you say (friendly address for a rickshaw driver)?"; wrapped example sentences were centred
- [x] Voice: the six lines joined from old clips in v0.6.0 are recorded fresh
Still open:
- [ ] Real test in claude.ai: live Didi replies and a real mic (needs a person)
- [ ] Days 4 to 7: on long turns the third reply choice can still sit below the fold
- [ ] After day 30 there is review and free play but no new content
- [ ] Unused legacy colour code in art.js
Ratings after fixes: UX 9/10 · Learning 9/10 · Interface 9/10. Offline suite: 235 passed, 0 failed (web fonts stubbed).

### Review run 14 — Dec 28, 10:35 UTC (scheduled; full run, v0.10.0)
Lock check: free. PRs 10, 11 and 12 are open and unanswered, so v0.10.0 is built on them and not merged either.
Judges' fix list: fetch_project_timeline is not available here, so the bangla-app-judges channel was NOT read. The coordinator saw no list newer than Dec 25, which is in v0.7.1.
Tested in headless Chrome with a learner who often answers wrong: days 1, 5 and 11 end to end, days 18, 24 and 28 into the review; light and dark, 360 and 420 wide. All 30 lessons read as text, and every conversation turn checked with its right answer and with other turns' answers. After the fixes: day 1 end to end, day 18 into the review, first turns of days 4 to 6, the new screens. No page errors. Speech was stubbed; live Didi, a real mic and sound were not checked.
Ratings before fixes: UX 9/10 (clear every day; muddled feedback after a wrong reply) · Learning 8/10 (some wrong replies passed as right; every game was translation, none asked what to answer) · Interface 9/10 (consistent in both themes).
Issues found and fixed:
- [x] BUG (learning): any price passed for any bill, and one number passed for "count to seven"; the task did not say which number to say
- [x] BUG (learning): "all on your own" after wrong picks; a wrong pick could complete a later turn
- [x] BUG (learning): "Tuhin understood: I'll listen; if; Fine; then, in that case; sweet"; "Now count" for a sentence about the family; "ashben?" explained as "I studied all day! ..."; shat (7) read as 60
- [x] BUG (learning): the "five o'clock" picture showed two o'clock
- [x] LEARNING: new game "Quick replies": hear a line, pick the answer
- [x] LEARNING: after day 30 there was nothing new to do but review: a customer now comes back each day, without choices
- [x] UX: days 4 to 7, the third reply choice sat below the fold on the first turn
- [x] Small: Khala drawn flying a kite when she says "a daughter"
Still open:
- [ ] Real test in claude.ai: live Didi replies and a real mic (needs a person)
- [ ] After day 30 the customers repeat; there are no new words or lessons
- [x] (run 15) Telling the time is taught with one hour only (five o'clock)
- [ ] Unused legacy colour code in art.js
Ratings after fixes: UX 9/10 · Learning 9/10 · Interface 9/10. Offline suite: 249 passed, 0 failed (web fonts stubbed).

### Review run 15 — Dec 29, 10:35 UTC (scheduled; full run, v0.11.0)
Lock check: free. PRs 10 to 13 are open and unanswered, so v0.11.0 is built on them and not merged either.
Judges' fix list: fetch_project_timeline is not available here, so the bangla-app-judges channel was NOT read. The coordinator saw no list newer than Dec 25, which is in v0.7.1.
Tested in headless Chrome with a learner who mostly guesses: first half of the day 1 lesson and the day 9 lesson; practice, story and serving on days 1, 9, 15, 22 and 27; light and dark, 360 and 420 wide. After the fixes: serving on days 10 and 15, the clock questions, every new conversation turn with its right answer, its open answers and two wrong ones. No page errors. Speech was stubbed; live Didi, a real mic and the sound of the 77 new clips were not checked.
Ratings before fixes: UX 9/10 (clear from first tap to closing the stall) · Learning 8/10 (most conversations were 2 rehearsed turns, day 15 just one; the right option was often the only one on topic) · Interface 9/10 (consistent in both themes).
Issues found and fixed:
- [x] LEARNING: serving was a replay of the story. 14 ordinary days now go on with a new question; 3 turns or more from day 8 to 28
- [x] LEARNING: wrong options were off topic ("next to": pashe / dhonnobad / shobai / ashi). Same topic first, and no two options that could both be right
- [x] LEARNING: telling the time was one hour only. Any full hour now, by ear and from a clock; egaro and baro added to day 18
- [x] BUG (learning): a number said too early could fill in a later price
- [x] BUG (learning): one word of a taught pair got the meaning of the whole pair ("bãye" = "Right / left / straight")
- [x] Small: "try keno?.", "understood: Why."
Still open:
- [ ] Real test in claude.ai: live Didi replies and a real mic (needs a person)
- [ ] After day 30 the customers repeat; there are no new words or lessons
- [ ] Days 3 to 6 and 29 still have 2 turns; half past and quarter past are not taught
- [ ] Unused legacy colour code in art.js
Ratings after fixes: UX 9/10 · Learning 9/10 · Interface 9/10. Offline suite: 255 checks pass (web fonts stubbed).

## GitHub version control (set up Dec 16, 22:10 UTC)
Repo: https://github.com/owaissambas-dev/cha-dokan-bangla (private; saved to the project, so new threads get it). It is now the source of truth for the code; this folder stays as a mirror that each run also writes, so nothing breaks if GitHub is unreachable.
State: branch `claude/initial-import` holds v0.1.0 (state at 20:00 UTC) and v0.2.0 (run 4), with VERSION, README.md (how versions and rollback work) and CHANGELOG.md. This session's git access can't push `main` or tags directly.
Publishing mode: PENDING momo's answer (see "Keep finishing the Bangla app" thread). Until it says AUTO: each run pushes a branch `claude/vX.Y.Z`, opens a PR into the default branch, and leaves it for momo. If it says AUTO: the run merges its own PR via the API and creates a GitHub release/tag `vX.Y.Z`.
Each run: bump VERSION (minor per run, patch for small fixes), add a CHANGELOG.md section with the ratings and what changed, commit, then the publishing step above.
