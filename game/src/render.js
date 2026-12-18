// Rendering: big saturated element cards on a dark table, readable as a thumbnail.
// Cost is a huge disc top-left, power a huge numeral, element shape+colour everywhere.
import { ELEMENTS } from "./cards.js";
import { canPlay, effectivePower, FOES } from "./state.js";

const $ = (id) => document.getElementById(id);
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function cardHtml(state, card, side, index, override = null) {
  const el = ELEMENTS[card.element];
  const owner = side === "player" ? state.player : state.foe;
  const foe = side === "player" ? state.foe : state.player;
  const { power, notes } = override || effectivePower(state, card, owner, foe);
  const boosted = power !== card.power;
  const playable = override ? true : side === "player" && state.phase === "player" && canPlay(owner, card);
  const kindIcon = { strike: "⚔", guard: "🛡", mend: "✚", surge: "↯" }[card.kind];
  return `<button type="button" class="card ${playable ? "playable" : "dim"}" data-uid="${card.uid}"
    style="--hue:${el.hue};--deep:${el.deep};--glow:${el.glow}" ${side === "player" ? "" : "tabindex=-1"}
    aria-label="${esc(card.name)}, cost ${card.cost}, power ${power}">
    <span class="cost">${card.cost}</span>
    <span class="shape">${el.shape}</span>
    <span class="cname">${esc(card.name)}</span>
    <span class="art art-${card.element}">${el.shape}</span>
    <span class="power">${kindIcon} ${power}${boosted ? `<em>${notes.join(" ")}</em>` : ""}</span>
    <span class="ctext">${esc(card.text)}</span>
    ${side === "player" ? `<span class="key">${index + 1}</span>` : ""}
  </button>`;
}

function plateHtml(who, label) {
  const el = who.element ? ELEMENTS[who.element] : null;
  const pct = Math.max(0, Math.round((who.hp / who.maxHp) * 100));
  const pips = Array.from({ length: who.maxEnergy }, (_, i) =>
    `<span class="pip ${i < who.energy ? "on" : ""}"></span>`).join("");
  return `<div class="plate-name">${el ? `<span class="plate-shape" style="color:${el.hue}">${el.shape}</span>` : "✚"}
      ${esc(who.name)} <small>${label}</small></div>
    <div class="hpbar"><div class="hpfill ${pct <= 30 ? "low" : ""}" style="width:${pct}%"></div>
      <span class="hptext">HP ${who.hp} / ${who.maxHp}${who.shield ? ` &nbsp;🛡 ${who.shield}` : ""}</span></div>
    <div class="energy" title="Energy">${pips}<small>energy ${who.energy}/${who.maxEnergy}</small></div>`;
}

export function render(state, screen) {
  $("scorebar").innerHTML =
    `FOE ${state.foeIndex + 1}/${FOES.length} &nbsp;·&nbsp; TURN ${state.turn} &nbsp;·&nbsp; SCORE <b>${state.score}</b>`;
  $("foePlate").innerHTML = plateHtml(state.foe, `${ELEMENTS[state.foe.element].name} — counter it!`);
  $("playerPlate").innerHTML = plateHtml(state.player, "your hand — click or press 1–7");
  $("foeHand").innerHTML = state.foe.hand.map((c, i) => cardHtml(state, c, "foe", i)).join("") ||
    `<div class="empty-hand">hand empty</div>`;
  $("playerHand").innerHTML = state.player.hand.map((c, i) => cardHtml(state, c, "player", i)).join("") ||
    `<div class="empty-hand">hand empty — end the turn to draw</div>`;
  const last = state.lastPlayed;
  $("playedRow").innerHTML = last
    ? `<div class="played">${cardHtml(state, last.card, last.side, 0, { power: last.power, notes: last.notes })}
         <div class="played-note">${last.side === "player" ? "You" : esc(state.foe.name)} played
         <b>${esc(last.card.name)}</b>${last.damage ? ` for <b class="dmg">−${last.damage} HP</b>` : ""}
         ${last.notes.length ? `<br>${esc(last.notes.join(" · "))}` : ""}</div></div>`
    : `<div class="played-note big">▲ Ember &gt; ✦ Gale &gt; ◆ Stone &gt; ● Tide &gt; ▲ Ember &nbsp;·&nbsp; two of one element = SURGE +3</div>`;
  $("log").innerHTML = state.log.map((l) => `<div>${esc(l)}</div>`).join("");
  $("banner").textContent = state.phase === "foe" ? `${state.foe.name} is playing…`
    : state.phase === "player" ? "YOUR TURN" : "";
  $("endTurn").disabled = state.phase !== "player" || screen !== "table";
  renderOverlay(state, screen);
}

export function renderOverlay(state, screen) {
  const o = $("overlay");
  if (screen === "table") { o.innerHTML = ""; o.className = ""; return; }
  o.className = "show";
  if (screen === "title") {
    o.innerHTML = `<div class="panel title-panel">
      <div class="title-shapes"><span style="color:#ff5a2a">▲</span><span style="color:#35d07f">✦</span><span style="color:#f2b01e">◆</span><span style="color:#2ea8ff">●</span></div>
      <h1>EMBERFALL<br>DUEL</h1>
      <p class="tag">Four elements. One table. Out-read the foe.</p>
      <p class="how">▲ Ember beats ✦ Gale beats ◆ Stone beats ● Tide beats ▲ Ember (+2).<br>
      Play two cards of one element in a turn for a SURGE +3. Energy grows every turn.<br>
      Beat all ${FOES.length} foes — each one hits harder than the last.</p>
      <button id="startBtn" class="big-btn" type="button">▶ &nbsp;Start duel</button>
      <p class="keys">Mouse or keys 1–7 play a card · Enter ends turn · R rules</p></div>`;
  } else if (screen === "win") {
    const last = state.foeIndex >= FOES.length - 1;
    o.innerHTML = `<div class="panel win-panel"><div class="verdict">🏆 VICTORY</div>
      <h2>${esc(state.foe.name)} falls!</h2>
      <p class="how">You finished on <b>${state.player.hp} HP</b> in ${state.turn} turns.<br>
      Score <b class="gold">${state.score}</b>${last ? " — the Emberfall Heart is yours. Champion!" : ` — next foe: <b>${esc(FOES[state.foeIndex + 1].name)}</b>, stronger still.`}</p>
      <button id="nextBtn" class="big-btn" type="button">${last ? "↻ &nbsp;Play again" : "▶ &nbsp;Next foe"}</button></div>`;
  } else if (screen === "loss") {
    o.innerHTML = `<div class="panel loss-panel"><div class="verdict">💀 DEFEAT</div>
      <h2>${esc(state.foe.name)} wins the table</h2>
      <p class="how">You fell on turn ${state.turn} with the foe at <b>${state.foe.hp} HP</b>.<br>
      Score <b class="gold">${state.score}</b> — counter its element for +2 and save a guard for its big turn.</p>
      <button id="retryBtn" class="big-btn" type="button">↻ &nbsp;Rematch</button></div>`;
  } else if (screen === "rules") {
    o.innerHTML = `<div class="panel rules-panel"><h2>How to play</h2>
      <p class="how left">• Click a glowing card (or press 1–7) to play it. The disc is its energy cost; energy refills and grows each turn, up to 6.<br>
      • ⚔ strike damages, 🛡 guard adds shield (halves each turn), ✚ mend heals, ↯ surge damages and draws.<br>
      • Element advantage: ▲&gt;✦&gt;◆&gt;●&gt;▲ deals +2. The foe leads with its own element — counter it.<br>
      • Second card of the same element in one turn: SURGE +3.<br>
      • Reduce the foe to 0 HP. Then the next, stronger foe sits down. Five foes, one champion.</p>
      <button id="closeRules" class="big-btn" type="button">Back to the table</button></div>`;
  }
}
