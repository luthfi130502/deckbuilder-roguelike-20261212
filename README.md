# Lantern of the Drowned Vault

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/luthfi130502/deckbuilder-roguelike-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/luthfi130502/deckbuilder-roguelike-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Bounty: https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600

A roguelike deckbuilder in plain static files — no build step, no network.
You are the Lantern Keeper, descending ten flooded floors to the Vault Warden:
draft cards after every fight, read enemy intents before they land, soak foes
in Brine, rest at dry landings, haggle with the Drowned Peddler, and build a
deck that can survive the dark.

## Play

Serve `game/` with any static server and open `index.html` in desktop Chrome:

```
node serve.ts
```

Then open http://localhost:8080

- Click a card (or press 1–9) to play it on the targeted enemy
- Click an enemy or press Tab to switch target
- Space ends your turn; D views your deck

## Layout

- `game/index.html` — the page
- `game/cards-data.js` — every draftable card and its numbers
- `game/enemies-data.js` — enemies, intents, relics, potions
- `game/creature-art.js` — hand-drawn SVG portraits
- `game/run-engine.js` — run state, the branching map, combat rules
- `game/screens-ui.js` — rendering and input
- `game/sound-synth.js` — WebAudio sound effects, synthesized live
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to the
  output directory and writes `dossier.json`

MIT licensed. All art, names, and sounds are original to this entry.
