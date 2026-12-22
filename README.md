# Cha Dokan: learn Bangla

A daily, story-driven web app for learning spoken Bangladeshi Bangla, set at a Dhaka tea stall.
Plain browser JavaScript, no build step: open `index.html` in a browser, or see the published app on claude.ai.

Current version: see [`VERSION`](VERSION). Full history: [`CHANGELOG.md`](CHANGELOG.md). Plan and progress: [`PROGRESS.md`](PROGRESS.md). Team rules: [`CONTRACT.md`](CONTRACT.md). Art direction: [`ART-STYLE.md`](ART-STYLE.md).

## Local development

Run commands from the repository root. Open `index.html` directly for a quick
app check. No install or build is needed. Check the browser console for errors.
If direct file access is blocked, start the Python loopback server below
and open `http://127.0.0.1:8802/index.html`. This also works without npm.

### Offline browser checks

Use Node.js 20+ with npm and Python 3.

**1. Install the locked dependencies** from the repository root.

```sh
npm ci --registry=https://registry.npmjs.org/ --ignore-scripts --no-audit --no-fund --fetch-retries=0
```

**2. Install Playwright’s Chromium** after `npm ci`. Playwright 1.62.1 uses
Chromium revision 1234 and downloads bundled FFmpeg if missing. Add
`--dry-run` to preview the downloads. If installation is blocked, use the
system browser fallback in step 4.

```sh
node_modules/.bin/playwright install chromium
```

**3. Start the loopback server** in one terminal from the repository root.

```sh
python3 -m http.server 8802 --bind 127.0.0.1
```

**4. Run the suite** in a second terminal once `http://localhost:8802/index.html` loads.

```sh
node tools/test-offline.js test-results
```

If the managed browser is unavailable, point the same check at a trusted
local Chromium executable as a fallback (example for Linux).

```sh
CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium node tools/test-offline.js test-results
```

The fallback runs the full suite on the selected system Chromium. It does
not verify Playwright’s pinned browser. Leave `CHROMIUM_EXECUTABLE_PATH`
unset to test the pinned browser after installing it.

Look for zero failures and exit code 0. Screenshots go to `test-results/`
(default `/tmp/od` if omitted). For another port, change 8802 in the server
command and set `PORT` to match in the second terminal. Stop the server with Ctrl+C.

“Offline” refers to Didi’s local conversation engine. Neither command blocks
external requests. The page requests Google Fonts, and blocked font requests
can fail the suite’s console checks. Speech playback is stubbed. Check live
Didi and real audio separately.

#### Optional offline fonts

With the loopback server running, set `OFFLINE_FONTS=1` to use CSS fallback
fonts. For example, with system Chromium on Linux, run

```sh
OFFLINE_FONTS=1 CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium node tools/test-offline.js test-results/offline-fonts
```

Only the exact Google Fonts stylesheet GET in `index.html` receives an empty
CSS response. Other URLs and all error checks remain active. This option
does not isolate the browser from the network. It skips web typography
coverage, so layout and screenshots may differ. Leave it unset for normal
font loading. Browser selection is independent of this option.

### GitHub Actions

The **Browser checks** workflow runs on pull requests targeting `main` and
pushes to `main`. Once merged, you can also choose **Actions → Browser checks
→ Run workflow**. Open **Chromium with web fonts** to see the failing step
or the suite’s pass and failure counts.

The Ubuntu runner uses Node.js 24, locked dependencies and Playwright’s
matching Chromium. It loads fonts normally. A browser download failure
stops setup before tests run. Blocked Google Fonts requests can fail the
console checks. Neither local fallback is enabled in CI.

### Optional voice generation

Existing clips are included. To count clips, use Python 3 with Node.js on PATH
and run `python3 tools/make_voice.py --dry`. To generate missing clips and
rewrite `audio/manifest.js`, install `edge-tts` in a Python virtual environment
and run `python3 tools/make_voice.py` with access to Microsoft's speech service.
FFmpeg optionally compresses the clips.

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
