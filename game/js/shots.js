// The staged scenes behind ?shot=cover|brew|end: real game states, set
// directly (the same fields a player reaches by clicking), with the clock
// frozen so the frame is identical every run. Any other name is the cover.
import { dialogueForStage } from './dialogue.js';
import { STAGE_BREWED, STAGE_LANTERNS, STAGE_SUGAR, STAGE_WON } from './stages.js';

/** The frozen clock (seconds) every staged shot uses. */
export const SHOT_TIME = 2.6;

/**
 * Put `state` into the named scene and return the shot's clock.
 * cover: matches + sugar carried, one lantern lit, Mbok Darmi mid-sentence.
 * brew:  all lanterns lit, coffee brewed, ready to serve.
 * end:   coffee served, the win screen up, every lantern glowing.
 */
export function stageShot(name, state) {
  if (name === 'brew') {
    state.hasMatches = true;
    state.lanternsLit = [true, true, true];
    state.hasSugar = true;
    state.brewed = true;
    state.stage = STAGE_BREWED;
    state.dialogue = dialogueForStage(STAGE_BREWED);
  } else if (name === 'end') {
    state.hasMatches = true;
    state.lanternsLit = [true, true, true];
    state.hasSugar = true;
    state.brewed = true;
    state.served = true;
    state.won = true;
    state.stage = STAGE_WON;
    state.dialogue = dialogueForStage(STAGE_WON);
  } else {
    state.hasMatches = true;
    state.lanternsLit = [true, false, false];
    state.hasSugar = true;
    state.stage = STAGE_SUGAR;
    state.dialogue = {
      speaker: 'Mbok Darmi',
      text: 'One lantern glows! Two more, and the warung will shine like a firefly.',
    };
  }
  state.elapsedSeconds = SHOT_TIME;
  return SHOT_TIME;
}
