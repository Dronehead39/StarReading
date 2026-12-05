# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Purpose

友達と使う学習アプリ。まず iPhone で使えることを優先。
(A study app to use with friends. iPhone comes first: check every change in iOS Safari and as a home-screen app before anything else.)

## Overview

`index.html` is a dependency-free Japanese app (星読みレッスン) for learning Western astrology. All HTML, CSS, and JS live in this one file. There is no build and no package manager. To run it, open the file in a browser (`open index.html`). The only external resource is the Google Fonts stylesheet (Zen Maru Gothic). A bottom tab bar has three parts:

- **学ぶ (learn)** `home()`: Duolingo-style lessons with XP, daily streaks, lives, and weak-point review, plus a "マイチャートで学ぶ" quiz built from the user's own chart.
- **チャート (chart)** `chartV()`: the user's natal chart, computed from birth date, time, and place. It shows an SVG wheel and an explanation that changes with the 初心者/中級/上級 level (`S.lv`).
- **占い (fortune)** `fort(period)`: transit readings for day, week, month, or year, plus synastry `compat()`/`compatR(i)`. Every reading ends with 学びメモ (glossary notes linking to lessons) and a quiz generated from that reading, so fortune-telling also teaches astrology.

Sound effects are synthesized with Web Audio in `beep()`, so there are no audio files. `navigator.audioSession.type = "ambient"` makes them respect the iPhone silent switch. `S.snd` toggles them.

## Check after changes

`node tests/smoke.js index.html` runs every screen against a stub DOM for several birth-data cases (time known or unknown, overseas, Japanese DST), then plays a quiz to the end. It fails on exceptions, on `undefined`/`NaN` in the output, and on quiz answers missing from their option pool. Also open the page at an iPhone-sized width.

## PWA and publishing

- `manifest.webmanifest`: all paths are relative (`./`), so the app works under `/StarReading/`.
- `sw.js`: navigations are network-first with `cache: "no-cache"`. Everything else is cache-first. Requests with `cache: "no-store"` pass straight through to the network. Bump `CACHE` only when the icons or the caching logic change.
- `icons/`: full-bleed PNGs at 180, 192, and 512, with the artwork inside the maskable safe zone.
- The site is published at `https://dronehead39.github.io/StarReading/` from the root of `main` in the public repo `Dronehead39/StarReading`. Pushing to `main` deploys it.
- **Updates:** iOS often resumes a home-screen app instead of relaunching it. So `index.html` fetches `./` with `cache: "no-store"` when it loads and again on each `visibilitychange` to visible. If the text has changed, it calls `location.reload()`, but only when `cur` is null (no quiz running) and `editing` is false (the birth-data form is not open).
- **Install hint:** on iOS outside standalone mode, `home()` shows a one-time "共有ボタン→ホーム画面に追加" card. The `localStorage` key `"hoshi-a2hs"` records that it was shown.
- iOS keeps a home-screen app's `localStorage` separate from Safari's.

## Architecture

**Rendering:** `<div id="app">` (`A`) is rebuilt by each screen function through `show(html)`, which also scrolls to the top. Handlers are inline `onclick="fn(...)"`, so screen functions must stay global. Each tab screen calls `idle(rerenderFn)`. That clears `cur` and `editing` and stores `again`, which `setLv()` and `tgSnd()` call to re-render the current screen.

**Lesson data → questions:** the raw tables are `SG` (signs: `[glyph, name, element, modality, ruler, keyword]`), `PL`, `HS`, `AS` (order ☌⚹□△☍ matches `DEG`/`ORB`/`HK`), and `TM`. `L` derives the lessons from them. A question is `[prompt, bigGlyph, answer, pool, explanation, noWeak]`. `mk()` builds 4 options (the answer plus 3 distinct distractors), and answers are compared as strings, so the answer must be in its pool. Chart, fortune, and compatibility questions are generated at runtime (`myQs`, `r*().qs`, `compatR`). Fortune questions set `noWeak=1` because they change with the date. `myQs` questions do go into `weak`, and `review()` draws from `allQs()` = lessons + `myQs`.

**Astro engine** (between `/*ASTRO*/` markers, pure functions):
- `plon(k, jd)` gives the tropical longitude of body `k`: 0 Sun, 1 Moon, 2–9 Mercury–Pluto, 10 mean north node. Planets use the JPL approximate Keplerian elements (Table 1, valid 1800–2050) plus precession. The Moon uses Meeus ch. 47 main terms.
- `angles(jd, lat, lon)` gives ASC, MC, and Placidus cusps, falling back to equal houses near the poles.
- Checked against Swiss Ephemeris: planets within about 0.25° (worst for Jupiter and Saturn), the Moon within about 1′, angles and cusps within about 1′. Keep birth dates within 1900–2049 (the form enforces this).

**Charts:** `chart(person)` returns `{P, h, known, dst, lon, n}`. `lon` is indexed like `BN`: 0–10 are bodies, 11 is ASC, 12 is MC (11 and 12 exist only when the birth time is known). A Japanese birthplace is an index into `PF` (prefecture capitals, UTC+9), and dates in Japan's 1948–51 summer time are shifted by an hour. `p:-1` means custom `lat`/`lon`/`tz`. An unknown time uses noon and leaves out houses, ASC, and MC. `myChart()` memoizes the chart for `S.me`.

**Session state:** `cur` holds the active quiz. `cur.i` is the lesson index: `-1` is the mixed challenge, `-2` is review, and `-3` is a chart/fortune quiz (no stars). `cur.back` is the onclick string that returns to the screen the quiz came from.

**Persistence:** `S` is saved to `localStorage` under `"hoshi2"`. Learning fields: `done`, `xp`, `streak`, `last`, `weak`. Other fields: `theme`, `snd`, `lv`, `fp` (last fortune period), `me` (the user's birth data), and `people` (compatibility partners). Progress reset keeps `me`, `people`, and the settings. `weak` is keyed by prompt+glyph+answer, so rewording a question orphans its entries, and reordering `L` shifts the saved stars.

**Theming:** colors are CSS custom properties on `:root`, with dark mode through `prefers-color-scheme` or `data-theme`. Glyphs inside the SVG wheel get `︎` so iOS draws them as text instead of emoji.
