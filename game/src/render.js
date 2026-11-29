// Everything the eye sees: the sunset arena, the two fighters drawn from
// vector shapes (no image files), the HUD, particles and the big banners.
// The playfield is a fixed 1280x720 logical area, scaled by CSS.
import { FIELD, FIGHTERS, FONT, FONT_DISPLAY, MAX_HP, MAX_METER, PALETTE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_SELECT = 'select';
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
    // Stars twinkling in the dusk above.
    for (let i = 0; i < 42; i += 1) {
      const sx = (i * 211 + 40) % 1280;
      const sy = 12 + ((i * 67) % 150);
      ctx.globalAlpha = 0.25 + 0.45 * Math.abs(Math.sin(time * 0.9 + i * 1.7));
      ctx.fillStyle = '#fff6e8';
      ctx.fillRect(sx, sy, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
    // A big harvest moon, low in the east, with a couple of craters.
    const moonX = 1080;
    const moonY = 150;
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 120);
    moonGlow.addColorStop(0, 'rgba(255, 240, 200, 0.5)');
    moonGlow.addColorStop(1, 'rgba(255, 240, 200, 0)');
    ctx.fillStyle = moonGlow;
    ctx.fillRect(moonX - 120, moonY - 120, 240, 240);
    ctx.fillStyle = '#fff2cf';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(220, 190, 140, 0.5)';
    ctx.beginPath();
    ctx.arc(moonX - 14, moonY - 8, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(moonX + 12, moonY + 14, 6, 0, Math.PI * 2);
    ctx.fill();
    // A shooting star every few seconds.
    const shootT = time % 9;
    if (shootT < 0.6) {
      const sx = 200 + shootT * 900;
      const sy = 60 + shootT * 120;
      ctx.strokeStyle = 'rgba(255, 246, 232, 0.9)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - 70, sy - 26);
      ctx.stroke();
    }
    // Slow clouds drifting past the sun.
    for (let i = 0; i < 3; i += 1) {
      const cx = ((i * 520 + time * (6 + i * 3)) % 1500) - 120;
      const cy = 120 + i * 62;
      ctx.fillStyle = 'rgba(255, 220, 190, 0.16)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 120, 20, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 70, cy + 8, 80, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // A distant pagoda on the right ridge.
    ctx.fillStyle = PALETTE.mountainNear;
    ctx.fillRect(1120, 330, 60, 130);
    ctx.fillStyle = PALETTE.gateRoof;
    ctx.beginPath();
    ctx.moveTo(1104, 332);
    ctx.lineTo(1196, 332);
    ctx.lineTo(1172, 312);
    ctx.lineTo(1128, 312);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(1110, 388);
    ctx.lineTo(1190, 388);
    ctx.lineTo(1170, 370);
    ctx.lineTo(1130, 370);
    ctx.closePath();
    ctx.fill();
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
    // Fireflies over the floor, blinking green-gold.
    for (let i = 0; i < 14; i += 1) {
      const fx = 60 + ((i * 89 + time * (8 + (i % 3) * 5)) % 1160);
      const fy = 480 + ((i * 53) % 120) + Math.sin(time * 1.4 + i * 2.3) * 10;
      ctx.globalAlpha = 0.2 + 0.6 * Math.abs(Math.sin(time * 1.6 + i));
      ctx.fillStyle = '#c9f7a0';
      ctx.beginPath();
      ctx.arc(fx, fy, 3, 0, Math.PI * 2);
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
    // A parry leaves a gold aura around the defender for a beat.
    if (f.goldFlash > 0) {
      const g = ctx.createRadialGradient(f.x, f.y - h / 2, 10, f.x, f.y - h / 2, 130);
      g.addColorStop(0, 'rgba(255, 209, 102, 0.55)');
      g.addColorStop(1, 'rgba(255, 209, 102, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(f.x - 130, f.y - h - 60, 260, 260);
    }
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
    // Parried: dizzy stars circle the staggered fighter.
    if (f.state === 'stagger') drawDizzy(f, time);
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
    // Tail, wing, bristles or moth wings behind the body.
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
    } else if (def.id === 'nori') {
      ctx.strokeStyle = flash ? '#ffffff' : def.accent;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(-12, shoulderY + 8);
      ctx.quadraticCurveTo(-48, shoulderY + 26, -56, shoulderY + 52);
      ctx.stroke();
    } else if (def.id === 'kai') {
      // Bristle mane along the back.
      ctx.strokeStyle = flash ? '#ffffff' : dark;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.moveTo(-16 - i * 3, shoulderY + 10 + i * 12);
        ctx.lineTo(-30 - i * 4, shoulderY - 2 + i * 12);
        ctx.stroke();
      }
    } else {
      // Moth wings: a big upper wing and a smaller lower one, fluttering.
      const flap = Math.sin(time * 7 + f.index * 2) * 8;
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = flash ? '#ffffff' : def.accent;
      ctx.beginPath();
      ctx.ellipse(-30, shoulderY + 6 + flap, 26, 34, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = flash ? '#ffffff' : def.glow;
      ctx.beginPath();
      ctx.ellipse(-34, shoulderY + 44 - flap, 18, 22, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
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
    const prog = atk ? atk.t / (atk.kind === 'jab' ? 0.28 : atk.kind === 'kick' ? 0.48 : atk.kind === 'sweep' ? 0.54 : 0.58) : 0;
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
      } else if (atk.kind === 'sweep') {
        // Low sweeping leg along the ground, body leaning back on one arm.
        limb(ctx, 8, hipY + 4, 8 + 96 * reach, hipY + 2 - 6 * reach, 14, col);
        limb(ctx, -8, hipY + 4, -20, hipY + 2, 13, dark);
        limb(ctx, 12, shoulderY + 6, 30, shoulderY + 40, 11, col);
        limb(ctx, -10, shoulderY + 6, -28, shoulderY + 34, 11, dark);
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
    } else if (def.id === 'nori') {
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
    } else if (def.id === 'kai') {
      // Boar ears.
      ctx.fillStyle = flash ? '#ffffff' : col;
      ctx.beginPath();
      ctx.moveTo(-14, headY + 2);
      ctx.lineTo(-20, headY - 20);
      ctx.lineTo(-4, headY - 10);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(6, headY - 10);
      ctx.lineTo(16, headY - 20);
      ctx.lineTo(20, headY + 2);
      ctx.closePath();
      ctx.fill();
      // Broad head + snout.
      ctx.fillStyle = flash ? '#ffffff' : col;
      ctx.beginPath();
      ctx.ellipse(2, headY + 6, 22, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = flash ? '#ffffff' : def.belly;
      ctx.beginPath();
      ctx.ellipse(16, headY + 14, 11, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#14101f';
      ctx.beginPath();
      ctx.arc(24, headY + 12, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(10, headY + 12, 2.6, 0, Math.PI * 2);
      ctx.fill();
      // Tusks curving up from the snout.
      ctx.strokeStyle = '#fff6e8';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(12, headY + 20);
      ctx.quadraticCurveTo(20, headY + 26, 26, headY + 14);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(2, headY + 22);
      ctx.quadraticCurveTo(8, headY + 28, 14, headY + 18);
      ctx.stroke();
      // Angry brow + eyes.
      ctx.fillStyle = '#14101f';
      ctx.beginPath();
      ctx.arc(8, headY + 2, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-6, headY + 2, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = dark;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-12, headY - 6);
      ctx.lineTo(0, headY - 2);
      ctx.stroke();
    } else {
      // Moth antennae, feathery and tipped with light.
      ctx.strokeStyle = flash ? '#ffffff' : def.accent;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-8, headY - 10);
      ctx.quadraticCurveTo(-20, headY - 30, -30, headY - 28);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(6, headY - 10);
      ctx.quadraticCurveTo(14, headY - 32, 26, headY - 30);
      ctx.stroke();
      ctx.fillStyle = def.glow;
      ctx.beginPath();
      ctx.arc(-30, headY - 28, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(26, headY - 30, 4, 0, Math.PI * 2);
      ctx.fill();
      // Round head, big twin eyes.
      ctx.fillStyle = flash ? '#ffffff' : col;
      ctx.beginPath();
      ctx.arc(2, headY + 6, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#14101f';
      ctx.beginPath();
      ctx.arc(10, headY + 4, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-6, headY + 4, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff6e8';
      ctx.beginPath();
      ctx.arc(11.5, headY + 2.5, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-4.5, headY + 2.5, 1.6, 0, Math.PI * 2);
      ctx.fill();
      // Tiny fangs of a smile.
      ctx.strokeStyle = '#14101f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-2, headY + 14);
      ctx.quadraticCurveTo(4, headY + 18, 10, headY + 14);
      ctx.stroke();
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
    // A SUPER bolt is nearly twice the size of a normal one.
    const R = p.big ? 52 : 30;
    const core = p.big ? 17 : 9;
    const glow = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, R);
    glow.addColorStop(0, '#fff6e8');
    glow.addColorStop(0.4, p.color);
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(p.x, p.y, R, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6e8';
    ctx.beginPath();
    ctx.arc(p.x, p.y, core, 0, Math.PI * 2);
    ctx.fill();
    if (p.big) {
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, R + 8, 0, Math.PI * 2);
      ctx.stroke();
    }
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
    // Combo counters under each health bar.
    if (f0.combo >= 2) text(ctx, `x${f0.combo} COMBO`, 48, 116, 18, f0.def.glow, 'left', 900, '#14101f');
    if (f1.combo >= 2) text(ctx, `x${f1.combo} COMBO`, 1232, 116, 18, f1.def.glow, 'right', 900, '#14101f');
    // Meter bars.
    drawMeter(48, 668, f0, false);
    drawMeter(752, 668, f1, true);
    if (ui && ui.mode) {
      text(ctx, ui.mode === 'cpu' ? `VS CPU  ·  CPU plays ${f1.def.name}` : '2 PLAYERS  ·  local versus', 640, 668, 14, PALETTE.muted, 'center', 700);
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
    const superReady = frac >= 1;
    ctx.fillStyle = superReady ? '#ffe9a8' : ready ? PALETTE.meter : '#8a7a4a';
    const bw = w * frac;
    if (alignRight) rr(ctx, x + w - bw, y, bw, 10, 5);
    else rr(ctx, x, y, bw, 10, 5);
    ctx.fill();
    const label = superReady
      ? `${f.def.name} SUPER READY  (H or /)`
      : ready ? `${f.def.name} SPECIAL READY  (H or /)` : `METER ${Math.floor(f.meter)}`;
    text(ctx, label, alignRight ? x + w : x, y - 16, 13, superReady ? '#ffe9a8' : ready ? PALETTE.meter : PALETTE.muted, alignRight ? 'right' : 'left', 800);
  }

  function drawBanner(state, screen) {
    const b = state.banner;
    // Never over the title: the attract fight's banners must not bleed
    // through the menu overlay. Never over match end either: its own
    // overlay already says who won and how to rematch.
    if (screen === SCREEN_TITLE || state.phase === 'matchEnd' || !b || b.t > b.dur || !b.main) return;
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
    text(ctx, 'Four fighters. One arena. First to 2 rounds.', 640, 214, 20, PALETTE.muted, 'center', 700);
    // Fighter cards.
    drawCard(300, 300, state.fighters[0]);
    drawCard(980, 300, state.fighters[1]);
    text(ctx, 'VS', 640, 370, 44, '#ff5a2a', 'center', 900, '#14101f');
    // Controls.
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    rr(ctx, 330, 440, 620, 150, 12);
    ctx.fill();
    text(ctx, 'P1 — A/D move · W jump · S block · F jab · G kick · H special', 640, 472, 17, PALETTE.text, 'center', 700);
    text(ctx, 'P2 — ←/→ move · ↑ jump · ↓ block · , jab · . kick · / special', 640, 502, 17, PALETTE.text, 'center', 700);
    text(ctx, 'Tap block just before a hit lands to PARRY it · Hold block + kick for a sweep · Full meter fires a SUPER bolt', 640, 532, 15, PALETTE.muted, 'center', 700);
    text(ctx, 'A whiffed attack leaves you open — punish it. Block stops damage, not chip. P pause · M mute', 640, 560, 15, PALETTE.muted, 'center', 700);
    const mode = ui && ui.mode === 'cpu' ? 'VS CPU' : '2 PLAYERS';
    text(ctx, `PRESS 1 — 2 PLAYERS    ·    PRESS 2 — VS CPU    ·    ENTER — CHOOSE FIGHTER (${mode})`, 640, 632, 19, '#ffd166', 'center', 800, '#14101f');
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
    text(ctx, def.moves, cx, cy + 46, 15, PALETTE.meter, 'center', 700);
  }

  /** The character select: four fighters, P1 and P2 cursors, locks. */
  function drawSelect(state, ui) {
    const sel = (ui && ui.sel) || { p1: 0, p2: 1, p1Locked: false, p2Locked: false };
    ctx.fillStyle = 'rgba(12, 8, 24, 0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text(ctx, 'CHOOSE YOUR FIGHTER', 640, 92, 52, '#ffd166', 'center', 900, '#14101f');
    text(ctx, 'P1 picks first with A / D + F  ·  P2 picks with ← / → + ,  ·  Click a card to move, click again to lock', 640, 138, 17, PALETTE.muted, 'center', 700);
    const cardW = 280;
    const gap = 20;
    const x0 = (FIELD.width - (cardW * 4 + gap * 3)) / 2;
    const y0 = 170;
    const cardH = 360;
    for (let i = 0; i < 4; i += 1) {
      const def = FIGHTERS[i];
      const cx = x0 + i * (cardW + gap);
      const ccx = cx + cardW / 2;
      const isP1 = sel.p1 === i;
      const isP2 = sel.p2 === i;
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      rr(ctx, cx, y0, cardW, cardH, 14);
      ctx.fill();
      // Cursor frames: red for P1, blue for P2, gold when both agree.
      if (isP1 || isP2) {
        ctx.lineWidth = isP1 && isP2 ? 6 : 4;
        ctx.strokeStyle = isP1 && isP2 ? '#ffd166' : isP1 ? '#ff5a2a' : '#2fb7ff';
        rr(ctx, cx - 2, y0 - 2, cardW + 4, cardH + 4, 16);
        ctx.stroke();
      }
      if (isP1) text(ctx, 'P1', ccx - cardW / 2 + 26, y0 + 26, 20, '#ff5a2a', 'center', 900, '#14101f');
      if (isP2) text(ctx, 'P2', ccx + cardW / 2 - 26, y0 + 26, 20, '#2fb7ff', 'center', 900, '#14101f');
      if ((isP1 && sel.p1Locked) || (isP2 && sel.p2Locked)) {
        text(ctx, 'LOCKED', ccx, y0 + 26, 16, '#ffd166', 'center', 900, '#14101f');
      }
      // Fighter preview standing on the card.
      const preview = {
        def, x: ccx, y: y0 + 252, facing: 1, state: 'idle', stateT: state.time,
        flash: 0, walkPhase: 0, index: i, attack: null,
      };
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(ccx, y0 + 256, 52, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      drawFighter(preview, state.time);
      text(ctx, def.name, ccx, y0 + 286, 30, def.glow, 'center', 900);
      text(ctx, def.title, ccx, y0 + 312, 16, PALETTE.text, 'center', 700);
      const spd = def.speed >= 350 ? 4 : def.speed >= 310 ? 3 : def.speed >= 250 ? 2 : 1;
      const pwr = def.dmgMul >= 1.3 ? 4 : def.dmgMul >= 1 ? 3 : 2;
      const rch = def.reachMul >= 1.15 ? 4 : def.reachMul >= 1.05 ? 3 : 2;
      const dots = (n) => '●'.repeat(n) + '○'.repeat(4 - n);
      text(ctx, `SPD ${dots(spd)}  PWR ${dots(pwr)}  RCH ${dots(rch)}`, ccx, y0 + 336, 13, PALETTE.muted, 'center', 700);
    }
    text(ctx, sel.p1Locked ? 'P2 — pick your fighter' : 'P1 — pick your fighter', 640, 560, 22, '#ffd166', 'center', 800, '#14101f');
    text(ctx, 'Every fighter has its own reach, speed and damage — and its own bolt. A full meter fires a SUPER.', 640, 592, 17, PALETTE.muted, 'center', 700);
    text(ctx, 'Esc — back to title', 640, 640, 16, PALETTE.muted, 'center', 700);
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(12, 8, 24, 0.6)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text(ctx, 'PAUSED', 640, 330, 72, PALETTE.text, 'center', 900, '#14101f');
    text(ctx, 'P or Esc to resume · R to restart the match', 640, 390, 20, PALETTE.muted, 'center', 700);
  }

  /** The composed victory screen: winner, score, match stats, rematch. */
  function drawMatchEnd(state) {
    const winner = state.fighters[state.winner];
    if (!winner) return;
    const loser = state.fighters[1 - state.winner];
    ctx.fillStyle = 'rgba(12, 8, 24, 0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Gold-framed panel.
    ctx.fillStyle = 'rgba(12, 8, 24, 0.55)';
    rr(ctx, 240, 90, 800, 360, 18);
    ctx.fill();
    ctx.strokeStyle = winner.def.glow;
    ctx.lineWidth = 4;
    rr(ctx, 240, 90, 800, 360, 18);
    ctx.stroke();
    text(ctx, `${winner.def.name} WINS THE MATCH`, 640, 150, 56, winner.def.glow, 'center', 900, '#14101f');
    text(ctx, `${winner.def.title} takes it ${winner.wins} — ${loser.wins}`, 640, 200, 22, PALETTE.text, 'center', 700);
    const s = winner.stats || { dmg: 0, maxCombo: 0, parries: 0 };
    const ls = loser.stats || { dmg: 0, maxCombo: 0, parries: 0 };
    text(ctx, `DAMAGE ${s.dmg}   ·   BEST COMBO x${s.maxCombo}   ·   PARRIES ${s.parries}`, 640, 262, 20, PALETTE.meter, 'center', 800);
    text(ctx, `${loser.def.name} — damage ${ls.dmg} · best combo x${ls.maxCombo} · parries ${ls.parries}`, 640, 298, 17, PALETTE.muted, 'center', 700);
    text(ctx, winner.def.tagline, 640, 344, 18, PALETTE.text, 'center', 700);
    text(ctx, 'Press R or Enter for a rematch', 640, 640, 20, '#ffd166', 'center', 800, '#14101f');
  }

  function draw(state, screen, ui) {
    const time = state.time;
    ctx.save();
    if (state.shake > 0.4) {
      ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    }
    drawStage(time);
    if (screen === SCREEN_SELECT) {
      drawSelect(state, ui);
      ctx.restore();
      return;
    }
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
    drawBanner(state, screen);
    if (state.phase === 'matchEnd') drawMatchEnd(state);
    if (screen === SCREEN_TITLE) drawTitle(state, ui);
    if (screen === SCREEN_PAUSED) drawPaused();
  }

  return { draw };
}
