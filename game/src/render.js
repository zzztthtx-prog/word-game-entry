// Painting the DOM: the scoreboard, the chain of played words, the tile rack, the
// feedback line and the end screen. The renderer only reads state; it never changes it.
import { WILD } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

function $(id) {
  return document.getElementById(id);
}

function formatTime(seconds) {
  const total = Math.ceil(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

export function createRenderer() {
  const els = {
    stage: $('stage'),
    timer: $('timer'),
    timerValue: document.querySelector('#timer b'),
    score: $('score'),
    chainCount: $('chain-count'),
    best: $('best'),
    title: $('screen-title'),
    play: $('screen-play'),
    over: $('screen-over'),
    chain: $('chain'),
    hint: $('hint'),
    rack: $('rack'),
    input: $('word-input'),
    feedback: $('feedback'),
    refreshBtn: $('refresh-btn'),
    finishBtn: $('finish-btn'),
    overHeading: $('over-heading'),
    finalScore: $('final-score'),
    endWords: $('end-words'),
    endLongest: $('end-longest'),
    endBest: $('end-best'),
    endChain: $('end-chain'),
  };

  /** Fit the fixed 960x640 stage into the window, keeping its aspect. */
  function fit() {
    const scale = Math.min(window.innerWidth / 960, window.innerHeight / 640);
    els.stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
  }
  window.addEventListener('resize', fit);
  fit();

  function show(screen) {
    els.title.hidden = screen !== SCREEN_TITLE;
    els.play.hidden = screen !== SCREEN_PLAY;
    els.over.hidden = screen !== SCREEN_OVER;
  }

  function drawScoreboard(chain, best) {
    els.timerValue.textContent = formatTime(chain.state.timeLeft);
    els.timer.classList.toggle('low', chain.state.timeLeft <= 15 && !chain.state.over);
    els.score.textContent = String(chain.state.score);
    els.chainCount.textContent = String(chain.state.words.length);
    els.best.textContent = String(best);
  }

  function drawChain(chain) {
    const { words } = chain.state;
    if (words.length === 0) {
      els.chain.innerHTML = '<span class="empty">Your chain is empty — play any word to start it.</span>';
      els.hint.innerHTML = 'First word is free — any word from your rack.';
      return;
    }
    const parts = [];
    words.forEach((entry, index) => {
      const body = entry.word.slice(0, -1);
      const tail = entry.word.slice(-1);
      parts.push(
        `<span class="word-chip">${body}<span class="tail">${tail}</span>` +
          `<span class="pts">+${entry.points}</span></span>`,
      );
      if (index < words.length - 1) parts.push('<span class="chain-arrow">→</span>');
    });
    els.chain.innerHTML = parts.join('');
    const start = chain.requiredStart();
    els.hint.innerHTML = `Next word must start with <b>${start}</b> — and be spelled from your rack.`;
  }

  function drawRack(chain, onTileClick) {
    els.rack.innerHTML = '';
    for (const tile of chain.state.tiles) {
      const el = document.createElement('div');
      el.className = `tile${tile.wild ? ' wild' : ''}`;
      el.innerHTML = `${tile.letter}<small>${tile.wild ? 'WILD' : `${tile.points} pt${tile.points === 1 ? '' : 's'}`}</small>`;
      el.addEventListener('click', () => onTileClick(tile));
      els.rack.appendChild(el);
    }
    els.refreshBtn.disabled = chain.state.refreshes <= 0 || chain.state.over;
    els.refreshBtn.textContent =
      chain.state.refreshes > 0
        ? `↻ Refresh rack (−5, ${chain.state.refreshes} left)`
        : '↻ Refresh rack (used up)';
  }

  function drawEnd(chain, best) {
    els.overHeading.textContent = chain.state.timeLeft === 0
      ? "Time's up — chain complete!"
      : 'Round finished — chain complete!';
    els.finalScore.textContent = String(chain.state.score);
    els.endWords.textContent = String(chain.state.words.length);
    els.endLongest.textContent = chain.state.longest || '—';
    els.endBest.textContent = String(best);
    els.endChain.innerHTML =
      chain.state.words.length > 0
        ? `<p style="margin:14px 0 0;font-size:15px;color:#9aa3b8">Your chain: <span style="color:#f2f0e6">${chain.state.words.map((e) => e.word).join(' → ')}</span></p>`
        : '';
  }

  function feedback(message, good) {
    els.feedback.textContent = message;
    els.feedback.className = good ? 'good' : 'bad';
  }

  function clearFeedback() {
    els.feedback.textContent = '';
    els.feedback.className = '';
  }

  return {
    show, drawScoreboard, drawChain, drawRack, drawEnd, feedback, clearFeedback,
    input: els.input, refreshBtn: els.refreshBtn, finishBtn: els.finishBtn, els,
  };
}
