// The story state machine: one small adventure in four story beats.
//   1. find the matches      (they sit on the counter)
//   2. light all three lanterns with them
//   3. take the sugar
//   4. brew the kopi tubruk and serve it to Mbok Darmi
// Nothing is combined with anything: every step follows from the story, and
// Mbok Darmi's dialogue (dialogue.js) remembers exactly where the player is.
import { dialogueForStage, hintForWrongUse } from './dialogue.js';
import { STAGE_ARRIVE, STAGE_MATCHES, STAGE_LANTERNS, STAGE_SUGAR, STAGE_BREWED, STAGE_WON } from './stages.js';

export { STAGE_ARRIVE, STAGE_MATCHES, STAGE_LANTERNS, STAGE_SUGAR, STAGE_BREWED, STAGE_WON };

/** A fresh game: dusk, the lanterns dark, the pot cold, Mbok Darmi waiting. */
export function createGameState() {
  return {
    stage: STAGE_ARRIVE,
    hasMatches: false,
    lanternsLit: [false, false, false],
    hasSugar: false,
    brewed: false,
    served: false,
    won: false,
    dialogue: dialogueForStage(STAGE_ARRIVE),
    hoverHotspot: null,
    mouseX: 0,
    mouseY: 0,
    mouseInside: false,
    muted: false,
    clicks: 0,
    startedAt: 0,
    elapsedSeconds: 0,
  };
}

/** How many lanterns are glowing right now. */
export function lanternsLitCount(state) {
  return state.lanternsLit.filter(Boolean).length;
}

/** The coffee can only brew once the warung is lit and the sugar is in hand. */
export function canBrew(state) {
  return lanternsLitCount(state) === 3 && state.hasSugar && !state.brewed;
}

/** Reset a finished (or abandoned) game back to dusk. */
export function resetGame(state) {
  const fresh = createGameState();
  fresh.muted = state.muted;
  Object.assign(state, fresh);
}

/**
 * Do what the player asked for at hotspot `id`. Returns the sound to play:
 * 'click' | 'strike' | 'chime' | 'pickup' | 'pour' | 'win' | 'none'.
 * Wrong moves never punish: they earn a hint line from Mbok Darmi instead.
 */
export function actOnHotspot(state, id, sound) {
  state.clicks += 1;
  if (state.won) return 'none';

  if (id === 'matches') {
    if (state.hasMatches) return 'none';
    state.hasMatches = true;
    state.stage = STAGE_MATCHES;
    state.dialogue = dialogueForStage(STAGE_MATCHES);
    sound.pickup();
    return 'pickup';
  }

  if (id === 'lantern1' || id === 'lantern2' || id === 'lantern3') {
    const index = Number(id.slice(-1)) - 1;
    if (state.lanternsLit[index]) {
      state.dialogue = { speaker: 'Mbok Darmi', text: 'That one already glows bright and warm. Thank you, dear.' };
      sound.click();
      return 'click';
    }
    if (!state.hasMatches) {
      state.dialogue = hintForWrongUse('lantern-no-matches');
      sound.click();
      return 'click';
    }
    state.lanternsLit[index] = true;
    sound.chime();
    const lit = lanternsLitCount(state);
    if (lit === 3) {
      state.stage = STAGE_LANTERNS;
      state.dialogue = dialogueForStage(STAGE_LANTERNS);
    } else {
      state.dialogue = dialogueForStage(lit === 1 ? 'lantern-one' : 'lantern-two');
    }
    return 'chime';
  }

  if (id === 'sugar') {
    if (state.hasSugar) return 'none';
    state.hasSugar = true;
    if (!state.brewed) {
      state.stage = STAGE_SUGAR;
      state.dialogue = dialogueForStage(STAGE_SUGAR);
    }
    sound.pickup();
    return 'pickup';
  }

  if (id === 'pot') {
    if (state.brewed) {
      state.dialogue = { speaker: 'Mbok Darmi', text: 'The coffee is brewed and waiting. Bring it to me, dear!' };
      sound.click();
      return 'click';
    }
    if (!canBrew(state)) {
      state.dialogue = hintForWrongUse(lanternsLitCount(state) < 3 ? 'pot-too-early' : 'pot-no-sugar');
      sound.click();
      return 'click';
    }
    state.brewed = true;
    state.stage = STAGE_BREWED;
    state.dialogue = dialogueForStage(STAGE_BREWED);
    sound.pour();
    return 'pour';
  }

  if (id === 'mbok') {
    if (state.brewed) {
      state.served = true;
      state.won = true;
      state.stage = STAGE_WON;
      state.dialogue = dialogueForStage(STAGE_WON);
      sound.win();
      return 'win';
    }
    state.dialogue = dialogueForStage(state.stage);
    sound.click();
    return 'click';
  }

  if (id === 'traveller') {
    state.dialogue = {
      speaker: 'You',
      text: 'A long road behind me, and the smell of coffee ahead. One more favour for Mbok Darmi, then I rest.',
    };
    sound.click();
    return 'click';
  }

  return 'none';
}
