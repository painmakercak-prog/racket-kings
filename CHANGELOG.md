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

### Phases 2-4: visual system, iPhone layout, screens
- One stylesheet (`css/game.css`) replaces the four stacked v4/v5/v6/v11 layers. Colors, fonts, sizes and rarity colors are tokens at the top, so a palette change is one edit.
- Direction: the v11 glossy blue-and-gold kept and made consistent. Content sits on cream "parchment" cards with dark ink text, so headings are readable again.
- Bundled fonts so the iPhone shows exactly the designed type: Lilita One (headings, buttons, numbers) and Fredoka (body), both SIL OFL 1.1. Westhorn stays for the territory title, the WANTED poster and the title card. Credits updated.
- Arena: taller on small phones (fighters about 120px on an iPhone SE instead of 88px), names and health bars sit under the fighters and above the skill row (no more overlap), ground shadows under both fighters, a soft vignette, the territory name as a Westhorn title with Trail and BOSS chips, and boss names show a red WANTED tag.
- Hero level and XP moved onto the avatar badge in the top bar. Settings button is a crisp gear icon at 44px.
- Touch targets raised to 40-44px (Settings, chat strip, Stats, Daily Job claims, Claims Take/Fortify, chat tabs) or given a larger invisible tap area.
- Level-up banner wraps instead of running off the screen; WANTED poster scales down on small phones; full saddlebags show a FULL tag.
- Claims map: rival posses now show their colors (blue Dalton Posse, iron Ironhorse Riders, green Lucky Seven Gang, red Red Mesa Outlaws); your claims are gold.
- Copy: daily jobs say "Open 20 saddlebags", "Take or hold 1 claim", "Use 8 skills", "Win 30 duels" (existing saves get the new wording). New gear names use western adjectives (Dusty, Rawhide, Silver, Rattlesnake...). The watch item is a Pocket Watch. Range War says Top 5 earn Diamonds. "gems" now reads as Diamonds.
- Power change in the compare popup and reroll shows ▲/▼, not just green/red.
- Settings lists Music and Sound FX side by side, then auto options, Credits, Close, and shows the version (v12).
- `theme-color` is navy, and `prefers-reduced-motion` turns off idle breathing, legendary shine and pulsing.

### Phase 5: sprites, icons, effects
- Sharper art: every character, background and icon upscaled 2x with Real-ESRGAN's cartoon model, matching the iPhone's 3x screen. Edges are clean with no dark halos.
- Outlaws and bosses no longer grow when hit or slide when they shoot: all frames share one canvas with the feet on the same line.
- The Cattle Rustler and Card Sharp now shoot at you, and the Coyote faces you.
- No more idle flicker (the second idle frame was off-model, for example the Crooked Sheriff losing his mustache). Every fighter breathes smoothly instead.
- The hero now has a knockdown: when you lose a duel your hero falls in place and gets back up for the next fight. Fight timing is unchanged.
- Outlaw death poses drop in place where the outlaw stood.
- Gear looks (recolors, badge, feather, spurs, glove glow) render at the new resolution. Removed a dual-pistol glow that floated in empty air.
- Icons are square and evenly sized in tiles, and stray specks are gone. The saddlebag counter shows a saddlebag instead of a crate.
- Crisp 180/192/512 app icons; the manifest uses navy colors.
- Screen shake is off when the iPhone's Reduce Motion is on.

### Phases 6-7: polish and ship
- Verified that no gameplay numbers changed. Every numeric constant in the live v11 game code was compared with v12; the only differences are in display code (frame preloading, 2x hero rendering) and the removed dead code.
- Tests (`python3 tests/run_tests.py`): file and cache checks; a smoke run at 390x844, 375x667, 430x932 and 390x664 (iPhone 14 in Safari with toolbars); two real-save compatibility runs; an offline reload served entirely by the service worker; and a 60-second auto-play run with zero console errors.
- Version v12: `VER='v12'`, service worker cache `cg-v12`. Players on v11 pick up v12 on their next launch. Saves (`racketkings`) and audio settings (`cg_audio`) carry over unchanged.
- Rollback: the v11 build is tagged `v11`. Reverting the merge commit on `main` restores it, and saves still load because the save format did not change.

### Known gaps
- Safari/WebKit could not be installed in the build sandbox. Layout, fonts and audio unlock were tested in Chromium with iPhone viewports, so check them on a real iPhone.
- The lasso kit still has no separate hit frame in the source art (`hlasso_3` is the same image as `hlasso_0`); the recoil animation covers it.
- The AI chat Space (`kacarroll89-cowboy-grinder-chat`) was not reachable from the sandbox. Chat already falls back to built-in replies if it is down.
