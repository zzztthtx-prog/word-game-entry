// Keyboard and mouse input: typing in the word box, clicking tiles to spell, and the
// Start / Refresh / Finish / Play-again buttons. Returns the actions pressed since the
// last read, so the loop owns every screen change.
import { WILD } from './config.js';

export const ACTION_START = 1;
export const ACTION_REFRESH = 2;
export const ACTION_FINISH = 4;
export const ACTION_AGAIN = 8;
export const ACTION_PLAY = 16;

export function createInput(renderer) {
  let actions = 0;
  let tileLetter = null;

  const press = (flag) => {
    actions |= flag;
  };

  document.getElementById('start-btn').addEventListener('click', () => press(ACTION_START));
  document.getElementById('again-btn').addEventListener('click', () => press(ACTION_AGAIN));
  renderer.refreshBtn.addEventListener('click', () => press(ACTION_REFRESH));
  renderer.finishBtn.addEventListener('click', () => press(ACTION_FINISH));

  document.getElementById('play-form').addEventListener('submit', (event) => {
    event.preventDefault();
    press(ACTION_PLAY);
  });

  function onTileClick(tile) {
    if (tile.wild) {
      tileLetter = WILD;
      return;
    }
    renderer.input.value = `${renderer.input.value}${tile.letter}`;
    renderer.input.focus();
  }

  function takeActions() {
    const taken = actions;
    actions = 0;
    return taken;
  }

  /** A wild tile was clicked since the last read: the player must type the letter. */
  function takeWildNote() {
    const noted = tileLetter === WILD;
    tileLetter = null;
    return noted;
  }

  return { takeActions, takeWildNote, onTileClick };
}
