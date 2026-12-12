[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Hasanrdp/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Hasanrdp/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

# Verdant Drift

An original roguelike deckbuilder for the [make.fun best roguelike deckbuilder game bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600). The last greenhouse ark is drifting into blight, and Wren, its keeper, fights pest by pest up three decks of glass terraces to take the sun back from the Sun-Thief. Your deck is a seed pouch: sow attacks, skills and powers, spend Sunlight, stack Sap and Blight, and read every foe's telegraphed intent before it strikes.

## The run

- **49 seed-cards** across starter, common, uncommon, rare and curse — every one upgradeable at a sun nook, from Pruning Shears to The Final Harvest.
- **16 pests and 3 act bosses** (the Aphid Matriarch, Blightheart the Rotting Engine, the Sun-Thief), each with an intent pattern of attacks, guards, buffs, hexes and summons.
- **A branching map of rooms** per act — blight patches, elite pests, strange-growth events, sun nooks, pollen markets and seed caches — every route ending at the boss.
- **18 graft relics** that bend the rules (a beehive that stings each turn, a tide clock, a glass bell that pays Sunlight for kills) plus drinkable tonics.
- Statuses that combine into plans: **Sap** (foes take half again), **Blight** (poison ticks), **Wilt**, **Vigor**, **Thorns**, **Regen**, and Bark that fades unless your Glasshouse holds it.
- Synthesized WebAudio sound and a glasshouse pad, painted canvas backdrop, hand-drawn vector foes. No libraries, no network, no build step.

## How to play

- **Click a card**, then a foe if it needs a target. Keys **1–9** play cards, **E** or **Enter** ends the turn, **Esc** cancels targeting.
- Foes show their **intent** above their heads — plan your Bark and your kills around it.
- Win a patch to draft 1 of 3–4 cards; elites and bosses also drop a graft. Spend Pollen at the market, prune weak cards, upgrade at sun nooks.
- Click the deck counter or a tonic in the top bar to inspect your deck or drink mid-battle.

## Run it

Serve the game folder with any static server and open it in a desktop browser:

```sh
node serve.ts        # http://localhost:8080
```

Hand it in the make.fun way (copies `game/` and `screenshots/` out and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are staged from the real game with `?shot=battle|map|reward|boss` (see `shots.json`).

## Layout

- `game/index.html` — page shell; `game/src/style.css` — the glasshouse look
- `game/src/cards.js` — the 49-card library and reward rolls
- `game/src/foes.js` — bestiary, bosses, intent patterns
- `game/src/relics.js` — grafts and tonics
- `game/src/run.js` — seeded run, branching act maps, events
- `game/src/battle.js` — Sunlight, hand, statuses, foe turns
- `game/src/render.js` — backdrop painting and every scene
- `game/src/art.js` — vector foes, keeper and card vignettes
- `game/src/audio.js` — synthesized sound
- `game/src/main.js` — screen flow, input, screenshot staging
- `main.ts` — the hand-in program; `vendor/makefun-game.ts` — the kit library, unchanged

MIT licensed.
