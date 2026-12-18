// Duel state and rules. Pure logic, no DOM: render.js draws it, ai.js plays the foe.
import { buildDeck, ELEMENTS } from "./cards.js";

export const FOES = [
  { name: "Cinder Warden", element: "ember", hp: 24, bonus: 0, taunt: "The gate is hot. Knock anyway." },
  { name: "Gale Herald", element: "gale", hp: 28, bonus: 0, taunt: "Every gust here has read your hand." },
  { name: "Stone Oracle", element: "stone", hp: 32, bonus: 1, taunt: "I have already seen this turn." },
  { name: "Tide Sovereign", element: "tide", hp: 37, bonus: 1, taunt: "The deep always collects." },
  { name: "Emberfall Heart", element: "ember", hp: 43, bonus: 2, taunt: "Four elements. One heartbeat. Yours stops first." },
];

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const fighter = (name, element, hp) => ({ name, element, hp, maxHp: hp, shield: 0, hand: [], deck: [], energy: 0, maxEnergy: 0 });

export function newDuel(foeIndex = 0, seed = (Math.random() * 1e9) | 0, score = 0) {
  const rng = mulberry32(seed);
  const foeDef = FOES[Math.min(foeIndex, FOES.length - 1)];
  const player = fighter("You", null, 30 + foeIndex * 3); // you grow between foes too
  const foe = fighter(foeDef.name, foeDef.element, foeDef.hp);
  player.deck = buildDeck(rng, foeIndex >= 3 ? 1 : 0);
  foe.deck = buildDeck(rng, foeDef.bonus);
  const state = {
    foeIndex, foeDef, player, foe, turn: 1, phase: "player", score,
    playedThisTurn: [], log: [], lastPlayed: null, winner: null, seed,
  };
  draw(player, 5); draw(foe, 5);
  startTurn(state, player);
  log(state, `${foeDef.name} — “${foeDef.taunt}”`);
  log(state, "Your turn. Play cards, then End turn (Enter). Keys 1–7 play a card.");
  return state;
}

export function draw(who, n) {
  for (let i = 0; i < n && who.deck.length && who.hand.length < 7; i++) who.hand.push(who.deck.pop());
}
export function log(state, line) { state.log.push(line); if (state.log.length > 4) state.log.shift(); }

export function startTurn(state, who) {
  who.maxEnergy = Math.min(6, state.turn + 1);
  who.energy = who.maxEnergy;
  who.shield = Math.floor(who.shield / 2);
  draw(who, 1);
  state.playedThisTurn = [];
}

// Element advantage + same-element combo (Surge) decide the real number.
export function effectivePower(state, card, attacker, defender) {
  let power = card.power;
  const notes = [];
  if ((card.kind === "strike" || card.kind === "surge") && defender.element &&
      ELEMENTS[card.element].beats === defender.element) {
    power += 2; notes.push("element +2");
  }
  if (state.playedThisTurn.some((c) => c.element === card.element)) {
    power += 3; notes.push("SURGE combo +3");
  }
  return { power, notes };
}

export function canPlay(who, card) { return who.energy >= card.cost; }

// Returns an event describing what happened, for animation + log.
export function playCard(state, side, uid) {
  const attacker = side === "player" ? state.player : state.foe;
  const defender = side === "player" ? state.foe : state.player;
  const idx = attacker.hand.findIndex((c) => c.uid === uid);
  if (idx < 0) return null;
  const card = attacker.hand[idx];
  if (!canPlay(attacker, card)) return null;
  attacker.hand.splice(idx, 1);
  attacker.energy -= card.cost;
  const { power, notes } = effectivePower(state, card, attacker, defender);
  const ev = { side, card, power, notes, damage: 0, blocked: 0, healed: 0, shielded: 0, drew: 0 };
  if (card.kind === "strike" || card.kind === "surge") {
    ev.blocked = Math.min(defender.shield, power);
    defender.shield -= ev.blocked;
    ev.damage = power - ev.blocked;
    defender.hp = Math.max(0, defender.hp - ev.damage);
    if (card.kind === "surge") { draw(attacker, 1); ev.drew = 1; }
  } else if (card.kind === "guard") {
    attacker.shield += power; ev.shielded = power;
    if (card.id === "updraft") { draw(attacker, 1); ev.drew = 1; }
  } else if (card.kind === "mend") {
    ev.healed = Math.min(attacker.maxHp - attacker.hp, power);
    attacker.hp += ev.healed;
    if (card.id === "quarry") { attacker.shield += 2; ev.shielded = 2; }
  }
  state.playedThisTurn.push(card);
  state.lastPlayed = ev;
  const who = side === "player" ? "You" : attacker.name;
  const bits = [`${who} played ${card.name} (${power})`];
  if (notes.length) bits.push(notes.join(", "));
  if (ev.damage) bits.push(`−${ev.damage} HP`);
  if (ev.blocked) bits.push(`${ev.blocked} blocked`);
  if (ev.healed) bits.push(`+${ev.healed} HP`);
  if (ev.shielded) bits.push(`+${ev.shielded} shield`);
  if (ev.drew) bits.push("drew 1");
  log(state, bits.join(" · "));
  if (defender.hp <= 0) {
    state.winner = side;
    state.phase = "over";
    if (side === "player") state.score += 100 + state.player.hp * 5 + state.turn * 2;
  }
  return ev;
}

export function endPlayerTurn(state) {
  state.phase = "foe";
  startTurn(state, state.foe);
  log(state, `${state.foe.name}'s turn — watch the element it leads with.`);
}
export function endFoeTurn(state) {
  state.turn += 1;
  state.phase = "player";
  startTurn(state, state.player);
  log(state, `Turn ${state.turn}. Energy ${state.player.energy}. Counter the foe's element for +2.`);
}
