// Every tuning number and colour in one place. The playfield is a fixed 960x640 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.
export const FIELD = { width: 960, height: 640 };

/** Seconds on the clock for one round. */
export const ROUND_SECONDS = 90;

/** Tiles in the rack at the start of a round. */
export const RACK_SIZE = 12;

/** How many fresh tiles a played word draws: length minus two, clamped. The word's
 * last letter stays on the table as the link, so a word burns (length - 1) tiles. */
export const DRAW = { minus: 2, min: 2, max: 4 };

/** Free rack refreshes per round; each one costs points. */
export const REFRESH = { uses: 2, cost: 5 };

/** Length bonuses: a word this long or longer earns the bonus on top of its letters. */
export const LENGTH_BONUS = [
  { min: 8, points: 25 },
  { min: 6, points: 10 },
];

/** Letter values, Scrabble-style: common letters are cheap, rare ones pay. */
export const LETTER_POINTS = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3,
  N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

/** How many of each letter the draw bag holds; the bag refills when it runs low. */
export const BAG = {
  A: 9, B: 2, C: 2, D: 4, E: 12, F: 2, G: 3, H: 2, I: 9, J: 1, K: 1, L: 4, M: 2,
  N: 6, O: 8, P: 2, Q: 1, R: 6, S: 4, T: 6, U: 4, V: 2, W: 2, X: 1, Y: 2, Z: 1,
};

/** The wild tile: stands for any letter, worth no points, drawn rarely. */
export const WILD = '★';
export const WILD_EVERY_WORDS = 6;

/** Shortest word the game accepts. */
export const MIN_WORD = 3;
/** Longest word the game accepts. */
export const MAX_WORD = 10;

export const PALETTE = {
  backdrop: '#14161f',
  panel: '#1e2230',
  panelEdge: '#2e3448',
  ink: '#f2f0e6',
  muted: '#9aa3b8',
  accent: '#f2c94c',
  accentInk: '#241f05',
  good: '#5fd68a',
  bad: '#ef6a5e',
  tile: '#f7f3e3',
  tileInk: '#23242e',
  wild: '#c9a7f5',
  chain: '#7fd4ff',
  dim: '#565e75',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'wordchain.best';
