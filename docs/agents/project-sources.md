# Project sources & publish flow

This site is one static page (`index.html`) plus `shots/`. Project intros describe work that lives in sibling repos.

## Where the source code lives

| Project | Source repo (local) | Live / online |
| --- | --- | --- |
| CCmamaEnglish · AI 外教 | `~/sisiprojects/ccmamaenglish` (gateway + kid H5), `~/sisiprojects/ccmama-cloud` (parent + admin backend), `~/sisiprojects/ccmamaenglish-notes` | https://github.com/liangqianqian666/ccmamaenglish |
| 戳气球 Pop the Balloon! | `~/lxxpopup/baby-balloon-game` | https://liangqianqian666.github.io/baby-balloon-game/ · https://github.com/liangqianqian666/baby-balloon-game |

Source repos are read-only from this site's point of view. Do not `git fetch`, switch branches or modify them.

## Updating a project intro

1. Read the source repo's current architecture/README and recent history (read-only):
   - Balloon: `ARCHITECT.md`, `README.md`, `js/config.js`, `js/levels.js`, `style.css`
   - CCmamaEnglish: repo README / `docs/`
2. If you need to run or capture the app, export a clean snapshot instead of touching the working tree:
   `git -C ~/lxxpopup/baby-balloon-game archive HEAD | tar -x -C /tmp/balloon-view`
3. Edit `index.html` (CSS is inline in `<head>`):
   - Project card: `<a class="card-hit" data-project="<slug>">…`
   - Project modal: `<template id="tpl-<slug>">` with overview, architecture SVG, screenshots, core challenges, links
   - `data-project` slugs and `tpl-<slug>` ids must match (enforced by `tools/check.mjs`)
4. Add or refresh images in `shots/` following `docs/agents/screenshots.md`.
5. Verify: `node tools/check.mjs`, then open the page in a browser at `#project-<slug>` and check desktop + mobile widths.
6. Commit, then push to `origin/main`. GitHub Pages deploys from `main` root automatically; wait ~20–60s and check the live URL.

## Screenshot capture

`node tools/shots.mjs` captures the Pop the Balloon! screenshots from a clean `git archive HEAD` snapshot of the balloon repo and writes them to `shots/` (override with `--source` / `--out`). It drives headless Chrome over raw CDP with no npm dependencies (needs Node ≥ 22 and Chrome installed). See `docs/agents/screenshots.md` for conventions.
