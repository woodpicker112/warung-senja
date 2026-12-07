// Mbok Darmi remembers everything the player has done: her line changes at
// every beat of the story, and a wrong move earns a gentle hint, never a scold.
import { STAGE_ARRIVE, STAGE_MATCHES, STAGE_LANTERNS, STAGE_SUGAR, STAGE_BREWED, STAGE_WON } from './stages.js';

const MBOK = 'Mbok Darmi';

const LINES = {
  [STAGE_ARRIVE]: {
    speaker: MBOK,
    text: 'Selamat sore, traveller! Night is coming and my lanterns are still dark. Could you help an old woman?',
  },
  [STAGE_MATCHES]: {
    speaker: MBOK,
    text: 'Ah, the matches! Now light my three lanterns, dear — one by one, before the dark settles.',
  },
  'lantern-one': {
    speaker: MBOK,
    text: 'One lantern glows! Two more, and the warung will shine like a firefly.',
  },
  'lantern-two': {
    speaker: MBOK,
    text: 'Two shining! Just one more lantern, then we brew my kopi tubruk.',
  },
  [STAGE_LANTERNS]: {
    speaker: MBOK,
    text: 'All three lanterns are lit — the warung glows! Now take the sugar, and we brew my kopi tubruk.',
  },
  [STAGE_SUGAR]: {
    speaker: MBOK,
    text: 'Sugar in hand! Stir it into the pot on the stove and brew the coffee, dear.',
  },
  [STAGE_BREWED]: {
    speaker: MBOK,
    text: 'The coffee smells wonderful! Bring it to me, dear — my old hands are shaking.',
  },
  [STAGE_WON]: {
    speaker: MBOK,
    text: 'Terima kasih, traveller. The night is warm, the coffee is sweet. You are welcome here always.',
  },
};

const HINTS = {
  'lantern-no-matches': {
    speaker: MBOK,
    text: 'Those lanterns need a flame, dear — find the matches on my counter first.',
  },
  'pot-too-early': {
    speaker: MBOK,
    text: 'Patience! Light the lanterns first — coffee tastes better under their glow.',
  },
  'pot-no-sugar': {
    speaker: MBOK,
    text: 'The pot is ready, but kopi tubruk needs sugar. Take the jar from the counter.',
  },
};

/** Mbok Darmi's line for the story beat `stage`. */
export function dialogueForStage(stage) {
  return LINES[stage] ?? LINES[STAGE_ARRIVE];
}

/** Her hint when the player tries the wrong thing at the wrong time. */
export function hintForWrongUse(kind) {
  return HINTS[kind] ?? LINES[STAGE_ARRIVE];
}
