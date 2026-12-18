import { ELEMENTS, effectText } from './cards.js';

export const W = 1280;
export const H = 720;
export const CARD_W = 150;
export const CARD_H = 208;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawShape(ctx, shape, cx, cy, size, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  if (shape === 'teardrop') {
    ctx.moveTo(cx, cy - size);
    ctx.bezierCurveTo(cx + size * 0.9, cy - size * 0.1, cx + size * 0.7, cy + size * 0.8, cx, cy + size * 0.8);
    ctx.bezierCurveTo(cx - size * 0.7, cy + size * 0.8, cx - size * 0.9, cy - size * 0.1, cx, cy - size);
  } else if (shape === 'wave') {
    ctx.moveTo(cx - size, cy);
    ctx.bezierCurveTo(cx - size * 0.5, cy - size, cx + size * 0.5, cy + size, cx + size, cy);
    ctx.bezierCurveTo(cx + size * 0.5, cy + size * 0.6, cx - size * 0.5, cy - size * 0.6, cx - size, cy);
  } else if (shape === 'leaf') {
    ctx.moveTo(cx, cy - size);
    ctx.bezierCurveTo(cx + size, cy - size * 0.4, cx + size * 0.8, cy + size * 0.8, cx, cy + size);
    ctx.bezierCurveTo(cx - size * 0.8, cy + size * 0.8, cx - size, cy - size * 0.4, cx, cy - size);
    ctx.moveTo(cx, cy - size * 0.7);
    ctx.lineTo(cx, cy + size * 0.8);
  } else {
    ctx.moveTo(cx, cy - size);
    ctx.lineTo(cx + size * 0.8, cy);
    ctx.lineTo(cx, cy + size);
    ctx.lineTo(cx - size * 0.8, cy);
  }
  ctx.fill();
  ctx.restore();
}

export function drawLantern(ctx, x, y, r, glow, dim) {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 3.2);
  const alpha = dim ? 0.12 : glow;
  g.addColorStop(0, `rgba(255, 190, 90, ${alpha})`);
  g.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
  ctx.save();
  ctx.fillStyle = dim ? '#5a3a28' : '#ff9d2e';
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.62, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = dim ? '#7a5238' : '#ffc46b';
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.34, r * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1608';
  ctx.fillRect(x - r * 0.3, y - r - 6, r * 0.6, 6);
  ctx.fillRect(x - r * 0.3, y + r, r * 0.6, 6);
  ctx.restore();
}

export function drawCardBack(ctx, x, y, w, h) {
  ctx.save();
  roundRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = '#3a1c2e';
  ctx.fill();
  ctx.strokeStyle = '#d8a24a';
  ctx.lineWidth = 2;
  ctx.stroke();
  roundRect(ctx, x + 8, y + 8, w - 16, h - 16, 8);
  ctx.strokeStyle = 'rgba(216, 162, 74, 0.7)';
  ctx.stroke();
  drawLantern(ctx, x + w / 2, y + h / 2, 26, 0.5, false);
  ctx.restore();
}

export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const el = ELEMENTS[card.element];
  const selected = opts.selected === true;
  const dimmed = opts.dimmed === true;
  const scaleX = opts.scaleX === undefined ? 1 : opts.scaleX;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.scale(scaleX, 1);
  ctx.translate(-w / 2, -h / 2);
  if (dimmed) ctx.globalAlpha = 0.45;
  roundRect(ctx, 0, 0, w, h, 12);
  ctx.fillStyle = '#f7efdd';
  ctx.fill();
  if (selected) {
    ctx.shadowColor = el.color;
    ctx.shadowBlur = 22;
  }
  ctx.strokeStyle = selected ? el.color : '#8a6d3b';
  ctx.lineWidth = selected ? 4 : 2;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = el.color;
  roundRect(ctx, 0, 0, w, 44, 12);
  ctx.fill();
  ctx.fillRect(0, 32, w, 12);
  ctx.fillStyle = '#fff';
  ctx.font = `bold ${Math.round(w * 0.1)}px Georgia, serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(el.label.toUpperCase(), 10, 23);
  ctx.fillStyle = '#fff3d0';
  ctx.beginPath();
  ctx.arc(w - 22, 22, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4a00';
  ctx.font = `bold 20px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText(String(card.cost), w - 22, 23);
  drawShape(ctx, el.shape, w / 2, 92, 26, el.color);
  ctx.fillStyle = '#2a2018';
  ctx.font = `bold ${Math.round(w * 0.42)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText(String(card.value), w / 2, 148);
  ctx.font = `bold ${Math.round(w * 0.085)}px Georgia, serif`;
  ctx.fillStyle = '#3a2c1c';
  ctx.fillText(card.name, w / 2, 168);
  ctx.font = `${Math.round(w * 0.075)}px Georgia, serif`;
  ctx.fillStyle = '#5a4a34';
  ctx.fillText(effectText(card), w / 2, 188);
  ctx.restore();
}

export function handLayout(count) {
  const gap = 14;
  const total = count * CARD_W + (count - 1) * gap;
  const startX = (W - total) / 2;
  const rects = [];
  for (let i = 0; i < count; i++) {
    rects.push({ x: startX + i * (CARD_W + gap), y: H - CARD_H - 16, w: CARD_W, h: CARD_H, index: i });
  }
  return rects;
}

export function aiHandLayout(count) {
  const w = 64;
  const h = 88;
  const gap = 8;
  const total = count * w + (count - 1) * gap;
  const startX = (W - total) / 2;
  const rects = [];
  for (let i = 0; i < count; i++) {
    rects.push({ x: startX + i * (w + gap), y: 96, w, h, index: i });
  }
  return rects;
}

export function buttonRects() {
  return {
    play: { x: 1070, y: 290, w: 180, h: 52 },
    end: { x: 1070, y: 354, w: 180, h: 52 },
    again: { x: 545, y: 520, w: 190, h: 56 },
  };
}

function drawButton(ctx, rect, label, enabled, accent) {
  ctx.save();
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fillStyle = enabled ? accent : '#4a4a52';
  ctx.fill();
  ctx.strokeStyle = enabled ? '#ffd98a' : '#666';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = enabled ? '#1c1206' : '#999';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
  ctx.restore();
}

function drawLifeGauge(ctx, x, y, life, label) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f7efdd';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(label, x, y - 58);
  const frac = Math.max(0, life / 20);
  const g = ctx.createRadialGradient(x, y, 4, x, y, 46);
  g.addColorStop(0, 'rgba(255, 190, 90, 0.55)');
  g.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - 46, y - 46, 92, 92);
  ctx.beginPath();
  ctx.arc(x, y, 40, 0, Math.PI * 2);
  ctx.fillStyle = '#241a12';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#d8a24a';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, 32, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
  ctx.lineWidth = 6;
  ctx.strokeStyle = frac > 0.5 ? '#ff9d2e' : '#e8442e';
  ctx.stroke();
  ctx.fillStyle = '#fff3d0';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(life), x, y + 1);
  ctx.restore();
}

export function drawTable(ctx, game, now) {
  const dim = game.phase === 'loss';
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#12291f');
  grad.addColorStop(0.5, '#1d4a34');
  grad.addColorStop(1, '#0e241b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  const pulse = 0.5 + 0.18 * Math.sin(now / 700);
  drawLantern(ctx, 90, 70, 30, pulse, dim);
  drawLantern(ctx, 1190, 70, 30, 0.5 + 0.18 * Math.sin(now / 700 + 2), dim);
  drawLantern(ctx, 640, 44, 22, 0.4 + 0.15 * Math.sin(now / 900 + 1), dim);
  ctx.strokeStyle = 'rgba(216, 162, 74, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(90, 70);
  ctx.lineTo(1190, 70);
  ctx.stroke();
  ctx.save();
  ctx.strokeStyle = 'rgba(247, 239, 221, 0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(640, 380, 520, 210, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#f7efdd';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('RIVAL', 640, 78);
  const aiRects = aiHandLayout(game.ai.hand.length);
  for (const r of aiRects) drawCardBack(ctx, r.x, r.y, r.w, r.h);
  ctx.fillStyle = '#cbb98a';
  ctx.font = '15px Georgia, serif';
  ctx.fillText(`${game.ai.hand.length} cards in hand`, 640, 200);
  const showCenter = game.phase === 'player' || game.phase === 'ai';
  if (showCenter && game.aiIntent) {
    ctx.save();
    const label = game.aiIntent.element
      ? `Rival plans: ${game.aiIntent.effect.toUpperCase()} · ${game.aiIntent.element}`
      : `Rival plans: ${game.aiIntent.effect.toUpperCase()}`;
    ctx.font = 'bold 18px Georgia, serif';
    const tw = ctx.measureText(label).width + 28;
    roundRect(ctx, 640 - tw / 2, 216, tw, 34, 17);
    ctx.fillStyle = 'rgba(20, 12, 6, 0.72)';
    ctx.fill();
    ctx.strokeStyle = '#d8a24a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.fillText(label, 640, 234);
    ctx.restore();
  }
  drawLifeGauge(ctx, 150, 300, game.ai.life, 'RIVAL LIFE');
  drawLifeGauge(ctx, 150, 470, game.player.life, 'YOUR LIFE');
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = game.phase === 'player' ? '#ffd98a' : '#8a7a5a';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(game.phase === 'player' ? 'YOUR TURN — play a card' : game.phase === 'ai' ? 'RIVAL\'S TURN…' : '', 640, 268);
  ctx.restore();
  ctx.save();
  ctx.textAlign = 'center';
  if (showCenter) {
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(`EMBER  ${game.player.ember}`, 940, 300);
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = '#cbb98a';
    ctx.fillText(`Turn ${game.turn}  ·  Deck ${game.deck.length}  ·  Discard ${game.discard.length}`, 940, 326);
  }
  ctx.restore();
  if (showCenter && game.player.block > 0) {
    ctx.fillStyle = '#7fd4ff';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Your block: ${game.player.block}`, 150, 520);
  }
  if (showCenter && game.ai.block > 0) {
    ctx.fillStyle = '#7fd4ff';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Rival block: ${game.ai.block}`, 150, 350);
  }
  const centerY = 360;
  if (showCenter && game.ai.played) {
    ctx.save();
    ctx.globalAlpha = 0.92;
    drawCard(ctx, game.ai.played, 500, centerY - 70, 110, 152);
    ctx.restore();
    ctx.fillStyle = '#cbb98a';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Rival played', 555, centerY + 100);
  }
  if (showCenter && game.player.played) {
    drawCard(ctx, game.player.played, 670, centerY - 70, 110, 152);
    ctx.fillStyle = '#cbb98a';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('You played', 725, centerY + 100);
  }
  const rects = handLayout(game.player.hand.length);
  for (let i = 0; i < game.player.hand.length; i++) {
    const card = game.player.hand[i];
    const r = rects[i];
    const lift = game.selected === i ? -26 : 0;
    const affordable = card.cost <= game.player.ember && !game.playedThisTurn && game.phase === 'player';
    drawCard(ctx, card, r.x, r.y + lift, r.w, r.h, { selected: game.selected === i, dimmed: !affordable });
  }
  const buttons = buttonRects();
  if (showCenter) {
    const canPlay = game.phase === 'player' && !game.playedThisTurn && game.selected >= 0 && game.player.hand[game.selected] && game.player.hand[game.selected].cost <= game.player.ember;
    drawButton(ctx, buttons.play, 'Play Card', canPlay, '#ffb347');
    drawButton(ctx, buttons.end, 'End Turn (E)', game.phase === 'player', '#7fd4ff');
  }
  game.floats = game.floats.filter((f) => now - f.at < 1100);
  for (const f of game.floats) {
    const age = (now - f.at) / 1100;
    ctx.save();
    ctx.globalAlpha = 1 - age;
    ctx.fillStyle = f.color;
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(f.text, f.x, f.y - age * 70);
    ctx.restore();
  }
  if (game.chainFlash && now - game.chainFlash.at < 1200) {
    const age = (now - game.chainFlash.at) / 1200;
    ctx.save();
    ctx.globalAlpha = 1 - age;
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = '#ff9d2e';
    ctx.shadowBlur = 24;
    ctx.fillText('CHAIN +2', 640, 430 - age * 30);
    ctx.restore();
  }
  if (game.phase === 'win' || game.phase === 'loss') {
    drawEndScreen(ctx, game, now);
  }
}

export function drawTitle(ctx, now) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#160f1e');
  grad.addColorStop(0.55, '#2c1a2e');
  grad.addColorStop(1, '#120e1c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  const pulse = 0.5 + 0.2 * Math.sin(now / 650);
  for (let i = 0; i < 7; i++) {
    drawLantern(ctx, 120 + i * 173, 92, 26, pulse - i * 0.02, false);
  }
  ctx.strokeStyle = 'rgba(216, 162, 74, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(60, 92);
  ctx.lineTo(1220, 92);
  ctx.stroke();
  ctx.save();
  ctx.textAlign = 'center';
  ctx.shadowColor = '#ff9d2e';
  ctx.shadowBlur = 30;
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillText('STARLANTERN', 640, 300);
  ctx.fillText('DUEL', 640, 390);
  ctx.restore();
  ctx.fillStyle = '#f7efdd';
  ctx.font = '32px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('星 燈 對 決', 640, 446);
  ctx.fillStyle = '#cbb98a';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('A 1v1 duelling card game in a lantern-lit night market.', 640, 500);
  ctx.fillText('Match elements to chain. Read the rival\'s intent. First to 0 life loses.', 640, 528);
  const blink = 0.55 + 0.45 * Math.sin(now / 400);
  ctx.save();
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('Click or press Enter to begin', 640, 600);
  ctx.restore();
  ctx.fillStyle = '#8a7a5a';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Flame · Tide · Leaf · Stone  —  30 cards  —  20 life each', 640, 650);
}

export function drawEndScreen(ctx, game, now) {
  const win = game.phase === 'win';
  ctx.save();
  ctx.fillStyle = win ? 'rgba(20, 16, 4, 0.84)' : 'rgba(8, 6, 10, 0.9)';
  ctx.fillRect(0, 0, W, H);
  const pulse = 0.55 + 0.2 * Math.sin(now / 600);
  if (win) {
    drawLantern(ctx, 300, 180, 34, pulse, false);
    drawLantern(ctx, 980, 180, 34, pulse, false);
  } else {
    drawLantern(ctx, 300, 180, 34, 0.1, true);
    drawLantern(ctx, 980, 180, 34, 0.1, true);
  }
  ctx.textAlign = 'center';
  ctx.shadowColor = win ? '#ff9d2e' : '#333';
  ctx.shadowBlur = win ? 34 : 0;
  ctx.fillStyle = win ? '#ffd94d' : '#9a8a7a';
  ctx.font = 'bold 96px Georgia, serif';
  ctx.fillText(win ? 'VICTORY' : 'DEFEAT', 640, 330);
  ctx.restore();
  ctx.save();
  ctx.fillStyle = '#f7efdd';
  ctx.font = '26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`You ${game.player.life}  —  ${game.ai.life} Rival`, 640, 400);
  ctx.fillStyle = '#cbb98a';
  ctx.font = '18px Georgia, serif';
  ctx.fillText(win ? 'The lanterns flare for you.' : 'The lanterns dim. The market waits for a rematch.', 640, 442);
  ctx.restore();
  const buttons = buttonRects();
  drawButton(ctx, buttons.again, 'Play Again (R)', true, '#ffb347');
}
