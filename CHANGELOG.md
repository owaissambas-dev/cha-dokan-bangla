# Changelog

Each version is a git tag (`v0.x.y`). Newest first.

## Unreleased

- #2 — Add GitHub Actions browser checks for pull requests and pushes to main, with a manual run option.

- #2 — Document local app, browser test and voice setup, pin Playwright 1.62.1 for development and ignore generated dependencies and test output.
  The offline suite now accepts `CHROMIUM_EXECUTABLE_PATH` to run on a selected system Chromium when the managed browser is unavailable.
  Set `OFFLINE_FONTS=1` to use CSS fallbacks and skip web typography coverage.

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
