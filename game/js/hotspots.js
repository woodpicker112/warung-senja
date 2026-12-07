// The clickable things in the warung: where they sit, when they show, when
// they glow, and what they are called when the cursor rests on them.
import { lanternsLitCount, canBrew } from './puzzle.js';

/**
 * One hotspot: an id, a centre and radius, a label, and three rules.
 * visible(state): draw the marker at all. usable(state): it answers back now
 * (it glows). label(state): the verb the cursor shows.
 */
export const HOTSPOTS = [
  {
    id: 'matches',
    x: 470, y: 458, r: 36,
    label: () => 'Take the matches',
    visible: (state) => !state.hasMatches,
    usable: () => true,
  },
  {
    id: 'lantern1',
    x: 500, y: 302, r: 42,
    label: (state) => (state.lanternsLit[0] ? 'Lantern — lit' : 'Light the lantern'),
    visible: () => true,
    usable: (state) => state.hasMatches && !state.lanternsLit[0],
  },
  {
    id: 'lantern2',
    x: 640, y: 292, r: 42,
    label: (state) => (state.lanternsLit[1] ? 'Lantern — lit' : 'Light the lantern'),
    visible: () => true,
    usable: (state) => state.hasMatches && !state.lanternsLit[1],
  },
  {
    id: 'lantern3',
    x: 780, y: 302, r: 42,
    label: (state) => (state.lanternsLit[2] ? 'Lantern — lit' : 'Light the lantern'),
    visible: () => true,
    usable: (state) => state.hasMatches && !state.lanternsLit[2],
  },
  {
    id: 'sugar',
    x: 600, y: 452, r: 36,
    label: () => 'Take the sugar',
    visible: (state) => !state.hasSugar,
    usable: () => true,
  },
  {
    id: 'pot',
    x: 726, y: 448, r: 40,
    label: (state) => (state.brewed ? 'Coffee is ready' : 'Brew the kopi tubruk'),
    visible: () => true,
    usable: (state) => canBrew(state) || state.brewed,
  },
  {
    id: 'mbok',
    x: 860, y: 392, r: 78,
    label: (state) => (state.brewed ? 'Serve the coffee to Mbok Darmi' : 'Talk to Mbok Darmi'),
    visible: () => true,
    usable: (state) => state.brewed,
  },
  {
    id: 'traveller',
    x: 208, y: 452, r: 64,
    label: () => 'You — the traveller',
    visible: () => true,
    usable: () => false,
  },
];

/** The topmost visible hotspot under canvas point (x, y), or null. */
export function hotspotAt(state, x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
    const h = HOTSPOTS[i];
    if (!h.visible(state)) continue;
    const dx = x - h.x;
    const dy = y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
}

/** The hotspots that should glow right now (the next thing the story wants). */
export function glowingHotspots(state) {
  return HOTSPOTS.filter((h) => h.visible(state) && h.usable(state));
}
