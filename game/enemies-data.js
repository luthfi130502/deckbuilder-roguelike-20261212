// enemies-data.js — the drowned things that guard the vault, and what they
// telegraph. Each move is an intent the player can plan around.
"use strict";

// move kinds: hit (damage x hits), guard (block), surge (strength),
// hex (adds status cards), soak (weakens the keeper), brine (poisons)
const ENEMY_LIBRARY = {
  glass_eel: {
    name: "Glass Eel", hp: [26, 32], tier: "normal", art: "eel",
    moves: [
      { kind: "hit", dmg: 7, label: "Bite" },
      { kind: "hit", dmg: 4, hits: 2, label: "Coil Lash" },
      { kind: "guard", block: 8, label: "Glass Coil" },
    ],
  },
  barnacle_squire: {
    name: "Barnacle Squire", hp: [34, 42], tier: "normal", art: "squire",
    moves: [
      { kind: "hit", dmg: 9, label: "Rusty Halberd" },
      { kind: "guard", block: 10, label: "Shell Up" },
      { kind: "surge", strength: 2, label: "Old Drill" },
    ],
  },
  tide_wisp: {
    name: "Tide Wisp", hp: [20, 26], tier: "normal", art: "wisp",
    moves: [
      { kind: "hex", card: "waterlogged", label: "Soak Your Pack" },
      { kind: "hit", dmg: 6, label: "Cold Snap" },
      { kind: "soak", weak: 1, label: "Dampening Mist" },
    ],
  },
  drowned_archivist: {
    name: "Drowned Archivist", hp: [38, 46], tier: "normal", art: "archivist",
    moves: [
      { kind: "hit", dmg: 8, label: "Ledger Slam" },
      { kind: "hex", card: "drowned_bell", label: "Toll the Bell" },
      { kind: "guard", block: 12, label: "Paper Rampart" },
    ],
  },
  lantern_thief: {
    name: "Lantern Thief", hp: [30, 38], tier: "normal", art: "thief",
    moves: [
      { kind: "hit", dmg: 6, hits: 2, label: "Twin Hooks" },
      { kind: "soak", weak: 2, label: "Dim Your Flame" },
      { kind: "hit", dmg: 11, label: "Snatch and Stab" },
    ],
  },
  reef_brute: {
    name: "Reef Brute", hp: [52, 62], tier: "elite", art: "brute",
    moves: [
      { kind: "hit", dmg: 14, label: "Coral Club" },
      { kind: "surge", strength: 3, label: "Reef Rage" },
      { kind: "hit", dmg: 8, hits: 2, label: "Double Slam" },
      { kind: "guard", block: 14, label: "Living Reef" },
    ],
  },
  choir_of_bells: {
    name: "Choir of Bells", hp: [58, 68], tier: "elite", art: "choir",
    moves: [
      { kind: "hex", card: "drowned_bell", label: "First Toll" },
      { kind: "hit", dmg: 12, label: "Bronze Peal" },
      { kind: "guard", block: 16, label: "Bell Dome" },
      { kind: "hit", dmg: 5, hits: 3, label: "Triple Toll" },
    ],
  },
  vault_warden: {
    name: "The Vault Warden", hp: [120, 120], tier: "boss", art: "warden",
    moves: [
      { kind: "hit", dmg: 15, label: "Keyblade Arc" },
      { kind: "guard", block: 18, label: "Seal the Door" },
      { kind: "hex", card: "drowned_bell", label: "Warden's Toll" },
      { kind: "surge", strength: 2, label: "Deepening Dark" },
      { kind: "hit", dmg: 7, hits: 3, label: "Three Locks" },
    ],
  },
};

const ENCOUNTERS = {
  normal: [
    ["glass_eel"], ["barnacle_squire"], ["tide_wisp", "glass_eel"],
    ["drowned_archivist"], ["lantern_thief"], ["tide_wisp", "tide_wisp"],
    ["barnacle_squire", "glass_eel"], ["lantern_thief", "tide_wisp"],
  ],
  elite: [["reef_brute"], ["choir_of_bells"]],
  boss: [["vault_warden"]],
};

const RELIC_LIBRARY = {
  brass_compass: { name: "Brass Compass", icon: "🧭", text: "Start each combat with 6 Block." },
  whale_oil_flask: { name: "Whale-Oil Flask", icon: "🪔", text: "Start each combat with 1 extra Energy." },
  pearl_heart: { name: "Pearl Heart", icon: "🤍", text: "Heal 4 HP after each combat." },
  barnacle_charm: { name: "Barnacle Charm", icon: "🐚", text: "Gain 3 Block at the end of your turn." },
  storm_glass: { name: "Storm Glass", icon: "🔮", text: "Draw 1 extra card on the first turn of combat." },
  gilded_keyring: { name: "Gilded Keyring", icon: "🔑", text: "Gain 40% more gold from combat." },
};

const POTION_LIBRARY = {
  ember_draught: { name: "Ember Draught", icon: "🧪", text: "Deal 12 damage to the targeted enemy." },
  tide_tonic: { name: "Tide Tonic", icon: "🍶", text: "Gain 12 Block." },
  brine_vial: { name: "Brine Vial", icon: "⚗", text: "Apply 8 Brine to the targeted enemy." },
};
