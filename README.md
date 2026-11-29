# Pyre & Tide — Arena Clash

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/reyanpalevi-design/pyre-tide-arena/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/reyanpalevi-design/pyre-tide-arena/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

A two-player fighting game on one screen, built for the
[make.fun bounty](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200):
**Pyra the Ember Fox** vs **Nori the Tide Heron** in a sunset arena.
First to 2 rounds takes the match; a 60-second timer decides a round on
health when it runs out.

## How to play

Serve the `game/` folder with any static server and open `index.html`
in a desktop browser — no build step, no network requests, all art drawn
in code and all sound synthesized with WebAudio:

```sh
node serve.ts
# open http://localhost:8080
```

| | P1 — Pyra | P2 — Nori |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S | ↓ |
| Jab (fast, short) | F | , |
| Kick (slower, longer reach) | G | . |
| Special — fire a bolt (costs 50 meter) | H | / |

Enter starts, P pauses, M mutes, R restarts. Press 1 for two players,
2 to fight the CPU. Click also starts.

## The fight

- **Jab** is fast with short reach; **kick** reaches further but recovers
  slower; the **special bolt** crosses the whole arena and costs meter.
- Meter builds when you land hits and when you take them.
- **Block** stops the damage but not the chip, and a blocked hit still
  pushes you back.
- Hits freeze the action for a frame (hitstop), throw sparks and damage
  numbers, and shake the screen. A KO ends the round in slow, heavy style.

## Screenshots

The four shots in `screenshots/` are real renders of the game's own
code, staged by `game/src/shots.js` from a fixed seed
(`?shot=fight|special|ko|title&seed=7`): mid-fight, the special bolt
mid-flight, the KO that wins the match, and the title screen.
