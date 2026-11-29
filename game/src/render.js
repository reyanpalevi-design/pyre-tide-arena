// Everything the eye sees: the sunset arena, the two fighters drawn from
// vector shapes (no image files), the HUD, particles and the big banners.
// The playfield is a fixed 1280x720 logical area, scaled by CSS.
import { FIELD, FONT, FONT_DISPLAY, MAX_HP, MAX_METER, PALETTE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function limb(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function text(ctx, str, x, y, size, color, align, weight, outline) {
  ctx.font = `${weight || 700} ${size}px ${FONT_DISPLAY}`;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  if (outline) {
    ctx.lineWidth = Math.max(3, size / 7);
    ctx.strokeStyle = outline;
    ctx.lineJoin = 'round';
    ctx.strokeText(str, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function createRenderer(canvas) {
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;
  const ctx = canvas.getContext('2d');

  function drawStage(time) {
    // Sunset sky.
    const sky = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.55, PALETTE.skyMid);
    sky.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.groundY + 4);
    // Low sun with a glow.
    const sunX = 640;
    const sunY = 430;
    const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 220);
    glow.addColorStop(0, 'rgba(255, 209, 102, 0.9)');
    glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - 220, sunY - 220, 440, 440);
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 62, 0, Math.PI * 2);
    ctx.fill();
    // Far and near mountains.
    ctx.fillStyle = PALETTE.mountainFar;
    ctx.beginPath();
    ctx.moveTo(0, 560);
    ctx.lineTo(180, 380);
    ctx.lineTo(360, 540);
    ctx.lineTo(560, 400);
    ctx.lineTo(760, 560);
    ctx.lineTo(980, 390);
    ctx.lineTo(1280, 560);
    ctx.lineTo(1280, FIELD.groundY);
    ctx.lineTo(0, FIELD.groundY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.mountainNear;
    ctx.beginPath();
    ctx.moveTo(0, 600);
    ctx.lineTo(240, 470);
    ctx.lineTo(470, 590);
    ctx.lineTo(700, 470);
    ctx.lineTo(950, 600);
    ctx.lineTo(1280, 480);
    ctx.lineTo(1280, FIELD.groundY);
    ctx.lineTo(0, FIELD.groundY);
    ctx.closePath();
    ctx.fill();
    drawGate();
    drawLantern(150, 470, time);
    drawLantern(1130, 470, time);
    // Wooden arena floor.
    ctx.fillStyle = PALETTE.floor;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = PALETTE.floorDark;
    for (let x = 0; x < FIELD.width; x += 128) ctx.fillRect(x, FIELD.groundY, 4, FIELD.height - FIELD.groundY);
    ctx.strokeStyle = PALETTE.floorLine;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.groundY + 34);
    ctx.lineTo(FIELD.width, FIELD.groundY + 34);
    ctx.moveTo(0, FIELD.groundY + 68);
    ctx.lineTo(FIELD.width, FIELD.groundY + 68);
    ctx.stroke();
    // Drifting embers and petals.
    for (let i = 0; i < 26; i += 1) {
      const px = ((i * 173 + time * (14 + (i % 5) * 6)) % 1340) - 30;
      const py = 120 + ((i * 97) % 480) + Math.sin(time * 0.8 + i) * 14;
      ctx.globalAlpha = 0.35 + 0.3 * Math.sin(time + i * 2);
      ctx.fillStyle = i % 3 === 0 ? '#ffb03a' : '#ffd9a0';
      ctx.beginPath();
      ctx.arc(px, py, i % 4 === 0 ? 3.4 : 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawGate() {
    // A stone ember-gate framing the sun: two pillars and a double roof.
    ctx.fillStyle = PALETTE.gate;
    ctx.fillRect(520, 330, 26, 240);
    ctx.fillRect(734, 330, 26, 240);
    ctx.fillStyle = PALETTE.gateRoof;
    ctx.beginPath();
    ctx.moveTo(490, 336);
    ctx.lineTo(790, 336);
    ctx.lineTo(760, 306);
    ctx.lineTo(520, 306);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#22365e';
    ctx.beginPath();
    ctx.moveTo(516, 306);
    ctx.lineTo(764, 306);
    ctx.lineTo(738, 282);
    ctx.lineTo(542, 282);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.gate;
    ctx.fillRect(540, 372, 200, 14);
  }

  function drawLantern(x, y, time) {
    const sway = Math.sin(time * 1.2 + x) * 4;
    ctx.strokeStyle = '#3a2350';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y - 46);
    ctx.lineTo(x + sway, y - 8);
    ctx.stroke();
    const glow = ctx.createRadialGradient(x + sway, y + 14, 2, x + sway, y + 14, 34);
    glow.addColorStop(0, 'rgba(255, 176, 58, 0.85)');
    glow.addColorStop(1, 'rgba(255, 176, 58, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x + sway - 34, y - 20, 68, 68);
    ctx.fillStyle = '#ff5a2a';
    rr(ctx, x + sway - 13, y - 6, 26, 34, 10);
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(x + sway - 13, y + 6, 26, 5);
    ctx.fillStyle = '#7a2e2e';
    ctx.fillRect(x + sway - 8, y - 10, 16, 5);
    ctx.fillRect(x + sway - 8, y + 28, 16, 5);
  }

  function drawShadow(f) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(f.x, FIELD.groundY + 12, 58, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  /** One fighter, drawn from shapes. (x, y) is the feet position. */
  function drawFighter(f, time) {
    const def = f.def;
    const h = def.height;
    const dir = f.facing;
    const bob = f.state === 'idle' ? Math.sin(time * 3 + f.index * 2) * 3 : 0;
    const flash = f.flash > 0;
    ctx.save();
    ctx.translate(f.x, f.y);
    if (f.state === 'ko') {
      // Lying flat, knocked out.
      ctx.rotate(dir * 0.06);
      ctx.translate(0, -14);
      ctx.scale(1, 0.42);
      drawBody(f, time, 0, false);
      ctx.restore();
      drawDizzy(f, time);
      return;
    }
    ctx.scale(dir, 1);
    drawShadowAt(0, 0);
    drawBody(f, time, bob, flash);
    ctx.restore();
    if (f.state === 'block') drawBlockShield(f);
  }

  function drawShadowAt() {
    // Shadow is drawn by the caller in world space; kept as a no-op anchor.
  }

  function drawBody(f, time, bob, flash) {
    const def = f.def;
    const h = def.height;
    const hipY = -h * 0.52 + bob;
    const shoulderY = -h * 0.82 + bob;
    const headY = -h * 0.94 + bob;
    const col = flash ? '#ffffff' : def.body;
    const dark = flash ? '#ffffff' : def.bodyDark;
    // Tail (fox) or wing (heron) behind the body.
    if (def.id === 'pyra') {
      const wag = Math.sin(time * 4 + f.index) * 10;
      ctx.strokeStyle = flash ? '#ffffff' : def.accent;
      ctx.lineWidth = 16;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-14, hipY + 6);
      ctx.quadraticCurveTo(-52, hipY - 6 + wag, -58, hipY - 42 + wag);
      ctx.stroke();
      ctx.fillStyle = flash ? '#ffffff' : '#fff6e8';
      ctx.beginPath();
      ctx.arc(-58, hipY - 42 + wag, 9, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = flash ? '#ffffff' : def.accent;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(-12, shoulderY + 8);
      ctx.quadraticCurveTo(-48, shoulderY + 26, -56, shoulderY + 52);
      ctx.stroke();
    }
    // Legs.
    const swing = f.state === 'walk' ? Math.sin(f.walkPhase) * 16 : 0;
    const crouch = f.state === 'block' ? 12 : 0;
    limb(ctx, -6, hipY + crouch, -14 + swing, 0, 13, dark);
    limb(ctx, 8, hipY + crouch, 16 - swing, 0, 13, col);
    // Torso.
    ctx.fillStyle = col;
    rr(ctx, -22, shoulderY + crouch * 0.5, 44, hipY - shoulderY + 12, 14);
    ctx.fill();
    ctx.fillStyle = flash ? '#ffffff' : def.belly;
    rr(ctx, -12, shoulderY + 8 + crouch * 0.5, 24, hipY - shoulderY - 2, 10);
    ctx.fill();
    // Arms depend on the pose.
    drawArms(f, shoulderY, hipY, col, dark, flash);
    // Head.
    drawHead(f, headY, col, dark, flash);
    // Belt / sash.
    ctx.fillStyle = flash ? '#ffffff' : def.accent;
    ctx.fillRect(-22, hipY - 2 + crouch * 0.5, 44, 8);
  }

  function drawArms(f, shoulderY, hipY, col, dark, flash) {
    const def = f.def;
    const atk = f.attack;
    const prog = atk ? atk.t / (atk.kind === 'jab' ? 0.28 : atk.kind === 'kick' ? 0.48 : 0.58) : 0;
    const reach = atk ? Math.sin(Math.min(1, prog) * Math.PI) : 0;
    if (f.state === 'attack' && atk) {
      if (atk.kind === 'jab') {
        limb(ctx, 10, shoulderY + 6, 10 + 58 * reach, shoulderY - 2, 12, col);
        ctx.fillStyle = flash ? '#ffffff' : def.accent;
        ctx.beginPath();
        ctx.arc(10 + 58 * reach, shoulderY - 2, 9, 0, Math.PI * 2);
        ctx.fill();
        limb(ctx, -10, shoulderY + 6, -26, shoulderY + 26, 11, dark);
      } else if (atk.kind === 'kick') {
        limb(ctx, 8, hipY, 8 + 86 * reach, hipY - 34, 14, col);
        limb(ctx, -8, shoulderY + 6, -24, shoulderY + 24, 11, dark);
        limb(ctx, 12, shoulderY + 6, 26, shoulderY + 30, 11, col);
      } else {
        // Special: both palms forward, a glow orb charging between them.
        limb(ctx, 8, shoulderY + 6, 8 + 40 * reach, shoulderY + 2, 11, col);
        limb(ctx, -6, shoulderY + 10, 6 + 34 * reach, shoulderY + 12, 11, dark);
        const orbR = 10 + 12 * reach;
        const glow = ctx.createRadialGradient(52, shoulderY + 6, 2, 52, shoulderY + 6, orbR + 18);
        glow.addColorStop(0, def.glow);
        glow.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(52, shoulderY + 6, orbR + 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff6e8';
        ctx.beginPath();
        ctx.arc(52, shoulderY + 6, orbR * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }
    if (f.state === 'block') {
      limb(ctx, 8, shoulderY + 6, 30, shoulderY - 6, 12, col);
      limb(ctx, -8, shoulderY + 8, 26, shoulderY + 14, 12, dark);
      return;
    }
    if (f.state === 'win') {
      const wave = Math.sin(f.stateT * 6) * 6;
      limb(ctx, 10, shoulderY + 6, 26, shoulderY - 52 + wave, 12, col);
      limb(ctx, -10, shoulderY + 6, -28, shoulderY + 22, 11, dark);
      return;
    }
    if (f.state === 'hit') {
      limb(ctx, 10, shoulderY + 6, 34, shoulderY - 18, 11, col);
      limb(ctx, -10, shoulderY + 6, -30, shoulderY + 10, 11, dark);
      return;
    }
    const swing = f.state === 'walk' ? Math.sin(f.walkPhase) * 8 : Math.sin(f.stateT * 2) * 3;
    limb(ctx, 10, shoulderY + 6, 22, shoulderY + 34 + swing, 11, col);
    limb(ctx, -10, shoulderY + 6, -20, shoulderY + 32 - swing, 11, dark);
  }

  function drawHead(f, headY, col, dark, flash) {
    const def = f.def;
    if (def.id === 'pyra') {
      // Fox ears.
      ctx.fillStyle = flash ? '#ffffff' : col;
      ctx.beginPath();
      ctx.moveTo(-16, headY + 4);
      ctx.lineTo(-22, headY - 26);
      ctx.lineTo(-4, headY - 8);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(4, headY - 8);
      ctx.lineTo(14, headY - 26);
      ctx.lineTo(20, headY + 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = flash ? '#ffffff' : def.accent;
      ctx.beginPath();
      ctx.moveTo(-16, headY - 2);
      ctx.lineTo(-19, headY - 18);
      ctx.lineTo(-9, headY - 9);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(9, headY - 9);
      ctx.lineTo(15, headY - 18);
      ctx.lineTo(17, headY - 2);
      ctx.closePath();
      ctx.fill();
      // Head + snout.
      ctx.fillStyle = flash ? '#ffffff' : col;
      ctx.beginPath();
      ctx.arc(2, headY + 6, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = flash ? '#ffffff' : def.belly;
      ctx.beginPath();
      ctx.ellipse(16, headY + 14, 12, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#14101f';
      ctx.beginPath();
      ctx.arc(26, headY + 12, 3.4, 0, Math.PI * 2);
      ctx.fill();
      // Eyes and headband.
      ctx.fillStyle = '#14101f';
      ctx.beginPath();
      ctx.arc(10, headY + 2, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c22a1e';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-18, headY - 4);
      ctx.lineTo(20, headY - 6);
      ctx.stroke();
    } else {
      // Heron crest.
      ctx.strokeStyle = flash ? '#ffffff' : def.accent;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-6, headY - 12);
      ctx.quadraticCurveTo(-26, headY - 30, -40, headY - 26);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-2, headY - 14);
      ctx.quadraticCurveTo(-20, headY - 36, -34, headY - 34);
      ctx.stroke();
      // Long head + beak.
      ctx.fillStyle = flash ? '#ffffff' : col;
      ctx.beginPath();
      ctx.ellipse(2, headY + 2, 17, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = flash ? '#ffffff' : def.accent;
      ctx.beginPath();
      ctx.moveTo(12, headY - 2);
      ctx.lineTo(44, headY + 6);
      ctx.lineTo(12, headY + 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#14101f';
      ctx.beginPath();
      ctx.arc(8, headY - 2, 3.4, 0, Math.PI * 2);
      ctx.fill();
      // Neck.
      ctx.fillStyle = flash ? '#ffffff' : def.belly;
      ctx.fillRect(-8, headY + 16, 16, 14);
    }
  }

  function drawDizzy(f, time) {
    const t = f.x;
    ctx.save();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      const a = (time * 2 + i * 2.1) % (Math.PI * 2);
      const sx = t + Math.cos(a) * 26;
      const sy = f.y - f.def.height - 26 + Math.sin(a) * 8;
      ctx.beginPath();
      ctx.arc(sx, sy, 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBlockShield(f) {
    ctx.save();
    ctx.translate(f.x + f.facing * 44, f.y - 108);
    ctx.globalAlpha = 0.5 + 0.2 * Math.sin(f.stateT * 10);
    ctx.strokeStyle = '#7fe3d0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 34, -Math.PI / 2.4, Math.PI / 2.4);
    ctx.stroke();
    ctx.restore();
  }

  function drawProjectile(p) {
    const glow = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, 30);
    glow.addColorStop(0, '#fff6e8');
    glow.addColorStop(0.4, p.color);
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6e8';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawParticles(state) {
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const fl of state.floaters) {
      ctx.globalAlpha = Math.max(0, fl.life / fl.maxLife);
      text(ctx, fl.text, fl.x, fl.y, 26, fl.color, 'center', 800, '#14101f');
    }
    ctx.globalAlpha = 1;
  }

  function healthBar(x, y, w, hp, alignRight, color) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    rr(ctx, x - 4, y - 4, w + 8, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#3a2b2b';
    rr(ctx, x, y, w, 22, 5);
    ctx.fill();
    const frac = Math.max(0, hp / MAX_HP);
    const grad = ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, color);
    grad.addColorStop(1, '#ffd166');
    ctx.fillStyle = grad;
    const bw = w * frac;
    if (alignRight) {
      rr(ctx, x + w - bw, y, bw, 22, 5);
    } else {
      rr(ctx, x, y, bw, 22, 5);
    }
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(x, y + 24, w, 2);
    ctx.restore();
  }

  function drawHud(state, ui) {
    const [f0, f1] = state.fighters;
    // Names + health.
    text(ctx, `${f0.def.name}  ·  ${f0.def.title}`, 48, 34, 20, PALETTE.text, 'left', 800, '#14101f');
    text(ctx, `${f1.def.title}  ·  ${f1.def.name}`, 1232, 34, 20, PALETTE.text, 'right', 800, '#14101f');
    healthBar(48, 48, 480, f0.hp, false, PALETTE.p1);
    healthBar(752, 48, 480, f1.hp, true, PALETTE.p2);
    // Round pips.
    for (let i = 0; i < 2; i += 1) {
      ctx.fillStyle = i < f0.wins ? PALETTE.meter : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(66 + i * 26, 92, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = i < f1.wins ? PALETTE.meter : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(1214 - i * 26, 92, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    text(ctx, `ROUND ${state.round}`, 640, 102, 15, PALETTE.muted, 'center', 700);
    // Timer.
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.beginPath();
    ctx.arc(640, 56, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.meter;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(640, 56, 34, 0, Math.PI * 2);
    ctx.stroke();
    const timerText = state.phase === 'fight' ? String(Math.ceil(state.timer)) : '—';
    text(ctx, timerText, 640, 57, 30, PALETTE.timer, 'center', 800);
    // Meter bars.
    drawMeter(48, 668, f0, false);
    drawMeter(752, 668, f1, true);
    if (ui && ui.mode) {
      text(ctx, ui.mode === 'cpu' ? 'VS CPU  ·  P1 fights, CPU plays NORI' : '2 PLAYERS  ·  local versus', 640, 668, 14, PALETTE.muted, 'center', 700);
    }
  }

  function drawMeter(x, y, f, alignRight) {
    const w = 480;
    const frac = f.meter / MAX_METER;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    rr(ctx, x - 4, y - 4, w + 8, 18, 8);
    ctx.fill();
    ctx.fillStyle = '#2a2438';
    rr(ctx, x, y, w, 10, 5);
    ctx.fill();
    const ready = frac >= 0.5;
    ctx.fillStyle = ready ? PALETTE.meter : '#8a7a4a';
    const bw = w * frac;
    if (alignRight) rr(ctx, x + w - bw, y, bw, 10, 5);
    else rr(ctx, x, y, bw, 10, 5);
    ctx.fill();
    text(ctx, ready ? `${f.def.name} SPECIAL READY  (H / /)` : `METER ${Math.floor(f.meter)}`, alignRight ? x + w : x, y - 16, 13, ready ? PALETTE.meter : PALETTE.muted, alignRight ? 'right' : 'left', 800);
  }

  function drawBanner(state) {
    const b = state.banner;
    if (!b || b.t > b.dur || !b.main) return;
    const fade = b.t < 0.15 ? b.t / 0.15 : b.t > b.dur - 0.3 ? Math.max(0, (b.dur - b.t) / 0.3) : 1;
    ctx.globalAlpha = fade;
    const scale = b.main === 'K.O.!' ? 1 + 0.12 * Math.sin(Math.min(1, b.t * 4) * Math.PI) : 1;
    ctx.save();
    ctx.translate(640, 300);
    ctx.scale(scale, scale);
    text(ctx, b.main, 0, 0, b.main === 'K.O.!' ? 110 : 72, b.main === 'K.O.!' ? '#ff3b2f' : '#fff6e8', 'center', 900, '#14101f');
    ctx.restore();
    if (b.sub) text(ctx, b.sub, 640, 360, 22, PALETTE.text, 'center', 700, '#14101f');
    ctx.globalAlpha = 1;
  }

  function drawTitle(state, ui) {
    ctx.fillStyle = 'rgba(12, 8, 24, 0.62)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text(ctx, 'PYRE & TIDE', 640, 118, 84, '#ffd166', 'center', 900, '#14101f');
    text(ctx, '—  ARENA CLASH  —', 640, 178, 26, PALETTE.text, 'center', 800, '#14101f');
    text(ctx, 'Two fighters. One arena. First to 2 rounds.', 640, 214, 20, PALETTE.muted, 'center', 700);
    // Fighter cards.
    drawCard(300, 300, state.fighters[0]);
    drawCard(980, 300, state.fighters[1]);
    text(ctx, 'VS', 640, 370, 44, '#ff5a2a', 'center', 900, '#14101f');
    // Controls.
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    rr(ctx, 330, 440, 620, 150, 12);
    ctx.fill();
    text(ctx, 'P1  PYRA — A/D move · W jump · S block · F jab · G kick · H special', 640, 472, 17, PALETTE.text, 'center', 700);
    text(ctx, 'P2  NORI — ←/→ move · ↑ jump · ↓ block · , jab · . kick · / special', 640, 502, 17, PALETTE.text, 'center', 700);
    text(ctx, 'Jab is fast and short · Kick reaches further · Special fires a bolt (50 meter)', 640, 532, 15, PALETTE.muted, 'center', 700);
    text(ctx, 'Block stops the damage — but not the chip. P pause · M mute', 640, 560, 15, PALETTE.muted, 'center', 700);
    const mode = ui && ui.mode === 'cpu' ? 'VS CPU' : '2 PLAYERS';
    text(ctx, `PRESS 1 — 2 PLAYERS    ·    PRESS 2 — VS CPU    ·    ENTER — START (${mode})`, 640, 632, 19, '#ffd166', 'center', 800, '#14101f');
  }

  function drawCard(cx, cy, f) {
    const def = f.def;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    rr(ctx, cx - 150, cy - 70, 300, 150, 14);
    ctx.fill();
    ctx.strokeStyle = def.glow;
    ctx.lineWidth = 3;
    rr(ctx, cx - 150, cy - 70, 300, 150, 14);
    ctx.stroke();
    text(ctx, def.name, cx, cy - 42, 34, def.glow, 'center', 900);
    text(ctx, def.title, cx, cy - 10, 18, PALETTE.text, 'center', 700);
    text(ctx, def.tagline, cx, cy + 18, 15, PALETTE.muted, 'center', 700);
    const moves = def.id === 'pyra' ? 'Fast jab · Flame bolt' : 'Long kick · Tide bolt';
    text(ctx, moves, cx, cy + 46, 15, PALETTE.meter, 'center', 700);
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(12, 8, 24, 0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text(ctx, 'PAUSED', 640, 330, 72, PALETTE.text, 'center', 900, '#14101f');
    text(ctx, 'P or Esc to resume · R to restart the match', 640, 390, 20, PALETTE.muted, 'center', 700);
  }

  function drawMatchEnd(state) {
    const winner = state.fighters[state.winner];
    if (!winner) return;
    ctx.fillStyle = 'rgba(12, 8, 24, 0.35)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text(ctx, `${winner.def.name} WINS THE MATCH`, 640, 150, 56, winner.def.glow, 'center', 900, '#14101f');
    text(ctx, `${winner.def.title} takes it ${winner.wins} — ${state.fighters[1 - state.winner].wins}`, 640, 200, 22, PALETTE.text, 'center', 700);
    text(ctx, 'Press R or Enter for a rematch', 640, 640, 20, '#ffd166', 'center', 800, '#14101f');
  }

  function draw(state, screen, ui) {
    const time = state.time;
    ctx.save();
    if (state.shake > 0.4) {
      ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    }
    drawStage(time);
    for (const f of state.fighters) drawShadow(f);
    // Fighters: the loser is drawn first so the winner stands proud.
    const order = state.phase === 'matchEnd' || state.phase === 'roundEnd'
      ? [...state.fighters].sort((a, b) => (a.state === 'ko' ? -1 : 1))
      : state.fighters;
    for (const f of order) drawFighter(f, time);
    for (const p of state.projectiles) drawProjectile(p);
    drawParticles(state);
    ctx.restore();
    if (screen !== SCREEN_TITLE) drawHud(state, ui);
    drawBanner(state);
    if (state.phase === 'matchEnd') drawMatchEnd(state);
    if (screen === SCREEN_TITLE) drawTitle(state, ui);
    if (screen === SCREEN_PAUSED) drawPaused();
  }

  return { draw };
}
