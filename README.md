# Cha Dokan: learn Bangla

A daily, story-driven web app for learning spoken Bangladeshi Bangla, set at a Dhaka tea stall.
Plain browser JavaScript, no build step: open `index.html` in a browser, or see the published app on claude.ai.

Current version: see [`VERSION`](VERSION). Full history: [`CHANGELOG.md`](CHANGELOG.md). Plan and progress: [`PROGRESS.md`](PROGRESS.md). Team rules: [`CONTRACT.md`](CONTRACT.md). Art direction: [`ART-STYLE.md`](ART-STYLE.md).

## How versions work

- Every saved change is a **commit**. The list of all of them is under **Commits** on GitHub.
- Each scheduled improvement run bumps the version (0.1.0, 0.2.0, 0.3.0 …) and adds a **tag** named `v0.x.y`, plus a section in `CHANGELOG.md` saying what changed. Small fixes in between bump the last number (0.2.1).
- The number of tags is the version count. On GitHub, open **Tags** (or **Releases**) to see each one and download that exact copy of the app as a zip.

## Going back to an earlier version

- **Just look at it:** on GitHub, pick a tag from the branch/tag menu and browse the files, or download the zip and open `index.html`.
- **Make it the live version again:** ask Claude in the project to "roll the app back to v0.x.y". It restores those files in a new commit (nothing is deleted from history), bumps the version, and republishes.
- **By hand with git:** `git checkout v0.1.0 -- .` then commit, or `git revert <commit>` to undo a single change.

## Files

| File | What it holds |
|---|---|
| `index.html`, `styles.css` | Page shell and shared styles |
| `app.js` | App shell, navigation, the daily "today" flow, settings |
| `lessons.js` | 30 daily lessons (vocabulary + one grammar point each) |
| `learn.js` | Learn tab, phrase cards, review |
| `games.js` | Practice games |
| `episodes.js` | 30 tea-stall story episodes and customers |
| `words.js` | Curriculum word list |
| `art.js` | Drawn SVG characters, scenes and animations |
| `docs/screens/` | Before/after screenshots from review runs |
