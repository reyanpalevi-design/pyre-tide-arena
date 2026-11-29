// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps (several in a slow frame, none in a fast one), and the
// renderer paints what is there. The game moves between three screens:
// title, play and paused; the world itself carries intro, fight, round-end
// and match-end inside play.
//
// ?seed=N fixes the random pattern. ?shot=select|fight|super|ko (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_PAUSE, ACTION_REMATCH, createInput } from './input.js';
import { PHASE_FIGHT, PHASE_MATCH_END, createBrain, createWorld } from './world.js';
import { createRenderer, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_SELECT, SCREEN_TITLE } from './render.js';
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
  parry: () => audio.parry(),
  super: () => audio.super(),
  sweep: () => audio.sweep(),
  sweepHit: () => audio.sweepHit(),
  combo: () => audio.combo(),
  special: () => audio.special(),
  jump: () => audio.jump(),
  bell: () => audio.bell(),
  ko: () => audio.ko(),
  win: () => audio.win(),
  select: () => audio.select(),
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
  const ui = { mode: '2p', sel: scene.sel || { p1: 0, p2: 1, p1Locked: false, p2Locked: false } };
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
  const BLANK_PAD = { left: false, right: false, jump: false, block: false, jab: false, kick: false, special: false };
  // Character select cursors: P1 picks first, then P2 (or the CPU).
  const sel = { p1: 0, p2: 1, p1Locked: false, p2Locked: false };
  const ui = { mode, sel };

  function announce(message) {
    status.textContent = message;
  }

  function goSelect() {
    audio.unlock();
    audio.click();
    sel.p1 = 0;
    sel.p2 = 1;
    sel.p1Locked = false;
    sel.p2Locked = false;
    screen = SCREEN_SELECT;
    announce('Choose your fighter.');
  }

  function startMatch() {
    audio.unlock();
    audio.click();
    audio.startMusic();
    world.setRoster(sel.p1, sel.p2);
    screen = SCREEN_PLAY;
    ui.mode = mode;
    const a = world.state.fighters[0].def.name;
    const b = world.state.fighters[1].def.name;
    announce(`Fight! ${a} versus ${b}. First to 2 rounds.`);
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

  /** Which select card (0-3) a canvas click landed on, or -1. */
  function cardAt(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 1280;
    const y = ((event.clientY - rect.top) / rect.height) * 720;
    const cardW = 280;
    const gap = 20;
    const x0 = (1280 - (cardW * 4 + gap * 3)) / 2;
    const y0 = 170;
    if (y < y0 || y > y0 + 360) return -1;
    const i = Math.floor((x - x0) / (cardW + gap));
    if (i < 0 || i > 3 || x - x0 - i * (cardW + gap) > cardW) return -1;
    return i;
  }

  canvas.addEventListener('click', (event) => {
    audio.unlock();
    if (screen === SCREEN_TITLE) goSelect();
    else if (screen === SCREEN_SELECT) {
      const i = cardAt(event);
      if (i < 0) return;
      if (!sel.p1Locked) {
        if (sel.p1 === i) { sel.p1Locked = true; audio.select(); lockP2IfCpu(); }
        else { sel.p1 = i; audio.click(); }
      } else if (!sel.p2Locked) {
        if (sel.p2 === i) { sel.p2Locked = true; audio.select(); startMatch(); }
        else { sel.p2 = i; audio.click(); }
      }
    } else if (world.state.phase === PHASE_MATCH_END) startMatch();
  });

  /** In CPU mode the CPU takes a random fighter once P1 has locked in. */
  function lockP2IfCpu() {
    if (mode !== 'cpu' || !sel.p1Locked) return;
    const options = [0, 1, 2, 3].filter((i) => i !== sel.p1);
    sel.p2 = options[Math.floor(Math.random() * options.length)];
    sel.p2Locked = true;
    startMatch();
  }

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
      if (screen === SCREEN_TITLE) goSelect();
    }
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE) goSelect();
      else if (screen === SCREEN_SELECT && !sel.p1Locked) { sel.p1Locked = true; audio.select(); lockP2IfCpu(); }
      else if (screen === SCREEN_SELECT && !sel.p2Locked) { sel.p2Locked = true; audio.select(); startMatch(); }
      else if (world.state.phase === PHASE_MATCH_END) startMatch();
    }
    if (actions & ACTION_REMATCH && screen === SCREEN_PLAY) startMatch();
    if (actions & ACTION_PAUSE) togglePause();
    if (screen === SCREEN_PAUSED) {
      renderer.draw(world.state, SCREEN_PAUSED, ui);
      return;
    }
    if (screen === SCREEN_SELECT) {
      // Character select: move the cursors, lock with the jab key.
      const pressed = input.takePressed();
      if (actions & ACTION_PAUSE) {
        screen = SCREEN_TITLE;
        announce('Back to title.');
        renderer.draw(world.state, SCREEN_TITLE, ui);
        return;
      }
      if (!sel.p1Locked) {
        if (pressed[0].left) { sel.p1 = (sel.p1 + 3) % 4; audio.click(); }
        if (pressed[0].right) { sel.p1 = (sel.p1 + 1) % 4; audio.click(); }
        if (pressed[0].jab) { sel.p1Locked = true; audio.select(); lockP2IfCpu(); }
      } else if (!sel.p2Locked && mode !== 'cpu') {
        if (pressed[1].left) { sel.p2 = (sel.p2 + 3) % 4; audio.click(); }
        if (pressed[1].right) { sel.p2 = (sel.p2 + 1) % 4; audio.click(); }
        if (pressed[1].jab) { sel.p2Locked = true; audio.select(); startMatch(); }
      }
      // The two CPU brains keep fighting behind the select screen.
      const a = demoBrain0(world, 0);
      const b = demoBrain1(world, 1);
      world.step(STEP, [a.pad, b.pad], [a.pressed, b.pressed]);
      if (world.state.phase === PHASE_MATCH_END && world.state.phaseT > 3) world.resetMatch();
      playEvents();
      renderer.draw(world.state, SCREEN_SELECT, ui);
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
    const st = world.state;
    // During hitstop the world swallows the step without reading input,
    // so a press made in that window must not be drained: it waits for
    // the first step that actually runs.
    const pressed = st.hitstop > 0
      ? [{ ...BLANK_PAD }, { ...BLANK_PAD }]
      : input.takePressed();
    if (mode === 'cpu') {
      const cpu = cpuBrain(world, 1);
      pads[1] = cpu.pad;
      pressed[1] = cpu.pressed;
    }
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
