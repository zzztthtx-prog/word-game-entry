// Boot and the one loop: the game moves between three screens (title, play, game over)
// and the clock ticks only while playing. Leaving the tab pauses a running round.
// ?seed=N fixes the dealt rack and draw order. ?shot=start|play|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY } from './config.js';
import { createRandom } from './random.js';
import { createChain } from './chain.js';
import { ACTION_AGAIN, ACTION_FINISH, ACTION_PLAY, ACTION_REFRESH, ACTION_START, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const status = document.getElementById('status');
const chain = createChain(createRandom(seed));
const renderer = createRenderer();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, chain, renderer);
  let painted = 0;
  function paint() {
    renderer.drawScoreboard(chain, scene.best);
    renderer.drawChain(chain);
    renderer.drawRack(chain, () => {});
    if (scene.screen === SCREEN_OVER) renderer.drawEnd(chain, scene.best);
    renderer.show(scene.screen);
    if (scene.feedback) renderer.feedback(scene.feedback, true);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(renderer);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startRound() {
    chain.reset();
    renderer.input.value = '';
    renderer.clearFeedback();
    screen = SCREEN_PLAY;
    renderer.show(screen);
    renderer.drawChain(chain);
    renderer.drawRack(chain, input.onTileClick);
    renderer.drawScoreboard(chain, best);
    renderer.input.focus();
    announce('Playing. 90 seconds. Type a word and press Enter.');
  }

  function endRound(reason) {
    chain.state.over = true;
    screen = SCREEN_OVER;
    if (chain.state.score > best) {
      best = chain.state.score;
      saveBest(best);
    }
    renderer.show(screen);
    renderer.drawEnd(chain, best);
    renderer.drawScoreboard(chain, best);
    announce(`${reason} Final score ${chain.state.score}. Best ${best}.`);
  }

  function submitWord() {
    const raw = renderer.input.value;
    if (raw.trim() === '') return;
    const checked = chain.check(raw);
    if (!checked.ok) {
      renderer.feedback(`✗ ${checked.detail}`, false);
      announce(`Not accepted. ${checked.detail}`);
      return;
    }
    const entry = chain.play(checked);
    const parts = [`✓ ${entry.word} — +${entry.points} pts (letters ${entry.letterPoints}`];
    if (entry.bonus > 0) parts.push(` + length bonus ${entry.bonus}`);
    if (entry.flowBonus) parts.push(` + flow bonus ${entry.flowBonus}`);
    parts.push(`). Drew ${entry.drawn} tile${entry.drawn === 1 ? '' : 's'}.`);
    renderer.feedback(parts.join(''), true);
    renderer.input.value = '';
    renderer.drawChain(chain);
    renderer.drawRack(chain, input.onTileClick);
    renderer.drawScoreboard(chain, best);
    announce(`Played ${entry.word} for ${entry.points} points.`);
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_START && screen === SCREEN_TITLE) startRound();
    else if (actions & ACTION_AGAIN && screen === SCREEN_OVER) startRound();
    else if (screen === SCREEN_PLAY) {
      if (actions & ACTION_PLAY) submitWord();
      if (actions & ACTION_REFRESH) {
        if (chain.refresh()) {
          renderer.feedback('↻ Fresh rack dealt (−5 pts).', true);
          renderer.drawRack(chain, input.onTileClick);
          renderer.drawScoreboard(chain, best);
        } else {
          renderer.feedback('✗ No refreshes left this round.', false);
        }
      }
      if (actions & ACTION_FINISH) endRound("Round finished.");
    }
    if (input.takeWildNote()) {
      renderer.feedback('★ is wild — type any letter and it covers it.', true);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    handleActions();
    if (screen === SCREEN_PLAY) {
      chain.tick(dt);
      renderer.drawScoreboard(chain, best);
      if (chain.state.over) endRound("Time's up.");
    }
  }

  document.addEventListener('visibilitychange', () => {
    // Leaving the tab pauses the clock rather than letting it run unseen.
    if (document.hidden && screen === SCREEN_PLAY) {
      last = performance.now();
    }
  });

  renderer.show(SCREEN_TITLE);
  renderer.drawScoreboard(chain, best);
  announce('Wordchain. Press Start to play.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
