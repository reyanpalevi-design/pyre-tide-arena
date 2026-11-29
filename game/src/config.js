// Every tuning number and colour in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule
// below depends on the screen size.
export const FIELD = { width: 1280, height: 720, groundY: 620 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;
export const MAX_HP = 100;
export const MAX_METER = 100;

/** Walk speed, jump velocity and gravity, per fighter (heron is slower). */
export const PHYSICS = { gravity: 2400, walkSpeed: 300, jumpSpeed: 880 };

/**
 * One attack's shape. range is how far in front of the fighter the hit
 * reaches, startup/active/recovery are seconds, damage is HP, meter is the
 * meter gained on landing it, push is the knockback speed.
 */
export const ATTACKS = {
  jab: { range: 86, damage: 5, startup: 0.06, active: 0.08, recovery: 0.14, meter: 8, push: 120, hitstun: 0.28, blockstun: 0.16, height: 66 },
  kick: { range: 132, damage: 9, startup: 0.12, active: 0.1, recovery: 0.26, meter: 12, push: 260, hitstun: 0.38, blockstun: 0.22, height: 58 },
  sweep: { range: 150, damage: 7, startup: 0.14, active: 0.1, recovery: 0.3, meter: 10, push: 200, hitstun: 0.5, blockstun: 0.2, height: 34 },
  special: { range: 60, damage: 4, startup: 0.16, active: 0.08, recovery: 0.34, meter: 0, push: 140, hitstun: 0.3, blockstun: 0.2, height: 66, cost: 50 },
};

/** Chip damage when a hit is blocked. */
export const CHIP = 1;

/** Freeze frames on a landed hit, in seconds (the "hitstop" feel). */
export const HITSTOP = { jab: 0.055, kick: 0.1, sweep: 0.09, special: 0.07, projectile: 0.09, ko: 0.3 };

/** A hit landed within this many seconds of the last one chains the combo. */
export const COMBO_WINDOW = 1.2;
/** Extra damage once a combo reaches 3 hits (capped at +3). */
export const COMBO_BONUS = 2;

/** Tap block within this window before a hit lands and the block is a parry. */
export const PARRY_WINDOW = 0.15;
/** How long a parried attacker stands staggered, open to a punish. */
export const STAGGER_TIME = 0.65;
/** Extra recovery when a jab/kick/sweep whiffs clean — the punish window. */
export const WHIFF_RECOVERY = { jab: 0.18, kick: 0.28, sweep: 0.3 };
/** A full meter (100) turns the special into a SUPER: bigger, faster, harder. */
export const SUPER = { cost: 100, damage: 20, speed: 820, radius: 26 };

export const FIGHTERS = [
  {
    id: 'pyra',
    name: 'PYRA',
    title: 'Ember Fox',
    tagline: 'Quick paws, quicker temper.',
    moves: 'Fast jab · Flame bolt',
    body: '#e8492f',
    bodyDark: '#a92c17',
    belly: '#ffd9a0',
    accent: '#ffb03a',
    glow: '#ff7a1a',
    height: 168,
    width: 64,
    speed: 330,
    jump: 920,
    dmgMul: 1,
    reachMul: 1,
    jabColor: '#ffb03a',
    bolt: { speed: 620, damage: 12, radius: 14 },
  },
  {
    id: 'nori',
    name: 'NORI',
    title: 'Tide Heron',
    tagline: 'Long reach, longer patience.',
    moves: 'Long kick · Tide bolt',
    body: '#2f7fb8',
    bodyDark: '#174a75',
    belly: '#cfeef7',
    accent: '#7fe3d0',
    glow: '#3ec6ff',
    height: 196,
    width: 58,
    speed: 265,
    jump: 840,
    dmgMul: 1,
    reachMul: 1.15,
    jabColor: '#7fe3d0',
    bolt: { speed: 520, damage: 12, radius: 18 },
  },
  {
    id: 'kai',
    name: 'KAI',
    title: 'Stone Boar',
    tagline: 'Slow feet, heavy tusks.',
    moves: 'Heavy hits · Quake bolt',
    body: '#9c6b3c',
    bodyDark: '#5f3f1e',
    belly: '#e8cfa8',
    accent: '#ffd166',
    glow: '#ffb347',
    height: 186,
    width: 78,
    speed: 235,
    jump: 780,
    dmgMul: 1.3,
    reachMul: 0.95,
    jabColor: '#ffd166',
    bolt: { speed: 420, damage: 16, radius: 18 },
  },
  {
    id: 'mira',
    name: 'MIRA',
    title: 'Moon Moth',
    tagline: 'Floats in, stings twice.',
    moves: 'Fastest feet · Lunar bolt',
    body: '#9b6dd6',
    bodyDark: '#5b3a8a',
    belly: '#efe4ff',
    accent: '#c9f7ff',
    glow: '#c9a6ff',
    height: 158,
    width: 56,
    speed: 360,
    jump: 980,
    dmgMul: 0.85,
    reachMul: 1.05,
    jabColor: '#c9f7ff',
    bolt: { speed: 760, damage: 10, radius: 11 },
  },
];

export const PALETTE = {
  skyTop: '#2b1055',
  skyMid: '#7597de',
  skyLow: '#ff9a5a',
  sun: '#ffd166',
  mountainFar: '#5b3a6e',
  mountainNear: '#3a2350',
  gate: '#7a2e2e',
  gateRoof: '#2e4a7a',
  floor: '#8a5a33',
  floorDark: '#6b4423',
  floorLine: '#a9743f',
  panel: '#14101f',
  text: '#fff6e8',
  muted: '#c9b8a8',
  p1: '#ff5a2a',
  p2: '#2fb7ff',
  meter: '#ffd166',
  timer: '#fff6e8',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const FONT_DISPLAY = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
