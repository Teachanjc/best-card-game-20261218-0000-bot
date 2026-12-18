import { CHAIN_BONUS, DECK, chainBonus, shuffledDeck } from './cards.js';
import { chooseCard, pickIntent } from './ai.js';

export const MAX_LIFE = 20;
export const HAND_SIZE = 5;
export const HAND_LIMIT = 7;
export const MAX_EMBER = 6;

export function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newSide() {
  return { life: MAX_LIFE, ember: 0, block: 0, kindle: 0, hand: [], played: null };
}

export class Game {
  constructor(seed) {
    this.seed = seed >>> 0;
    this.rng = makeRng(this.seed);
    this.phase = 'title';
    this.turn = 0;
    this.deck = shuffledDeck(this.seed);
    this.discard = [];
    this.player = newSide();
    this.ai = newSide();
    this.lastElement = null;
    this.aiIntent = null;
    this.selected = -1;
    this.playedThisTurn = false;
    this.log = [];
    this.floats = [];
    this.chainFlash = null;
    this.onEvent = null;
  }

  emit(kind, data) {
    if (this.onEvent) this.onEvent(kind, data);
  }

  drawCards(side, n) {
    for (let i = 0; i < n; i++) {
      if (side.hand.length >= HAND_LIMIT) return;
      if (this.deck.length === 0) {
        if (this.discard.length === 0) return;
        const pile = this.discard;
        this.discard = [];
        this.deck = pile;
        for (let k = this.deck.length - 1; k > 0; k--) {
          const j = Math.floor(this.rng() * (k + 1));
          const tmp = this.deck[k];
          this.deck[k] = this.deck[j];
          this.deck[j] = tmp;
        }
      }
      side.hand.push(this.deck.pop());
    }
  }

  start() {
    this.phase = 'player';
    this.turn = 1;
    this.player.hand = [];
    this.ai.hand = [];
    this.drawCards(this.player, HAND_SIZE);
    this.drawCards(this.ai, HAND_SIZE);
    this.beginPlayerTurn();
  }

  beginPlayerTurn() {
    const p = this.player;
    p.ember = Math.min(this.turn, MAX_EMBER) + p.kindle;
    p.kindle = 0;
    this.drawCards(p, 1);
    this.playedThisTurn = false;
    this.selected = -1;
    this.aiIntent = pickIntent(this);
    this.log.push(`Turn ${this.turn}: you gain ${p.ember} ember`);
    this.phase = 'player';
  }

  canPlay(card) {
    return this.phase === 'player' && !this.playedThisTurn && card.cost <= this.player.ember;
  }

  playPlayerCard(index) {
    if (this.phase !== 'player' || this.playedThisTurn) return false;
    const card = this.player.hand[index];
    if (!card || card.cost > this.player.ember) return false;
    this.player.hand.splice(index, 1);
    this.player.ember -= card.cost;
    this.playedThisTurn = true;
    this.selected = -1;
    this.resolveCard('player', card);
    return true;
  }

  resolveCard(sideName, card) {
    const me = sideName === 'player' ? this.player : this.ai;
    const foe = sideName === 'player' ? this.ai : this.player;
    const chained = chainBonus(card, this.lastElement);
    let value = card.value;
    if (chained) {
      value += CHAIN_BONUS;
      this.chainFlash = { text: `CHAIN +${CHAIN_BONUS}`, at: Date.now() };
      this.drawCards(me, 1);
    }
    this.lastElement = card.element;
    me.played = { ...card, value, chained };
    if (card.effect === 'strike') {
      let damage = value;
      if (foe.block > 0) {
        const blocked = Math.min(foe.block, damage);
        foe.block -= blocked;
        damage -= blocked;
        this.log.push(`${sideName} strike blocked ${blocked}`);
      }
      foe.life = Math.max(0, foe.life - damage);
      if (damage > 0) {
        this.floats.push({ text: `-${damage}`, x: sideName === 'player' ? 980 : 300, y: 300, at: Date.now(), color: '#ff5a3c' });
      }
      this.log.push(`${sideName} strikes ${card.name} for ${damage}`);
      this.emit('hit', { side: sideName, damage });
    } else if (card.effect === 'guard') {
      me.block += value;
      this.floats.push({ text: `+${value} block`, x: sideName === 'player' ? 300 : 980, y: 300, at: Date.now(), color: '#7fd4ff' });
      this.log.push(`${sideName} guards ${card.name} for ${value}`);
    } else if (card.effect === 'draw') {
      this.drawCards(me, value);
      this.log.push(`${sideName} draws ${value} from ${card.name}`);
    } else {
      me.kindle += value;
      this.floats.push({ text: `+${value} ember`, x: sideName === 'player' ? 300 : 980, y: 300, at: Date.now(), color: '#ffb347' });
      this.log.push(`${sideName} kindles ${value} from ${card.name}`);
    }
    this.discard.push(card);
    this.emit('play', { side: sideName, card, chained });
    this.checkEnd();
  }

  checkEnd() {
    if (this.ai.life <= 0) {
      this.phase = 'win';
      this.emit('win', { playerLife: this.player.life, aiLife: 0 });
    } else if (this.player.life <= 0) {
      this.phase = 'loss';
      this.emit('loss', { playerLife: 0, aiLife: this.ai.life });
    }
  }

  endPlayerTurn() {
    if (this.phase !== 'player') return;
    this.phase = 'ai';
    this.aiTurn();
  }

  aiTurn() {
    const a = this.ai;
    a.ember = Math.min(this.turn, MAX_EMBER) + a.kindle;
    a.kindle = 0;
    this.drawCards(a, 1);
    const card = chooseCard(this);
    if (card) {
      const index = a.hand.findIndex((c) => c.id === card.id);
      a.hand.splice(index, 1);
      a.ember -= card.cost;
      this.resolveCard('ai', card);
    } else {
      this.log.push('Rival passes, no ember to play');
    }
    if (this.phase === 'ai') {
      this.turn += 1;
      this.beginPlayerTurn();
    }
  }

  restart() {
    const fresh = new Game(this.seed + 7919);
    const keepEvent = this.onEvent;
    Object.assign(this, fresh);
    this.onEvent = keepEvent;
    this.start();
  }

  summary() {
    return {
      phase: this.phase,
      turn: this.turn,
      playerLife: this.player.life,
      aiLife: this.ai.life,
      playerEmber: this.player.ember,
      aiEmber: this.ai.ember,
      playerHand: this.player.hand.map((c) => c.id),
      aiHandCount: this.ai.hand.length,
      deckCount: this.deck.length,
      lastElement: this.lastElement,
      aiIntent: this.aiIntent,
      selected: this.selected,
      playedThisTurn: this.playedThisTurn,
      log: this.log.slice(-6),
    };
  }
}

export { DECK };
