// Card catalogue: four elements told apart by shape AND colour, never text alone.
// Advantage cycle: Ember > Gale > Stone > Tide > Ember (+2 power, shown on the card).
export const ELEMENTS = {
  ember: { name: "Ember", shape: "▲", beats: "gale", hue: "#ff5a2a", deep: "#7a1e05", glow: "#ffb347" },
  gale:  { name: "Gale",  shape: "✦", beats: "stone", hue: "#35d07f", deep: "#0b4a2c", glow: "#a7f3c9" },
  stone: { name: "Stone", shape: "◆", beats: "tide", hue: "#f2b01e", deep: "#6b4a02", glow: "#ffe08a" },
  tide:  { name: "Tide",  shape: "●", beats: "ember", hue: "#2ea8ff", deep: "#083a66", glow: "#a5dcff" },
};
export const ELEMENT_KEYS = Object.keys(ELEMENTS);

// kind: strike (damage), guard (shield), mend (heal), surge (damage + draw)
export const CATALOGUE = [
  { id: "spark",    name: "Spark Jab",      element: "ember", cost: 1, power: 3,  kind: "strike", text: "Deal 3. Ember burns Gale +2." },
  { id: "cinder",   name: "Cinder Wall",    element: "ember", cost: 2, power: 6,  kind: "guard",  text: "Gain 6 shield." },
  { id: "wildfire", name: "Wildfire",       element: "ember", cost: 4, power: 9,  kind: "strike", text: "Deal 9. Ember burns Gale +2." },
  { id: "phoenix",  name: "Phoenix Ash",    element: "ember", cost: 3, power: 5,  kind: "mend",   text: "Heal 5. Ash remembers." },
  { id: "gust",     name: "Gust Cut",       element: "gale",  cost: 1, power: 3,  kind: "strike", text: "Deal 3. Gale cracks Stone +2." },
  { id: "tailwind", name: "Tailwind",       element: "gale",  cost: 2, power: 4,  kind: "surge",  text: "Deal 4, draw 1 card." },
  { id: "cyclone",  name: "Cyclone",        element: "gale",  cost: 5, power: 11, kind: "strike", text: "Deal 11. Gale cracks Stone +2." },
  { id: "updraft",  name: "Updraft Veil",   element: "gale",  cost: 2, power: 5,  kind: "guard",  text: "Gain 5 shield, draw 1." },
  { id: "pebble",   name: "Pebble Toss",    element: "stone", cost: 1, power: 2,  kind: "strike", text: "Deal 2. Stone dams Tide +2." },
  { id: "bastion",  name: "Bastion",        element: "stone", cost: 3, power: 9,  kind: "guard",  text: "Gain 9 shield." },
  { id: "avalanche",name: "Avalanche",      element: "stone", cost: 5, power: 12, kind: "strike", text: "Deal 12. Stone dams Tide +2." },
  { id: "quarry",   name: "Quarry Heart",   element: "stone", cost: 2, power: 4,  kind: "mend",   text: "Heal 4, gain 2 shield." },
  { id: "splash",   name: "Splash Snap",    element: "tide",  cost: 1, power: 3,  kind: "strike", text: "Deal 3. Tide douses Ember +2." },
  { id: "undertow", name: "Undertow",       element: "tide",  cost: 3, power: 7,  kind: "strike", text: "Deal 7. Tide douses Ember +2." },
  { id: "tsunami",  name: "Tsunami",        element: "tide",  cost: 5, power: 11, kind: "surge",  text: "Deal 11, draw 1 card." },
  { id: "spring",   name: "Clear Spring",   element: "tide",  cost: 2, power: 6,  kind: "mend",   text: "Heal 6." },
];
export const byId = (id) => CATALOGUE.find((c) => c.id === id);

// A 20-card deck: every element present, cheap plays early, finishers late.
export function buildDeck(rng, powerBonus = 0) {
  const ids = ["spark","spark","gust","gust","pebble","splash","cinder","tailwind",
    "updraft","quarry","spring","phoenix","bastion","undertow","wildfire",
    "cyclone","avalanche","tsunami","spark","gust"];
  const deck = ids.map((id, i) => ({ ...byId(id), uid: `${id}-${i}`, power: byId(id).power + powerBonus }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
