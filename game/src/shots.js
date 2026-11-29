// The screenshot scenes behind ?shot=select|fight|super|ko. Each one plays
// the real rules forward from a fresh world for a fixed number of steps,
// steered by the same autopilot brains a CPU opponent uses, so the frame is
// what a short game really looks like and the same seed always gives the
// same frame.
import { PHASE_FIGHT, PHASE_MATCH_END, PHASE_ROUND_END, createBrain } from './world.js';
import { SCREEN_PLAY, SCREEN_SELECT, SCREEN_TITLE } from './render.js';
import { STEP } from './config.js';

const BLANK = { left: false, right: false, jump: false, block: false, jab: false, kick: false, special: false };
function blankPads() {
  return [{ ...BLANK }, { ...BLANK }];
}

function stepWithBrains(world, brain0, brain1, seconds) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const a = brain0(world, 0);
    const b = brain1(world, 1);
    world.step(STEP, [a.pad, b.pad], [a.pressed, b.pressed]);
  }
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * Any other name is the title scene.
 */
export function stageShot(name, world, rng) {
  if (name === 'select') {
    world.resetMatch();
    // P1 is hovering Kai, P2 is hovering Mira: all four fighters on show.
    return { screen: SCREEN_SELECT, sel: { p1: 2, p2: 3, p1Locked: false, p2Locked: false } };
  }
  if (name === 'fight') {
    world.resetMatch();
    // The cover is the parry moment: Nori jabs, Pyra taps block just
    // before it lands — gold aura, PARRY! floater, gold burst, Nori
    // staggered with dizzy stars. The frame is frozen mid-hitstop, so
    // every one of those tells is still on screen when it is captured.
    stepWithBrains(world, createBrain(rng, 0.2), createBrain(rng, 0.2), 1.8);
    const st0 = world.state;
    st0.fighters[0].x = 560;
    st0.fighters[1].x = 640;
    // Drain any hitstop left over from the warm-up fight: a swallowed
    // press would break the scripted parry.
    for (let i = 0; i < 30 && st0.hitstop > 0; i += 1) world.step(STEP, blankPads(), blankPads());
    for (let i = 0; i < 10; i += 1) {
      const pressed1 = { ...BLANK };
      if (i === 0) pressed1.jab = true;
      const pressed0 = { ...BLANK };
      if (i === 2) pressed0.block = true;
      world.step(STEP, [{ ...BLANK, block: i >= 2 }, { ...BLANK }], [pressed0, pressed1]);
    }
    // Clear the FIGHT! banner: the parry is the shot, not the intro.
    st0.banner = { main: '', sub: '', t: 0, dur: 0 };
    return { screen: SCREEN_PLAY };
  }
  if (name === 'super') {
    world.resetMatch();
    const st = world.state;
    // Skip the intro, square the fighters up at range, charge Pyra full.
    stepWithBrains(world, createBrain(rng, 0.2), createBrain(rng, 0.2), 1.8);
    st.fighters[0].x = 380;
    st.fighters[1].x = 920;
    st.fighters[0].meter = 100;
    st.fighters[1].meter = 62;
    st.timer = 52;
    // A full meter fires a SUPER: fire it (retrying through any hitstop)
    // and freeze the big bolt mid-flight.
    for (let i = 0; i < 30 && st.hitstop > 0; i += 1) world.step(STEP, blankPads(), blankPads());
    for (let i = 0; i < 10 && !st.fighters[0].attack; i += 1) {
      world.step(STEP, blankPads(), [{ ...BLANK, special: true }, { ...BLANK }]);
    }
    for (let i = 0; i < 120; i += 1) {
      world.step(STEP, blankPads(), blankPads());
      const p = st.projectiles[0];
      if (p && p.x > 620) break;
      if (!p && i > 40) break;
    }
    // The FIGHT! banner has done its job; clear it so the bolt is the shot.
    st.banner = { main: '', sub: '', t: 0, dur: 0 };
    return { screen: SCREEN_PLAY };
  }
  if (name === 'ko') {
    world.resetMatch();
    const st = world.state;
    // Pyra already holds round 1, so this KO wins the match outright.
    st.wins0 = 1;
    st.fighters[0].wins = 1;
    st.fighters[1].hp = 16;
    const brain0 = createBrain(rng, 1.4);
    const brain1 = createBrain(rng, 0.3);
    for (let t = 0; t < 40; t += STEP) {
      const a = brain0(world, 0);
      const b = brain1(world, 1);
      world.step(STEP, [a.pad, b.pad], [a.pressed, b.pressed]);
      if (st.phase === PHASE_ROUND_END) break;
    }
    // Let the round end play out into the composed victory screen, then
    // capture that: the winner in pose, the score, the match stats and
    // the rematch prompt — the end screen as a scene of its own.
    for (let i = 0; i < 400; i += 1) {
      world.step(STEP, blankPads(), blankPads());
      if (st.phase === PHASE_MATCH_END) break;
    }
    for (let i = 0; i < 24; i += 1) world.step(STEP, blankPads(), blankPads());
    return { screen: SCREEN_PLAY };
  }
  // Title / versus scene: fresh fighters facing off under the logo.
  world.resetMatch();
  return { screen: SCREEN_TITLE };
}
