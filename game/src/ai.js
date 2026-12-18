// The foe's brain: readable on purpose. It leads with its own element (so you can
// counter it next turn), saves a guard when hurt, and takes lethal when it sees it.
import { canPlay, effectivePower } from "./state.js";

export function chooseFoeCard(state) {
  const foe = state.foe;
  const playable = foe.hand.filter((c) => canPlay(foe, c));
  if (!playable.length) return null;
  const scored = playable.map((card) => {
    const { power } = effectivePower(state, card, foe, state.player);
    let score = power - card.cost * 0.6;
    if (card.element === foe.element) score += 2.5;            // telegraphs its element
    if (state.playedThisTurn.some((c) => c.element === card.element)) score += 3; // takes the Surge
    if (card.kind === "guard" && foe.hp < foe.maxHp * 0.45) score += 4;
    if (card.kind === "mend" && foe.hp > foe.maxHp * 0.8) score -= 6;
    if ((card.kind === "strike" || card.kind === "surge") &&
        power - state.player.shield >= state.player.hp) score += 100; // lethal
    return { card, score };
  }).sort((a, b) => b.score - a.score);
  return scored[0].card;
}
