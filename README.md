# Cowboy Grinder

A Wild West idle RPG: open saddlebags for gear, auto-duel outlaws across 6 frontier territories, hunt WANTED bounties, ride with a posse, and hold claims.

Play: https://painmakercak-prog.github.io/racket-kings/

AI players in-game are simulated and tagged AI. The Shop uses in-game Diamonds only (no real payments).

## Layout

- `index.html` markup, `css/game.css` styles, `js/assets.js` asset paths, `js/game.js` game code
- `assets/img`, `assets/audio`, `assets/fonts`, `assets/icons` (asset map in `docs/asset-map.md`)
- `sw.js` offline cache. Regenerate after adding/removing files: `python3 tools/gen_sw.py cg-vNN` (keep `VER` in `js/game.js` matching)
- Save key: `localStorage.racketkings` (do not rename). Audio flags: `cg_audio`.

## Tests

```
pip install playwright && playwright install chromium
python3 tests/run_tests.py          # add --shots to save phone screenshots to tests/out/
```

Fixtures in `tests/fixtures/` are real saves; the suite checks they still load and re-save.

