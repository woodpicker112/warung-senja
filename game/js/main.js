// Bootstrap and the frame loop: input, the cursor that answers back, the
// dialogue box and inventory strip, the win screen, and staged screenshots.
import { SoundBank } from './audio.js';
import { drawWorld } from './scene.js';
import { hotspotAt } from './hotspots.js';
import { actOnHotspot, createGameState, lanternsLitCount, resetGame } from './puzzle.js';
import { drawInventoryStrip } from './inventory.js';
import { stageShot, SHOT_TIME } from './shots.js';

const W = 1280;
const H = 720;
const DIALOGUE = { x: 24, y: 588, w: 800, h: 112 };
const INVENTORY = { x: 840, y: 588, w: 416, h: 112 };
const MUTE_BUTTON = { x: 1198, y: 14, w: 68, h: 34 };

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const state = createGameState();
const sound = new SoundBank();

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const isShot = shotName !== null;
let frozenTime = isShot ? stageShot(shotName, state) : SHOT_TIME;
let lastFrameAt = performance.now();

/** Canvas pixels from a mouse event, whatever the page's display size. */
function toCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function announce(text) {
  statusLine.textContent = text;
}

function drawDialogueBox() {
  const { x, y, w, h } = DIALOGUE;
  ctx.save();
  ctx.fillStyle = 'rgba(20, 10, 26, 0.78)';
  roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#c98a4b';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#f7c873';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(state.dialogue.speaker, x + 16, y + 26);
  ctx.fillStyle = '#f4ead2';
  ctx.font = '19px Georgia, serif';
  wrapText(state.dialogue.text, x + 16, y + 52, w - 32, 25);
  ctx.restore();
}

function wrapText(text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line !== '') lines.push(line);
  lines.slice(0, 2).forEach((l, i) => ctx.fillText(l, x, y + i * lineHeight));
}

function drawTitleBar() {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 10, 26, 0.6)';
  roundRect(14, 12, 560, 38, 10);
  ctx.fill();
  ctx.fillStyle = '#f7c873';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const lit = lanternsLitCount(state);
  ctx.fillText(`WARUNG SENJA  ·  Light the lanterns ${lit}/3, then brew the kopi tubruk`, 28, 31);
  // Mute toggle.
  ctx.fillStyle = 'rgba(20, 10, 26, 0.6)';
  roundRect(MUTE_BUTTON.x, MUTE_BUTTON.y, MUTE_BUTTON.w, MUTE_BUTTON.h, 8);
  ctx.fill();
  ctx.strokeStyle = '#c98a4b';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = state.muted ? '#8a7a68' : '#f7c873';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.muted ? 'MUTE' : 'SOUND', MUTE_BUTTON.x + MUTE_BUTTON.w / 2, MUTE_BUTTON.y + 18);
  ctx.restore();
}

function drawHoverLabel() {
  if (!state.mouseInside || !state.hoverHotspot || isShot) return;
  const label = state.hoverHotspot.label(state);
  ctx.save();
  ctx.font = 'bold 15px Georgia, serif';
  const width = ctx.measureText(label).width + 22;
  let x = state.mouseX + 18;
  let y = state.mouseY - 34;
  if (x + width > W - 10) x = state.mouseX - width - 18;
  if (y < 10) y = state.mouseY + 22;
  ctx.fillStyle = 'rgba(20, 10, 26, 0.88)';
  roundRect(x, y, width, 28, 8);
  ctx.fill();
  ctx.strokeStyle = '#f7c873';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffe9b0';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 11, y + 15);
  ctx.restore();
}

function drawWinScreen() {
  ctx.save();
  ctx.fillStyle = 'rgba(16, 8, 24, 0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#f7c873';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('You did it!', W / 2, 250);
  ctx.fillStyle = '#f4ead2';
  ctx.font = '24px Georgia, serif';
  ctx.fillText('All three lanterns glow, and the kopi tubruk is served.', W / 2, 316);
  ctx.fillText('The night is warm. Mbok Darmi smiles. Terima kasih!', W / 2, 352);
  ctx.fillStyle = '#c98a4b';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Click anywhere to play again  ·  R to restart', W / 2, 430);
  ctx.restore();
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function frame(now) {
  const dt = Math.min(0.1, (now - lastFrameAt) / 1000);
  lastFrameAt = now;
  const time = isShot ? frozenTime : now / 1000;
  if (!isShot) state.elapsedSeconds = time;
  drawWorld(ctx, state, time);
  drawTitleBar();
  drawDialogueBox();
  drawInventoryStrip(ctx, state, INVENTORY.x, INVENTORY.y, INVENTORY.w, INVENTORY.h);
  drawHoverLabel();
  if (state.won) drawWinScreen();
  requestAnimationFrame(frame);
}

canvas.addEventListener('mousemove', (event) => {
  const point = toCanvas(event);
  state.mouseX = point.x;
  state.mouseY = point.y;
  state.mouseInside = true;
  state.hoverHotspot = hotspotAt(state, point.x, point.y);
  const overMute = pointInRect(point.x, point.y, MUTE_BUTTON);
  canvas.style.cursor = state.hoverHotspot || overMute ? 'pointer' : 'default';
});

canvas.addEventListener('mouseleave', () => {
  state.mouseInside = false;
  state.hoverHotspot = null;
  canvas.style.cursor = 'default';
});

canvas.addEventListener('click', (event) => {
  sound.ensure();
  const point = toCanvas(event);
  if (state.won) {
    resetGame(state);
    announce('A new evening at Warung Senja. Help Mbok Darmi light the lanterns.');
    return;
  }
  if (pointInRect(point.x, point.y, MUTE_BUTTON)) {
    state.muted = sound.toggleMute();
    return;
  }
  const hotspot = hotspotAt(state, point.x, point.y);
  if (!hotspot) return;
  actOnHotspot(state, hotspot.id, sound);
  announce(`${state.dialogue.speaker}: ${state.dialogue.text}`);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'm' || event.key === 'M') {
    sound.ensure();
    state.muted = sound.toggleMute();
  } else if (event.key === 'r' || event.key === 'R') {
    resetGame(state);
    announce('A new evening at Warung Senja. Help Mbok Darmi light the lanterns.');
  }
});

// A handle for automated play-testing: the state and the hotspot table.
window.__warung = { state, actOnHotspot, sound };

announce('Warung Senja. Mbok Darmi needs help lighting the lanterns and brewing kopi tubruk before night falls.');
requestAnimationFrame(frame);
