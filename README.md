# roguelike-deckbuilder-20261212

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Huntter12/roguelike-deckbuilder-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Huntter12/roguelike-deckbuilder-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**EMBER & INK — The Furnace Ledger.** An original roguelike deckbuilder in a pottery kiln-city: you are Mira, kiln-keeper, climbing nine branching chambers of runaway clay golems to shut down The First Kiln before it fires the whole city solid. Draw five cards, spend Heat, read the golems' telegraphed intents, coat them in wet Glaze and SET it with fire for bonus damage and Shell — but stoke the Kiln Meter past the red line and it singes you. 26 cards, 10 golem types, elites, rest-forges, a shard shop, strange events, charms and flux vials; every run seeded, death ends it.

**v2 — the second firing.** Deeper chambers fire affixed golems (ARMORED iron bands, SPIKY shard rims that reflect, VOLATILE cores that burst into their friends), the rest-forge can fire a tempered card a second time into a gold-framed MASTERWORK ++, charm pairs wake named synergies (Kiln Breakfast, Merchant's Cousin, Padded Bellows), and The First Kiln cracks open at half HP into a hotter second phase that summons a volatile shardling. The targeting arrow now prices the decision before you click — predicted damage, Glaze Set and LETHAL spelled out — and the kiln-city itself is lit: lantern strings, pennant banners, rooftop silhouettes and firelight on the clay floor.

**v3 — the ledger moon.** Mira now fights from a Ledger Stance: the Glaze page coats deeper (+1 Glaze, +2 Shell), the Fire page hits harder (+2 fire damage) but stokes the Kiln faster, and flipping the page (Q, once per turn) is the decision every turn turns on — coat now or set now, never both at full strength. The kiln-city went dark indigo under one enormous ruled ledger page hung over the rooftops, golems and the First Kiln loom half again as large with gold rim light and a toothed fire-maw, and every foe carries a single name-and-intent header pill instead of a stacked tower of banners.

**v4 — the open ledger.** Every turn the ledger offers one priced Kiln Contract — deal N damage, apply N Glaze, or play N cards before the turn ends. Signing (click the contract page, or press C) is optional and progress only counts while signed: keep it and the ledger pays draw 1, +6 Shell and 8 shards on the spot; break it and the ledger collects 5 HP when the turn ends; leave it unsigned and it costs nothing. The contract page, its progress bar and both prices are drawn over the street, and the targeting ribbon says when a play keeps the contract. The frame was decluttered around it — quieter backdrop, a slim Kiln Meter clear of the intent pills, a hand that no longer overlaps its own text.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080 — mouse + keyboard, plays offline
```

Or hand it in the make.fun way: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
