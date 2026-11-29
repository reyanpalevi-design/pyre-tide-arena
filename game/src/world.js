// The fight itself: two fighters, health, meter, rounds, a timer, hitstun,
// blocking, projectiles, particles and the KO. Pure simulation — no canvas,
// no sound — so the screenshot scenes can run it forward from a seed.
import { ATTACKS, CHIP, COMBO_BONUS, COMBO_WINDOW, FIELD, FIGHTERS, HITSTOP, MAX_HP, MAX_METER, PARRY_WINDOW, PHYSICS, ROUNDS_TO_WIN, ROUND_TIME, STAGGER_TIME, STEP, SUPER, WHIFF_RECOVERY } from './config.js';

export const PHASE_INTRO = 'intro';
export const PHASE_FIGHT = 'fight';
export const PHASE_ROUND_END = 'roundEnd';
export const PHASE_MATCH_END = 'matchEnd';

const SPAWN_X = [400, 880];

function makeFighter(slot, rosterIndex) {
  const def = FIGHTERS[rosterIndex];
  return {
    index: slot,
    def,
    x: SPAWN_X[slot],
    y: FIELD.groundY,
    vx: 0,
    vy: 0,
    facing: slot === 0 ? 1 : -1,
    hp: MAX_HP,
    meter: 0,
    state: 'idle',
    stateT: 0,
    attack: null,
    blocking: false,
    onGround: true,
    flash: 0,
    goldFlash: 0,
    parryT: 0,
    recoverDur: 0,
    walkPhase: 0,
    wins: 0,
    combo: 0,
    comboT: 0,
    stats: { dmg: 0, maxCombo: 0, parries: 0 },
  };
}

export function createWorld(rng) {
  const state = {
    phase: PHASE_INTRO,
    phaseT: 0,
    round: 1,
    timer: ROUND_TIME,
    roster: [0, 1],
    fighters: [makeFighter(0, 0), makeFighter(1, 1)],
    projectiles: [],
    particles: [],
    floaters: [],
    shake: 0,
    hitstop: 0,
    banner: { main: 'ROUND 1', sub: 'First to 2 rounds takes the match', t: 0, dur: 1.6 },
    events: [],
    winner: -1,
    roundWinner: -1,
    time: 0,
  };

  function burst(x, y, color, count, speed, up) {
    for (let i = 0; i < count; i += 1) {
      const angle = rng.range(0, Math.PI * 2);
      const v = rng.range(speed * 0.3, speed);
      state.particles.push({
        x, y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v - (up ?? 60),
        life: rng.range(0.25, 0.6),
        maxLife: 0.6,
        size: rng.range(3, 7),
        color,
      });
    }
  }

  function floater(x, y, text, color) {
    state.floaters.push({ x, y, text, color, life: 0.9, maxLife: 0.9 });
  }

  function setBanner(main, sub, dur) {
    state.banner = { main, sub, t: 0, dur };
  }

  function resetRound() {
    // Match stats live across rounds; only a new match resets them.
    const oldStats = state.fighters.map((f) => f.stats);
    state.fighters = [makeFighter(0, state.roster[0]), makeFighter(1, state.roster[1])];
    state.fighters[0].stats = oldStats[0];
    state.fighters[1].stats = oldStats[1];
    state.fighters[0].wins = state.wins0 ?? 0;
    state.fighters[1].wins = state.wins1 ?? 0;
    state.projectiles = [];
    state.particles = [];
    state.floaters = [];
    state.timer = ROUND_TIME;
    state.phase = PHASE_INTRO;
    state.phaseT = 0;
    state.roundWinner = -1;
    setBanner(`ROUND ${state.round}`, state.round === 1 ? 'First to 2 rounds takes the match' : '', 1.6);
  }

  function resetMatch() {
    state.wins0 = 0;
    state.wins1 = 0;
    state.round = 1;
    state.winner = -1;
    state.slowmo = 0;
    resetRound();
    state.fighters[0].stats = { dmg: 0, maxCombo: 0, parries: 0 };
    state.fighters[1].stats = { dmg: 0, maxCombo: 0, parries: 0 };
  }

  /** Pick the two fighters by their index in FIGHTERS, then restart. */
  function setRoster(i0, i1) {
    state.roster = [i0, i1];
    resetMatch();
  }

  /** Start an attack; returns false when the fighter cannot act. */
  function startAttack(f, kind) {
    // A sweep is a crouching kick: it starts from block, where the fighter
    // is already holding down. Everything else needs idle or walk.
    if (f.state !== 'idle' && f.state !== 'walk' && !(kind === 'sweep' && f.state === 'block')) return false;
    const def = ATTACKS[kind];
    // A full meter turns the special into a SUPER: it costs the whole
    // meter and fires a bigger, faster, harder bolt.
    const isSuper = kind === 'special' && f.meter >= SUPER.cost;
    if (kind === 'special' && f.meter < def.cost) return false;
    if (kind === 'special') f.meter -= isSuper ? SUPER.cost : def.cost;
    f.blocking = false;
    f.state = 'attack';
    f.stateT = 0;
    f.attack = { kind, t: 0, hitDone: false, fired: false, super: isSuper };
    state.events.push(isSuper ? 'super' : kind === 'special' ? 'special' : kind === 'sweep' ? 'sweep' : 'whoosh');
    return true;
  }

  function applyHit(attacker, defender, kind, damage, opts) {
    const def = ATTACKS[kind];
    // A parry: the defender tapped block just before the hit landed. No
    // damage, no chip — instead the attacker stands staggered, open to a
    // punish, and the defender gains meter for the read.
    const parry = defender.blocking && defender.parryT > 0 && defender.onGround && defender.state !== 'hit' && defender.state !== 'ko'
      && Math.sign(defender.facing) === Math.sign(attacker.x - defender.x);
    if (parry) {
      defender.stats.parries += 1;
      defender.goldFlash = 0.3;
      defender.meter = Math.min(MAX_METER, defender.meter + 20);
      attacker.combo = 0;
      attacker.comboT = 0;
      attacker.state = 'stagger';
      attacker.stateT = 0;
      attacker.attack = null;
      attacker.vx = Math.sign(attacker.x - defender.x) * 60;
      floater(defender.x, defender.y - defender.def.height - 34, 'PARRY!', '#ffd166');
      burst(defender.x + defender.facing * 30, defender.y - 110, '#ffd166', 20, 380);
      state.shake = Math.max(state.shake, 10);
      state.hitstop = Math.max(state.hitstop, 0.12);
      state.events.push('parry');
      return 'parried';
    }
    const blocked = defender.blocking && defender.onGround && defender.state !== 'hit' && defender.state !== 'ko'
      && Math.sign(defender.facing) === Math.sign(attacker.x - defender.x);
    if (blocked) {
      defender.hp = Math.max(1, defender.hp - CHIP);
      defender.state = 'hit';
      defender.stateT = 0;
      defender.vx = Math.sign(defender.x - attacker.x) * def.push * 0.4;
      attacker.combo = 0;
      attacker.comboT = 0;
      floater(defender.x, defender.y - defender.def.height - 30, 'BLOCK', '#7fe3d0');
      burst(defender.x + defender.facing * 30, defender.y - 110, '#7fe3d0', 8, 220);
      state.events.push('block');
      return 'blocked';
    }
    // Chain the combo: a hit inside the window adds one, and from 3 hits
    // the combo pays a small damage bonus. Getting hit breaks your combo.
    attacker.combo = attacker.comboT > 0 ? attacker.combo + 1 : 1;
    attacker.comboT = COMBO_WINDOW;
    defender.combo = 0;
    defender.comboT = 0;
    const bonus = attacker.combo >= 3 ? Math.min(COMBO_BONUS + 1, attacker.combo - 1) : 0;
    const dealt = Math.max(1, Math.round(damage * attacker.def.dmgMul) + bonus);
    attacker.stats.dmg += dealt;
    attacker.stats.maxCombo = Math.max(attacker.stats.maxCombo, attacker.combo);
    defender.hp = Math.max(0, defender.hp - dealt);
    defender.state = 'hit';
    defender.stateT = 0;
    defender.flash = 0.16;
    defender.vx = Math.sign(defender.x - attacker.x) * def.push;
    attacker.meter = Math.min(MAX_METER, attacker.meter + def.meter);
    defender.meter = Math.min(MAX_METER, defender.meter + def.meter * 0.5);
    floater(defender.x, defender.y - defender.def.height - 30, `-${dealt}`, '#ffd166');
    if (attacker.combo >= 3) {
      floater(attacker.x, attacker.y - attacker.def.height - 64, `x${attacker.combo} COMBO!`, attacker.def.glow);
      state.events.push('combo');
    }
    burst(defender.x, defender.y - 110, attacker.def.glow, kind === 'kick' ? 18 : kind === 'sweep' ? 16 : 10, 360);
    state.shake = Math.max(state.shake, kind === 'kick' ? 12 : kind === 'sweep' ? 11 : 6);
    state.hitstop = Math.max(state.hitstop, HITSTOP[kind] ?? 0.06);
    state.events.push(kind === 'kick' ? 'kick' : kind === 'sweep' ? 'sweepHit' : 'punch');
    if (defender.hp <= 0) {
      defender.state = 'ko';
      defender.vx = Math.sign(defender.x - attacker.x) * 320;
      endRound(attacker.index, true);
    }
    return 'hit';
  }

  function endRound(winnerIndex, byKo) {
    state.roundWinner = winnerIndex;
    state.byKo = byKo;
    state.fighters[winnerIndex].wins += 1;
    if (winnerIndex === 0) state.wins0 = state.fighters[0].wins;
    else state.wins1 = state.fighters[1].wins;
    state.phase = PHASE_ROUND_END;
    state.phaseT = 0;
    state.hitstop = Math.max(state.hitstop, HITSTOP.ko);
    state.shake = 20;
    // A KO plays out in slow motion for a beat, and the winner erupts
    // in embers.
    if (byKo) state.slowmo = 1.0;
    const winner = state.fighters[winnerIndex];
    burst(winner.x, winner.y - winner.def.height - 20, winner.def.glow, 30, 420, 140);
    burst(winner.x, winner.y - 60, '#ffd166', 16, 300, 120);
    state.events.push('ko');
    const name = state.fighters[winnerIndex].def.name;
    if (byKo) setBanner('K.O.!', `${name} takes round ${state.round}`, 2.4);
    else setBanner('TIME!', `${name} takes round ${state.round} on health`, 2.4);
  }

  function updateFighter(f, foe, pad, pressed, dt) {
    f.flash = Math.max(0, f.flash - dt);
    f.goldFlash = Math.max(0, f.goldFlash - dt);
    f.parryT = Math.max(0, f.parryT - dt);
    // The combo window ticks down while the fighter is free to act.
    if (f.comboT > 0) {
      f.comboT -= dt;
      if (f.comboT <= 0) f.combo = 0;
    }
    if (f.state === 'ko') {
      f.vx *= 0.86;
      f.x += f.vx * dt;
      return;
    }
    // Parried: dizzy and open — the punish window.
    if (f.state === 'stagger') {
      f.stateT += dt;
      f.vx *= 0.86;
      f.x += f.vx * dt;
      if (f.stateT > STAGGER_TIME) {
        f.state = 'idle';
        f.stateT = 0;
      }
      return;
    }
    // Whiffed: the attack hit nothing, so the recovery lingers.
    if (f.state === 'recover') {
      f.stateT += dt;
      if (f.stateT > (f.recoverDur ?? 0.2)) {
        f.state = 'idle';
        f.stateT = 0;
      }
      return;
    }
    if (f.state === 'hit') {
      f.stateT += dt;
      f.vx *= 0.82;
      f.x += f.vx * dt;
      if (f.stateT > (f.stun ?? 0.3)) {
        f.state = 'idle';
        f.stateT = 0;
      }
      return;
    }
    if (f.state === 'win') {
      f.stateT += dt;
      return;
    }
    // Face the foe whenever free to act.
    f.facing = foe.x >= f.x ? 1 : -1;
    f.blocking = false;

    if (f.state === 'attack') {
      const atk = f.attack;
      atk.t += dt;
      f.stateT += dt;
      const def = ATTACKS[atk.kind];
      const total = def.startup + def.active + def.recovery;
      if (atk.kind === 'special' && !atk.fired && atk.t >= def.startup) {
        atk.fired = true;
        // Each fighter fires its own bolt; a SUPER is bigger, faster, harder.
        const bolt = f.def.bolt;
        state.projectiles.push({
          owner: f.index,
          x: f.x + f.facing * 46,
          y: f.y - 108,
          vx: f.facing * (atk.super ? SUPER.speed : bolt.speed),
          color: f.def.glow,
          dmg: atk.super ? SUPER.damage : bolt.damage,
          r: atk.super ? SUPER.radius : bolt.radius,
          big: !!atk.super,
          life: 1.6,
        });
      }
      if (!atk.hitDone && atk.t >= def.startup && atk.t <= def.startup + def.active) {
        const reach = f.x + f.facing * def.range * f.def.reachMul;
        const front = Math.min(f.x, reach);
        const back = Math.max(f.x, reach);
        const inRange = foe.x + foe.def.width / 2 > front - 10 && foe.x - foe.def.width / 2 < back + 10
          && foe.state !== 'ko';
        if (inRange) {
          atk.hitDone = true;
          foe.stun = def.hitstun;
          applyHit(f, foe, atk.kind, def.damage, {});
        }
      }
      if (atk.t >= total) {
        // A jab, kick or sweep that hit nothing leaves the fighter open:
        // the recovery lingers, and a sharp foe punishes it.
        if (!atk.hitDone && atk.kind !== 'special') {
          f.state = 'recover';
          f.stateT = 0;
          f.recoverDur = WHIFF_RECOVERY[atk.kind] ?? 0.2;
        } else {
          f.state = 'idle';
          f.stateT = 0;
        }
        f.attack = null;
      }
      return;
    }

    // Free to act (grounded). Airborne fighters keep their jump pose and
    // cannot start a ground attack until they land.
    if (!f.onGround) {
      f.state = 'jump';
      let move = 0;
      if (pad.left) move -= 1;
      if (pad.right) move += 1;
      f.vx = move * f.def.speed * 0.7;
    } else {
      const speed = f.def.speed;
      let move = 0;
      if (pad.left) move -= 1;
      if (pad.right) move += 1;
      f.blocking = !!pad.block && f.onGround;
      // A fresh tap on block opens the parry window for a beat.
      if (pressed.block) f.parryT = PARRY_WINDOW;
      if (f.blocking) {
        f.state = 'block';
        f.vx = 0;
      } else if (move !== 0) {
        f.state = 'walk';
        f.walkPhase += dt * 11;
        f.vx = move * speed;
      } else {
        f.state = 'idle';
        f.vx = 0;
      }
      if (pad.jump && f.onGround && !f.blocking) {
        f.vy = -f.def.jump;
        f.onGround = false;
        f.state = 'jump';
        state.events.push('jump');
      }
      if (pressed.jab) startAttack(f, 'jab');
      else if (pressed.kick && pad.block) startAttack(f, 'sweep');
      else if (pressed.kick) startAttack(f, 'kick');
      else if (pressed.special) startAttack(f, 'special');
    }

    f.x += f.vx * dt;
    if (!f.onGround) {
      f.vy += PHYSICS.gravity * dt;
      f.y += f.vy * dt;
      if (f.y >= FIELD.groundY) {
        f.y = FIELD.groundY;
        f.vy = 0;
        f.onGround = true;
        if (f.state === 'jump') f.state = 'idle';
        burst(f.x, FIELD.groundY, '#c9b8a8', 5, 120, 20);
      }
    }
    // Keep fighters on the stage and from walking through each other.
    f.x = Math.max(70, Math.min(FIELD.width - 70, f.x));
    const gap = 64;
    if (Math.abs(f.x - foe.x) < gap && f.y === foe.y) {
      f.x = foe.x + (f.x < foe.x ? -gap : gap);
      f.x = Math.max(70, Math.min(FIELD.width - 70, f.x));
    }
  }

  function updateProjectiles(dt) {
    for (const p of state.projectiles) {
      p.x += p.vx * dt;
      p.life -= dt;
      state.particles.push({
        x: p.x, y: p.y, vx: -p.vx * 0.05, vy: 0, life: 0.25, maxLife: 0.25, size: 4, color: p.color,
      });
      const foe = state.fighters[1 - p.owner];
      const owner = state.fighters[p.owner];
      if (foe.state !== 'ko' && Math.abs(p.x - foe.x) < (p.r ?? 14) + 32 && p.y > foe.y - foe.def.height - 10 && p.y < foe.y + 10) {
        p.life = 0;
        foe.stun = 0.4;
        applyHit(owner, foe, 'special', p.dmg ?? 12, {});
        state.hitstop = Math.max(state.hitstop, HITSTOP.projectile);
      }
    }
    state.projectiles = state.projectiles.filter((p) => p.life > 0 && p.x > -40 && p.x < FIELD.width + 40);
  }

  function updateParticles(dt) {
    for (const p of state.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 500 * dt;
      p.life -= dt;
    }
    state.particles = state.particles.filter((p) => p.life > 0);
    for (const fl of state.floaters) {
      fl.y -= 46 * dt;
      fl.life -= dt;
    }
    state.floaters = state.floaters.filter((fl) => fl.life > 0);
    state.shake = Math.max(0, state.shake - dt * 34);
  }

  function step(dt, pads, pressed) {
    state.time += dt;
    state.banner.t += dt;
    if (state.hitstop > 0) {
      state.hitstop -= dt;
      updateParticles(dt * 0.4);
      return;
    }
    // A KO plays in slow motion: the round-end clock runs at a third of
    // speed while the slow-mo timer lasts.
    let effDt = dt;
    if (state.slowmo > 0) {
      state.slowmo -= dt;
      effDt = dt * 0.35;
    }
    state.phaseT += effDt;
    if (state.phase === PHASE_INTRO) {
      if (state.phaseT >= 1.7) {
        state.phase = PHASE_FIGHT;
        state.phaseT = 0;
        setBanner('FIGHT!', '', 0.7);
        state.events.push('bell');
      }
      updateParticles(dt);
      return;
    }
    if (state.phase === PHASE_ROUND_END) {
      const loser = state.fighters[1 - state.roundWinner];
      if (state.byKo && loser.state !== 'ko') loser.state = 'ko';
      const winner = state.fighters[state.roundWinner];
      if (winner.state !== 'ko') winner.state = 'win';
      updateParticles(effDt);
      if (state.phaseT >= 2.4) {
        if (state.fighters[state.roundWinner].wins >= ROUNDS_TO_WIN) {
          state.winner = state.roundWinner;
          state.phase = PHASE_MATCH_END;
          state.phaseT = 0;
          const name = state.fighters[state.winner].def.name;
          state.events.push('win');
          setBanner(`${name} WINS!`, 'Press R or Enter for a rematch', 999);
        } else {
          state.round += 1;
          resetRound();
        }
      }
      return;
    }
    if (state.phase === PHASE_MATCH_END) {
      updateParticles(dt);
      return;
    }
    // PHASE_FIGHT
    state.timer -= dt;
    if (state.timer <= 0) {
      state.timer = 0;
      const [a, b] = state.fighters;
      const winnerIndex = a.hp === b.hp ? (a.x < b.x ? 0 : 1) : (a.hp > b.hp ? 0 : 1);
      endRound(winnerIndex, false);
      updateParticles(dt);
      return;
    }
    const [f0, f1] = state.fighters;
    updateFighter(f0, f1, pads[0], pressed[0], dt);
    updateFighter(f1, f0, pads[1], pressed[1], dt);
    updateProjectiles(dt);
    updateParticles(dt);
  }

  resetMatch();

  return {
    state,
    step,
    resetMatch,
    resetRound,
    setRoster,
    startAttack,
    /** Drain the sound events queued since the last call. */
    takeEvents() {
      const out = state.events.slice();
      state.events.length = 0;
      return out;
    },
  };
}

/** A simple autopilot brain: returns {pad, pressed} each step. */
export function createBrain(rng, aggression) {
  const brain = { cool: 0, plan: null, seed: rng };
  return function decide(world, index) {
    const st = world.state;
    const me = st.fighters[index];
    const foe = st.fighters[1 - index];
    const pad = { left: false, right: false, jump: false, block: false, jab: false, kick: false, special: false };
    const pressed = { left: false, right: false, jump: false, block: false, jab: false, kick: false, special: false };
    if (st.phase !== PHASE_FIGHT || me.state === 'ko' || me.state === 'hit') return { pad, pressed };
    brain.cool -= STEP;
    const dist = Math.abs(foe.x - me.x);
    const toward = foe.x > me.x ? 'right' : 'left';
    if (brain.cool <= 0) {
      const r = rng.next();
      if (dist > 300) {
        brain.plan = { move: toward, attack: null, dur: rng.range(0.3, 0.7) };
      } else if (dist > 150) {
        // A full meter is a SUPER waiting to happen — fire it eagerly.
        const specialOdds = me.meter >= 100 ? 0.6 : me.meter >= 50 ? 0.35 * aggression : 0;
        if (r < specialOdds) brain.plan = { move: null, attack: 'special', dur: 0.2 };
        else brain.plan = { move: toward, attack: null, dur: rng.range(0.25, 0.5) };
      } else if (dist > 90) {
        if (r < 0.45 * aggression) brain.plan = { move: null, attack: r < 0.6 ? 'kick' : 'jab', dur: 0.2 };
        else if (r < 0.6) brain.plan = { move: null, attack: null, dur: 0.25, block: true };
        else brain.plan = { move: toward, attack: null, dur: 0.2 };
      } else {
        // The foe is winding up a hit up close: tap block and parry it.
        if (foe.state === 'attack' && foe.attack && foe.attack.t < 0.08 && r < 0.3) {
          brain.plan = { move: null, attack: null, dur: 0.2, parry: true };
        } else if (r < 0.55 * aggression) brain.plan = { move: null, attack: rng.next() < 0.5 ? 'jab' : 'kick', dur: 0.2 };
        else if (r < 0.62 * aggression) brain.plan = { move: null, attack: 'sweep', dur: 0.2, sweep: true };
        else if (r < 0.7) brain.plan = { move: toward === 'right' ? 'left' : 'right', attack: null, dur: 0.3 };
        else brain.plan = { move: null, attack: null, dur: 0.2, block: true };
      }
      brain.cool = brain.plan.dur;
    }
    const plan = brain.plan;
    if (!plan) return { pad, pressed };
    if (plan.move) pad[plan.move] = true;
    if (plan.block) pad.block = true;
    if (plan.parry) {
      // Parry: hold block and tap it fresh on the first step.
      pad.block = true;
      if (brain.cool > plan.dur - STEP * 1.5) pressed.block = true;
    }
    if (plan.sweep) {
      // A sweep is down + kick: hold block, then kick.
      pad.block = true;
      if (brain.cool > plan.dur - STEP * 1.5) pressed.kick = true;
    }
    if (plan.attack && brain.cool > plan.dur - STEP * 1.5) pressed[plan.attack] = true;
    return { pad, pressed };
  };
}
