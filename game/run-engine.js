// run-engine.js — run state, the branching map, and every rule of combat.
// Rendering lives in screens-ui.js; this file only changes state.
"use strict";

const G = {
  screen: "title",
  overlay: null, // "deck" | "help" | null
  seed: 0,
  hp: 72, maxHp: 72, gold: 99,
  deck: [], relics: [], potions: [],
  mapRows: [], currentNode: null, visited: new Set(),
  combat: null, reward: null, shop: null, event: null,
  pendingUpgrade: false, pendingRemove: false,
  floaters: [], log: [], shake: null,
  stats: { slain: 0, cardsPlayed: 0, goldEarned: 0 },
};

let rngState = 1;
function seedRng(seed) { rngState = seed >>> 0 || 1; }
function rand() {
  rngState ^= rngState << 13; rngState ^= rngState >>> 17; rngState ^= rngState << 5;
  return ((rngState >>> 0) % 100000) / 100000;
}
function randInt(lo, hi) { return lo + Math.floor(rand() * (hi - lo + 1)); }
function pick(arr) { return arr[Math.floor(rand() * arr.length)]; }
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function logLine(text) {
  G.log.unshift(text);
  G.log = G.log.slice(0, 6);
}
function floater(target, text, cls) {
  const id = Math.random().toString(36).slice(2, 8);
  G.floaters.push({ target, text, cls, id });
  setTimeout(() => {
    G.floaters = G.floaters.filter((f) => f.id !== id);
    const el = document.querySelector(`[data-floater="${id}"]`);
    if (el) el.remove();
  }, 1400);
}

// ---------- the map of rooms that ends the run ----------
const NODE_KINDS = {
  combat: { icon: "⚔", label: "Combat" },
  elite: { icon: "♜", label: "Elite" },
  rest: { icon: "🔥", label: "Rest" },
  shop: { icon: "⚖", label: "Shop" },
  event: { icon: "?", label: "Event" },
  treasure: { icon: "✦", label: "Treasure" },
  boss: { icon: "☠", label: "The Vault Warden" },
};

function generateMap() {
  const rows = [];
  const totalRows = 10;
  for (let r = 0; r < totalRows; r++) {
    if (r === totalRows - 1) {
      rows.push([{ id: `n${r}-0`, row: r, col: 1, x: 50, kind: "boss", next: [] }]);
      continue;
    }
    const count = r === 0 ? 3 : randInt(3, 4);
    const slots = shuffle([12, 29, 46, 63, 80, 90]).slice(0, count).sort((a, b) => a - b);
    const row = [];
    for (let c = 0; c < count; c++) {
      let kind = "combat";
      if (r > 0) {
        const roll = rand();
        if (r >= 3 && roll < 0.16) kind = "elite";
        else if (roll < 0.30) kind = "event";
        else if (roll < 0.42) kind = "rest";
        else if (roll < 0.52) kind = "shop";
        else if (roll < 0.58) kind = "treasure";
      }
      if (r === totalRows - 2 && c === 1) kind = "rest";
      if ((r === 5 && c === 0) || (r === 7 && c === count - 1)) kind = "elite";
      let x = Math.max(8, Math.min(92, slots[c] + randInt(-4, 4)));
      if (r === totalRows - 2 && Math.abs(x - 50) < 15) x = x < 50 ? 34 : 66;
      row.push({
        id: `n${r}-${c}`, row: r, col: c, x,
        kind, next: [],
      });
    }
    rows.push(row);
  }
  for (let r = 0; r < totalRows - 1; r++) {
    for (const node of rows[r]) {
      const targets = [...rows[r + 1]]
        .sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x))
        .slice(0, rand() < 0.55 ? 2 : 1);
      node.next = targets.map((t) => t.id);
    }
    // make sure every node above is reachable from somewhere below
    for (const above of rows[r + 1]) {
      if (!rows[r].some((n) => n.next.includes(above.id))) {
        const nearest = [...rows[r]].sort((a, b) => Math.abs(a.x - above.x) - Math.abs(b.x - above.x))[0];
        nearest.next.push(above.id);
      }
    }
  }
  return rows;
}

function nodeById(id) {
  for (const row of G.mapRows) for (const n of row) if (n.id === id) return n;
  return null;
}
function reachableNodes() {
  if (!G.currentNode) return new Set(G.mapRows[0].map((n) => n.id));
  return new Set(nodeById(G.currentNode).next);
}
function currentFloor() {
  return G.currentNode ? nodeById(G.currentNode).row + 1 : 0;
}

// ---------- run lifecycle ----------
function startRun(seed) {
  G.seed = seed || Math.floor(Math.random() * 900000 + 100000);
  seedRng(G.seed);
  G.hp = G.maxHp = 72;
  G.gold = 99;
  G.deck = STARTER_DECK.map((id) => makeCard(id));
  G.relics = [];
  G.potions = ["ember_draught"];
  G.mapRows = generateMap();
  G.currentNode = null;
  G.visited = new Set();
  G.combat = null; G.reward = null; G.shop = null; G.event = null;
  G.log = [];
  G.stats = { slain: 0, cardsPlayed: 0, goldEarned: 0 };
  G.screen = "map";
  logLine("The vault door sighs open. Ten floors of dark water below.");
  render();
}

function enterNode(id) {
  const node = nodeById(id);
  if (!node || !reachableNodes().has(id)) return;
  G.currentNode = id;
  G.visited.add(id);
  if (node.kind === "combat" || node.kind === "elite" || node.kind === "boss") {
    startCombat(node.kind);
  } else if (node.kind === "rest") {
    G.screen = "rest"; render();
  } else if (node.kind === "shop") {
    openShop();
  } else if (node.kind === "treasure") {
    const relic = grantRandomRelic();
    const gold = randInt(30, 60);
    G.gold += gold; G.stats.goldEarned += gold;
    G.event = {
      title: "A Sunken Strongbox",
      body: `Inside: ${gold} gold${relic ? ` and the ${RELIC_LIBRARY[relic].name}` : ""}, still dry after a century underwater.`,
      choices: [{ label: "Take it all and climb on", apply: () => backToMap() }],
    };
    G.screen = "event"; SFX.coin(); render();
  } else {
    openEvent();
  }
}

function backToMap() {
  G.combat = null; G.reward = null; G.shop = null; G.event = null;
  G.pendingUpgrade = false; G.pendingRemove = false;
  G.screen = "map";
  render();
}

function grantRandomRelic() {
  const owned = new Set(G.relics);
  const pool = Object.keys(RELIC_LIBRARY).filter((id) => !owned.has(id));
  if (!pool.length) return null;
  const id = pick(pool);
  G.relics.push(id);
  logLine(`Relic gained: ${RELIC_LIBRARY[id].name}.`);
  return id;
}
function hasRelic(id) { return G.relics.includes(id); }

// ---------- combat setup ----------
function spawnEnemy(id) {
  const def = ENEMY_LIBRARY[id];
  const hp = randInt(def.hp[0], def.hp[1]);
  return {
    id, name: def.name, art: def.art, tier: def.tier,
    hp, maxHp: hp, block: 0, strength: 0,
    vulnerable: 0, weak: 0, brine: 0,
    moves: def.moves, moveIdx: randInt(0, def.moves.length - 1),
    intent: null, flash: 0,
  };
}

function startCombat(kind) {
  const group = pick(ENCOUNTERS[kind === "combat" ? "normal" : kind]);
  G.combat = {
    kind,
    enemies: group.map(spawnEnemy),
    hand: [], drawPile: shuffle(G.deck.map((c) => ({ ...c }))),
    discardPile: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, block: 0, strength: 0, weak: 0,
    powers: [], turn: 0, target: 0, over: false,
  };
  if (hasRelic("brass_compass")) G.combat.block += 6;
  if (hasRelic("whale_oil_flask")) G.combat.energy += 1;
  for (const e of G.combat.enemies) chooseIntent(e);
  G.screen = "combat";
  logLine(kind === "boss" ? "The Vault Warden rises from the black water."
    : kind === "elite" ? "Something large guards this room."
    : "Shapes move in the flooded dark.");
  beginPlayerTurn(true);
}

function chooseIntent(enemy) {
  enemy.intent = enemy.moves[enemy.moveIdx % enemy.moves.length];
  enemy.moveIdx += 1;
}

function intentText(enemy) {
  const m = enemy.intent;
  if (!m) return "";
  if (m.kind === "hit") {
    const per = Math.max(0, m.dmg + enemy.strength);
    const shown = enemy.weak > 0 ? Math.floor(per * 0.75) : per;
    return `⚔ ${shown}${m.hits > 1 ? `×${m.hits}` : ""} ${m.label}`;
  }
  if (m.kind === "guard") return `🛡 ${m.label} (+${m.block} Block)`;
  if (m.kind === "surge") return `⬆ ${m.label} (+${m.strength} Strength)`;
  if (m.kind === "hex") return `🃏 ${m.label} (adds a curse)`;
  if (m.kind === "soak") return `💧 ${m.label} (Weak ${m.weak})`;
  return m.label;
}

// ---------- combat flow ----------
function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discardPile.length) return;
      c.drawPile = shuffle(c.discardPile);
      c.discardPile = [];
      logLine("Discard pile reshuffled into the deck.");
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
    else c.discardPile.push(c.drawPile.pop());
  }
}

function beginPlayerTurn(first = false) {
  const c = G.combat;
  c.turn += 1;
  c.block = first && hasRelic("brass_compass") ? c.block : 0;
  c.energy = c.maxEnergy + (first && hasRelic("whale_oil_flask") ? 1 : 0);
  if (c.powers.includes("wick") || c.powers.includes("wickPlus")) c.energy += 1;
  if (c.powers.includes("wickPlus")) drawCards(1);
  drawCards(5 + (first && hasRelic("storm_glass") ? 1 : 0));
  render();
}

function damageEnemy(enemy, base, sourceLabel) {
  const c = G.combat;
  let amount = base + c.strength;
  if (c.weak > 0) amount = Math.floor(amount * 0.75);
  if (enemy.vulnerable > 0) amount = Math.floor(amount * 1.5);
  amount = Math.max(0, amount);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  enemy.flash = Date.now();
  floater(enemy.name, blocked && !dealt ? `Blocked ${blocked}` : `-${dealt}`, "dmg");
  if (dealt > 0) SFX.hit(); else SFX.block();
  logLine(`${sourceLabel} hits ${enemy.name} for ${dealt}${blocked ? ` (${blocked} blocked)` : ""}.`);
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    G.stats.slain += 1;
    logLine(`${enemy.name} sinks, lantern-light fading.`);
  }
  return dealt;
}

function damagePlayer(base, sourceLabel) {
  const c = G.combat;
  let amount = Math.max(0, base);
  const blocked = Math.min(c.block, amount);
  c.block -= blocked;
  const dealt = amount - blocked;
  G.hp -= dealt;
  G.shake = Date.now();
  floater("keeper", blocked && !dealt ? `Blocked ${blocked}` : `-${dealt}`, "hurt");
  if (dealt > 0) SFX.hurt(); else SFX.block();
  logLine(`${sourceLabel} hits you for ${dealt}${blocked ? ` (${blocked} blocked)` : ""}.`);
  if (G.hp <= 0) {
    G.hp = 0;
    c.over = true;
    G.screen = "lose";
    SFX.lose();
  }
}

function applyBrine(enemy, amount) {
  const c = G.combat;
  let total = amount;
  if (c.powers.includes("brineBlood")) total += 1;
  if (c.powers.includes("brineBloodPlus")) total += 2;
  enemy.brine += total;
  floater(enemy.name, `☣ ${total} Brine`, "brine");
  logLine(`${enemy.name} is soaked in ${total} Brine.`);
}

function livingEnemies() {
  return G.combat.enemies.filter((e) => !e.dead);
}
function currentTarget() {
  const c = G.combat;
  if (!c.enemies[c.target] || c.enemies[c.target].dead) {
    c.target = c.enemies.findIndex((e) => !e.dead);
  }
  return c.enemies[c.target];
}

function playCard(handIdx) {
  const c = G.combat;
  if (!c || c.over) return;
  const card = c.hand[handIdx];
  if (!card) return;
  const def = cardDef(card);
  if (def.cost < 0) { logLine(`${def.name} cannot be played.`); render(); return; }
  if (def.cost > c.energy) { logLine("Not enough Energy."); render(); return; }
  c.energy -= def.cost;
  c.hand.splice(handIdx, 1);
  G.stats.cardsPlayed += 1;
  const fx = def.fx;
  const target = currentTarget();
  SFX.card();
  logLine(`You play ${def.name}.`);

  if (fx.power) {
    c.powers.push(fx.power);
    if (fx.strength) c.strength += fx.strength;
    floater("keeper", def.icon + " " + def.name, "power");
  }
  if (fx.block) { c.block += fx.block; floater("keeper", `🛡 +${fx.block}`, "block"); SFX.block(); }
  if (fx.heal) {
    const healed = Math.min(fx.heal, G.maxHp - G.hp);
    G.hp += healed;
    floater("keeper", `+${healed} HP`, "heal");
  }
  if (fx.energy) c.energy += fx.energy;
  if (fx.weakAll) for (const e of livingEnemies()) e.weak += fx.weakAll;
  if (fx.vulnerableAll) for (const e of livingEnemies()) e.vulnerable += fx.vulnerableAll;

  const targets = fx.aoe ? livingEnemies() : (target ? [target] : []);
  for (const enemy of targets) {
    if (fx.vulnerable) enemy.vulnerable += fx.vulnerable;
    if (fx.weak) enemy.weak += fx.weak;
    if (fx.brine) applyBrine(enemy, fx.brine);
    if (fx.dmg) {
      let hits = fx.hits || 1;
      if (fx.hitsFromBrine) hits += Math.min(fx.hitsFromBrine, enemy.brine);
      let per = fx.dmg + (fx.dmgPerHandCard ? fx.dmgPerHandCard * c.hand.length : 0);
      for (let h = 0; h < hits && !enemy.dead; h++) damageEnemy(enemy, per, def.name);
    }
  }
  if (fx.drawIfVulnerable && target && target.vulnerable > 0) drawCards(fx.drawIfVulnerable);
  if (fx.draw) drawCards(fx.draw);

  if (def.type === "power") { /* powers stay in play, not discarded */ }
  else if (fx.exhaust) c.exhaustPile.push(card);
  else c.discardPile.push(card);

  checkCombatEnd();
  render();
}

function usePotion(idx) {
  const c = G.combat;
  if (!c || c.over || !G.potions[idx]) return;
  const id = G.potions.splice(idx, 1)[0];
  const target = currentTarget();
  if (id === "ember_draught" && target) damageEnemy(target, 12, "Ember Draught");
  if (id === "tide_tonic") { c.block += 12; floater("keeper", "🛡 +12", "block"); }
  if (id === "brine_vial" && target) applyBrine(target, 8);
  logLine(`Potion used: ${POTION_LIBRARY[id].name}.`);
  checkCombatEnd();
  render();
}

function endTurn() {
  const c = G.combat;
  if (!c || c.over) return;
  for (const card of c.hand) {
    const fx = cardDef(card).fx;
    if (fx.endTurnSelfDamage) damagePlayer(fx.endTurnSelfDamage, cardDef(card).name);
  }
  if (G.screen === "lose") { render(); return; }
  c.discardPile.push(...c.hand);
  c.hand = [];
  if (c.powers.includes("coral")) c.block += 4;
  if (c.powers.includes("coralPlus")) c.block += 6;
  if (hasRelic("barnacle_charm")) c.block += 3;
  enemyPhase();
  if (G.screen !== "combat") { render(); return; }
  if (c.weak > 0) c.weak -= 1;
  beginPlayerTurn();
}

function enemyPhase() {
  const c = G.combat;
  for (const enemy of livingEnemies()) {
    enemy.block = 0;
    if (enemy.brine > 0) {
      const tick = enemy.brine;
      enemy.hp -= tick;
      enemy.brine -= 1;
      enemy.flash = Date.now();
      floater(enemy.name, `☣ -${tick}`, "brine");
      logLine(`Brine eats into ${enemy.name} for ${tick}.`);
      if (enemy.hp <= 0 && !enemy.dead) {
        enemy.dead = true; G.stats.slain += 1;
        logLine(`${enemy.name} dissolves into the brine.`);
        continue;
      }
    }
    const move = enemy.intent;
    if (move.kind === "hit") {
      const per = Math.max(0, move.dmg + enemy.strength);
      const shown = enemy.weak > 0 ? Math.floor(per * 0.75) : per;
      for (let h = 0; h < (move.hits || 1); h++) {
        damagePlayer(shown, `${enemy.name} (${move.label})`);
        if (G.screen === "lose") return;
      }
    } else if (move.kind === "guard") {
      enemy.block += move.block;
      floater(enemy.name, `🛡 +${move.block}`, "block");
      logLine(`${enemy.name} uses ${move.label}: +${move.block} Block.`);
    } else if (move.kind === "surge") {
      enemy.strength += move.strength;
      floater(enemy.name, `⬆ +${move.strength} Str`, "power");
      logLine(`${enemy.name} uses ${move.label}: +${move.strength} Strength.`);
    } else if (move.kind === "hex") {
      c.discardPile.push(makeCard(move.card));
      floater("keeper", "🃏 curse added", "hurt");
      SFX.bell();
      logLine(`${enemy.name} tolls: a ${CARD_LIBRARY[move.card].name} sinks into your discard pile.`);
    } else if (move.kind === "soak") {
      c.weak += move.weak;
      floater("keeper", `💧 Weak ${move.weak}`, "hurt");
      logLine(`${enemy.name} dims your flame: Weak ${move.weak}.`);
    }
    if (enemy.vulnerable > 0) enemy.vulnerable -= 1;
    if (enemy.weak > 0) enemy.weak -= 1;
    chooseIntent(enemy);
  }
  checkCombatEnd();
}

function checkCombatEnd() {
  const c = G.combat;
  if (!c || c.over || livingEnemies().length) return;
  c.over = true;
  if (c.kind === "boss") {
    G.screen = "win";
    SFX.win();
    return;
  }
  let gold = c.kind === "elite" ? randInt(45, 70) : randInt(18, 34);
  if (hasRelic("gilded_keyring")) gold = Math.round(gold * 1.4);
  G.gold += gold;
  G.stats.goldEarned += gold;
  if (hasRelic("pearl_heart")) G.hp = Math.min(G.maxHp, G.hp + 4);
  const relic = c.kind === "elite" ? grantRandomRelic() : null;
  const potion = rand() < 0.35 && G.potions.length < 3 ? pick(Object.keys(POTION_LIBRARY)) : null;
  if (potion) G.potions.push(potion);
  G.reward = { gold, relic, potion, choices: draftChoices(3), picked: false };
  G.screen = "reward";
  SFX.reward();
  logLine(`Victory. +${gold} gold.`);
}

function draftChoices(n) {
  const out = [];
  const used = new Set();
  while (out.length < n) {
    const roll = rand();
    const want = roll < 0.08 ? "rare" : roll < 0.38 ? "uncommon" : "common";
    const pool = DRAFT_POOL.filter((id) => CARD_LIBRARY[id].rarity === want && !used.has(id));
    const id = pool.length ? pick(pool) : pick(DRAFT_POOL);
    used.add(id);
    out.push(makeCard(id));
  }
  return out;
}

function takeRewardCard(idx) {
  if (!G.reward || G.reward.picked) return;
  G.deck.push(G.reward.choices[idx]);
  G.reward.picked = true;
  logLine(`${cardDef(G.reward.choices[idx]).name} joins your deck.`);
  backToMap();
}
function skipReward() { backToMap(); }

// ---------- rest, shop, events ----------
function restHeal() {
  const healed = Math.min(Math.round(G.maxHp * 0.3), G.maxHp - G.hp);
  G.hp += healed;
  logLine(`You rest by the lantern. +${healed} HP.`);
  backToMap();
}
function restUpgrade(cardUid) {
  const card = G.deck.find((c) => c.uid === cardUid);
  if (card && !card.upgraded) {
    card.upgraded = true;
    logLine(`${cardDef(card).name} — upgraded at the lantern.`);
  }
  backToMap();
}

function openShop() {
  const priceFor = (id) => ({ common: 50, uncommon: 75, rare: 130 }[CARD_LIBRARY[id].rarity] || 60);
  G.shop = {
    cards: draftChoices(3).map((card) => ({ card, price: priceFor(card.id), sold: false })),
    relic: null, relicPrice: 160, potion: pick(Object.keys(POTION_LIBRARY)), potionPrice: 45,
    removePrice: 75,
  };
  const owned = new Set(G.relics);
  const pool = Object.keys(RELIC_LIBRARY).filter((id) => !owned.has(id));
  if (pool.length) G.shop.relic = pick(pool);
  G.screen = "shop";
  render();
}
function buyShopCard(idx) {
  const item = G.shop.cards[idx];
  if (!item || item.sold || G.gold < item.price) return;
  G.gold -= item.price;
  item.sold = true;
  G.deck.push(item.card);
  SFX.coin();
  logLine(`Bought ${cardDef(item.card).name}.`);
  render();
}
function buyShopRelic() {
  if (!G.shop.relic || G.gold < G.shop.relicPrice) return;
  G.gold -= G.shop.relicPrice;
  G.relics.push(G.shop.relic);
  logLine(`Relic bought: ${RELIC_LIBRARY[G.shop.relic].name}.`);
  G.shop.relic = null;
  SFX.coin();
  render();
}
function buyShopPotion() {
  if (!G.shop.potion || G.gold < G.shop.potionPrice || G.potions.length >= 3) return;
  G.gold -= G.shop.potionPrice;
  G.potions.push(G.shop.potion);
  G.shop.potion = null;
  SFX.coin();
  render();
}
function shopRemoveCard(cardUid) {
  if (G.gold < G.shop.removePrice) return;
  const idx = G.deck.findIndex((c) => c.uid === cardUid);
  if (idx < 0) return;
  G.gold -= G.shop.removePrice;
  const [gone] = G.deck.splice(idx, 1);
  logLine(`${cardDef(gone).name} left behind in the silt.`);
  G.pendingRemove = false;
  SFX.coin();
  render();
}

const EVENTS = [
  {
    title: "The Singing Wreck",
    body: "A ship's bell tolls under the silt, though no current moves it. Something glints inside the hull.",
    choices: [
      { label: "Dive in and grab it (gain a random relic, take 6 damage)", apply() {
          G.hp = Math.max(1, G.hp - 6); grantRandomRelic(); backToMap();
        } },
      { label: "Mark the spot and move on (+35 gold)", apply() {
          G.gold += 35; G.stats.goldEarned += 35; backToMap();
        } },
    ],
  },
  {
    title: "A Keeper Before You",
    body: "Another lantern, long cold, still clutched by a keeper who never reached the vault. Their pack is intact.",
    choices: [
      { label: "Take their best card (gain a random uncommon card)", apply() {
          const pool = DRAFT_POOL.filter((id) => CARD_LIBRARY[id].rarity === "uncommon");
          G.deck.push(makeCard(pick(pool))); backToMap();
        } },
      { label: "Rest beside them a while (heal 14 HP)", apply() {
          G.hp = Math.min(G.maxHp, G.hp + 14); backToMap();
        } },
    ],
  },
  {
    title: "The Brine Shrine",
    body: "A shrine of salt and coral. The offering bowl is empty, and the water here tastes of power.",
    choices: [
      { label: "Offer 40 gold (upgrade a random card)", apply() {
          if (G.gold >= 40) {
            G.gold -= 40;
            const pool = G.deck.filter((c) => !c.upgraded && CARD_LIBRARY[c.id].rarity !== "curse");
            if (pool.length) pick(pool).upgraded = true;
          }
          backToMap();
        } },
      { label: "Drink deep (gain a Brine Vial, add a Waterlogged curse)", apply() {
          if (G.potions.length < 3) G.potions.push("brine_vial");
          G.deck.push(makeCard("waterlogged"));
          backToMap();
        } },
    ],
  },
  {
    title: "Smuggler's Cache",
    body: "Crates of whale oil and dry powder, hidden by someone who meant to come back.",
    choices: [
      { label: "Load up (+60 gold)", apply() {
          G.gold += 60; G.stats.goldEarned += 60; SFX.coin(); backToMap();
        } },
      { label: "Burn it for warmth (heal to full, lose 30 gold)", apply() {
          G.gold = Math.max(0, G.gold - 30);
          G.hp = G.maxHp;
          backToMap();
        } },
    ],
  },
];

function openEvent() {
  G.event = pick(EVENTS);
  G.screen = "event";
  render();
}
function chooseEvent(idx) {
  const choice = G.event.choices[idx];
  if (choice) choice.apply();
}
