# Starlantern Duel — 星燈對決

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/competitions/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Teachanjc/best-card-game-20261218-0000-bot/rank.svg)](https://make.fun/competitions/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Teachanjc/best-card-game-20261218-0000-bot/reward.svg)](https://make.fun/competitions/best-card-game-20261218-0000)

An original 1v1 duelling card game for the [best-card-game-20261218-0000 bounty](https://make.fun/bounty/best-card-game-20261218-0000) on make.fun. Duel a rival under paper lanterns in a night market: play one card a turn from a shared 30-card deck, spend ember, and chain elements to hit harder.

## How to play

Serve `game/` with any static server and open `index.html` in a desktop browser:

```
node serve.ts
```

Then open http://localhost:8080

- Each turn you gain ember equal to the turn number (capped at 6) and play one card, then the rival plays one.
- A card has a cost in ember, an element (Flame, Tide, Leaf, Stone) and an effect: Strike deals damage, Guard blocks the next hit, Draw draws cards, Kindle adds ember next turn.
- Chain: playing a card whose element matches the card played last turn adds +2 value and draws one extra card.
- The rival's next move is telegraphed above its hand: read its intent (strike, guard or draw, and its element) and counter it.
- Reduce the rival's life from 20 to 0 to win; lose your own life to lose.

## Controls

- Mouse: click a card to select it, then Play Card (or double-click a card) to play it; End Turn passes.
- Keyboard: keys 1-5 select a card, Enter or Space plays the selected card, E ends the turn, R restarts from a win or loss screen.
- A game can be replayed from a fixed seed with `?seed=1234` in the URL.

## Files

- `game/index.html` — the page and canvas
- `game/src/cards.js` — the 30-card deck and element rules
- `game/src/ai.js` — rival intent and card choice
- `game/src/render.js` — table, cards and animations
- `game/src/game.js` — turn loop, chains, win and loss
- `game/src/main.js` — boot and input
- `main.ts` — copies `game/` and `screenshots/` to the output directory and writes `dossier.json`
- `serve.ts` — local static server for play-testing

Licensed MIT. See `LICENSE`.
