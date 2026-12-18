// Emberfall Duel entry point: screens, input (mouse + keyboard), foe turn pacing,
// and deterministic ?shot= states so screenshots are real renders of this code.
import { newDuel, playCard, endPlayerTurn, endFoeTurn, log } from "./state.js";
import { chooseFoeCard } from "./ai.js";
import { render } from "./render.js";
import { byId } from "./cards.js";

const params = new URLSearchParams(location.search);
const shot = params.get("shot");
if (shot) document.body.classList.add("shot");
let state = newDuel(0, Number(params.get("seed") || 20261218));
let screen = shot === "title" || !shot ? "title" : "table";
if (!shot) state = newDuel(0, (Math.random() * 1e9) | 0);

function draw() { render(state, screen); bindOverlay(); }
function shake(id) {
  const el = document.getElementById(id);
  el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake");
}
function afterPlay(ev) {
  if (!ev) return;
  if (ev.damage >= 6) shake(ev.side === "player" ? "foeZone" : "playerZone");
  draw();
  if (state.winner) setTimeout(() => { screen = state.winner === "player" ? "win" : "loss"; draw(); }, shot ? 0 : 650);
}

function playerPlay(uid) {
  if (screen !== "table" || state.phase !== "player") return;
  afterPlay(playCard(state, "player", uid));
}
function foeTurn() {
  if (state.winner) return;
  const step = () => {
    const card = chooseFoeCard(state);
    if (!card || state.winner) {
      if (!state.winner) { endFoeTurn(state); draw(); }
      return;
    }
    afterPlay(playCard(state, "foe", card.uid));
    if (!state.winner) setTimeout(step, shot ? 0 : 780);
  };
  setTimeout(step, shot ? 0 : 620);
}
function endTurn() {
  if (screen !== "table" || state.phase !== "player" || state.winner) return;
  endPlayerTurn(state); draw(); foeTurn();
}
function startDuel(foeIndex, score) {
  state = newDuel(foeIndex, shot ? 20261218 + foeIndex : (Math.random() * 1e9) | 0, score);
  screen = "table"; draw();
}
function bindOverlay() {
  const on = (id, fn) => { const el = document.getElementById(id); if (el) el.onclick = fn; };
  on("startBtn", () => startDuel(0, 0));
  on("nextBtn", () => state.foeIndex >= 4 ? startDuel(0, 0) : startDuel(state.foeIndex + 1, state.score));
  on("retryBtn", () => startDuel(state.foeIndex, state.score));
  on("closeRules", () => { screen = state.winner ? (state.winner === "player" ? "win" : "loss") : "table"; draw(); });
}

document.getElementById("playerHand").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-uid]");
  if (btn) playerPlay(btn.dataset.uid);
});
document.getElementById("endTurn").onclick = endTurn;
document.getElementById("restart").onclick = () => startDuel(state.foeIndex, state.score);
document.getElementById("rulesBtn").onclick = () => { screen = "rules"; draw(); };
addEventListener("keydown", (e) => {
  if (screen === "title" && (e.key === "Enter" || e.key === " ")) startDuel(0, 0);
  else if (e.key === "Enter") endTurn();
  else if (e.key.toLowerCase() === "r") { screen = screen === "rules" ? "table" : "rules"; draw(); }
  else if (/^[1-7]$/.test(e.key)) {
    const card = state.player.hand[Number(e.key) - 1];
    if (card) playerPlay(card.uid);
  }
});

// Deterministic screenshot states: the same rules, seeded, mid-duel / won / lost.
function give(who, ids) { who.hand = ids.map((id, i) => ({ ...byId(id), uid: `shot-${who.name}-${id}-${i}` })); }
if (shot === "table") {
  state = newDuel(1, 20261218, 240);
  state.turn = 3;
  state.player.hp = 22; state.player.shield = 4; state.player.energy = 4; state.player.maxEnergy = 4;
  state.foe.hp = 19; state.foe.shield = 3; state.foe.energy = 2; state.foe.maxEnergy = 4;
  give(state.player, ["wildfire", "splash", "bastion", "tailwind", "spring"]);
  give(state.foe, ["gust", "cyclone", "updraft", "spark"]);
  state.playedThisTurn = [{ ...byId("splash"), uid: "shot-played" }];
  state.lastPlayed = { side: "player", card: { ...byId("splash"), uid: "shot-played" },
    power: 5, notes: ["element +2"], damage: 5, blocked: 0, healed: 0, shielded: 0, drew: 0 };
  state.log = ["Gale Herald played Gust Cut (3) · −3 HP",
    "You played Splash Snap (5) · element +2 · −5 HP",
    "Turn 3. Counter the foe's element for +2, chain one element for SURGE +3."];
  screen = "table";
} else if (shot === "win" || shot === "loss") {
  state = newDuel(0, 20261218, shot === "win" ? 315 : 120);
  state.turn = 6;
  if (shot === "win") { state.foe.hp = 0; state.player.hp = 17; state.winner = "player"; }
  else { state.player.hp = 0; state.foe.hp = 9; state.winner = "foe"; }
  state.phase = "over";
  give(state.player, ["spark", "bastion", "spring"]);
  give(state.foe, ["wildfire", "cinder"]);
  log(state, shot === "win" ? "You played Wildfire (11) · SURGE combo +3 · −11 HP" : "Cinder Warden played Wildfire (9) · −9 HP");
  screen = shot;
}
draw();
