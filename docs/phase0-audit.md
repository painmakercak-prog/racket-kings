# Cowboy Grinder rebuild: Phase 0 audit

Audited commit `276daaf` (v11, cache `cg-v11`). Date: 2026-11-27.
Nothing in the game was changed in this phase.

Screenshots were taken in desktop Chrome (Linux) with phone viewports at 390x844 and 375x667. That Chrome has no Arial Black or Arial Rounded MT Bold, so headings use a fallback font. Safari WebKit could not be installed here, so safe areas and Safari-only behavior still need a check on your iPhone.

## 1. File weight

`index.html` is 4.95 MB. Almost all of it is base64 assets:

| Part | Size in the HTML |
|---|---|
| Character sprites (hero, outlaws, bosses: 153 images) | 2.29 MB |
| Audio (2 music loops + 5 SFX) | 1.21 MB |
| Backgrounds (6 territories, 900x675) | 0.77 MB |
| Icons and UI images | 0.36 MB |
| Favicon PNG, inlined twice (touch icon + favicon) | 0.14 MB |
| Wood texture, inlined twice, fully overridden by v11 CSS | 0.06 MB |
| Westhorn font | 0.015 MB |
| CSS + markup + game code | about 0.12 MB |

## 2. Where the handoff and the code disagree

The file wins in each case below. None of these were changed.

1. **The hero has no death animation.** `hdeath` and `hero_4` are loaded but never shown. `ANIM.pose('hero',4,…)` is never called. When you lose, the next fight simply starts. Only the outlaw has a death fall (the ghost clone in `FX.die`).
2. **The CSS breathing idle never runs.** `.unit.sheet img{animation:none!important}` turns it off for every unit, and every unit has frame sheets. Idle is only the 2-frame swap every 380ms.
3. **Black matte.** I spot-checked v11 sprites at 3x zoom over white and tan backgrounds and saw no black or white fringe. The handoff note looks like it describes art from before v11.
4. **Range War copy says "Top 3 earn gems".** The code pays ranks 1 through 5 (`[[100,60],[60,40],[30,20],[20,10],[10,5]]`). The end-of-war modal and the posse boss kill message also still say "gems" instead of Diamonds.
5. **Settings shows "Cowboy Grinder v8"**, because `VER='v8'` while the cache name is `cg-v11`. The text is also barely readable (`#7a5a30` on blue).
6. **Westhorn is now only used on the WANTED stamp and the AUTO badge.** v11 `!important` rules override every other place it was set (h3, buttons, stage title, chat tabs, power delta).

## 3. Code audit

### Duplicate functions

Function declarations are hoisted, so the first copy of each pair below never runs. It is not overridden later at runtime; it is dead from the start.

| Function | Dead copy (line in index.html) | Live copy |
|---|---|---|
| `stats` | 290 | 549 (substats-aware) |
| `itemHTML` | 326 | 563 (also unreachable, see below) |
| `gearInfo` | 327 | 564 |
| `forge` | 331 | 573 |
| `equip` | 337 | 615 |
| `sell` | 338 | 711 |
| `useSkill` | 349 | 608 |
| `tick_` | 417 | 591, then wrapped by reassignment at 803 (+5 diamond boss bounty) |
| `float` | 426 | 613 |
| `say` | 478 | 675 |
| `drawStrip` | 495 | 700 |
| `sendChat` | 530 | 699 |

Intentional wrappers that must be kept in order: `modal0`/`modal`, `closeM0`/`closeM`, `toggleMute0`/`toggleMute`, `makeItem0`/`makeItem`, `drawChat0` alias, and the `tick_` reassignment.

### Unreachable code

- `SHOP`, `SHOPI`, `buy`, `doBuy`, `gemSwap`: nothing calls them. This is the old demo money store.
- `itemHTML`: both copies. The only caller is the dead first `forge`.
- `lastBoss` is written and never read. `cx0` is unused.
- Save fields that nothing reads: `S.mute` (audio uses `cg_audio`) and `S.noAds` (only the dead `doBuy` sets it). They must stay in the save, but nothing depends on them.
- Images that are never shown: `coins`, `i_ring`, `icon`, `hero_4`, and `key` (only the dead `SHOPI` uses it).
- CSS that nothing uses: `.lungeR`, `.lungeL`, `.wanted-card`, `.demo`, and `bob`, which `breathe` overrides.

### CSS

- Four stylesheet layers are stacked: the early base, v4 layout, v5 wood/Westhorn, and v11 glossy blue. They contain 84 `!important` rules.
- Typos: `font-posse` should be `font-family` (line 6). `display:trail` is invalid (line 52).
- `theme-color` is brown `#2e2016` in both the HTML and the manifest, while the chrome is blue.
- **Low-contrast headings:** v11 makes `h3` white with a thin outline, and on white cards those headings are hard to read. This affects "Daily Jobs", "Hero Lv…" and "Territories" on Duels, and the Range War title.

### Mafia-era and naming leftovers

- `ADJ` contains Dapper, Velvet, Smooth and Midnight, so the game makes items like "Velvet Duster" and "Dapper Stetson".
- `MPOOL` job text reads "Open {n} crates" and "Claim or hold {n} turf".
- `GCOL` keys are still mafia names. `t.own.replace('The ','')` is left over too.
- The currency called "saddlebag" uses crate art (`crate`), while the Shop's "Bigger Saddlebag" uses an actual saddlebag (`n_case`). The Belt Buckle item uses a pocket watch icon (`i_watch`).

## 4. Bugs (visual)

1. **AI-owned claims have no color (confirmed).** `GCOL[t.own]` is undefined for all four `GN` posses, so 7 of the 9 plots render with an empty `background` and look like unclaimed land. This is an allowed visual fix.
2. **On 375x667 the third skill button overlaps the outlaw's name** (measured). In the boss fight it covers the first letters of "WANTED: Big Mo Dynamo".
3. **On 375x667 the level-up banner overflows the arena.** "Hero Lv 2! Unlocked Quick Draw!" is cut off on both sides.
4. **On 375x667 the WANTED stamp (fixed 220px) covers most of the boss** during the entrance.
5. **The chat sheet opens above an open modal**, for example "New Territory!", and the modal stays open behind it.

## 5. Layout (measured)

| | 390x844 | 375x667 |
|---|---|---|
| Page scroll | none ✓ | none ✓ |
| Top bar | 51px | 51px |
| Arena (`--ah`) | 350px (max) | 217px |
| Hero / outlaw height on screen | about 140-148px ✓ | **about 88px** (target 120-150) |
| Panel | 381px | 341px |
| Nav button | 62x51 | 59x47 |
| Gear tile | 60px | 57px |

Touch targets under 44px: Settings ⚙️ (34x34), chat strip (22px tall), 📜 Stats (72x24), Daily Job claim buttons (70x30), 🎁 Day chip (83x30), Auto toggle (34px tall), Upgrade Smithy (38px), Claims Take/Fortify (24px tall), chat World/Posse tabs and ✕ (32px), chat Send (38px).

The only console errors during the full smoke run came from the chat Space call, which the test blocked on purpose. The game itself threw no JS errors.

## 6. Art

- **Hero (v9 kits):** all frames are 300x210 with the feet on the bottom row ✓. `hlasso_3` is byte-identical to `hlasso_0`, so the lasso kit has no hit frame. The `hpistol_*` frames are the old `hero_*` art moved onto the 300x210 canvas.
- **Outlaws and bosses:** every frame is cropped tight, so each frame has a different canvas, from 81 to 204px wide and 141 to 220px tall (death frames are 111 to 120px tall). CSS gives every frame the same height, which causes three problems:
  - Crouch and hit frames (`_3`) get scaled up: b4_3 by 49%, f9_3 by 26%, e2_3 by 17%. The character visibly grows when hit.
  - Fire frames are wider, so the outlaw shifts sideways on each shot, because `.unit` is anchored to the right.
  - Death frames (120px tall) only work because the death clone is drawn at 45% height.
- **Idle `_1` frames are often off-model,** so the character flickers every 380ms. The Crooked Sheriff (e1) loses his mustache. The hero, e0, e2 and f1 switch to longer hair.
- **Facing:** the Cattle Rustler (e2) and the Card Sharp (e4) fire to the right, away from the hero. The Coyote (e3) faces right in every frame.
- **Icons:** tight crops with mixed aspect ratios (`i_hat` is 160x112), so they look different sizes in tiles. There are stray pixels on `i_pistol` (left edge) and `i_shoes` (bottom). At 30px, `n_fam` (three heads) turns muddy, and `n_city`, a treasure chest, does not read as "Claims".
- **Backgrounds:** six 900x675 territory scenes in a consistent style.

## 7. Save fixture

`tests/fixtures/save_v3_midgame.json` was captured from a real session: a fresh save, the Daily Envelope claimed, 23 saddlebags opened (upgrades equipped, the rest sold), and about 20 seconds of auto-duels. It is at stage 20 (Big Mo Dynamo's trail), hero Lv 4, `v:3`, `v6:1`, with all 6 slots equipped, Common through Rare, with substats on the Uncommon and Rare pieces. Posse membership and chat were cleared afterward so it is a no-posse baseline.

## 8. Not verified

- **HF chat Space** (`kacarroll89-cowboy-grinder-chat`). This sandbox's network blocks it, and the web-fetch check needed your approval. The Space repo exists (Docker, last updated Oct 29). The game already falls back safely: `aiReply` times out after 12s and returns null, and the built-in reply is posted instead, so sending a message never breaks.
- iPhone safe areas, Safari audio unlock, and real fonts. These need a check on your phone.
