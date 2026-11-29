// Keyboard input for two players on one keyboard, plus the menu keys.
// P1: A/D move, W jump, S block, F jab, G kick, H special.
// P2: arrows move/jump/block, comma jab, period kick, slash special.
// Enter/Space confirm, P or Esc pause, M mute, R rematch, 1/2 pick a mode.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;
export const ACTION_REMATCH = 8;

const P1_KEYS = {
  KeyA: 'left', KeyD: 'right', KeyW: 'jump', KeyS: 'block',
  KeyF: 'jab', KeyG: 'kick', KeyH: 'special',
};
const P2_KEYS = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'jump', ArrowDown: 'block',
  Comma: 'jab', Period: 'kick', Slash: 'special',
};

function blankPad() {
  return { left: false, right: false, jump: false, block: false, jab: false, kick: false, special: false };
}

export function createInput() {
  const held = [blankPad(), blankPad()];
  const pressed = [blankPad(), blankPad()];
  let actions = 0;
  let modeKey = 0;

  function onKeyDown(event) {
    const p1 = P1_KEYS[event.code];
    const p2 = P2_KEYS[event.code];
    if (p1 || p2 || event.code === 'Space' || event.code.startsWith('Arrow')) event.preventDefault();
    if (event.repeat) return;
    if (p1) {
      if (!held[0][p1]) pressed[0][p1] = true;
      held[0][p1] = true;
    }
    if (p2) {
      if (!held[1][p2]) pressed[1][p2] = true;
      held[1][p2] = true;
    }
    if (event.code === 'Enter' || event.code === 'Space') actions |= ACTION_CONFIRM;
    if (event.code === 'KeyP' || event.code === 'Escape') actions |= ACTION_PAUSE;
    if (event.code === 'KeyM') actions |= ACTION_MUTE;
    if (event.code === 'KeyR') actions |= ACTION_REMATCH;
    if (event.code === 'Digit1') modeKey = 1;
    if (event.code === 'Digit2') modeKey = 2;
  }

  function onKeyUp(event) {
    const p1 = P1_KEYS[event.code];
    const p2 = P2_KEYS[event.code];
    if (p1) held[0][p1] = false;
    if (p2) held[1][p2] = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  return {
    /** Held keys for both pads, as {left,right,jump,block,jab,kick,special}. */
    pads() {
      return held;
    },
    /** Keys pressed since the last call (edge-triggered), then cleared. */
    takePressed() {
      const out = pressed.map((p) => ({ ...p }));
      pressed[0] = blankPad();
      pressed[1] = blankPad();
      return out;
    },
    takeActions() {
      const out = actions;
      actions = 0;
      return out;
    },
    takeModeKey() {
      const out = modeKey;
      modeKey = 0;
      return out;
    },
  };
}
