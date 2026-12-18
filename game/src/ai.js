export function affordable(hand, ember) {
  return hand.filter((c) => c.cost <= ember);
}

export function pickIntent(state) {
  const ai = state.ai;
  const player = state.player;
  const projectedEmber = Math.min(state.turn, 6) + ai.kindle;
  const roll = state.rng();
  let effect = 'strike';
  if (ai.life <= 8 && roll < 0.55) {
    effect = 'guard';
  } else if (player.life <= 6 && roll < 0.7) {
    effect = 'strike';
  } else if (roll < 0.45) {
    effect = 'strike';
  } else if (roll < 0.7) {
    effect = 'guard';
  } else {
    effect = 'draw';
  }
  const options = ai.hand.filter((c) => c.effect === effect && c.cost <= projectedEmber);
  let card = null;
  if (options.length > 0) {
    card = options.reduce((best, c) => (c.value > best.value ? c : best), options[0]);
  }
  return { effect, element: card ? card.element : null, cardId: card ? card.id : null };
}

export function chooseCard(state) {
  const ai = state.ai;
  const intent = state.aiIntent;
  const canPlay = affordable(ai.hand, ai.ember);
  if (canPlay.length === 0) return null;
  let pool = canPlay;
  if (intent && intent.cardId !== null) {
    const intended = canPlay.find((c) => c.id === intent.cardId);
    if (intended) return intended;
  }
  if (intent && intent.effect) {
    const matching = canPlay.filter((c) => c.effect === intent.effect);
    if (matching.length > 0) pool = matching;
  }
  const chain = pool.filter((c) => state.lastElement !== null && c.element === state.lastElement);
  if (chain.length > 0) {
    return chain.reduce((best, c) => (c.value > best.value ? c : best), chain[0]);
  }
  if (state.turn <= 2) {
    const kindles = pool.filter((c) => c.effect === 'kindle');
    if (kindles.length > 0 && state.rng() < 0.5) {
      return kindles.reduce((best, c) => (c.value > best.value ? c : best), kindles[0]);
    }
  }
  const strikes = pool.filter((c) => c.effect === 'strike');
  if (ai.life <= 8) {
    const guards = pool.filter((c) => c.effect === 'guard');
    if (guards.length > 0) {
      return guards.reduce((best, c) => (c.value > best.value ? c : best), guards[0]);
    }
  }
  if (strikes.length > 0) {
    return strikes.reduce((best, c) => (c.value - c.cost > best.value - best.cost ? c : best), strikes[0]);
  }
  return pool.reduce((best, c) => (c.value > best.value ? c : best), pool[0]);
}
