# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository. It is the short version: the details of each area are in `docs/architecture.md`. Read the matching section there before changing that area.

## Purpose

友達と使う学習アプリ。まず iPhone で使えることを優先。
(A study app to use with friends. iPhone comes first: check every change in iOS Safari and as a home-screen app before anything else.)

## Working rules

- `TASK.md` is the user's task list. Work through it in order, implement only what it lists, mark finished items `[x]`, and commit after each item. Do not implement 【保留・却下】 items.
- Ask the user before adding any external library, and before anything irreversible (deleting files, rewriting history).
- Data the app reads goes in JSON, not in the JS.
- Tag milestones, for example `v0.5-course`. Pushing to `main` deploys `https://dronehead39.github.io/StarReading/` (public repo `Dronehead39/StarReading`).
- Birth data stays on the device only.

## Files

星読みレッスン is a Japanese app for learning Western astrology. There is no build and no package manager. `index.html` holds only the page shell, the CSS is `css/app.css`, and the JS is plain `<script src>` files in `js/`, loaded in this order:

| File | Contents |
|---|---|
| `js/astro.js` | astro engine, chart assembly (`chart`, `myChart`, `asp`), event detection. No DOM. |
| `js/data.js` | lesson tables (`SG`, `PL`, …), `L`, `COURSE`, chart/fortune data |
| `js/common.js` | `S` and saving, sound, motion, daily goal, shared parts, glyph sprite |
| `js/integral.js` | `IGP`/`IG` and the integral course |
| `js/learn.js` | 学ぶ tab: path, quiz, practice |
| `js/chart.js` | birth-data form, chart tab, aspect classes, `myQs` |
| `js/sky3d.js` | 3D view |
| `js/fortune.js` | 占い tab: transits, era, synastry |
| `js/lessons.js` | lessons added for sections 1–9 (`L.push`; uses tables from `fortune.js`) |
| `js/main.js` | startup and the update check `latest()` |

Other files:
- `integral/*.json`: the integral-theory texts.
- `learn/reads.json`: the unit reading cards.
- `sw.js`: the service worker.
- `tests/`: the two test scripts.

Libraries, copied into `lib/` rather than loaded from a CDN (licenses and versions in `lib/LICENSES.md`):
- astronomy-engine `lib/astronomy.browser.min.js`: loaded before the app, provides the global `Astronomy`.
- three.js `lib/three.module.js` + `lib/three.core.js`: loaded with `import()` only when the 3D view opens.

The font Zen Maru Gothic is bundled in `fonts/` (SIL OFL 1.1, `fonts/OFL.txt`). The app loads nothing from outside; the smoke test fails on any external URL.

Run with `python3 -m http.server`. `file://` also works, but the JSON cannot load there, so the integral features hide themselves.

## Check after changes

```sh
node tests/smoke.js index.html   # every screen against a stub DOM; also load order and file lists
node tests/astro.js index.html   # js/astro.js against Swiss Ephemeris (1900–2100)
```

Both must end with `fails = 0`. Also open the page at an iPhone-sized width (headless Chrome needs a window at least 500 px wide).

## Pitfalls

- **One global scope:**
  - All `js/*.js` files share one global scope, so `const` names must be unique across files.
  - Top-level code may only use what earlier files defined. Function hoisting does not cross files.
- **Adding a JS/CSS file:** add it in three places: `index.html`, `CORE` in `sw.js`, and the `latest()` list in `js/main.js`. The smoke test checks all three.
- **Bump `CACHE`** in `sw.js` (now `hoshi-v7`) only when the cached file list or the caching logic changes.
- **Inline handlers:** handlers are inline `onclick="fn(...)"`, so screen functions must stay global. Their names must not match a browser built-in such as `form` (`tests/builtin-names.txt`).
- **Lesson ids:** never change an existing lesson `id`. `S.done` is keyed by it, and v1 data is migrated through `LID1`. Every lesson must appear in `COURSE` exactly once.
- **Questions:**
  - A question is `[prompt, bigGlyph, answer, pool, explanation, noWeak]`. The answer must be in its pool, because answers are compared as strings.
  - `S.weak` and `S.srs` are keyed by prompt+glyph+answer, so rewording a question orphans its entries. When rewording, add the change to `RENAME` in `js/common.js` so `renameKeys()` carries the records over.
- **Integral texts:** `IG` is null on `file://` and when offline before the first load, so every integral UI checks `IG` first.
- **Glyphs in text:**
  - Glyphs drawn as text (canvas, SVG `<text>`) get `︎` so iOS draws them as text instead of emoji.
  - Strip glyphs with `GRX` before putting labels into SVG `<text>`, because `show()`→`G()` would otherwise insert nested SVG.
- **Updates on iOS:** iOS resumes home-screen apps instead of relaunching them. `latest()` reloads the page only when no quiz (`cur`) and no form (`editing`) is open.
- **Wrong answers** use the soft `--sf` lavender, not red.
- **Birth dates** are limited to 1900–2100, and era calculations stop at `ERA_END`.
