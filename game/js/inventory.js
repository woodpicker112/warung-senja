// The inventory strip: what the traveller carries, drawn as little painted
// icons in wooden slots at the bottom of the screen. Two objects is the most
// the strip ever needs to show at once for the story's cover moment.
import { lanternsLitCount } from './puzzle.js';

export const ITEM_MATCHES = 'matches';
export const ITEM_SUGAR = 'sugar';
export const ITEM_COFFEE = 'coffee';

/** The items the player carries right now, in the order they were found. */
export function carriedItems(state) {
  const items = [];
  if (state.hasMatches && !state.brewed) items.push(ITEM_MATCHES);
  if (state.hasMatches && state.brewed) items.push(ITEM_MATCHES);
  if (state.hasSugar) items.push(ITEM_SUGAR);
  if (state.brewed && !state.served) items.push(ITEM_COFFEE);
  return items;
}

/** Draw one inventory icon (matches box, sugar jar, coffee cup) at (x, y). */
export function drawItemIcon(ctx, item, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  if (item === ITEM_MATCHES) {
    // A little red matchbox with matches poking out.
    ctx.fillStyle = '#c0392b';
    roundRect(ctx, -size * 0.42, -size * 0.18, size * 0.84, size * 0.42, 3);
    ctx.fill();
    ctx.fillStyle = '#f5d76e';
    ctx.fillRect(-size * 0.42, -size * 0.18, size * 0.84, size * 0.1);
    ctx.strokeStyle = '#f4e3c2';
    ctx.lineWidth = size * 0.07;
    ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * size * 0.2, -size * 0.18);
      ctx.lineTo(i * size * 0.26, -size * 0.5);
      ctx.stroke();
      ctx.fillStyle = '#e74c3c';
      ctx.beginPath();
      ctx.arc(i * size * 0.26, -size * 0.52, size * 0.06, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (item === ITEM_SUGAR) {
    // A glass jar of white sugar with a wooden lid.
    ctx.fillStyle = '#8b5a2b';
    roundRect(ctx, -size * 0.34, -size * 0.48, size * 0.68, size * 0.14, 3);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    roundRect(ctx, -size * 0.3, -size * 0.34, size * 0.6, size * 0.66, 5);
    ctx.fill();
    ctx.fillStyle = '#fdf6e3';
    ctx.beginPath();
    ctx.moveTo(-size * 0.3, size * 0.1);
    ctx.lineTo(size * 0.3, size * 0.1);
    ctx.lineTo(size * 0.24, size * 0.32);
    ctx.lineTo(-size * 0.24, size * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7a4a1f';
    ctx.font = `bold ${Math.round(size * 0.22)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('GULA', 0, size * 0.02);
  } else if (item === ITEM_COFFEE) {
    // A steaming cup of kopi tubruk.
    ctx.strokeStyle = '#f4e3c2';
    ctx.lineWidth = size * 0.06;
    ctx.beginPath();
    ctx.arc(size * 0.3, 0, size * 0.2, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.fillStyle = '#2c6e6a';
    ctx.beginPath();
    ctx.moveTo(-size * 0.32, -size * 0.2);
    ctx.lineTo(size * 0.32, -size * 0.2);
    ctx.lineTo(size * 0.22, size * 0.32);
    ctx.lineTo(-size * 0.22, size * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a2417';
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.2, size * 0.32, size * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
    drawSteamWisp(ctx, -size * 0.1, -size * 0.3, size * 0.3, 0.4);
    drawSteamWisp(ctx, size * 0.12, -size * 0.3, size * 0.26, 1.1);
  }
  ctx.restore();
}

/** A thin rising curl of steam, drawn as a wavy line. */
export function drawSteamWisp(ctx, x, y, height, phase) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = 'rgba(255, 244, 214, 0.75)';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= 12; i += 1) {
    const t = i / 12;
    const px = Math.sin(t * Math.PI * 2 + phase) * 5;
    const py = -t * height;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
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

/**
 * Draw the inventory strip: a labelled wooden tray with one slot per item the
 * player carries, plus empty slots showing what the tray can hold.
 */
export function drawInventoryStrip(ctx, state, x, y, w, h) {
  const items = carriedItems(state);
  ctx.save();
  ctx.fillStyle = 'rgba(20, 10, 26, 0.72)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = '#c98a4b';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#f7c873';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', x + 12, y + 16);
  const slot = 62;
  const gap = 10;
  const totalSlots = 3;
  const startX = x + 12;
  const slotY = y + 30;
  for (let i = 0; i < totalSlots; i += 1) {
    const sx = startX + i * (slot + gap);
    ctx.fillStyle = 'rgba(255, 220, 160, 0.10)';
    roundRect(ctx, sx, slotY, slot, slot, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(201, 138, 75, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    if (i < items.length) {
      drawItemIcon(ctx, items[i], sx + slot / 2, slotY + slot / 2 + 4, 40);
    }
  }
  ctx.fillStyle = '#e8d9b8';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'left';
  const lit = lanternsLitCount(state);
  ctx.fillText(`Lanterns ${lit}/3`, x + 12, y + h - 12);
  ctx.restore();
}
