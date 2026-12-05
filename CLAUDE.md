# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Purpose

友達と使う学習アプリ。まず iPhone で使えることを優先。
(A study app to use with friends. iPhone comes first: check every change in iOS Safari and as a home-screen app before anything else.)

## Overview

`index.html` is a dependency-free Japanese quiz app (星読みレッスン) for learning Western astrology basics: signs, elements, modalities, rulers, planets, houses, aspects, and chart terms. It works like Duolingo: lessons, XP, daily streaks, lives, and weak-point review. All HTML, CSS, and JS live in this one file. There is no build, no package manager, and no tests. To run it, open the file in a browser (`open index.html`). The only external resource is the Google Fonts stylesheet (Zen Maru Gothic).

The app is also a PWA and is published as static files with GitHub Pages:
- `manifest.webmanifest`: app name, icons, standalone display. All paths are relative (`./`) so it works under a `/<repo>/` subpath.
- `sw.js`: the service worker that makes the app work offline. Navigations are network-first, so an updated `index.html` shows up without a cache bump. Everything else, including Google Fonts, is cache-first. Bump `CACHE` only when the icons or the caching logic change.
- `icons/`: PNG icons at 180 (apple-touch-icon), 192, and 512. They are full-bleed because iOS rounds the corners itself, and the artwork stays inside the maskable safe zone.

The site is published at `https://dronehead39.github.io/StarReading/` from the root of the `main` branch of the public repo `Dronehead39/StarReading`. Pushing to `main` deploys it.

**Updates:** users get a new version without any version bump. On a cold launch the page loads network-first with `cache: "no-cache"`, so it is current. iOS often resumes a home-screen app from memory instead of relaunching it. To catch that, `index.html` also fetches `./` with `cache: "no-store"` when it loads and each time `visibilitychange` makes the page visible (the service worker lets `no-store` requests through to the network). If the text has changed and no quiz is running, it calls `location.reload()`. "No quiz is running" means `cur` is null, which `home()` sets.

**Install hint:** on iOS outside standalone mode, `home()` shows a "共有ボタン→ホーム画面に追加" card once. A separate `localStorage` key, `"hoshi-a2hs"`, records that it was shown, so a progress reset does not bring it back.

The service worker is only registered over http(s), not `file://`. iOS keeps a home-screen app's `localStorage` separate from Safari's, so progress does not carry over between them.

## Architecture

**Rendering model:** the body holds only `<div id="app">` (`A` in JS). Each screen function rebuilds the whole UI by assigning a template string to `A.innerHTML`. Event handlers are inline `onclick="fn(...)"` attributes, so screen functions must remain globals. Screens are `home()` → `intro(i)` → `start(i)`/`mix()`/`review()` → `ask()`/`pick(k)` loop → `done()` or `fail()`.

**Data → questions:** the raw tables are `SG` (12 signs: `[glyph, name, element, modality, ruler, keyword]`), `PL` (planets), `HS` (houses), `AS` (aspects), and `TM` (terms). The lesson list `L` derives everything from these with `.map`. Each lesson has `t` (title), `g` (node glyph), `c` (color), `cards` (`[left, right]` rows for the intro screen), and `qs` (questions). A question is a tuple `[prompt, bigGlyph, answer, distractorPool, explanation]`. `mk()` turns it into an object with 4 shuffled options: the answer plus 3 distinct distractors from the pool. Answers are compared as strings, so the answer must appear verbatim in its pool. Options use the large glyph grid layout (`.gl`) when the answer is a single character.

**Session state:** `cur` holds the active quiz (`q` queue, `hp`=5 lives, `ok`, `miss`, `xp`). A wrong answer moves the question to the back of the queue and marks it `m` so it gives no XP later. `cur.i` is the lesson index; `-1` means the mixed challenge and `-2` means review. These sentinels control whether `done()` records stars and whether "retry" or "back to list" buttons appear.

**Persistence:** `S` (`done` stars per lesson index, `xp`, `streak`, `last` date string, `weak`, `theme`) is saved to `localStorage` under the key `"hoshi2"`. `weak` is keyed by `key(q) = prompt+glyph+answer`. Changing a question's text therefore orphans its weak entries, and reordering `L` shifts which lesson the saved `done` stars belong to.

**Theming:** colors are CSS custom properties on `:root`. Dark mode comes from `prefers-color-scheme`, or is forced with `data-theme` on `<html>` (toggled by `theme()`). Lesson colors are passed in through the inline `--c` variable.
