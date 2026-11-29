# Pyre & Tide — Arena Clash

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/reyanpalevi-design/pyre-tide-arena/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/reyanpalevi-design/pyre-tide-arena/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

A two-player fighting game on one screen, built for the
[make.fun bounty](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200):
four fighters — **Pyra the Ember Fox**, **Nori the Tide Heron**,
**Kai the Stone Boar** and **Mira the Moon Moth** — in a sunset arena
with drifting clouds, fireflies and a distant pagoda.
Pick your fighter on the select screen, then fight: first to 2 rounds
takes the match; a 60-second timer decides a round on health when it
runs out.

## How to play

Serve the `game/` folder with any static server and open `index.html`
in a desktop browser — no build step, no network requests, all art drawn
in code and all sound synthesized with WebAudio:

```sh
node serve.ts
# open http://localhost:8080
```

Enter opens the character select: P1 picks with A / D + F, P2 picks
with ← / → + , (or click a card). Press 1 for two players, 2 to fight
the CPU. P pauses, M mutes, R restarts.

| | P1 | P2 |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S | ↓ |
| Jab (fast, short) | F | , |
| Kick (slower, longer reach) | G | . |
| Sweep (hold block + kick, longest reach) | S + G | ↓ + . |
| Special — fire a bolt (costs 50 meter) | H | / |

## The fight

- **Jab** is fast with short reach; **kick** reaches further but recovers
  slower; **sweep** reaches furthest of all and keeps the foe down longer;
  the **special bolt** crosses the whole arena and costs meter.
- Chain hits inside the combo window to build a **combo** — from 3 hits
  the combo pays bonus damage and the counter shows above the health bar.
- Every fighter has its own speed, reach and damage: Kai hits hardest and
  walks slowest, Mira is fastest and lightest, Nori reaches furthest,
  Pyra is the all-rounder.
- Meter builds when you land hits and when you take them.
- **Block** stops the damage but not the chip, and a blocked hit still
  pushes you back.
- Hits freeze the action (hitstop), throw sparks and damage numbers, and
  shake the screen. A KO plays out in slow motion while the winner
  erupts in embers and raises an arm.

## Screenshots

The four shots in `screenshots/` are real renders of the game's own
code, staged by `game/src/shots.js` from a fixed seed
(`?shot=fight|special|ko|select&seed=7`): mid-fight with a combo
chaining, the special bolt mid-flight, the KO that wins the match,
and the character select screen.
