// Painting the warung at dusk: sky, sun, hills, palms, the wooden stall, the
// three hanging lanterns, Mbok Darmi behind her counter, and the traveller.
// Everything is drawn with canvas paths — no image files, no network.
// `time` is seconds; staged screenshots freeze it so the frame is identical
// every run, while live play lets the lanterns flicker and fireflies drift.
import { glowingHotspots } from './hotspots.js';
import { drawSteamWisp } from './inventory.js';

const W = 1280;
const H = 720;
const HORIZON = 520;

/** A cheap deterministic pseudo-random number from an integer seed. */
function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, HORIZON);
  sky.addColorStop(0, '#241448');
  sky.addColorStop(0.45, '#6d2a5e');
  sky.addColorStop(0.75, '#c65a3c');
  sky.addColorStop(1, '#f7a54e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, HORIZON + 2);

  // Early stars, fading in as the sky darkens upward.
  for (let i = 0; i < 46; i += 1) {
    const x = hash(i) * W;
    const y = hash(i + 100) * 200;
    const twinkle = 0.35 + 0.4 * Math.abs(Math.sin(time * 0.9 + i));
    ctx.fillStyle = `rgba(255, 240, 200, ${twinkle.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, 1.4 + hash(i + 200) * 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // The low sun, half sunk behind the hills.
  const sunGlow = ctx.createRadialGradient(1020, 462, 8, 1020, 462, 150);
  sunGlow.addColorStop(0, 'rgba(255, 214, 130, 0.9)');
  sunGlow.addColorStop(0.5, 'rgba(255, 150, 80, 0.35)');
  sunGlow.addColorStop(1, 'rgba(255, 150, 80, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(850, 300, 340, 240);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(1020, 462, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff9e57';
  ctx.beginPath();
  ctx.arc(1020, 462, 44, 0, Math.PI);
  ctx.fill();

  // Distant hills, two dark ridges.
  ctx.fillStyle = '#3a2050';
  ctx.beginPath();
  ctx.moveTo(0, HORIZON);
  ctx.quadraticCurveTo(220, 430, 480, HORIZON);
  ctx.quadraticCurveTo(700, 470, 900, HORIZON);
  ctx.quadraticCurveTo(1100, 440, W, HORIZON);
  ctx.lineTo(W, HORIZON + 4);
  ctx.lineTo(0, HORIZON + 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c183e';
  ctx.beginPath();
  ctx.moveTo(0, HORIZON);
  ctx.quadraticCurveTo(300, 478, 620, HORIZON);
  ctx.quadraticCurveTo(950, 488, W, HORIZON);
  ctx.lineTo(W, HORIZON + 4);
  ctx.lineTo(0, HORIZON + 4);
  ctx.closePath();
  ctx.fill();

  drawPalm(ctx, 82, HORIZON, 1.15, time);
  drawPalm(ctx, 1212, HORIZON, 0.95, time);

  // The dirt road and grass at the warung's feet.
  const ground = ctx.createLinearGradient(0, HORIZON, 0, H);
  ground.addColorStop(0, '#4a2c1e');
  ground.addColorStop(1, '#241209');
  ctx.fillStyle = ground;
  ctx.fillRect(0, HORIZON, W, H - HORIZON);
  ctx.fillStyle = 'rgba(255, 190, 120, 0.08)';
  ctx.beginPath();
  ctx.ellipse(640, 640, 560, 46, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawPalm(ctx, x, baseY, scale, time) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#1d0f2e';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(6, -60, -6, -118);
  ctx.stroke();
  const sway = Math.sin(time * 0.7 + x) * 3;
  ctx.fillStyle = '#1d0f2e';
  for (let i = 0; i < 6; i += 1) {
    const angle = -Math.PI * (0.08 + i * 0.16) + sway * 0.01;
    ctx.save();
    ctx.translate(-6, -118);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(34, -12, 62, 6);
    ctx.quadraticCurveTo(30, 4, 0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#1d0f2e';
  ctx.beginPath();
  ctx.arc(-6, -118, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWarung(ctx) {
  // Back wall: warm planks with a batik stripe.
  ctx.fillStyle = '#5a3423';
  ctx.fillRect(400, 250, 500, 232);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 2;
  for (let x = 420; x < 900; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 250);
    ctx.lineTo(x, 482);
    ctx.stroke();
  }
  ctx.fillStyle = '#8e4f6e';
  ctx.fillRect(400, 300, 500, 26);
  ctx.fillStyle = '#e8b04b';
  for (let x = 412; x < 900; x += 34) {
    ctx.beginPath();
    ctx.moveTo(x, 313);
    ctx.lineTo(x + 10, 303);
    ctx.lineTo(x + 20, 313);
    ctx.lineTo(x + 10, 323);
    ctx.closePath();
    ctx.fill();
  }

  // Roof: terracotta tiles over a dark beam.
  ctx.fillStyle = '#7a3b22';
  ctx.beginPath();
  ctx.moveTo(348, 252);
  ctx.lineTo(640, 168);
  ctx.lineTo(932, 252);
  ctx.lineTo(908, 252);
  ctx.lineTo(640, 192);
  ctx.lineTo(372, 252);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a8542f';
  ctx.beginPath();
  ctx.moveTo(360, 252);
  ctx.lineTo(640, 176);
  ctx.lineTo(920, 252);
  ctx.lineTo(920, 240);
  ctx.lineTo(640, 164);
  ctx.lineTo(360, 240);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 12; i += 1) {
    const x = 372 + i * 46;
    // The roof's top edge slopes up to the apex and back down: tile seams
    // run a short way down from that edge, never above it.
    const slopeY = x <= 640 ? 240 - ((x - 360) / 280) * 76 : 164 + ((x - 640) / 280) * 76;
    ctx.beginPath();
    ctx.moveTo(x, slopeY + 2);
    ctx.lineTo(x, slopeY + 13);
    ctx.stroke();
  }
  // String lights along the roof edge.
  for (let i = 0; i < 13; i += 1) {
    const t = i / 12;
    const x = 380 + t * 520;
    const y = 252 - Math.sin(t * Math.PI) * 62 + 8;
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // The painted sign.
  ctx.fillStyle = '#2f1a10';
  roundRect(ctx, 528, 196, 224, 44, 8);
  ctx.fill();
  ctx.strokeStyle = '#e8b04b';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#f7c873';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WARUNG SENJA', 640, 219);

  // Posts and the counter.
  ctx.fillStyle = '#4a2a18';
  ctx.fillRect(382, 252, 16, 308);
  ctx.fillRect(902, 252, 16, 308);
  const counter = ctx.createLinearGradient(0, 478, 0, 560);
  counter.addColorStop(0, '#8a5a30');
  counter.addColorStop(1, '#5f3a1d');
  ctx.fillStyle = counter;
  ctx.fillRect(396, 478, 508, 82);
  ctx.fillStyle = '#a8763e';
  ctx.fillRect(396, 478, 508, 10);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.lineWidth = 2;
  for (let x = 420; x < 904; x += 44) {
    ctx.beginPath();
    ctx.moveTo(x, 488);
    ctx.lineTo(x, 560);
    ctx.stroke();
  }
}

function drawLantern(ctx, x, y, lit, time, index) {
  // String from the beam.
  ctx.strokeStyle = '#2f1a10';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, 252);
  ctx.lineTo(x, y - 26);
  ctx.stroke();
  const flicker = lit ? 0.85 + 0.15 * Math.sin(time * 7 + index * 2.1) : 0;
  if (lit) {
    const glow = ctx.createRadialGradient(x, y, 4, x, y, 74);
    glow.addColorStop(0, `rgba(255, 190, 90, ${0.55 * flicker})`);
    glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 80, y - 80, 160, 160);
  }
  // The paper lantern body.
  ctx.fillStyle = lit ? '#ffb347' : '#7a5a4a';
  ctx.beginPath();
  ctx.ellipse(x, y, 24, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = lit ? '#d98a2b' : '#4a3428';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.strokeStyle = lit ? 'rgba(217, 138, 43, 0.8)' : 'rgba(74, 52, 40, 0.8)';
  ctx.lineWidth = 1.5;
  for (let dy = -18; dy <= 18; dy += 9) {
    ctx.beginPath();
    ctx.ellipse(x, y + dy, 24 * Math.sqrt(Math.max(0, 1 - (dy / 30) * (dy / 30))), 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#2f1a10';
  ctx.fillRect(x - 8, y - 36, 16, 8);
  ctx.fillRect(x - 8, y + 28, 16, 6);
  if (lit) {
    ctx.fillStyle = `rgba(255, 240, 180, ${0.9 * flicker})`;
    ctx.beginPath();
    ctx.ellipse(x, y, 10, 16 + 3 * Math.sin(time * 9 + index), 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMbokDarmi(ctx, time) {
  const x = 860;
  const bob = Math.sin(time * 1.2) * 1.5;
  ctx.save();
  ctx.translate(x, bob);
  // Kebaya and apron behind the counter.
  ctx.fillStyle = '#2c6e6a';
  ctx.beginPath();
  ctx.moveTo(-52, 482);
  ctx.quadraticCurveTo(-56, 400, -34, 384);
  ctx.lineTo(34, 384);
  ctx.quadraticCurveTo(56, 400, 52, 482);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4e3c2';
  ctx.beginPath();
  ctx.moveTo(-30, 482);
  ctx.lineTo(-24, 398);
  ctx.lineTo(24, 398);
  ctx.lineTo(30, 482);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c98a4b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-24, 398);
  ctx.lineTo(24, 398);
  ctx.stroke();
  // Her arm resting on the counter.
  ctx.strokeStyle = '#2c6e6a';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-38, 410);
  ctx.quadraticCurveTo(-58, 448, -44, 478);
  ctx.stroke();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(-44, 478, 8, 0, Math.PI * 2);
  ctx.fill();
  // Head, kerchief and bun.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, 352, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1e';
  ctx.beginPath();
  ctx.arc(0, 324, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c6e6a';
  ctx.beginPath();
  ctx.arc(0, 348, 28, Math.PI, 0);
  ctx.quadraticCurveTo(0, 322, 28, 344);
  ctx.lineTo(28, 336);
  ctx.quadraticCurveTo(0, 312, -28, 336);
  ctx.lineTo(-28, 344);
  ctx.quadraticCurveTo(0, 322, 0, 348);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b04b';
  ctx.beginPath();
  ctx.arc(0, 322, 5, 0, Math.PI * 2);
  ctx.fill();
  // Face: kind eyes, a smile, rosy cheeks.
  ctx.fillStyle = '#2b1a12';
  ctx.beginPath();
  ctx.arc(-10, 352, 2.6, 0, Math.PI * 2);
  ctx.arc(10, 352, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b1a12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 360, 8, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = 'rgba(214, 90, 90, 0.45)';
  ctx.beginPath();
  ctx.arc(-17, 361, 5, 0, Math.PI * 2);
  ctx.arc(17, 361, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTraveller(ctx, time) {
  const x = 208;
  const y = 452;
  const sway = Math.sin(time * 1.4) * 1.2;
  ctx.save();
  ctx.translate(x + sway, y);
  // Backpack on his far side.
  ctx.fillStyle = '#6e3b1f';
  roundRect(ctx, -52, -96, 26, 62, 8);
  ctx.fill();
  ctx.fillStyle = '#8a5a30';
  ctx.fillRect(-52, -78, 26, 8);
  // Legs and boots.
  ctx.strokeStyle = '#2e2a33';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -52);
  ctx.lineTo(-10, 0);
  ctx.moveTo(8, -52);
  ctx.lineTo(14, 0);
  ctx.stroke();
  ctx.fillStyle = '#4a2a18';
  ctx.beginPath();
  ctx.ellipse(-11, 2, 11, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(16, 2, 11, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Shirt and arms.
  ctx.fillStyle = '#c98a2b';
  roundRect(ctx, -24, -118, 48, 70, 10);
  ctx.fill();
  ctx.strokeStyle = '#c98a2b';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(-20, -108);
  ctx.quadraticCurveTo(-34, -80, -26, -56);
  ctx.moveTo(20, -108);
  ctx.quadraticCurveTo(36, -84, 30, -62);
  ctx.stroke();
  // Head and wide-brim hat.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -136, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a30';
  ctx.beginPath();
  ctx.ellipse(0, -148, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -152, 15, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#2b1a12';
  ctx.beginPath();
  ctx.arc(8, -136, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCounterItems(ctx, state, time) {
  // Matches box, waiting on the counter.
  if (!state.hasMatches) {
    ctx.save();
    ctx.translate(470, 458);
    ctx.fillStyle = '#c0392b';
    roundRect(ctx, -26, -10, 52, 24, 3);
    ctx.fill();
    ctx.fillStyle = '#f5d76e';
    ctx.fillRect(-26, -10, 52, 6);
    ctx.strokeStyle = '#f4e3c2';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 10, -10);
      ctx.lineTo(i * 12, -26);
      ctx.stroke();
      ctx.fillStyle = '#e74c3c';
      ctx.beginPath();
      ctx.arc(i * 12, -28, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  // Sugar jar with its GULA label.
  if (!state.hasSugar) {
    ctx.save();
    ctx.translate(600, 452);
    ctx.fillStyle = '#8b5a2b';
    roundRect(ctx, -20, -28, 40, 9, 3);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    roundRect(ctx, -18, -19, 36, 40, 5);
    ctx.fill();
    ctx.fillStyle = '#fdf6e3';
    ctx.beginPath();
    ctx.moveTo(-18, 4);
    ctx.lineTo(18, 4);
    ctx.lineTo(14, 21);
    ctx.lineTo(-14, 21);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7a4a1f';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GULA', 0, -2);
    ctx.restore();
  }
  // The coffee pot on its little stove, steaming once the coffee brews.
  ctx.save();
  ctx.translate(726, 448);
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(-30, 20, 60, 8);
  ctx.fillStyle = state.brewed ? '#3a2417' : '#5a5a5a';
  ctx.beginPath();
  ctx.moveTo(-24, 20);
  ctx.quadraticCurveTo(-28, -12, -12, -18);
  ctx.lineTo(14, -18);
  ctx.quadraticCurveTo(28, -12, 24, 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c2c2c';
  ctx.beginPath();
  ctx.moveTo(-12, -18);
  ctx.lineTo(14, -18);
  ctx.lineTo(10, -26);
  ctx.lineTo(-8, -26);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2c2c2c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(24, 4);
  ctx.quadraticCurveTo(38, -2, 32, -14);
  ctx.stroke();
  if (state.brewed) {
    drawSteamWisp(ctx, -6, -28, 34, time * 2);
    drawSteamWisp(ctx, 8, -28, 28, time * 2 + 1.2);
  }
  ctx.restore();
}

function drawFireflies(ctx, state, time) {
  for (let i = 0; i < 18; i += 1) {
    const baseX = 60 + hash(i + 300) * 1160;
    const baseY = 540 + hash(i + 400) * 140;
    const x = baseX + Math.sin(time * 0.5 + i * 1.7) * 18;
    const y = baseY + Math.cos(time * 0.4 + i * 2.3) * 10;
    const glow = 0.4 + 0.5 * Math.abs(Math.sin(time * 1.6 + i));
    ctx.fillStyle = `rgba(255, 230, 130, ${glow.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 230, 130, ${(glow * 0.25).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHotspotRings(ctx, state, time) {
  const glowing = glowingHotspots(state);
  const pulse = 0.6 + 0.4 * Math.sin(time * 4);
  for (const h of glowing) {
    ctx.save();
    ctx.strokeStyle = `rgba(255, 214, 120, ${0.55 + 0.35 * pulse})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r + 4 + pulse * 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // A little four-point star above the ring, so the hotspot reads at a glance.
    const sx = h.x;
    const sy = h.y - h.r - 16;
    ctx.fillStyle = `rgba(255, 220, 140, ${0.8 + 0.2 * pulse})`;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 8);
    ctx.quadraticCurveTo(sx + 2, sy - 2, sx + 8, sy);
    ctx.quadraticCurveTo(sx + 2, sy + 2, sx, sy + 8);
    ctx.quadraticCurveTo(sx - 2, sy + 2, sx - 8, sy);
    ctx.quadraticCurveTo(sx - 2, sy - 2, sx, sy - 8);
    ctx.fill();
    ctx.restore();
  }
}

/** Paint the whole world for this frame. UI chrome lives in main.js. */
export function drawWorld(ctx, state, time) {
  ctx.clearRect(0, 0, W, H);
  drawSky(ctx, time);
  drawWarung(ctx);
  drawLantern(ctx, 500, 302, state.lanternsLit[0], time, 0);
  drawLantern(ctx, 640, 292, state.lanternsLit[1], time, 1);
  drawLantern(ctx, 780, 302, state.lanternsLit[2], time, 2);
  drawCounterItems(ctx, state, time);
  drawMbokDarmi(ctx, time);
  drawTraveller(ctx, time);
  drawFireflies(ctx, state, time);
  drawHotspotRings(ctx, state, time);
}
