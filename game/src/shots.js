// The screenshot scenes behind ?shot=title|fight|special|ko. Each one plays
// the real rules forward from a fresh world for a fixed number of steps,
// steered by the same autopilot brains a CPU opponent uses, so the frame is
// what a short game really looks like and the same seed always gives the
// same frame.
import { PHASE_FIGHT, PHASE_MATCH_END, PHASE_ROUND_END, createBrain } from './world.js';
import { SCREEN_PLAY, SCREEN_TITLE } from './render.js';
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
  if (name === 'fight') {
    world.resetMatch();
    const brain0 = createBrain(rng, 1.1);
    const brain1 = createBrain(rng, 1.0);
    // Fight until both fighters have taken damage, then a little further
    // so a hit spark is still in the air.
    for (let t = 0; t < 25; t += STEP) {
      const a = brain0(world, 0);
      const b = brain1(world, 1);
      world.step(STEP, [a.pad, b.pad], [a.pressed, b.pressed]);
      const st = world.state;
      if (st.phase === PHASE_FIGHT && st.fighters[0].hp < 96 && st.fighters[1].hp < 96 && t > 5) break;
    }
    // Settle the frame: keep playing until neither fighter is flashing
    // from a hit, so the cover shows both fighters in their true colours.
    for (let i = 0; i < 40; i += 1) {
      const st = world.state;
      if (st.fighters[0].flash <= 0 && st.fighters[1].flash <= 0 && st.hitstop <= 0) break;
      const a = brain0(world, 0);
      const b = brain1(world, 1);
      world.step(STEP, [a.pad, b.pad], [a.pressed, b.pressed]);
    }
    return { screen: SCREEN_PLAY };
  }
  if (name === 'special') {
    world.resetMatch();
    const st = world.state;
    // Skip the intro, square the fighters up at range, charge Pyra.
    stepWithBrains(world, createBrain(rng, 0.2), createBrain(rng, 0.2), 1.8);
    st.fighters[0].x = 380;
    st.fighters[1].x = 920;
    st.fighters[0].meter = 100;
    st.fighters[1].meter = 62;
    st.timer = 52;
    // Fire Pyra's special and freeze the bolt mid-flight.
    world.step(STEP, blankPads(), [{ ...BLANK, special: true }, { ...BLANK }]);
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
      if (st.phase === PHASE_MATCH_END || st.phase === PHASE_ROUND_END) break;
    }
    // Let the KO banner and the winner's pose settle for a beat.
    for (let i = 0; i < 36; i += 1) world.step(STEP, blankPads(), blankPads());
    return { screen: SCREEN_PLAY };
  }
  // Title / versus scene: fresh fighters facing off under the logo.
  world.resetMatch();
  return { screen: SCREEN_TITLE };
}
