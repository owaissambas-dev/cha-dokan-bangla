# Bangla app ("Cha Dokan" — The Tea Stall) — team contract

One web app, published as a multi-file claude.ai artifact. Use the repository root for local work. `/tmp/work/app/` was the original artifact workspace.
Plain browser JS (no build step, no modules/imports, no external libraries). Every file is a classic
`<script>` that defines ONE global. Wrap your file in `(()=>{ ... })();` and assign your global inside.
Never touch another agent's file. Follow [README setup](README.md#offline-browser-checks) for local tests.
The Chrome and scratch paths below are historical examples for isolated component checks.
Test with `/usr/bin/google-chrome --headless=new --screenshot=... --window-size=420,900 file:///...`
(use your own scratch HTML harness under /tmp/work/scratch-<you>/ that stubs `window.App`).

## Audience and content rules
- Learner: momo, adult English speaker, zero Bangla, will speak mostly with people from **Bangladesh**.
- Standard colloquial Bangla, Bangladesh vocabulary (pani, Assalamu alaikum, khala, bhaiya, apu, nashta). apni first; tumi from Level 2.
- Every Bangla line shown in 3 layers: Bangla script, romanization, English.
- Romanization key: o = অ, a = আ, ae = অ্যা (aek = one); aspirated bh ch chh th dh kh gh jh ph; capital T Th D Dh for ট ঠ ড ঢ, R for ড়; sh for শ/ষ/স; ng for ং/ঙ; y for য/য়; tilde for nasal vowels (pãch, hã).
  Romanization starts lowercase (capitals ONLY mean retroflex): "kemon achhen?", "eTa koto?", "Taka".
- No points/coins/XP/leaderboards. Feedback is specific ("You heard it at full speed"). Lamps = learned phrases. Weekly streak 5 of 7.
- No emoji as icons. Draw small SVG icons instead.

## Look
Fonts (loaded by index.html): headings `"Baloo Da 2"`, body `"Hind Siliguri"` (both cover Bangla + Latin).
CSS variables defined by styles.css on :root (use them, don't redefine):
`--green:#0f5c4d` (dominant: stall/bottle green), `--green2:#167a66`, `--tea:#f6e7cf` (milky tea panels), `--tea2:#ead2ac`,
`--pink:#e8417a` (rickshaw-art accent), `--gold:#f5b82e` (lamp light), `--teal:#2bb3b1`, `--ink`, `--bg`, `--card`, `--muted`, `--line`, `--ok:#1f9d55`, `--bad:#d64545`, `--radius:18px`.
Light & dark both must read well (vars switch via light-dark()). Mobile first (360px wide up), 44px tap targets, 16px inputs.
Simple cartoonish art: flat shapes, thick rounded dark outlines (#2a1f1a, stroke-width 2–3), warm brown skin tones, rickshaw-art colours.
Respect `prefers-reduced-motion` (disable loops).
CSS class prefixes per owner: art `ar-`, games `g-`, learn `lm-`, app `a-`.

## Globals

### window.WORDS (exists: words.js)
Array of curriculum entries `{id, bn, ro, en, lv(0-4), cat}` where cat ∈ pron,q,small,verb,phrase,num,time,people,food,place.
Verbs also have `ami, tumi, apni` forms; phrases have `sit` (situation). Some bn have "a / b" alternates or "..." blanks.

### window.EPISODES (owner: story agent → episodes.js)
Array of 30 objects, index 0 = day 1:
```
{ day, level(0-4), boss:bool, title, customer(id), time('dawn'|'morning'|'noon'|'afternoon'|'evening'|'night'),
  theme, intro (1–2 English sentences of story), mission (roleplay goal, English, one line),
  greeting:{bn,ro,en} (customer's opening line),
  items:[ {id:'d3_1', bn, ro, en, scene, ex?:{bn,ro,en}, ref?, note?} ]   // 5–8 items; [] on boss days
  letters:['অ','আ',...]   // script letters introduced today ([] on boss days)
  akkhor:{bn,ro,en},       // 2–4 grapheme word built from known letters
  cliff (English one-line cliffhanger),
  didi_note (one line of Didi's tip for the day, English),
  more?: [ {who, bn, ro, en, any?:[romanized words], task?} ] }  // any day: the talk after the lesson dialogue, seen only while serving; task = the line above the reply box; any = words that also answer that turn; use lines with recorded clips
```
Single-word items MUST have `ex` (a short example sentence containing the word, so "complete the sentence" works).
Multi-word items are split on spaces for the "build the sentence" game, so keep punctuation attached (e.g. "কেমন আছেন?").

### window.Art (owner: art agent → art.js)
Injects its own `<style id="ar-css">` on load. All functions return SVG markup strings.
- `Art.stall({time, lamps:{lit,total}, customer:id|null, state:'arrive'|'idle'|'happy'|'leave', steam:true})` — the main tea-stall scene, viewBox 0 0 400 250, `width:100%`.
  Sky colour/sun/moon by time; stall with tin roof, kettle steaming, glass jars of biscuits, bench, hanging row of lamps (lit ones glow gold).
  Customer stands at the counter; 'arrive' walks in from left, 'leave' walks out, 'happy' bounces.
- `Art.character(id, mood)` — standalone SVG (viewBox 0 0 120 160) of a character; mood: 'idle'|'talk'|'happy'|'think'.
  ids: didi, rahim (rickshaw driver, lungi, gamchha), rina (university student), khala (auntie upstairs), shafiq (shopkeeper, panjabi, beard),
  tuhin (small schoolboy), nusrat (office worker apu, hijab), babul (vegetable seller), tourist (foreign tourist, hat, map), dadu (elderly man, white beard, tupi).
- `Art.avatar(id)` — small round head-and-shoulders SVG (viewBox 0 0 64 64) for chat bubbles.
- `Art.scene(key)` — animated word scene, viewBox 0 0 200 140, the picture that teaches the word in context.
- `Art.sceneKeys` — array of keys. `Art.sceneFor(item)` — best key for any item {bn,en,scene?} (uses item.scene if valid, else keyword match on en, else 'talk').
- `Art.icon(name)` — 24×24 line icons: speaker, slow (snail/turtle), mic, send, lamp, flame, check, cross, star, book, chat, cup, back, next, refresh, settings, lock, play, hint.

Scene keys (art agent draws all; story agent uses only these):
morning, noon, evening, night, today, tomorrow, yesterday, clock, week,
hello, goodbye, how_are_you, fine, name, thanks, sorry, confused, slow, again, learn, dont_know, yes, no, ok,
tea, water, rice, fish, egg, fruit, spicy, sweet, hungry, thirsty, full, delicious, eat, cook, bill,
money, price, bargain, buy, numbers, count, numbers_1_3, numbers_4_5, numbers_6_8, numbers_9_10, seven_biscuits, age_80,
family, mother, father, brother, sister, child, friend, married, age,
home, market, shop, rickshaw, left_right, stop, near_far, lost, where, here_there, come, go,
phone, busy, tired, happy, sick, think, like, work, student, what, who, this_that, give, take, see, hear,
sit, sleep, open_close, wait, help, read_write, rain, festival, plan, story, talk

### window.Games (owner: game agent → games.js)
Owns the whole **Daily Game** tab: `Games.mount(el)` renders it.
Daily loop (about 20 min, all optional except it saves progress): 1 Akkhor warm-up → 2 Light the lamps (spaced review, mixed game types)
→ 3 Today's customer: Meet (new items with Art.scene, audio slow+normal, shadow) then Serve (roleplay: `App.mountChat`)
→ 4 Close the stall (summary, cliffhanger, `App.completeDay`). Plus **Free play**: pick any game type on any learned items, unlimited.
Game types (each a function `Games.play[type](el, items, opts) → Promise<results[]>`, results = [{id, ok}]):
listen_pick (hear Bangla, pick English), meaning_pick (see English+scene, pick Bangla), complete (fill the blank in a sentence),
build (tap word tiles in order to build the sentence, from English prompt or audio), say (say it aloud via App.listen, fuzzy compare; fallback self-check after hearing model),
number (one number at a time out of a number word: hear it and tap the digits, or see the digits and pick the word), reply (hear a line, pick what you would answer; pairs and their tags are in REPLIES in games.js, both lines need a recorded clip), match (5 pairs Bangla↔English), scene_pick (watch animated scene, pick the word), letters (script: hear a letter/word, tap the right letter), akkhor (Wordle-style build-the-word in 6 tries, graphemes via Intl.Segmenter, green/yellow/grey, copyable share grid).
Call `App.grade(id, ok)` for every answer.

### window.Learn (owner: learn agent → learn.js)
`Learn.mount(el)` renders the **Learn More** tab: sub-nav of sections: Phrasebook (search all WORDS + episode items, by situation, tap to hear), Script (vowels, vowel signs, consonants in aspirated pairs, retroflex set, conjuncts; tap to hear; tracing-free), Sounds (4 tricky sounds with minimal pairs to hear), Verbs (42-verb table ami/tumi/apni, searchable), Numbers (1–100 with digits ০-৯, builder), Bangladesh vs Kolkata words, apni/tumi/tui, Culture notes (greetings by community, bhai/apu, "kheyechhen?", politeness via ektu/bolben), 30-day path (levels L0–L4, boss days, can-do goals, from EPISODES), My words (lamps: App.progress().items, due dates, lit/unlit), Settings section is rendered by App (`App.renderSettings(el)`) — just call it.

### window.App (owner: me → app.js, loads LAST, then calls Games.mount / Learn.mount lazily when a tab opens)
- `App.esc(s)` HTML-escape.
- `App.say(bn, {slow})` → Promise; speaks Bangla with the best engine; never throws.
- `App.speakerBtn(bn, {slow, label})` → HTML string of a styled button with `data-say` (and `data-slow`); App handles clicks globally.
- `App.canListen` (bool, may become true later), `App.listen({onPartial,onFinal,onEnd})` → {stop()} | null  (must be called directly in a click handler).
- `App.items()` → all items (WORDS + episode items, each with `lv`); `App.item(id)`.
- `App.progress()` → `{day, level, items:{[id]:{due,ivl,reps,lapses,okDays:[...],lit:bool,weak:bool}}, played:[YYYY-MM-DD], streak:{week:n,best}, episodesDone:[day...]}`.
- `App.grade(id, ok)` — SRS update (saves).
- `App.dueItems(max=40)` → array of item ids due today (weak first); `App.introduce(ids)` adds new items to the deck.
- `App.learnedItems()` → items in deck.
- `App.todayEpisode()` → EPISODES[...] for the learner's current day (or null if today's already done → `App.episodeDoneToday()`).
- `App.completeDay({day, heard, said, served:bool})` — marks the episode done, streak update.
- `App.mountChat(el, {mode:'stall'|'free'|'boss'|'scenario', episode, scenario, onGoal(), compact:true})` — embeds Didi chat. onGoal fires when the roleplay goal is met.
- `App.toast(text)`, `App.celebrate()` (lamp-sparkle burst), `App.go(tab)` ('game'|'didi'|'learn').

---------------------------------------------------------------------
# v2 changes (momo's feedback, 2026-12-16 08:42 UTC) — these OVERRIDE v1 where they conflict

1. **Romanized Bangla first.** For the 30-day challenge the learner learns to SPEAK and LISTEN using romanization.
   - Everywhere in the app: romanization is the big primary line, English under it. Bangla script is hidden by default and shown small only when the setting `App.settings().script` is true (default false). Use `App.showScript()` (bool). Learn More's Script section becomes "Read Bangla script (after day 30)" — still available, marked as the next step after the challenge.
   - No game may require reading script. Drop the script-letter game from the daily flow (`letters` stays only in Free play under "Bonus: script"). The Akkhor warm-up is replaced by a romanized "Word builder": hear the word, build it from romanized syllable tiles (e.g. "ke"+"mon"), Wordle colours.
   - Build-the-sentence tiles, answer options, match pairs, complete-the-sentence blanks: all in romanization (script only as tiny subtitle if showScript()).
2. **A short lesson starts every day.** New file `lessons.js` → `window.LESSONS` (30 entries, index 0 = day 1), schema:
   ```
   { day, title, goal (one line: "By the end you can ..."), minutes,
     cards: [ // 4–8 cards shown one at a time
       {type:'intro', text},                                   // why this matters, 1–3 sentences
       {type:'vocab', items:[ids of that day's EPISODES items or WORDS ids]},   // learn the words: scene + audio + roman + English
       {type:'grammar', title, text, pattern (e.g. "ami + [thing] + khai"), examples:[{bn,ro,en}] },  // one small grammar point
       {type:'compare', title, rows:[{a:{bn,ro,en}, b:{bn,ro,en}, note}]},     // apni vs tumi, positive vs negative, etc.
       {type:'dialogue', title, lines:[{who:'didi'|customer id|'you', bn, ro, en}]},  // a mini conversation using the words
       {type:'tip', text},                                     // culture or pronunciation tip
       {type:'try', prompt (English), answer:{bn,ro,en}, accept:[romanized variants]}  // say/type it yourself
     ] }
   ```
   Boss days get a "review lesson" (recap of the week's patterns, no new words).
3. **Clear daily flow** (Daily Game tab). One obvious "Today" card at the top: "Day N · Step k of 4: <step name>" + ONE big button. Steps, in order:
   1. **Lesson** (LESSONS[day]) — read/listen through the cards.
   2. **Practice** — 8–10 quick games ONLY on today's lesson words/patterns (listen_pick, meaning_pick, complete, build, say, match, scene_pick).
   3. **Story: today's customer** — the tea-stall scene with animations: the customer arrives, the dialogue plays line by line with Art scenes for the words, then Serve (live roleplay with Didi via App.mountChat).
   4. **Light the lamps** — spaced review of older words (skipped/short on day 1), then Close the stall (cliffhanger, streak).
   Locked steps are shown greyed until the previous step is done. After all 4: "Done for today" + Free play / extra review / chat with Didi.
4. **Speaking partner = speak, not only type.** Conversation tab: big hold/tap-to-talk mic is the primary input (App.listen), typing is secondary. Didi must, for every learner turn, give a short check line `CHECK: understood | partly | not understood — <what she understood>` and, if needed, `FIX: <one correction about word order / verb ending / word choice, with the corrected romanized sentence>`, then continue the conversation. Input may be a messy speech transcript (Bangla script, romanized, or English-ish phonetic spelling); Didi interprets generously and says what she heard. Didi writes romanized-first: `RO:` line is primary, `BN:` script optional (shown only if showScript()), `EN:` gloss.
