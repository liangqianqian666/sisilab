# Screenshot conventions

Screenshots go in `shots/` and are referenced from `index.html`.

## Sizes

| Device | Viewport | Output size |
| --- | --- | --- |
| Desktop | 1280×800 @1x | 1280×800 (or taller for long admin pages) |
| Mobile | 390×844 @2x | 780×1688 |

PNG width must be 1280 or 780 — `tools/check.mjs` enforces this.

Naming: `shots/<project>-<page>.png` (e.g. `balloon-mobile-game.png`). Project card covers use `shots/cover.png` or `shots/<project>-cover.png`.

## Privacy

Every screenshot must be free of personal information before it enters the repo:

- Mask phone numbers, real names, child names, faces, addresses, private chat text.
- Mask at the image level (solid/blur/pixelate box) or replace the DOM text before capture (e.g. the balloon script swaps the profile name to `Kid` and the child-name subtitle to a generic line).
- Prefer synthetic or neutral backgrounds over real camera frames. If a screenshot uses a simulated camera/background, label it `界面示意` in the caption and keep a visible placeholder for the real capture (`shots/<project>-...-real.png`).
- AI agent conversations / tool output may contain the unmasked originals; never paste them into captions or alt text.

## Capture tooling

`node tools/shots.mjs [--source <dir>] [--out <dir>] [--chrome <path>]`

- Exports the source repo's `HEAD` with `git archive` to a temp dir, serves it with a tiny built-in HTTP server, drives headless Chrome via CDP (Node ≥ 22, no npm deps), and writes PNGs.
- Flags: `--source` defaults to `~/lxxpopup/baby-balloon-game`, `--out` defaults to `shots/`, `--chrome` overrides the browser path.
- All screenshots are static captures of the real UI; audio and network are disabled/stubbed, and target words are chosen for dark-on-cream legibility so alt text can stay generic.
- When adding a new project, add a capture routine in `tools/shots.mjs` following the existing helpers instead of writing a one-off script.
