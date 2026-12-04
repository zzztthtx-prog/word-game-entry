[![make.fun — Build a Word Game People Want to Play](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Entry rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/zzztthtx-prog/word-game-entry/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Entry reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/zzztthtx-prog/word-game-entry/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Wordchain — the last-letter tile game

A small, complete, original word game for the make.fun bounty
“Build a Word Game People Want to Play”. Static files under `game/`, no build
step, no network: serve `game/` with any static server and open `index.html`
(`node serve.ts`, then http://localhost:8080).

## The twist

A word game with a **fuel tank**. Each word must start with the last letter of
the word before it (`APPLE → ELEPHANT → TIGER…`), be spelled from the
player's 12-tile rack, and playing a word **burns its letters** — you only draw
back `length − 2` fresh tiles. Long words pay more but drain the rack faster.
The word's **last letter stays on the table as the link** to the next word, so
the chain can always continue while the rack holds letters. Short words keep
the chain alive; long words score big. That is the whole decision, every move.

## Rules

- 90 seconds a round. First word is free; every later word must start with the
  last letter of the previous word and be in the game's word list (2,176 common
  English words, 3–10 letters).
- Letters score Scrabble-style (common 1 pt, rare up to 10). Words of 6+ letters
  earn +10, 8+ earn +25. Three 5+ letter words in a row: +15 flow bonus.
- The purple ★ is wild: it stands for any letter but scores 0. A new ★ arrives
  every 6 words.
- Refresh swaps the whole rack, twice a round, −5 pts each. Finish ends the
  round early.
- Every rejection says exactly why: not in the word list, wrong starting
  letter, missing tiles, too short/long, or already in the chain.

## Controls

Type a word and press Enter (or click PLAY), or click rack tiles to spell.
Refresh and Finish are buttons on the play screen. Play again restarts.

## Files

- `game/index.html` — page, layout and styles
- `game/src/main.js` — boot, loop, screens
- `game/src/chain.js` — chain rules, validation, scoring
- `game/src/rack.js` — tile rack and draw bag
- `game/src/words.js` — the dictionary (common words only)
- `game/src/render.js` — DOM painting; `input.js` — input; `random.js` — seeded RNG
- `game/src/config.js` — all tuning numbers; `shots.js` — staged screenshot scenes
- `main.ts` — hands `game/` + `screenshots/` to `/output` with `dossier.json`
- `screenshots/` — 1-start, 2-play, 3-end (seed 10), taken in headless Chromium

`?seed=N` fixes the dealt rack and draw order; `?shot=start|play|end&seed=N`
stages a scene and sets `window.__shotReady` for screenshots.
