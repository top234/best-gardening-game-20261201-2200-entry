# Sunpetal Garden

[![Sunpetal Garden](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/top234/best-gardening-game-20261201-2200-entry/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/top234/best-gardening-game-20261201-2200-entry/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A cozy gardening game built for the make.fun competition
**best-gardening-game-20261201-2200**. Till 15 garden beds, plant five
original crops — Sunberry, Starcarrot, Cloudbean, Moonmelon and Ember
Pepper — water them with your can, and harvest through four seasons.
Soil moisture carries between days, rain waters every bed for free, and
each crop has a favourite season that doubles its growth. Reach 150 coins
to win the season.

## How to play

- **Mouse:** click a tool, then click a bed. Click a seed row to select it,
  click its Buy button to buy more seeds, click the Well to refill the can.
- **Keys:** `1–4` tools, `5–9` seeds, `Space` end the day, `M` mute.
- **Goal:** gather 150 coins. Harvests sell automatically.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no
network requests — every picture is drawn on the canvas and every sound is
synthesized with WebAudio.

## Layout

- `game/index.html` — the page, canvas only.
- `game/src/config.js` — crops, seasons, prices, layout.
- `game/src/world.js` — state: beds, soil, day, season, coins, inventories.
- `game/src/crops.js` — till / plant / water / harvest / end of day.
- `game/src/render.js` — draws beds, crops at four stages, HUD, calendar.
- `game/src/input.js` — mouse + keyboard.
- `game/src/audio.js` — WebAudio synth sounds.
- `game/src/shots.js` — deterministic screenshot scenes.
- `game/src/random.js` — seeded RNG.
- `game/src/main.js` — boot + game loop.
- `main.ts` — hands game/ + screenshots/ to `/output` with a dossier.
- `serve.ts` — tiny static server for local play.

Screenshots in `screenshots/` are real renders of the game's own code
(`?shot=garden|planting|harvest|autumn&seed=1`).
