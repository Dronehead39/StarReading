# Architecture details

Details moved out of `CLAUDE.md`. Read the section you need before changing that area. The Japanese version is `docs/architecture.ja.md`.

## Screens

A bottom tab bar has three parts.

**学ぶ (learn)** `home()`:
- Duolingo-style lessons with XP, daily streaks, lives, and spaced-repetition review (今日の復習).
- One path `pathMap()` through sections 1–9 (`COURSE`). `steps()` lists every node:
  - lessons (`k:"l"`)
  - a unit review after each unit (`rv:<unit>`)
  - a special own-chart lesson after every 5th unit (`my:<unit>`, built from `myQs` filtered by each question's `tp`)
  - a checkpoint after each section (`cp:<section>`)
  Their stars also live in `S.done`. Node settings (questions, lives) are in `NODE`.
- `isOpen()` opens everything up to the step after the furthest finished one. Special lessons never block the path. A locked checkpoint can still be taken as a skip-ahead exam.
- The top card `moonCard()` shows today's moon (shape, age, sign, next new and full moon) from `moonNow()`, recomputed every 10 minutes; `moonGo()` opens the 月齢 era view, or the moon-phase lesson without birth data.
- XP is never shown (`S.xp`/`S.dxp` are still kept). Progress is shown as あなたの星空 `starSky()`/`skyCard()`/`skySvg()`: one star per finished lesson, a constellation line when a unit is finished, one sky area per section. The header shows the lit-star count `litN()`.
- The daily goal card `goalCard()` (`S.goal` 50/100/200, today's XP in `S.dxp`) and `streakNow()` (shows 0 when the streak has lapsed).
- `practice()` gathers 今日の復習, 弱点の復習 `weakRev()` and ランダム復習 `randRev()`.
- The first lesson of each unit opens with a reading card from `learn/reads.json` (`RD`, keyed by unit id; `readFor(id)`).
- Section 8 lessons (`l.ig`) read their cards and questions from the integral course units A1–A5 through getters. Their stars are shared with `S.igDone`, and `allQs()` skips those units so review questions are not doubled.
- Glyph tools: `kigo()` builds glyphs from their parts, `cards()` is flashcards (あとでもう一回 / OK), `glyphQuiz()` is a quiz. `tgChk(k)` marks a card in `S.chk` (kept by progress reset); `chkList()` lists marked cards and `chkRev()` runs flashcards with only those.
- The インテグラル理論コース `igHome()`: a 3-question placement quiz, then 5 beginner units or 6 intermediate units.

**ホロスコープ (chart)** `chartV()`:
- The natal chart: an SVG wheel plus accordions whose content changes with the 初心者/中級/上級 level (`S.lv`).
- Quadrant tabs (`S.qd`) add an integral-quadrant reading to each placement.
- A 発達段階で読む accordion and a 3D view `sky3d()`. The 3D view draws with a 2D canvas first, then `build3()` switches to three.js once it loads. If loading fails, the canvas drawing stays. If WebGL fails or its context is lost (iOS does this under memory pressure), `lost3()` swaps back to the canvas for the rest of the session. three.js is imported through `new URL(..., document.baseURI)`, because a relative `import()` in `js/sky3d.js` would resolve against `js/`. The view is labeled ベータ for v1.0.

**占い (fortune)** `fort(period)`:
- Personal transits for day, week, month, or year.
- The 時代 (era) section `era()`, which reads the sky itself for 今日/今週/今月/月齢/季節/今年/10年 (`S.ep`).
- Synastry `compat()`/`compatR(i)`.
- Every reading ends with 学びメモ (glossary notes linking to lessons) and a quiz built from that reading.

**Other screens:** `about()` (version `APP_VER`, disclaimer, `CREDITS` with the MIT text and `fonts/OFL.txt`, contact `APP_CONTACT`) and `privacy()` (text `PRIV` in `js/data.js`, the same as `docs/privacy.html`; the smoke test compares them). Both open from the settings panel and the bottom of the 学ぶ tab. `wipe()` deletes all local data after a second tap.

**Sound and motion:**
- **Sound:** `beep(name)` synthesizes all sounds with Web Audio. The names are `ok`, `ng`, `done`, `bell`, `fail`, and `p0`–`p9` (one pitch per planet). There are no audio files. `navigator.audioSession.type="ambient"` makes sounds respect the iPhone silent switch.
- **Haptics:** every vibration goes through `haptic(kind)` with kind `tap`/`success`/`error`/`complete`. It uses the Capacitor Haptics plugin in the native app (`capH()`), otherwise `navigator.vibrate`, or on iOS it clicks a hidden `<input type="checkbox" switch>`.
- **Motion:** all motion is CSS. The effect strength `S.fx` is 0 しずか / 1 ふつう / 2 はなやか (default 2; `migrate()` turns an old `mot:false` into 0). `calm()` (`S.fx===0` or the OS reduced-motion setting) sets `data-calm` on `<html>`, which stops every animation; `fxLv()` also sets `data-fx`. Effects: `sparkle(el, streak)` (more stars with a streak of correct answers), `celebrate()` (shooting stars and confetti after a lesson), `aurora()` (unit or section finished, tap to skip), the card flip glow, background meteors, and the feather on 幸運の羽 items. `fxAdd()` caps the particles on screen.
- **Settings panel:** the fixed gear `#gear` (made by `setupGear()` at startup) opens `#setp` from any screen, even mid-quiz. Its toggles (`setSnd`, `setVib`, `setFx`, `setTheme`) only re-render the panel (`setPanel()`), never the screen. `S.theme` is "" (auto, follows the OS), "light" or "dark".
- **Settings:** `S.snd` turns sound on or off and `S.vib` haptics (`migrate()` copies an old `snd:false` into `vib`). `vibKind()` says which haptics method the device has; `vibTest()` vibrates and explains why it may not. Android distinguishes kinds by pattern (`VIBP`), iPhone by the number of clicks (`IOSN`).

## Rendering

- `<div id="app">` (`A`) is rebuilt by each screen function through `show(html)`. `show` also runs `G()`, which swaps astro glyph characters for SVG `<use href="#g-…">` icons from the `GSPRITE` sprite, and scrolls to the top.
- Handlers are inline `onclick="fn(...)"`, so screen functions must stay global.
- Each tab screen calls `idle(rerenderFn)`. That clears `cur` and `editing` and stores `again`, which settings toggles call to re-render the current screen.

## Lesson data → questions

- **Raw tables:** `SG` (signs: `[glyph, name, element, modality, ruler, keyword]`), `PL`, `HS`, `AS` (order ☌⚹□△☍ matches `DEG`/`ORB`/`HK`; minor aspects are in `MINA`), and `TM`.
- **Lessons:** `L` derives the lessons from these tables. Every lesson has a stable `id`. The `my-chart` lesson builds its cards and questions from `myQs` through getters.
- **Course structure:** `COURSE` is a separate table of sections → units → lesson ids, and it decides what is learned in which order. `LX(id)` maps an id to its index in `L`. The smoke test checks that every lesson appears in `COURSE` exactly once.
- **Progress keys:** `S.done` is keyed by lesson id (save format `S.v=2`). `migrate()` converts v1 data, which was keyed by array index, using the old order in `LID1`.
- **Question tuple:** `[prompt, bigGlyph, answer, pool, explanation, noWeak]`. `mk()` builds 4 options (the answer plus 3 distinct distractors). Answers are compared as strings. The explanation is shown as なぜ？.
- **Runtime questions:** fortune, era, and compatibility questions set `noWeak=1`. `allQs()` = lessons (including `myQs`) + integral course units not linked to a lesson.
- **Rewording questions:** add `[old, new]` to `RENAME` in `js/common.js`. `renameKeys()` rewrites `S.weak`/`S.srs` keys once (`S.rn` counts the pairs already applied), so the records follow the new wording.
- **Spaced repetition:** `srs(q, ok)` stores `S.srs[key] = {b: box, d: dueDay}` with intervals `SRI` = 1/3/7/14/30/60 days. `dueQs()` (weak items plus items that are due) feeds `review()`.

## Paraphrases

`PHR` in `js/data.js` holds 4–7 wordings per meaning (aspect groups, transit readings, synastry). `phr(kind, seed, vars)` picks one from a hash of the placement, skipping wordings already used on the current screen (`PU`, reset by `idle()`), so a screen never repeats a phrase while another is unused, and the same chart always gets the same text. The era view caches its data, so `era()` re-picks the wordings for the items it shows. The smoke test fails a screen that repeats a wording while another is unused.

## Session state

`cur` holds the active quiz, started by `run(qs, i, color, n, back)`. `cur.back` is the onclick string that returns to the screen the quiz came from. `cur.i` is the lesson index, with these special values:
- `-1`: ランダム復習 (practice)
- `-2`: review (今日の復習, 弱点の復習)
- `-3`: chart/fortune/compatibility quiz (no stars)
- `-4`: integral unit (`cur.unit`, stars go to `S.igDone`)
- `-5`/`-6`/`-7`: unit review / checkpoint / special lesson (`cur.node` holds the step id)

## Astro engine (`js/astro.js`, pure functions)

- `plon(k, jd)` gives the tropical longitude of body `k`: 0 Sun, 1 Moon, 2–9 Mercury–Pluto, 10 mean north node. Bodies 0–9 come from astronomy-engine through `pos()`, which returns the apparent position (with aberration and nutation) on the true ecliptic of date. `pos()` memoizes results in `PC`. The mean node uses its own formula.
- `plat(k, jd)` gives the ecliptic latitude, used by the 3D view.
- `angles(jd, lat, lon)` gives ASC, MC, and Placidus cusps, falling back to equal houses near the poles. It is our own code, because astronomy-engine has no houses.
- Accuracy against Swiss Ephemeris (`tests/astro.js`): bodies within about 0.3′ (the Moon about 1′), node, angles, and cusps within about 0.5′.
- Birth dates are limited to 1900–2100 (the form enforces this). Before 1900, time-zone history (Japan has had standard time since 1888) gets unreliable. Era calculations stop at `ERA_END` (2100-12-31).

## Event detection (end of `js/astro.js`)

- **Core:** `zeros(f, j0, j1, step)` samples a signed angle and narrows each sign change to the minute with `bis`, which wraps `Astronomy.Search`. ±180° wraps are skipped.
- **Built on `zeros`:**
  - `ingr` (sign ingresses) and `stat` (stations)
  - `mutual` (exact sky-to-sky aspects)
  - `lun` (8 lunar phases, from `Astronomy.SearchMoonPhase`) and `seasons` (equinoxes and solstices, from `Astronomy.Seasons`)
  - `ecl` (eclipses, from `Astronomy.SearchGlobalSolarEclipse`/`SearchLunarEclipse`, with the kind shown through `EKN`)
  - `voidOf` (void-of-course Moon)
- **Transits:** `hits()` (in `js/fortune.js`) finds transits to the natal chart.
- **Caching:** results are memoized in `EMC` (per period and birth data) and `SKYM` (shared sky events).
- **Categories:** `cat()` sorts transits into 試練/幸運の羽/落とし穴.

## Charts

- `chart(person)` returns `{jd, P, h, known, dst, lon, n}`. `lon` is indexed like `BN`: 0–10 are bodies, 11 is ASC, 12 is MC (11 and 12 exist only when the birth time is known).
- A Japanese birthplace is an index into `PF` (prefecture capitals, UTC+9). Dates in Japan's 1948–51 summer time are shifted by an hour. `p:-1` means custom `lat`/`lon`/`tz`.
- An unknown time uses noon and leaves out houses, ASC, and MC.
- `myChart()` memoizes the chart for `S.me`, keyed by `MKY`.
- `wheel(c, outer, lines)` draws a single wheel, or a bi-wheel when `outer` (`{n, P}`) is given. The bi-wheel is used for synastry and the era sky.

## Integral theory

- `IGP` fetches `integral/planet_quadrant.json`, `aspect_quadrant.json`, `planet_stage.json`, and `course.json` into `IG`. `IG` stays null on `file://` or when offline before the first load, and every integral UI checks `IG` first.
- The text lives in the JSON, not in the JS. `aspect_quadrant.json` templates use `{A}`/`{B}`, filled from `planet_quadrant.json` phrases.

## Persistence

`S` is saved to `localStorage` under `"hoshi2"`.
- **Learning fields:** `done`, `xp`, `streak`, `last`, `dxp`, `weak`, `srs`, `igDone`. The daily goal `goal` is a setting.
- **Settings and other fields:**
  - `theme`, `snd`, `vib`, `mot`, `lv`, `minor`, `goal`
  - `fp` (fortune period), `ep` (era period)
  - `qd`/`qseen` (quadrant tab and how often each was viewed), `igp` (planet in the stage reading), `igc` (course A/B)
  - `me` (the user's birth data), `people` (compatibility partners), `chk` (checked glyph cards)
- Progress reset keeps `me`, `people`, and the settings.
- iOS keeps a home-screen app's `localStorage` separate from Safari's.

## Theming

- Colors are CSS custom properties on `:root` in `css/app.css`, with dark mode through `prefers-color-scheme` or `data-theme`. Planet colors are `--pc0`…`--pc9`.
- Wrong answers use the soft `--sf` lavender, not red.

## PWA and updates

- `manifest.webmanifest`: all paths are relative (`./`), so the app works under `/StarReading/`.
- `sw.js`:
  - Same-origin files (the page, `css/`, `js/`, `integral/*.json`, `learn/reads.json`, icons) are network-first with a cache fallback.
  - The fonts in `fonts/` are precached. Nothing is loaded from other origins.
  - Requests with `cache: "no-store"` pass straight through to the network.
  - `lib/astronomy.browser.min.js` is precached. three.js is cached the first time the 3D view opens.
- `icons/`: full-bleed PNGs at 180, 192, and 512, with the artwork inside the maskable safe zone.
- **Updates:** iOS often resumes a home-screen app instead of relaunching it. So `latest()` refetches `./`, `lib/astronomy.browser.min.js`, `css/app.css`, every `js/*.js`, and the five JSON files with `cache: "no-store"` when the page loads and on each `visibilitychange` to visible. If anything changed, the page calls `location.reload()`, but only when `cur` is null (no quiz running) and `editing` is false (the birth-data form or the placement quiz is not open).
- **Native app:** `isNative()` is true inside the Capacitor app. There the install hint, the service worker and the `latest()` reload are all skipped (updates come from the App Store).
- **Install hint:** on iOS outside standalone mode, `home()` shows a one-time "共有ボタン→ホーム画面に追加" card. The `localStorage` key `"hoshi-a2hs"` records that it was shown.

## Tests in detail

`node tests/smoke.js index.html` runs every screen against a stub DOM for several birth-data cases (time known or unknown, overseas, Japanese DST), at every level and in every era period. It reads `integral/*.json` and `learn/reads.json` from disk, and plays lessons, the review, and the integral course to the end. It first loads each `js/*.js` as a separate script in `index.html` order (`tests/load.js`), as a browser would. It fails on:
- a file whose top-level code needs a later file
- an own file missing from `sw.js` `CORE` or from `latest()`
- exceptions
- `undefined`/`NaN`/`{A}` in the output
- quiz answers missing from their option pool
- onclick names that collide with browser built-ins (`tests/builtin-names.txt`)

`node tests/astro.js index.html` loads only `js/astro.js` and compares planet longitudes and latitudes, the node, ASC/MC, and Placidus cusps with Swiss Ephemeris reference values for 1900–2100 (`tests/reference.json`). Both tests load `lib/astronomy.browser.min.js` with `require`.
