# Changelog

Each version is a git tag (`v0.x.y`). Newest first.

## Unreleased

- #2 — Document local app, browser test and voice setup, pin Playwright 1.62.1 for development and ignore generated dependencies and test output.
  The offline suite now accepts `CHROMIUM_EXECUTABLE_PATH` to run on a selected system Chromium when the managed browser is unavailable.
  Set `OFFLINE_FONTS=1` to use CSS fallbacks and skip web typography coverage.

## v0.11.0 — 2026-12-29 (review run 15)

Ratings before: UX 9/10, learning 8/10, interface 9/10. After: UX 9/10, learning 9/10, interface 9/10.

- Serving the customer lasts longer: 14 ordinary days (8 to 28) go on after the lesson's lines, with a question the learner has not rehearsed ("How much is it?", "Is the mosque on the right or the left?", "When shall I come?"). Every ordinary day from day 8 to 28 now has at least 3 turns; day 15 had one. Open questions take the learner's own answer.
- Wrong options are harder to rule out: they come from the same topic first ("near, far" next to "next to", not next to "everyone"). Two lines that could both be right ("All right", "I agree") are never offered together.
- Telling the time: day 18 taught one hour, five o'clock. The Numbers game now asks any full hour, by ear and from a clock. New on day 18: egaro (11) and baro (12).
- A number said too early no longer fills in a later price ("seven" for a coming 20 Taka).
- "Didi understood: Right / left / straight" for one word is now "left". The same goes for every word taught as a pair, such as potato and onion.
- Small: "try keno?." and "understood: Why." have one correct closing mark.
- Voice: 77 new recorded clips.
- Tests: new `v11` group.

## v0.10.0 — 2026-12-28 (review run 14)

Ratings before: UX 9/10, learning 8/10, interface 9/10. After: UX 9/10, learning 9/10, interface 9/10.

- New game "Quick replies": someone says a line, you pick what you would answer. By ear first; the words show on a tap or after the answer. 25 exchanges, all with recorded clips, in practice, review and Free play.
- After day 30 one customer comes back each day, all 30 in turn, with the choices hidden. It counts as a day played.
- Serving the customer: a wrong price or an incomplete count no longer passes ("trish Taka" for a 50 Taka bill), and the task names the number: "Tell her it is fifty Taka", "Count to 7".
- "On your own" is only said when it is true: a wrong pick, or opening the choices, counts as help. A wrong pick no longer fills in a later turn.
- "Tuhin understood: ..." gives the meaning of the whole line, not a list of its words. Tasks with several sentences say "Say", not "Ask". No "there is no price to ask about" after a price question that does get an answer.
- "shat" (7) is no longer read as 60.
- The picture for "It's five o'clock" shows five o'clock (it showed two). Mother, father and child pictures in the story no longer swap in the speaker.
- Days 4 to 7: all three reply choices are in view on the first turn, also on narrow phones.
- Tests: new `v10` group.

## v0.9.0 — 2026-12-27 (review run 13)

Ratings before: UX 9/10, learning 8/10, interface 9/10. After: UX 9/10, learning 9/10, interface 9/10.

- New game "Numbers": one number or price at a time, by ear (tap the digits) or from the digits (pick the word). Until now numbers were only asked as strings ("six, seven, eight"). In practice on number days, in review and in Free play.
- Number pictures show the numbers the word says. "six, seven, eight", "nine, ten" and "eighty" all showed 1 to 5; "biscuit" showed a bowl of sweets.
- Day 13: a card on "she" (he or she) and "uni" (the polite one). No lesson had taught he and she.
- After day 30 the stall opens on today's review, with the number of words waiting; Lessons no longer calls day 30 "Today".
- "mama" on day 17 is "Uncle! (to a rickshaw driver)", not "(friendly address for a rickshaw driver)".
- Voice: the six lines joined from old clips in v0.6.0 are recorded fresh, and every new line has its own recording.
- Example sentences on word cards line up on the left when they wrap.
- Tests: new `v09` group.

## v0.8.0 — 2026-12-26 (review run 12)

Ratings before: UX 9/10, learning 8/10, interface 9/10. After: UX 9/10, learning 9/10, interface 9/10.

- Boss days 7, 21 and 30 are real conversations: 5, 5 and 6 turns (were 2 each). Friends join in with questions from earlier days, and open questions take the learner's own answer. All lines have recorded clips.
- Story: your own lines ask you to say them from memory first, then show and play them.
- From day 8 the reply choices stay hidden until you tap "Show choices"; on boss days the English does too ("Show English").
- Picture questions no longer offer two answers that fit the same picture ("How are you?" and "I'm fine").
- The lost tourist, a woman, no longer speaks with a man's voice. In group scenes the feedback names the person who asked.
- Typing "50 Taka" is still understood, and now gives the number word to say.
- Small: no "Tomorrow" on day 30; "The tourist" with a capital; a pause in a line reads as a comma; stray circle gone from the price builder; desktop tabs on one line.
- Tests: new `v08` group.

## v0.7.1 — 2026-12-25 (judges' fix list for build 1798195706-b14b)

- Mic: a new Claude dictation session waits until the last one has stopped; replaced or cancelled sessions never start. Two messages now say "Tap the mic again".
- Lessons: "Market numbers" tip before the day 9 haggling, "Hundreds" tip before the day 23 shopping.
- Spelling: the জ্ঞ note (gaen, biggan), "ae / y-phola".
- Didi tab: until the first lesson is done it shows one card that points to the lesson.
- Settings: shows this build's own stamp (publish date and version). Plainer message when saving words needs live Didi.
- Art: cup, house and book outlines drawn once.
- Tests: new `v071` group.

## v0.7.0 — 2026-12-25 (review run 11)

Ratings before: UX 9/10, learning 7.5/10, interface 9/10. After: UX 9/10, learning 8.5/10, interface 9/10.

- Review: "Light the lamps" grows with the number of words due (12 to 26 words, was always 12) and starts with the words closest to being forgotten. In a simulated 30-day run at 85% right, words overdue on day 30 fell from 105 to about 40.
- New game "From memory": the English only, no choices; say it or type it, with a hint and a second try. Used in review instead of "Say it aloud", and in Free play.
- Questions say which "you" they mean: "How are you? (to a friend)" for kemon achho, "(polite)" for kemon achhen.
- Lesson quick checks offer answers of a similar length; no more "Delicious!. Try again."
- Turn tasks no longer start with "Sure."; Didi's bun fits her picture; smaller day chip on narrow phones.
- Tests: new `v07` group.

## v0.6.0 — 2026-12-24 (five-judge review fixes)

- Mic: one recognizer at a time; it stops when the app speaks, a screen closes or the tab changes; every mic button hides when the microphone is blocked.
- Prices: day 9 bargains from 25 with offers of 15 and 20; day 14 uses 30. The day 12 note on "tirish" is reworded.
- Spelling: duiTa, tinTa; hou (you become); gæn (knowledge). Bangladesh and Kolkata word pairs are labelled.
- Day 1: the Taka/tilde tip moves to day 2; the Didi tab opens on Today's customer until the first lesson is done.
- Didi tab: "Shadowing" is now "Repeat after Didi"; Boss test opens on day 7; the day chip uses the Today screen's step names.
- Settings: version, releases link and "Copy Didi prompt"; plainer note on how to reach live Didi.
- Art: stall pictures fill their frame; the sky cycle takes 36 s, not 5 s; one stray calendar outline removed; readable picture fallback.
- Tests: new `v06` group.

## v0.5.0 — 2026-12-24 (review run 10)

Ratings before: UX 8/10, learning 7.5/10, interface 9/10. After: UX 9/10, learning 8.5/10, interface 9/10.

- Review spacing: right answers repeated on one day no longer push a word past tomorrow's review.
- Lesson: two quick checks, by ear and from English, while the words are fresh.
- Practice: missed words come round once more automatically; the score counts first tries.
- Missions and turn tasks rewritten as plain sentences on 26 days.
- Day 14 boss: three customers in a row, as promised.
- Serve step: more room, no second greeting with live Didi. Word cards: "Say it" fits the screen.
- Price pictures match the dialogue; card counter on every lesson; cleaner game prompts.
- Tests: new v0.5.0 checks; `ONLY=` runs selected groups.

## v0.4.0 — 2026-12-23 (review run 9)

Ratings before: UX 8.5/10, learning 8/10, interface 8.5/10. After: UX 9/10, learning 8.5/10, interface 9/10.

- Practice: wrong options are similar in length and shape, so answers can't be guessed; a wrong answer plays the right one aloud; time words may move in "Build the sentence".
- Your turn: an extra "not" is no longer marked right; "Close" says which word was missing and invites another try.
- Didi scenarios: Meeting the family and Restaurant are real conversations with the learner as the guest; "ami London theke eshechhi" is accepted for "Where are you from?".
- Story: your own lines ask you to say them out loud.
- Layout: scenario chips on one row, closing stats on one row, full lesson and story titles, price tags redrawn.
- Culture cards: no repeats on day 1, no sombre history on the "Lesson done!" screen.

## v0.3.0 — 2026-12-23 (run 5: overhaul and five-judge review)

Final judge verdicts (all five approve): beginner learner 8/10, Bangla language and teaching 8.5/10, visual design and colour 8/10, accessibility and mobile 9/10, bugs and robustness 9/10.

- New art style from momo's references (STYLE-GUIDE.md, "Dhaka golden hour"): uniform clean outlines, flat colour, subtle clothing details; all 10 characters, the Dhaka-lane tea stall, all 116 word scenes, 30 illustrated lesson title cards and thumbnails redrawn; calm animation (art-world.js, art-scenes-1..4.js, art-motion.js).
- One palette for art and UI, rebuilt from colour research (DESIGN-RESEARCH.md); every token pair passes WCAG AA in light and dark.
- Natural recorded voice: 1,460 Bangla lines recorded with Microsoft neural bn-BD voices (Nabanita, Pradeep for men), voice.js + audio/ (16.7 MB); device voice only as fallback. Clips ship as 16 packs (tools/pack_audio.py, run after make_voice.py).
- Learn > Lessons redesigned as an illustrated, level-grouped progress view; a culture fact with sources in every lesson (CULTURE-SOURCES.md) and on step-done screens.
- Offline Didi rebuilt as one conversation engine for the Conversation tab and the serve step (greetings, questions back, any name, repair phrases, negation, English nudges); a sweep checks every conversation step on all 30 days.
- Accessibility: modal panels with focus management, announced right/wrong feedback, 44px targets, keyboard play end to end.
- Robustness: steps advance without storage, reset works, overnight refresh, no overlapping audio, Claude call timeouts.
- Content: proper-name capitals, Bangladesh usage notes, romanization fixes, realistic prices.

## v0.2.0 — 2026-12-16 (review run 4)

Ratings after fixes: UX 9/10, learning 8.5/10, interface 8.5/10.

- Day 1 reply words get their own pictures (hand-on-chest reply, thank-God), and questions show a "?" bubble so question and answer cards differ.
- Story pictures now show the actual speaker (Didi, Rahim, etc.) instead of generic people.
- Pattern cards split into word chips with the meaning underneath.
- Conversation tab: Didi's chat box fits on a phone screen; nav label no longer wraps.
- Close screen: tomorrow's teaser moved into view.
- "Say it aloud" buttons hide after answering; practice result wording clarified.

## v0.1.0 — 2026-12-16 (first version under GitHub)

The app as it stood when it was put under version control, after a day of work:

- **v1 build:** 30 tea-stall episodes, curriculum word list, daily games, Learn tab, drawn art, Didi conversation partner.
- **v2 rework (momo's feedback):** romanized-first everywhere (Bangla script optional); a daily lesson before games (30 lessons); a clear "Today: step k of 4" flow (Lesson, Practice, Story, Review); voice-first Didi with feedback every turn.
- **Review run 1:** first-time-learner review; favicon added; issues logged.
- **Review run 2:** spelling tip split into tap-through cards with audio; "achhi" note; offline roleplay fixes; English-looking word-builder tiles filtered; kinder day-1 close screen.
- **Review run 3:** art style overhaul started (ART-STYLE.md; redrawn characters and a Dhaka-lane stall backdrop); natural salam arm pose; Bangla-first speech recognition with sound-alike matching and pronunciation tips; dark-on-dark "Coming up" badges fixed.

See PROGRESS.md for the full review log and what's still open.
