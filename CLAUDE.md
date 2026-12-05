# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Purpose

友達と使う学習アプリ。まず iPhone で使えることを優先。
(A study app to use with friends. iPhone comes first: check every change in iOS Safari and as a home-screen app before anything else.)

## Overview

`index.html` is a Japanese app (星読みレッスン) for learning Western astrology. `index.html` holds only the page shell. The CSS is `css/app.css`, and the JS is split by area into plain `<script src>` files in `js/`, loaded in this order (no modules, no bundler):

| File | Contents |
|---|---|
| `js/astro.js` | astro engine, chart assembly (`chart`, `myChart`, `asp`), event detection. No DOM. |
| `js/data.js` | lesson tables (`SG`, `PL`, …), `L`, `COURSE`, chart/fortune data |
| `js/common.js` | `S` and saving, sound, motion, daily goal, shared parts, glyph sprite |
| `js/integral.js` | `IGP`/`IG` and the integral course |
| `js/learn.js` | 学ぶ tab: path, quiz, practice |
| `js/chart.js` | birth-data form, chart tab, aspect classes, `myQs` |
| `js/sky3d.js` | 3D view |
| `js/fortune.js` | 占い tab: fortune parts, era, synastry |
| `js/lessons.js` | lessons added for sections 1–9 (`L.push`; uses tables from `fortune.js`) |
| `js/main.js` | startup and the update check `latest()` |

All files share one global scope, so `const` names must be unique across files. Top-level code may only use what earlier files defined (function hoisting does not cross files); the smoke test checks this. When adding a file, add it to `index.html`, `CORE` in `sw.js`, and the `latest()` list in `js/main.js` (the smoke test checks all three).

The integral-theory texts are JSON files in `integral/`, and the unit reading cards are in `learn/reads.json`. There is no build and no package manager.

Only two libraries are used, and both are copied into `lib/` rather than loaded from a CDN (licenses in `lib/LICENSES.md`):
- **astronomy-engine** 2.1.19 (`lib/astronomy.browser.min.js`, MIT): loaded by a `<script>` tag before the app script. It provides the global `Astronomy`.
- **three.js** 0.187.0 (`lib/three.module.js` + `lib/three.core.js`, MIT): loaded with `import()` only when the 3D view opens.

To update either one, replace the file from npm and update the version in `lib/LICENSES.md`. The only external resource is the Google Fonts stylesheet (Zen Maru Gothic).

To run it, serve the folder over http, for example `python3 -m http.server`. Opening `index.html` directly with `file://` works too, but then the JSON cannot load and the integral features hide themselves (classic `<script src>` files load fine from `file://`).

`TASK.md` is the user's task list. Work through it in order, implement only what it lists, mark finished items `[x]`, and commit after each section. Ask the user before adding any external library.

A bottom tab bar has three parts:

- **学ぶ (learn)** `home()`:
  - Duolingo-style lessons with XP, daily streaks, lives, and spaced-repetition review (今日の復習).
  - One path `pathMap()` through sections 1–9 (`COURSE`). `steps()` lists every node: lessons (`k:"l"`), a unit review after each unit (`rv:<unit>`), a special own-chart lesson after every 5th unit (`my:<unit>`, built from `myQs` filtered by each question's `tp`), and a checkpoint after each section (`cp:<section>`). Their stars also live in `S.done`.
  - `isOpen()` opens everything up to the step after the furthest finished one. Special lessons never block the path. A locked checkpoint can still be taken as a skip-ahead exam.
  - The daily goal card `goalCard()` (`S.goal` 50/100/200, today's XP in `S.dxp`) and `streakNow()` (shows 0 when the streak has lapsed).
  - `practice()` gathers 今日の復習, 弱点の復習 `weakRev()` and ランダム復習 `randRev()`.
  - The first lesson of each unit opens with a reading card from `learn/reads.json` (`RD`, keyed by unit id).
  - Section 8 lessons (`l.ig`) read their cards and questions from the integral course units A1–A5. Their stars are shared with `S.igDone`, and `allQs()` skips those units so review questions are not doubled.
  - Glyph tools: `kigo()` builds glyphs from their parts, `cards()` is flashcards, `glyphQuiz()` is a quiz.
  - The インテグラル理論コース `igHome()`: a 3-question placement quiz, then 5 beginner units or 6 intermediate units.
- **チャート (chart)** `chartV()`:
  - The natal chart: an SVG wheel plus accordions whose content changes with the 初心者/中級/上級 level (`S.lv`).
  - Quadrant tabs (`S.qd`) add an integral-quadrant reading to each placement.
  - A 発達段階で読む accordion and a 3D view `sky3d()`. The 3D view draws with a 2D canvas first, then `build3()` switches to three.js once it loads. If loading fails, the canvas drawing stays.
- **占い (fortune)** `fort(period)`:
  - Personal transits for day, week, month, or year.
  - The 時代 (era) section `era()`, which reads the sky itself for 今日/今週/今月/月齢/季節/今年/10年 (`S.ep`).
  - Synastry `compat()`/`compatR(i)`.
  - Every reading ends with 学びメモ (glossary notes linking to lessons) and a quiz built from that reading.

**Sound and motion:**
- **Sound:** `beep(name)` synthesizes all sounds with Web Audio. The names are `ok`, `ng`, `done`, `bell`, `fail`, and `p0`–`p9` (one pitch per planet). There are no audio files. `navigator.audioSession.type="ambient"` makes sounds respect the iPhone silent switch.
- **Haptics:** `buzz()` gives haptic feedback. It uses `navigator.vibrate`, or on iOS it clicks a hidden `<input type="checkbox" switch>`.
- **Motion:** all motion is CSS. `calm()` (`S.mot===false` or the OS reduced-motion setting) sets `data-calm` on `<html>`, which stops every animation.
- **Settings:** `S.snd` turns sound and haptics on or off.

## Check after changes

- `node tests/smoke.js index.html` runs every screen against a stub DOM for several birth-data cases (time known or unknown, overseas, Japanese DST), at every level and in every era period. It reads `integral/*.json` and `learn/reads.json` from disk. It also plays lessons, the review, and the integral course to the end. It first loads each `js/*.js` as a separate script in `index.html` order (`tests/load.js`), as a browser would. It fails on:
  - a file whose top-level code needs a later file
  - an own file missing from `sw.js` `CORE` or from `latest()`
  - exceptions
  - `undefined`/`NaN`/`{A}` in the output
  - quiz answers missing from their option pool
  - onclick names that collide with browser built-ins (`tests/builtin-names.txt`)
- `node tests/astro.js index.html` compares planet longitudes and latitudes, the node, ASC/MC, and Placidus cusps with Swiss Ephemeris reference values for 1900–2100 (`tests/reference.json`). It loads only `js/astro.js`. Both tests load `lib/astronomy.browser.min.js` with `require`.
- Also open the page at an iPhone-sized width. Headless Chrome needs a window at least 500 px wide.

## PWA and publishing

- `manifest.webmanifest`: all paths are relative (`./`), so the app works under `/StarReading/`.
- `sw.js`:
  - Same-origin files (the page, `css/`, `js/`, `integral/*.json`, `learn/reads.json`, icons) are network-first with a cache fallback.
  - Cross-origin files (fonts) are cache-first.
  - Requests with `cache: "no-store"` pass straight through to the network.
  - `lib/astronomy.browser.min.js` is precached. three.js is cached the first time the 3D view opens.
  - Bump `CACHE` (now `hoshi-v6`) only when the cached file list or the caching logic changes.
- `icons/`: full-bleed PNGs at 180, 192, and 512, with the artwork inside the maskable safe zone.
- The site is published at `https://dronehead39.github.io/StarReading/` from the root of `main` in the public repo `Dronehead39/StarReading`. Pushing to `main` deploys it. Milestones are tagged, for example `v0.2-task1-4`.
- **Updates:**
  - iOS often resumes a home-screen app instead of relaunching it.
  - So `latest()` refetches `./`, `lib/astronomy.browser.min.js`, `css/app.css`, every `js/*.js`, and the five JSON files with `cache: "no-store"` when the page loads and on each `visibilitychange` to visible.
  - If anything changed, the page calls `location.reload()`, but only when `cur` is null (no quiz running) and `editing` is false (the birth-data form or the placement quiz is not open).
- **Install hint:** on iOS outside standalone mode, `home()` shows a one-time "共有ボタン→ホーム画面に追加" card. The `localStorage` key `"hoshi-a2hs"` records that it was shown.
- iOS keeps a home-screen app's `localStorage` separate from Safari's.

## Architecture

**Rendering:**
- `<div id="app">` (`A`) is rebuilt by each screen function through `show(html)`. `show` also runs `G()`, which swaps astro glyph characters for SVG `<use href="#g-…">` icons from the `GSPRITE` sprite, and scrolls to the top.
- Handlers are inline `onclick="fn(...)"`, so screen functions must stay global. Their names must not shadow element properties such as `form`.
- Each tab screen calls `idle(rerenderFn)`. That clears `cur` and `editing` and stores `again`, which settings toggles call to re-render the current screen.

**Lesson data → questions:**
- **Raw tables:** `SG` (signs: `[glyph, name, element, modality, ruler, keyword]`), `PL`, `HS`, `AS` (order ☌⚹□△☍ matches `DEG`/`ORB`/`HK`; minor aspects are in `MINA`), and `TM`.
- **Lessons:** `L` derives the lessons from these tables. Every lesson has a stable `id`. The `my-chart` lesson builds its cards and questions from `myQs` through getters.
- **Course structure:** `COURSE` is a separate table of sections → units → lesson ids, and it decides what is learned in which order. `LX(id)` maps an id to its index in `L`. The smoke test checks that every lesson appears in `COURSE` exactly once.
- **Progress keys:** `S.done` is keyed by lesson id (save format `S.v=2`). `migrate()` converts v1 data, which was keyed by array index, using the old order in `LID1`. Never change an existing lesson id.
- **Question tuple:** `[prompt, bigGlyph, answer, pool, explanation, noWeak]`. `mk()` builds 4 options (the answer plus 3 distinct distractors). Answers are compared as strings, so the answer must be in its pool. The explanation is shown as なぜ？.
- **Runtime questions:** fortune, era, and compatibility questions set `noWeak=1`. `allQs()` = lessons (including `myQs`) + integral course units.
- **Spaced repetition:** `srs(q, ok)` stores `S.srs[key] = {b: box, d: dueDay}` with intervals `SRI` = 1/3/7/14/30/60 days. `dueQs()` (weak items plus items that are due) feeds `review()`.

**Astro engine** (`js/astro.js`, pure functions):
- `plon(k, jd)` gives the tropical longitude of body `k`: 0 Sun, 1 Moon, 2–9 Mercury–Pluto, 10 mean north node. Bodies 0–9 come from astronomy-engine through `pos()`, which returns the apparent position (with aberration and nutation) on the true ecliptic of date. `pos()` memoizes results in `PC`. The mean node uses its own formula.
- `plat(k, jd)` gives the ecliptic latitude, used by the 3D view.
- `angles(jd, lat, lon)` gives ASC, MC, and Placidus cusps, falling back to equal houses near the poles. It is our own code, because astronomy-engine has no houses.
- Accuracy against Swiss Ephemeris (`tests/astro.js`): bodies within about 0.3′ (the Moon about 1′), node, angles, and cusps within about 0.5′.
- Birth dates are limited to 1900–2100 (the form enforces this). Before 1900, time-zone history (Japan has had standard time since 1888) gets unreliable. Era calculations stop at `ERA_END` (2100-12-31).

**Event detection** (end of `js/astro.js`):
- **Core:** `zeros(f, j0, j1, step)` samples a signed angle and narrows each sign change to the minute with `bis`, which wraps `Astronomy.Search`. ±180° wraps are skipped.
- **Built on `zeros`:**
  - `ingr` (sign ingresses) and `stat` (stations)
  - `mutual` (exact sky-to-sky aspects)
  - `lun` (8 lunar phases, from `Astronomy.SearchMoonPhase`) and `seasons` (equinoxes and solstices, from `Astronomy.Seasons`)
  - `ecl` (eclipses, from `Astronomy.SearchGlobalSolarEclipse`/`SearchLunarEclipse`, with the kind shown through `EKN`)
  - `voidOf` (void-of-course Moon)
- **Transits:** `hits()` finds transits to the natal chart.
- **Caching:** results are memoized in `EMC` (per period and birth data) and `SKYM` (shared sky events).
- **Categories:** `cat()` sorts transits into 試練/暁光/落とし穴.

**Charts:**
- `chart(person)` returns `{jd, P, h, known, dst, lon, n}`. `lon` is indexed like `BN`: 0–10 are bodies, 11 is ASC, 12 is MC (11 and 12 exist only when the birth time is known).
- A Japanese birthplace is an index into `PF` (prefecture capitals, UTC+9). Dates in Japan's 1948–51 summer time are shifted by an hour. `p:-1` means custom `lat`/`lon`/`tz`.
- An unknown time uses noon and leaves out houses, ASC, and MC.
- `myChart()` memoizes the chart for `S.me`, keyed by `MKY`.
- `wheel(c, outer, lines)` draws a single wheel, or a bi-wheel when `outer` (`{n, P}`) is given. The bi-wheel is used for synastry and the era sky.

**Integral theory:**
- `IGP` fetches `integral/planet_quadrant.json`, `aspect_quadrant.json`, `planet_stage.json`, and `course.json` into `IG`. `IG` stays null on `file://` or when offline before the first load, and every integral UI checks `IG` first.
- The text lives in the JSON, not in the JS. `aspect_quadrant.json` templates use `{A}`/`{B}`, filled from `planet_quadrant.json` phrases.

**Session state:** `cur` holds the active quiz. `cur.back` is the onclick string that returns to the screen the quiz came from. `cur.i` is the lesson index, with these special values:
- `-1`: mixed challenge
- `-2`: review
- `-3`: chart/fortune quiz (no stars)
- `-4`: integral unit (`cur.unit`, stars go to `S.igDone`)

**Persistence:** `S` is saved to `localStorage` under `"hoshi2"`.
- **Learning fields:** `done`, `xp`, `streak`, `last`, `dxp`, `weak`, `srs`, `igDone`. The daily goal `goal` is a setting.
- **Settings and other fields:**
  - `theme`, `snd`, `mot`, `lv`, `minor`
  - `fp` (fortune period), `ep` (era period)
  - `qd`/`qseen` (quadrant tab and how often each was viewed), `igp` (planet in the stage reading), `igc` (course A/B)
  - `me` (the user's birth data), `people` (compatibility partners)
- Progress reset keeps `me`, `people`, and the settings.
- `weak` and `srs` are keyed by prompt+glyph+answer, so rewording a question orphans its entries.

**Theming:**
- Colors are CSS custom properties on `:root`, with dark mode through `prefers-color-scheme` or `data-theme`. Planet colors are `--pc0`…`--pc9`.
- Wrong answers use the soft `--sf` lavender, not red.
- Glyphs drawn as text (canvas, SVG `<text>`) get `︎` so iOS draws them as text instead of emoji. Strip glyphs with `GRX` before putting labels into SVG `<text>`, because `G()` would otherwise insert nested SVG.
