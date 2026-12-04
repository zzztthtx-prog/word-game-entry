// Staged scenes for screenshots: ?shot=start shows the title and rules, ?shot=play a
// round in progress with real words played from the seeded rack, ?shot=end the finished
// round. Every scene is deterministic for a given seed.
import { WORDS } from './words.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Play the first few words the seeded rack allows, in dictionary order. */
function playSampleRound(chain) {
  for (let round = 0; round < 5; round += 1) {
    const next = WORDS.find((word) => chain.check(word).ok);
    if (!next) break;
    chain.play(chain.check(next));
  }
}

export function stageShot(name, chain, renderer) {
  chain.reset();
  if (name === 'start') {
    return { screen: SCREEN_TITLE, best: 120 };
  }
  if (name === 'end') {
    playSampleRound(chain);
    chain.state.timeLeft = 0;
    chain.state.over = true;
    const best = Math.max(120, chain.state.score);
    return { screen: SCREEN_OVER, best };
  }
  // 'play' (and anything else): a round in progress.
  playSampleRound(chain);
  chain.state.timeLeft = 47;
  const last = chain.state.words[chain.state.words.length - 1];
  const feedback = last
    ? `✓ ${last.word} — +${last.points} pts (letters ${last.letterPoints}${last.bonus > 0 ? ` + length bonus ${last.bonus}` : ''}). Drew ${last.drawn} tiles.`
    : '';
  return { screen: SCREEN_PLAY, best: 120, feedback };
}
