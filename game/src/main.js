import { Game } from './game.js';
import { W, H, drawTable, drawTitle, handLayout, buttonRects } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function seedFromUrl() {
  const params = new URLSearchParams(location.search);
  const raw = params.get('seed');
  if (raw !== null && /^-?\d+$/.test(raw)) return parseInt(raw, 10) >>> 0;
  return (Date.now() % 2147483647) >>> 0;
}

let game = new Game(seedFromUrl());
let audioCtx = null;

function bleep(freq, ms) {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.frequency.value = freq;
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + ms / 1000);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + ms / 1000);
  } catch (e) {
    audioCtx = null;
  }
}

game.onEvent = (kind) => {
  if (kind === 'play') bleep(520, 90);
  if (kind === 'hit') bleep(180, 160);
  if (kind === 'win') { bleep(660, 140); setTimeout(() => bleep(880, 220), 150); }
  if (kind === 'loss') { bleep(220, 200); setTimeout(() => bleep(150, 280), 180); }
};

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * W;
  const y = ((event.clientY - rect.top) / rect.height) * H;
  return { x, y };
}

function inside(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

function playSelected() {
  if (game.selected >= 0) game.playPlayerCard(game.selected);
}

canvas.addEventListener('click', (event) => {
  const p = canvasPos(event);
  if (game.phase === 'title') {
    game.start();
    return;
  }
  if (game.phase === 'win' || game.phase === 'loss') {
    const again = buttonRects().again;
    if (inside(p, again)) restartGame();
    return;
  }
  if (game.phase !== 'player') return;
  const buttons = buttonRects();
  if (inside(p, buttons.play)) {
    playSelected();
    return;
  }
  if (inside(p, buttons.end)) {
    game.endPlayerTurn();
    return;
  }
  const rects = handLayout(game.player.hand.length);
  for (const r of rects) {
    const lift = game.selected === r.index ? -26 : 0;
    if (inside(p, { x: r.x, y: r.y + lift, w: r.w, h: r.h })) {
      game.selected = game.selected === r.index ? -1 : r.index;
      return;
    }
  }
});

canvas.addEventListener('dblclick', (event) => {
  if (game.phase !== 'player') return;
  const p = canvasPos(event);
  const rects = handLayout(game.player.hand.length);
  for (const r of rects) {
    if (inside(p, r)) {
      game.selected = r.index;
      playSelected();
      return;
    }
  }
});

function restartGame() {
  const old = game;
  game = new Game(old.seed + 7919);
  game.onEvent = old.onEvent;
  game.start();
}

window.addEventListener('keydown', (event) => {
  if (game.phase === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    game.start();
    return;
  }
  if ((game.phase === 'win' || game.phase === 'loss') && (event.key === 'r' || event.key === 'R')) {
    restartGame();
    return;
  }
  if (game.phase !== 'player') return;
  if (event.key >= '1' && event.key <= '5') {
    const index = parseInt(event.key, 10) - 1;
    if (index < game.player.hand.length) game.selected = index;
  } else if (event.key === 'Enter' || event.key === ' ') {
    playSelected();
  } else if (event.key === 'e' || event.key === 'E') {
    game.endPlayerTurn();
  }
});

window.__starlantern = {
  state: () => game.summary(),
  hand: () => game.player.hand.map((c) => ({ ...c })),
  aiHandCount: () => game.ai.hand.length,
  layout: () => ({
    hand: handLayout(game.player.hand.length),
    buttons: buttonRects(),
    canvas: { w: W, h: H },
  }),
  start: () => { if (game.phase === 'title') game.start(); },
  play: (i) => game.playPlayerCard(i),
  select: (i) => { game.selected = i; },
  endTurn: () => game.endPlayerTurn(),
  restart: () => restartGame(),
  newSeed: (seed) => {
    game = new Game(seed >>> 0);
    game.onEvent = (kind) => {
      if (kind === 'play') bleep(520, 90);
      if (kind === 'hit') bleep(180, 160);
      if (kind === 'win') { bleep(660, 140); setTimeout(() => bleep(880, 220), 150); }
      if (kind === 'loss') { bleep(220, 200); setTimeout(() => bleep(150, 280), 180); }
    };
  },
};

function frame(now) {
  ctx.clearRect(0, 0, W, H);
  if (game.phase === 'title') {
    drawTitle(ctx, now);
  } else {
    drawTable(ctx, game, now);
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
