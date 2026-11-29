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
| Block / Parry (tap block just before a hit lands) | S | ↓ |
| Jab (fast, short) | F | , |
| Kick (slower, longer reach) | G | . |
| Sweep (hold block + kick, longest reach) | S + G | ↓ + . |
| Special — fire your bolt (costs 50 meter) | H | / |
| SUPER — a full meter fires a bigger, faster bolt | H at 100 meter | / at 100 meter |

## The fight

- **Jab** is fast with short reach; **kick** reaches further but recovers
  slower; **sweep** reaches furthest of all and keeps the foe down longer.
- **Parry**: tap block just before a hit lands and the hit is turned —
  no damage, no chip, the attacker stands staggered with dizzy stars
  while you gain meter. A parry is the biggest read in the game.
- **Whiff-punish**: a jab, kick or sweep that hits nothing recovers
  slower, so a sharp foe punishes it.
- Every fighter fires **its own bolt** — Pyra's flame is fast, Nori's
  tide is wide, Kai's quake hits hardest, Mira's lunar is fastest —
  and a **full meter fires a SUPER**: bigger, faster, 20 damage.
- Chain hits inside the combo window to build a **combo** — from 3 hits
  the combo pays bonus damage and the counter shows above the health bar.
- Every fighter has its own speed, reach and damage: Kai hits hardest and
  walks slowest, Mira is fastest and lightest, Nori reaches furthest,
  Pyra is the all-rounder.
- Meter builds when you land hits and when you take them, and a parry
  pays 20 meter on top.
- **Block** stops the damage but not the chip, and a blocked hit still
  pushes you back.
- Hits freeze the action (hitstop), throw sparks and damage numbers, and
  shake the screen. A KO plays out in slow motion while the winner
  erupts in embers and raises an arm, and the match ends on a victory
  screen with the full match stats: damage, best combo, parries.

## Screenshots

The four shots in `screenshots/` are real renders of the game's own
code, staged by `game/src/shots.js` from a fixed seed
(`?shot=fight|super|ko|select&seed=7`): the parry moment frozen
mid-hitstop, the SUPER bolt mid-flight, the victory screen with the
match stats, and the character select screen.
