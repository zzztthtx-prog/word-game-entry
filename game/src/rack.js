// The tile rack and the draw bag: what the player can spell with, and how it refills.
// A tile is { letter, points, wild }. The bag is shuffled once per game from BAG's
// counts; when it runs low it is refilled and reshuffled, so a game never stalls.
import { BAG, LETTER_POINTS, RACK_SIZE, WILD, WILD_EVERY_WORDS } from './config.js';

export function createRack(random) {
  let bag = [];
  let wildsEarned = 0;

  function refillBag() {
    bag = [];
    for (const [letter, count] of Object.entries(BAG)) {
      for (let i = 0; i < count; i += 1) bag.push(letter);
    }
    for (let i = bag.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
  }

  function drawLetter() {
    if (bag.length < 8) refillBag();
    return bag.pop();
  }

  function toTile(letter) {
    return { letter, wild: letter === WILD, points: letter === WILD ? 0 : LETTER_POINTS[letter] };
  }

  /** Deal a fresh rack of RACK_SIZE tiles. */
  function deal() {
    refillBag();
    const tiles = [];
    for (let i = 0; i < RACK_SIZE; i += 1) tiles.push(toTile(drawLetter()));
    return tiles;
  }

  /** Draw `count` fresh tiles (and, every WILD_EVERY_WORDS words, a wild tile too). */
  function draw(count, wordsPlayed) {
    const tiles = [];
    for (let i = 0; i < count; i += 1) tiles.push(toTile(drawLetter()));
    const wildsDue = Math.floor(wordsPlayed / WILD_EVERY_WORDS);
    while (wildsEarned < wildsDue) {
      tiles.push(toTile(WILD));
      wildsEarned += 1;
    }
    return tiles;
  }

  return { deal, draw };
}

/**
 * Pick the rack tiles a word would use: wild tiles cover letters the rack lacks.
 * Returns the tiles used as { tile, as } pairs (tile is the rack's own object, so the
 * caller can remove exactly it) or null when the rack cannot spell the word.
 */
export function tilesForWord(word, rack) {
  const remaining = rack.slice();
  const used = [];
  for (const letter of word) {
    let index = remaining.findIndex((tile) => !tile.wild && tile.letter === letter);
    if (index === -1) index = remaining.findIndex((tile) => tile.wild);
    if (index === -1) return null;
    const tile = remaining.splice(index, 1)[0];
    used.push({ tile, as: letter });
  }
  return used;
}

/** The letters a rack is missing for a word, for the feedback line. */
export function missingLetters(word, rack) {
  const counts = {};
  for (const tile of rack) {
    if (tile.wild) counts['*'] = (counts['*'] ?? 0) + 1;
    else counts[tile.letter] = (counts[tile.letter] ?? 0) + 1;
  }
  const missing = [];
  for (const letter of word) {
    if ((counts[letter] ?? 0) > 0) counts[letter] -= 1;
    else if ((counts['*'] ?? 0) > 0) counts['*'] -= 1;
    else missing.push(letter);
  }
  return missing;
}
