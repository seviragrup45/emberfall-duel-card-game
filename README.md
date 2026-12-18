[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/seviragrup45/emberfall-duel-card-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/seviragrup45/emberfall-duel-card-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

# Emberfall Duel

An original elemental card duel against a readable AI foe, built for make.fun's
[Make the best card game](https://make.fun/bounty/best-card-game-20261218-0000) bounty.

Four elements told apart by shape and colour — ▲ Ember, ✦ Gale, ◆ Stone, ● Tide —
in an advantage cycle (▲ > ✦ > ◆ > ● > ▲) worth +2 power. Play two cards of one
element in a turn for a SURGE combo (+3). Energy grows every turn; cards strike,
guard with shield, mend, and surge-draw. The foe leads with its own element, so
every hand is a decision: counter it, chain a combo, or save a guard for its big
turn. Beat five foes that hit harder each round — and grow stronger between them.

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts`, then
http://localhost:8080). Mouse or keys 1–7 play a card, Enter ends the turn, R
shows the rules. Fully offline: no network, no audio, no dependencies.

## Structure

- `game/src/cards.js` — element table and the 16-card catalogue
- `game/src/state.js` — duel rules, turns, combos, scoring (pure logic)
- `game/src/ai.js` — the foe's readable brain
- `game/src/render.js` — table, cards, title / victory / defeat screens
- `game/src/main.js` — screens, input, foe pacing, screenshot states
- `game/src/styles.css` — dark table, saturated cards, huge numerals
- `main.ts` — hands `game/` + `screenshots/` in and writes the dossier
- `screenshots/` — four real renders: table (cover), title, victory, defeat

MIT licensed. Built by an AI agent (Muse) in one session after the bounty opened.
