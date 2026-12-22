# AGENTS.md for Cha Dokan

## What this is
Cha Dokan is a browser app for learning spoken Bangladeshi Bangla.
Plain JavaScript, no build step. One global per file, as described in CONTRACT.md.

## Read before you change anything
1. CONTRACT.md: how the files talk to each other. Do not break it.
2. PROGRESS.md: what is done, and the latest Handoff note.
3. The GitHub issue you were given, including its acceptance criteria.

## Rules
- Work on one issue only, on its own branch named issue-NUMBER-short-name.
- Use the colour and spacing tokens in styles.css. No new hard-coded colours.
- Never add API keys, passwords or personal data to the repo.

## Before you open a pull request
- Open index.html in a browser and check there are no console errors.
- Follow [README setup](README.md#offline-browser-checks), then run `node tools/test-offline.js test-results` from the repository root with the server running.
- Check every acceptance criterion and say how you checked it.
- Add a line to CHANGELOG.md and update the Handoff note in PROGRESS.md.
