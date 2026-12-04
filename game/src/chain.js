// The chain: the round's rules and state, with no drawing and no browser in it.
// A word is accepted only when it (1) is in the dictionary, (2) starts with the last
// letter of the previous word, and (3) can be spelled from the rack. A played word is
// consumed from the rack except for its last letter, which stays on the table as the
// link to the next word; the rack then draws (length - 2) fresh tiles, so it slowly
// drains: long words pay better but burn the fuel faster.
import { DRAW, LENGTH_BONUS, MAX_WORD, MIN_WORD, REFRESH, ROUND_SECONDS } from './config.js';
import { WORD_SET } from './words.js';
import { createRack, missingLetters, tilesForWord } from './rack.js';

export const REJECT_TOO_SHORT = 'too-short';
export const REJECT_TOO_LONG = 'too-long';
export const REJECT_NOT_WORD = 'not-word';
export const REJECT_WRONG_START = 'wrong-start';
export const REJECT_NO_TILES = 'no-tiles';
export const REJECT_REPEAT = 'repeat';

export function createChain(random) {
  const rack = createRack(random);
  const state = {
    words: [], // { word, points, letterPoints, bonus, used }
    tiles: [],
    score: 0,
    timeLeft: ROUND_SECONDS,
    refreshes: REFRESH.uses,
    over: false,
    longest: '',
    flow: 0, // consecutive words of 5+ letters; 3 in a row earns a flow bonus
  };

  function reset() {
    state.words = [];
    state.tiles = rack.deal();
    state.score = 0;
    state.timeLeft = ROUND_SECONDS;
    state.refreshes = REFRESH.uses;
    state.over = false;
    state.longest = '';
    state.flow = 0;
  }

  /** The letter the next word must start with, or null for the first word. */
  function requiredStart() {
    if (state.words.length === 0) return null;
    return state.words[state.words.length - 1].word.slice(-1);
  }

  function lengthBonus(word) {
    for (const band of LENGTH_BONUS) if (word.length >= band.min) return band.points;
    return 0;
  }

  /**
   * Check a word without changing anything. Returns { ok: true, ... } or
   * { ok: false, reason, detail } where detail is the human-readable why.
   */
  function check(word) {
    const clean = word.trim().toUpperCase();
    if (clean.length < MIN_WORD) return { ok: false, reason: REJECT_TOO_SHORT, detail: `too short — words need at least ${MIN_WORD} letters` };
    if (clean.length > MAX_WORD) return { ok: false, reason: REJECT_TOO_LONG, detail: `too long — at most ${MAX_WORD} letters` };
    if (!/^[A-Z]+$/.test(clean)) return { ok: false, reason: REJECT_NOT_WORD, detail: 'letters A–Z only' };
    if (!WORD_SET.has(clean.toLowerCase())) return { ok: false, reason: REJECT_NOT_WORD, detail: `"${clean}" is not in this game's word list` };
    if (state.words.some((entry) => entry.word === clean)) return { ok: false, reason: REJECT_REPEAT, detail: `"${clean}" is already in your chain` };
    const start = requiredStart();
    if (start !== null && clean[0] !== start) {
      return { ok: false, reason: REJECT_WRONG_START, detail: `your chain ends in ${start} — the next word must start with ${start}` };
    }
    const used = tilesForWord(clean, state.tiles);
    if (used === null) {
      const missing = missingLetters(clean, state.tiles);
      return { ok: false, reason: REJECT_NO_TILES, detail: `your rack has no ${missing.join(', ')} for "${clean}" — refresh or play another word` };
    }
    const letterPoints = used.reduce((sum, pick) => sum + pick.tile.points, 0);
    const bonus = lengthBonus(clean);
    return { ok: true, word: clean, used, letterPoints, bonus, points: letterPoints + bonus };
  }

  /** Play a word that check() already accepted. Returns the scored entry. */
  function play(checked) {
    // The word's last letter stays on the table as the link to the next word: only
    // the other tiles are consumed, so the next word's starting letter is always there.
    const linkTile = checked.used[checked.used.length - 1].tile;
    const usedSet = new Set(checked.used.map((pick) => pick.tile));
    usedSet.delete(linkTile);
    state.tiles = state.tiles.filter((tile) => !usedSet.has(tile));
    const drawn = rack.draw(
      Math.max(DRAW.min, Math.min(DRAW.max, checked.word.length - DRAW.minus)),
      state.words.length + 1,
    );
    state.tiles.push(...drawn);
    const entry = {
      word: checked.word,
      points: checked.points,
      letterPoints: checked.letterPoints,
      bonus: checked.bonus,
      used: checked.used,
      drawn: drawn.length,
    };
    state.words.push(entry);
    state.score += checked.points;
    if (checked.word.length > state.longest.length) state.longest = checked.word;
    state.flow = checked.word.length >= 5 ? state.flow + 1 : 0;
    if (state.flow === 3) {
      state.score += 15;
      entry.flowBonus = 15;
      state.flow = 0;
    }
    return entry;
  }

  /** Spend one refresh: a whole new rack, at the point cost. Returns false when none left. */
  function refresh() {
    if (state.refreshes <= 0 || state.over) return false;
    state.refreshes -= 1;
    state.score = Math.max(0, state.score - REFRESH.cost);
    state.tiles = rack.deal();
    return true;
  }

  function tick(dt) {
    if (state.over) return;
    state.timeLeft = Math.max(0, state.timeLeft - dt);
    if (state.timeLeft === 0) state.over = true;
  }

  reset();
  return { state, reset, check, play, refresh, tick, requiredStart };
}
