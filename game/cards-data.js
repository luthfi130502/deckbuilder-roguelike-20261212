// cards-data.js — every card the lantern-keeper can draft, with its numbers.
// Effects are plain data; combat-engine.js is the only place that runs them.
"use strict";

const CARD_LIBRARY = {
  // --- starting deck ---
  harpoon: {
    name: "Harpoon Jab", cost: 1, type: "attack", rarity: "starter", icon: "⚓",
    text: "Deal 6 damage.", fx: { dmg: 6 },
    textUp: "Deal 9 damage.", fxUp: { dmg: 9 },
  },
  bulwark: {
    name: "Driftwood Bulwark", cost: 1, type: "skill", rarity: "starter", icon: "🛡",
    text: "Gain 5 Block.", fx: { block: 5 },
    textUp: "Gain 8 Block.", fxUp: { block: 8 },
  },
  flare: {
    name: "Signal Flare", cost: 1, type: "attack", rarity: "starter", icon: "✦",
    text: "Deal 4 damage. Apply 1 Vulnerable.", fx: { dmg: 4, vulnerable: 1 },
    textUp: "Deal 6 damage. Apply 2 Vulnerable.", fxUp: { dmg: 6, vulnerable: 2 },
  },

  // --- common attacks ---
  gutting_hook: {
    name: "Gutting Hook", cost: 1, type: "attack", rarity: "common", icon: "🪝",
    text: "Deal 8 damage.", fx: { dmg: 8 },
    textUp: "Deal 11 damage.", fxUp: { dmg: 11 },
  },
  twin_current: {
    name: "Twin Current", cost: 1, type: "attack", rarity: "common", icon: "≋",
    text: "Deal 4 damage twice.", fx: { dmg: 4, hits: 2 },
    textUp: "Deal 5 damage twice.", fxUp: { dmg: 5, hits: 2 },
  },
  brine_lash: {
    name: "Brine Lash", cost: 1, type: "attack", rarity: "common", icon: "☣",
    text: "Deal 5 damage. Apply 3 Brine.", fx: { dmg: 5, brine: 3 },
    textUp: "Deal 7 damage. Apply 4 Brine.", fxUp: { dmg: 7, brine: 4 },
  },
  net_cast: {
    name: "Weighted Net", cost: 1, type: "attack", rarity: "common", icon: "✣",
    text: "Deal 5 damage. Apply 2 Weak.", fx: { dmg: 5, weak: 2 },
    textUp: "Deal 8 damage. Apply 2 Weak.", fxUp: { dmg: 8, weak: 2 },
  },
  lantern_swing: {
    name: "Lantern Swing", cost: 2, type: "attack", rarity: "common", icon: "🏮",
    text: "Deal 13 damage.", fx: { dmg: 13 },
    textUp: "Deal 17 damage.", fxUp: { dmg: 17 },
  },

  // --- common skills ---
  tide_wall: {
    name: "Tide Wall", cost: 1, type: "skill", rarity: "common", icon: "🌊",
    text: "Gain 8 Block.", fx: { block: 8 },
    textUp: "Gain 11 Block.", fxUp: { block: 11 },
  },
  quick_rigging: {
    name: "Quick Rigging", cost: 0, type: "skill", rarity: "common", icon: "⛵",
    text: "Draw 2 cards. Exhaust.", fx: { draw: 2, exhaust: true },
    textUp: "Draw 3 cards. Exhaust.", fxUp: { draw: 3, exhaust: true },
  },
  salt_ward: {
    name: "Salt Ward", cost: 1, type: "skill", rarity: "common", icon: "✧",
    text: "Gain 5 Block. Apply 1 Weak to ALL enemies.", fx: { block: 5, weakAll: 1 },
    textUp: "Gain 7 Block. Apply 2 Weak to ALL enemies.", fxUp: { block: 7, weakAll: 2 },
  },
  siphon_tide: {
    name: "Siphon Tide", cost: 1, type: "skill", rarity: "common", icon: "♒",
    text: "Apply 4 Brine. Draw 1 card.", fx: { brine: 4, draw: 1 },
    textUp: "Apply 6 Brine. Draw 1 card.", fxUp: { brine: 6, draw: 1 },
  },

  // --- uncommon ---
  dredge_anchor: {
    name: "Dredge Anchor", cost: 2, type: "attack", rarity: "uncommon", icon: "⚓",
    text: "Deal 10 damage to ALL enemies.", fx: { dmg: 10, aoe: true },
    textUp: "Deal 13 damage to ALL enemies.", fxUp: { dmg: 13, aoe: true },
  },
  riptide_combo: {
    name: "Riptide Combo", cost: 1, type: "attack", rarity: "uncommon", icon: "↯",
    text: "Deal 3 damage 3 times. Gains +1 hit for each Brine on the target (max +3).",
    fx: { dmg: 3, hits: 3, hitsFromBrine: 3 },
    textUp: "Deal 4 damage 3 times. Gains +1 hit for each Brine on the target (max +3).",
    fxUp: { dmg: 4, hits: 3, hitsFromBrine: 3 },
  },
  glass_shard_rain: {
    name: "Glass Shard Rain", cost: 1, type: "attack", rarity: "uncommon", icon: "◆",
    text: "Deal 7 damage. If the target is Vulnerable, draw 2 cards.",
    fx: { dmg: 7, drawIfVulnerable: 2 },
    textUp: "Deal 9 damage. If the target is Vulnerable, draw 2 cards.",
    fxUp: { dmg: 9, drawIfVulnerable: 2 },
  },
  barnacle_plate: {
    name: "Barnacle Plate", cost: 2, type: "skill", rarity: "uncommon", icon: "◉",
    text: "Gain 14 Block.", fx: { block: 14 },
    textUp: "Gain 18 Block.", fxUp: { block: 18 },
  },
  second_wind: {
    name: "Second Wind", cost: 1, type: "skill", rarity: "uncommon", icon: "🍃",
    text: "Gain 2 Energy. Exhaust.", fx: { energy: 2, exhaust: true },
    textUp: "Gain 2 Energy. Draw 1 card. Exhaust.", fxUp: { energy: 2, draw: 1, exhaust: true },
  },
  deep_breath: {
    name: "Deep Breath", cost: 1, type: "skill", rarity: "uncommon", icon: "◌",
    text: "Heal 5 HP. Gain 5 Block.", fx: { heal: 5, block: 5 },
    textUp: "Heal 8 HP. Gain 7 Block.", fxUp: { heal: 8, block: 7 },
  },
  oil_slick: {
    name: "Oil Slick", cost: 0, type: "skill", rarity: "uncommon", icon: "●",
    text: "Apply 2 Vulnerable to ALL enemies. Exhaust.",
    fx: { vulnerableAll: 2, exhaust: true },
    textUp: "Apply 3 Vulnerable to ALL enemies. Exhaust.",
    fxUp: { vulnerableAll: 3, exhaust: true },
  },

  // --- powers (stay in play, shape the whole fight) ---
  everburning_wick: {
    name: "Everburning Wick", cost: 1, type: "power", rarity: "uncommon", icon: "🕯",
    text: "At the start of your turn, gain 1 Energy.", fx: { power: "wick" },
    textUp: "At the start of your turn, gain 1 Energy and draw 1 card.",
    fxUp: { power: "wickPlus" },
  },
  coral_growth: {
    name: "Coral Growth", cost: 1, type: "power", rarity: "uncommon", icon: "🪸",
    text: "At the end of your turn, gain 4 Block.", fx: { power: "coral" },
    textUp: "At the end of your turn, gain 6 Block.", fxUp: { power: "coralPlus" },
  },
  brine_blood: {
    name: "Brine Blood", cost: 2, type: "power", rarity: "rare", icon: "☠",
    text: "Whenever you apply Brine, apply 1 extra Brine.", fx: { power: "brineBlood" },
    textUp: "Whenever you apply Brine, apply 2 extra Brine.", fxUp: { power: "brineBloodPlus" },
  },
  keeper_stance: {
    name: "Keeper's Stance", cost: 2, type: "power", rarity: "rare", icon: "♜",
    text: "Gain 2 Strength. Attacks deal +2 damage.", fx: { power: "stance", strength: 2 },
    textUp: "Gain 3 Strength. Attacks deal +3 damage.", fxUp: { power: "stance", strength: 3 },
  },

  // --- rare finishers ---
  leviathan_call: {
    name: "Call the Leviathan", cost: 3, type: "attack", rarity: "rare", icon: "🐋",
    text: "Deal 28 damage to ALL enemies.", fx: { dmg: 28, aoe: true },
    textUp: "Deal 36 damage to ALL enemies.", fxUp: { dmg: 36, aoe: true },
  },
  final_light: {
    name: "The Final Light", cost: 2, type: "attack", rarity: "rare", icon: "☀",
    text: "Deal 9 damage, plus 3 for each card in your hand.",
    fx: { dmg: 9, dmgPerHandCard: 3 },
    textUp: "Deal 12 damage, plus 3 for each card in your hand.",
    fxUp: { dmg: 12, dmgPerHandCard: 3 },
  },
  vault_key: {
    name: "Vault Key", cost: 0, type: "skill", rarity: "rare", icon: "🗝",
    text: "Draw 3 cards. Gain 1 Energy. Exhaust.",
    fx: { draw: 3, energy: 1, exhaust: true },
    textUp: "Draw 4 cards. Gain 1 Energy. Exhaust.",
    fxUp: { draw: 4, energy: 1, exhaust: true },
  },

  // --- curses and status cards (added by enemies and events) ---
  waterlogged: {
    name: "Waterlogged", cost: -1, type: "status", rarity: "curse", icon: "💧",
    text: "Unplayable. Soggy, heavy, in the way.", fx: {},
    textUp: "Unplayable.", fxUp: {},
  },
  drowned_bell: {
    name: "Drowned Bell", cost: -1, type: "status", rarity: "curse", icon: "🔔",
    text: "Unplayable. At the end of your turn, take 2 damage.",
    fx: { endTurnSelfDamage: 2 },
    textUp: "Unplayable.", fxUp: { endTurnSelfDamage: 2 },
  },
};

const STARTER_DECK = [
  "harpoon", "harpoon", "harpoon", "harpoon",
  "bulwark", "bulwark", "bulwark", "bulwark",
  "flare", "brine_lash",
];

const DRAFT_POOL = Object.keys(CARD_LIBRARY).filter(
  (id) => !["starter", "curse"].includes(CARD_LIBRARY[id].rarity)
);

function cardDef(card) {
  const base = CARD_LIBRARY[card.id];
  if (!card.upgraded) return base;
  return { ...base, text: base.textUp, fx: base.fxUp, name: base.name + "+" };
}

function makeCard(id, upgraded = false) {
  return { uid: Math.random().toString(36).slice(2, 9), id, upgraded };
}
