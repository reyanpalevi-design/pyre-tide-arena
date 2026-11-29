// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps (several in a slow frame, none in a fast one), and the
// renderer paints what is there. The game moves between three screens:
// title, play and paused; the world itself carries intro, fight, round-end
// and match-end inside play.
//
// ?seed=N fixes the random pattern. ?shot=title|fight|special|ko (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, ACTION_REMATCH, createInput } from './input.js';
import { PHASE_FIGHT, PHASE_MATCH_END, createBrain, createWorld } from './world.js';
import { createRenderer, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

/** Exposed for play-testing: the live world and a way to force a shot. */
window.__world = world;
window.__seed = seed;

const SOUNDS = {
  punch: () => audio.punch(),
  kick: () => audio.kick(),
  block: () => audio.block(),
  whoosh: () => audio.whoosh(),
  special: () => audio.special(),
  jump: () => audio.jump(),
  bell: () => audio.bell(),
  ko: () => audio.ko(),
  click: () => audio.click(),
};

function playEvents() {
  for (const name of world.takeEvents()) {
    const fn = SOUNDS[name];
    if (fn) fn();
  }
}

function runShot(name) {
  const scene = stageShot(name, world, createRandom(seed));
  const ui = { mode: '2p' };
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, ui);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput();
  const cpuBrain = createBrain(createRandom(seed ^ 0x9e3779b9), 1.0);
  const demoBrain0 = createBrain(createRandom(seed ^ 0x1234567), 0.9);
  const demoBrain1 = createBrain(createRandom(seed ^ 0x7654321), 0.9);
  let screen = SCREEN_TITLE;
  let mode = '2p';
  const ui = { mode };

  function announce(message) {
    status.textContent = message;
  }

  function startMatch() {
    audio.unlock();
    audio.click();
    audio.startMusic();
    world.resetMatch();
    screen = SCREEN_PLAY;
    ui.mode = mode;
    announce('Fight! Pyra versus Nori. First to 2 rounds.');
  }

  function togglePause() {
    if (screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
  }

  canvas.addEventListener('click', () => {
    audio.unlock();
    if (screen === SCREEN_TITLE) startMatch();
  });

  function frame(now) {
    requestAnimationFrame(frame);
    const actions = input.takeActions();
    const modeKey = input.takeModeKey();
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (modeKey === 1 || modeKey === 2) {
      mode = modeKey === 1 ? '2p' : 'cpu';
      ui.mode = mode;
      audio.click();
      announce(mode === 'cpu' ? 'Versus CPU.' : 'Two players.');
    }
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE) startMatch();
      else if (world.state.phase === PHASE_MATCH_END) startMatch();
    }
    if (actions & ACTION_REMATCH && screen === SCREEN_PLAY) startMatch();
    if (actions & ACTION_PAUSE) togglePause();
    if (screen === SCREEN_PAUSED) {
      renderer.draw(world.state, SCREEN_PAUSED, ui);
      return;
    }
    if (screen === SCREEN_TITLE) {
      // Attract mode: the two CPU brains fight behind the menu.
      const a = demoBrain0(world, 0);
      const b = demoBrain1(world, 1);
      world.step(STEP, [a.pad, b.pad], [a.pressed, b.pressed]);
      if (world.state.phase === PHASE_MATCH_END && world.state.phaseT > 3) world.resetMatch();
      playEvents();
      renderer.draw(world.state, SCREEN_TITLE, ui);
      return;
    }
    // SCREEN_PLAY
    const pads = input.pads();
    const pressed = input.takePressed();
    if (mode === 'cpu') {
      const cpu = cpuBrain(world, 1);
      pads[1] = cpu.pad;
      pressed[1] = cpu.pressed;
    }
    const st = world.state;
    if (st.phase === PHASE_FIGHT || st.phase === 'intro' || st.phase === 'roundEnd' || st.phase === 'matchEnd') {
      world.step(STEP, pads, pressed);
    }
    playEvents();
    renderer.draw(st, SCREEN_PLAY, ui);
  }

  announce('Pyre and Tide, Arena Clash. Press Enter or click to start. Player 1 uses A D W S F G H. Player 2 uses the arrow keys, comma, period and slash.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
