# Changelog

## v12 (in progress, branch `rebuild-v12`)

### Phase 1: structure (no visual change)
- Split the 4.95 MB single `index.html` into `index.html` (2 KB), `css/game.css`, `js/assets.js`, `js/game.js` and an `assets/` folder of 196 real image/audio/font files.
- Removed the "(Mmhmm Honey)" subtitle from the title card, page title and README.
- Removed dead code: the unused demo money store (`SHOP`, `buy`, `doBuy`, `gemSwap`), 12 never-run duplicate functions, `itemHTML`, `lastBoss`, `cx0`.
- Audio now streams from files instead of decoding inline base64.
- Animation frames for the current outlaw, the next outlaw and the next territory background are preloaded.
- Service worker: art and audio are cache-first (fast relaunch, no re-download), code and HTML stay network-first so updates still arrive. Cache `cg-v12`, `VER` `v12`.
- Added `tests/run_tests.py` (Playwright): file checks, a smoke run at 390x844 / 375x667 / 430x932, and save-compatibility runs on two real save fixtures.
