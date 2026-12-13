// screens-ui.js — renders every screen from run-engine state, and wires
// mouse + keyboard input. No game rules live here.
"use strict";

const stageEl = () => document.getElementById("stage");

function esc(text) {
  return String(text).replace(/[&<>"]/g, (ch) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]
  ));
}

function cardHtml(card, opts = {}) {
  const def = cardDef(card);
  const classes = ["card", `type-${def.type}`, `rarity-${def.rarity}`];
  if (opts.small) classes.push("small");
  if (def.cost < 0) classes.push("unplayable");
  if (opts.energy !== undefined && def.cost > opts.energy) classes.push("unaffordable");
  const cost = def.cost < 0 ? "—" : def.cost;
  const click = opts.onclick ? ` onclick="${opts.onclick}"` : "";
  const key = opts.keyHint ? `<span class="key-hint">[${opts.keyHint}]</span>` : "";
  return `<div class="${classes.join(" ")}"${click} title="${esc(def.name)} — ${esc(def.text)}">
    <div class="cost">${cost}</div>
    <div class="card-name">${esc(def.name)}</div>
    <div class="card-art">${def.icon}</div>
    <div class="card-type">${def.type} · ${def.rarity}</div>
    <div class="card-text">${esc(def.text)}</div>${key}
  </div>`;
}

function renderHud() {
  const hud = document.getElementById("hud");
  if (G.screen === "title") {
    hud.innerHTML = `<span class="brand">🏮 Lantern of the Drowned Vault</span>
      <span class="spacer"></span>
      <button class="hud-btn" onclick="toggleSound()">${soundOn ? "🔊 Sound" : "🔇 Muted"}</button>`;
    return;
  }
  const hpPct = Math.max(0, Math.round((G.hp / G.maxHp) * 100));
  const relics = G.relics.map((id) =>
    `<span class="relic-chip" title="${esc(RELIC_LIBRARY[id].name)} — ${esc(RELIC_LIBRARY[id].text)}">${RELIC_LIBRARY[id].icon}</span>`
  ).join("");
  const potions = G.potions.map((id, i) =>
    `<button class="potion-chip" title="${esc(POTION_LIBRARY[id].name)} — ${esc(POTION_LIBRARY[id].text)}${G.screen === "combat" ? " (click to use)" : ""}"
      onclick="usePotion(${i})">${POTION_LIBRARY[id].icon}</button>`
  ).join("");
  hud.innerHTML = `
    <span class="brand">🏮 Drowned Vault</span>
    <span class="stat">❤ ${G.hp}/${G.maxHp}
      <span class="hpbar"><span class="hpfill" style="width:${hpPct}%"></span></span></span>
    <span class="stat" title="Gold">🪙 ${G.gold}</span>
    <span class="stat" title="Floor">Floor ${Math.max(1, currentFloor())}/10</span>
    <span class="stat">${relics}</span>
    <span class="stat">${potions}</span>
    <span class="spacer"></span>
    <button class="hud-btn" onclick="toggleOverlay('deck')">🃏 Deck (${G.deck.length}) [D]</button>
    <button class="hud-btn" onclick="toggleOverlay('help')">? Help</button>
    <button class="hud-btn" onclick="toggleSound()">${soundOn ? "🔊" : "🔇"}</button>`;
  document.getElementById("logbar").textContent = G.log[0] || "";
}

function toggleSound() { soundOn = !soundOn; render(); }
function toggleOverlay(which) {
  G.overlay = G.overlay === which ? null : which;
  render();
}

function renderOverlay() {
  const root = document.getElementById("overlay-root");
  if (!G.overlay) { root.innerHTML = ""; return; }
  if (G.overlay === "deck") {
    const sorted = [...G.deck].sort((a, b) => cardDef(a).name.localeCompare(cardDef(b).name));
    root.innerHTML = `<div class="overlay-backdrop" onclick="if(event.target===this)toggleOverlay('deck')">
      <div class="panel overlay-panel">
        <div class="screen-heading">Your Deck — ${G.deck.length} cards</div>
        <div class="deck-grid">${sorted.map((c) => cardHtml(c, { small: true })).join("")}</div>
        <div style="text-align:center"><button class="ghost-btn" onclick="toggleOverlay('deck')">Close [D]</button></div>
      </div></div>`;
    return;
  }
  root.innerHTML = `<div class="overlay-backdrop" onclick="if(event.target===this)toggleOverlay('help')">
    <div class="panel overlay-panel" style="width:min(640px,94vw)">
      <div class="screen-heading">How to Play</div>
      <p class="screen-text" style="text-align:left; margin:14px auto">
        Climb 10 flooded floors to the Vault Warden. Each turn you draw 5 cards and
        get <b>3 Energy</b> — click a card (or press <b>1–9</b>) to play it on the
        targeted enemy (click an enemy or press <b>Tab</b> to switch target).
        Enemies telegraph their <b>intent</b> above their heads: plan your Block
        before the hit lands. <b>Brine ☣</b> melts enemies every turn,
        <b>Vulnerable</b> makes them take +50% damage, <b>Weak</b> cuts their attacks.
        Win fights to draft new cards, rest to heal or upgrade, and spend gold at shops.
        Press <b>Space</b> to end your turn, <b>D</b> to view your deck.</p>
      <div style="text-align:center"><button class="ghost-btn" onclick="toggleOverlay('help')">Close</button></div>
    </div></div>`;
}

function render() {
  renderHud();
  const screens = {
    title: renderTitle, map: renderMap, combat: renderCombat,
    reward: renderReward, rest: renderRest, shop: renderShop,
    event: renderEvent, win: renderEnd, lose: renderEnd,
  };
  (screens[G.screen] || renderTitle)();
  renderOverlay();
}

// ---------- title ----------
function renderTitle() {
  const showcase = ["lantern_swing", "brine_lash", "everburning_wick"]
    .map((id) => cardHtml(makeCard(id), { small: true })).join("");
  stageEl().innerHTML = `<div class="center-screen">
    <h1 class="game-title">Lantern of the<br>Drowned Vault</h1>
    <p class="subtitle">A roguelike deckbuilder — carry the last light down ten flooded floors,
      draft a deck from the wreckage, and face the Vault Warden.</p>
    <div style="display:flex; gap:34px; align-items:center">
      <div class="title-keeper">${keeperArt()}</div>
      <div class="title-cards">${showcase}</div>
    </div>
    <div style="display:flex; gap:16px">
      <button class="big-btn" onclick="ensureAudio(); startRun()">🏮 Begin the Descent</button>
      <button class="ghost-btn" onclick="toggleOverlay('help')">How to Play</button>
    </div>
    <div class="howto">
      <span><b>Click / 1–9</b> play cards</span>
      <span><b>Space</b> end turn</span>
      <span><b>Tab</b> switch target</span>
      <span><b>D</b> view deck</span>
    </div>
  </div>`;
}

// ---------- map ----------
function renderMap() {
  const reach = reachableNodes();
  const rows = G.mapRows.length;
  const yFor = (row) => 92 - (row / (rows - 1)) * 84; // boss at top
  let edges = "";
  for (const row of G.mapRows) {
    for (const node of row) {
      for (const nextId of node.next) {
        const above = nodeById(nextId);
        const lit = G.currentNode === node.id && reach.has(nextId);
        const walked = G.visited.has(node.id) && G.visited.has(nextId);
        edges += `<line x1="${node.x}" y1="${yFor(node.row)}" x2="${above.x}" y2="${yFor(above.row)}"
          stroke="${lit ? "#f5b942" : walked ? "rgba(245,185,66,.45)" : "rgba(191,233,226,.28)"}"
          stroke-width="${lit ? 0.7 : 0.45}" stroke-dasharray="${lit ? "none" : "1.6 1.4"}"/>`;
      }
    }
  }
  const nodes = G.mapRows.flat().map((node) => {
    const cls = ["map-node", `kind-${node.kind}`];
    if (reach.has(node.id)) cls.push("reachable");
    if (G.visited.has(node.id)) cls.push("visited");
    if (G.currentNode === node.id) cls.push("current");
    const click = reach.has(node.id) ? ` onclick="enterNode('${node.id}')"` : "";
    const label = node.kind === "boss" ? "☠ BOSS" : NODE_KINDS[node.kind].label;
    const showLabel = reach.has(node.id) || node.kind === "boss" || node.kind === "elite";
    return `<button class="${cls.join(" ")}" style="left:${node.x}%; top:${yFor(node.row)}%"
      title="Floor ${node.row + 1} — ${label}"${click}>${NODE_KINDS[node.kind].icon}
      ${showLabel ? `<span class="node-label">${label}</span>` : ""}</button>`;
  }).join("");
  stageEl().innerHTML = `<div class="map-wrap">
    <div class="map-title">The Flooded Stair — choose your next room</div>
    <div class="map-sub">Every path ends at the Vault Warden on floor 10. Gold routes are open to you now.</div>
    <div class="map-board">
      <svg class="edges" viewBox="0 0 100 100" preserveAspectRatio="none">${edges}</svg>
      ${nodes}
    </div>
    <div class="map-legend">
      <span>⚔ Combat</span><span>♜ Elite (relic)</span><span>🔥 Rest</span>
      <span>⚖ Shop</span><span>? Event</span><span>✦ Treasure</span><span>☠ Boss</span>
    </div>
  </div>`;
}

// ---------- combat ----------
function badgesHtml(unit, isKeeper) {
  const parts = [];
  if (unit.block > 0) parts.push(`<span class="badge block-badge">🛡 ${unit.block} Block</span>`);
  if (unit.strength > 0) parts.push(`<span class="badge">⬆ ${unit.strength} Strength</span>`);
  if (!isKeeper && unit.brine > 0) parts.push(`<span class="badge brine-badge">☣ ${unit.brine} Brine</span>`);
  if (unit.vulnerable > 0) parts.push(`<span class="badge bad-badge">◎ ${unit.vulnerable} Vulnerable</span>`);
  if (unit.weak > 0) parts.push(`<span class="badge bad-badge">💧 ${unit.weak} Weak</span>`);
  return `<div class="badges">${parts.join("")}</div>`;
}

function floatersHtml(target) {
  return G.floaters.filter((f) => f.target === target)
    .map((f) => `<div class="floater ${f.cls}" data-floater="${f.id}">${esc(f.text)}</div>`).join("");
}

function renderCombat() {
  const c = G.combat;
  const keeperBadges = badgesHtml(
    { block: c.block, strength: c.strength, weak: c.weak, vulnerable: 0 }, true);
  const powers = c.powers.length
    ? `<div class="badges">${c.powers.map((p) =>
        `<span class="badge">✦ ${esc(p.replace(/([A-Z])/g, " $1"))}</span>`).join("")}</div>` : "";
  const shaking = G.shake && Date.now() - G.shake < 400 ? " shaking" : "";
  const enemies = c.enemies.map((enemy, i) => {
    const hpPct = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));
    const calm = enemy.intent && enemy.intent.kind !== "hit";
    const flash = enemy.flash && Date.now() - enemy.flash < 400 ? " hit-flash" : "";
    return `<div class="combatant enemy ${enemy.tier}${enemy.dead ? " dead" : ""}${c.target === i && !enemy.dead ? " targeted" : ""}${flash}"
        onclick="setTarget(${i})" title="Click to target ${esc(enemy.name)}">
      ${floatersHtml(enemy.name)}
      ${enemy.dead ? `<div class="intent calm">💀 slain</div>`
        : `<div class="intent${calm ? " calm" : ""}" title="Intent: what it will do next">${esc(intentText(enemy))}</div>`}
      ${enemyArt(enemy.art)}
      <div class="shadow"></div>
      <div class="nameplate">${esc(enemy.name)}</div>
      <div class="hp-track"><div class="hp-fill" style="width:${hpPct}%"></div>
        <div class="hp-num">❤ ${Math.max(0, enemy.hp)}/${enemy.maxHp}</div></div>
      ${badgesHtml(enemy, false)}
    </div>`;
  }).join("");
  const hand = c.hand.map((card, i) =>
    cardHtml(card, { energy: c.energy, keyHint: i + 1, onclick: `playCard(${i})` })).join("");
  stageEl().innerHTML = `<div class="combat-wrap">
    <div class="arena">
      <div class="keeper-side${shaking}">
        <div class="combatant">
          ${floatersHtml("keeper")}
          <div class="intent calm">🏮 Turn ${c.turn} — your move</div>
          ${keeperArt()}
          <div class="shadow"></div>
          <div class="nameplate">The Lantern Keeper</div>
          <div class="hp-track"><div class="hp-fill" style="width:${Math.round(G.hp / G.maxHp * 100)}%"></div>
            <div class="hp-num">❤ ${G.hp}/${G.maxHp}</div></div>
          ${keeperBadges}${powers}
        </div>
      </div>
      <div class="enemy-side">${enemies}</div>
    </div>
    <div class="hand-row">
      <div class="energy-orb" title="Energy: spend it to play cards">
        <span class="energy-num">${c.energy}/${c.maxEnergy}</span>
        <span class="energy-label">Energy</span>
      </div>
      <div class="pile" title="Draw pile"><span class="pile-icon">🂠</span>Deck<br>${c.drawPile.length}</div>
      <div class="hand">${hand || `<p class="subtitle">Hand empty — end your turn.</p>`}</div>
      <div class="pile" title="Discard pile"><span class="pile-icon">♻</span>Discard<br>${c.discardPile.length}</div>
      <button class="end-turn" onclick="endTurn()">End Turn ⏭<br><small>[Space]</small></button>
    </div>
  </div>`;
}

function setTarget(i) {
  if (G.combat && !G.combat.enemies[i].dead) { G.combat.target = i; render(); }
}

// ---------- reward / rest / shop / event / end ----------
function renderReward() {
  const r = G.reward;
  const extras = [
    r.relic ? `${RELIC_LIBRARY[r.relic].icon} Relic: <b>${esc(RELIC_LIBRARY[r.relic].name)}</b> — ${esc(RELIC_LIBRARY[r.relic].text)}` : "",
    r.potion ? `${POTION_LIBRARY[r.potion].icon} Potion: <b>${esc(POTION_LIBRARY[r.potion].name)}</b>` : "",
  ].filter(Boolean).join("<br>");
  stageEl().innerHTML = `<div class="center-screen">
    <div class="screen-heading">⚔ Victory — the water settles</div>
    <div class="reward-banner">🪙 +${r.gold} gold${extras ? `<br>${extras}` : ""}</div>
    <p class="screen-text">Choose a card to add to your deck, or skip and keep it lean:</p>
    <div class="choice-row">
      ${r.choices.map((card, i) => cardHtml(card, { onclick: `takeRewardCard(${i})` })).join("")}
    </div>
    <button class="ghost-btn" onclick="skipReward()">Skip — take no card</button>
  </div>`;
}

function renderRest() {
  if (G.pendingUpgrade) {
    const pool = G.deck.filter((c) => !c.upgraded && CARD_LIBRARY[c.id].rarity !== "curse");
    stageEl().innerHTML = `<div class="center-screen">
      <div class="screen-heading">🔥 Upgrade a card at the lantern</div>
      <div class="deck-grid" style="max-width:1000px">
        ${pool.map((c) => cardHtml(c, { small: true, onclick: `restUpgrade('${c.uid}')` })).join("")}
      </div>
      <button class="ghost-btn" onclick="G.pendingUpgrade=false; render()">Back</button>
    </div>`;
    return;
  }
  stageEl().innerHTML = `<div class="center-screen">
    <div class="screen-heading">🔥 A Dry Landing</div>
    <p class="screen-text">For once, the floor is above water. The lantern burns steady.
      Rest and recover, or tend your deck by its light. (HP ${G.hp}/${G.maxHp})</p>
    <div class="choice-row">
      <button class="event-choice" onclick="restHeal()">🛏 <b>Rest</b> — heal ${Math.round(G.maxHp * 0.3)} HP</button>
      <button class="event-choice" onclick="G.pendingUpgrade=true; render()">⬆ <b>Upgrade</b> — improve one card forever</button>
    </div>
  </div>`;
}

function renderShop() {
  const s = G.shop;
  if (G.pendingRemove) {
    stageEl().innerHTML = `<div class="center-screen">
      <div class="screen-heading">⚖ Remove a card (${s.removePrice} gold)</div>
      <div class="deck-grid" style="max-width:1000px">
        ${G.deck.map((c) => cardHtml(c, { small: true, onclick: `shopRemoveCard('${c.uid}')` })).join("")}
      </div>
      <button class="ghost-btn" onclick="G.pendingRemove=false; render()">Back</button>
    </div>`;
    return;
  }
  const cards = s.cards.map((item, i) => `<div class="shop-item">
      <div class="${item.sold ? "sold-out" : ""}">${cardHtml(item.card, { onclick: `buyShopCard(${i})` })}</div>
      <div class="price-tag">${item.sold ? "SOLD" : `🪙 ${item.price}`}</div>
    </div>`).join("");
  stageEl().innerHTML = `<div class="center-screen">
    <div class="screen-heading">⚖ The Drowned Peddler</div>
    <p class="screen-text">"Gold spends the same down here, keeper." You carry 🪙 ${G.gold}.</p>
    <div class="shop-grid">
      ${cards}
      <div class="wares">
        <button class="ware-btn" ${!s.relic || G.gold < s.relicPrice ? "disabled" : ""} onclick="buyShopRelic()">
          ${s.relic ? `${RELIC_LIBRARY[s.relic].icon} <b>${esc(RELIC_LIBRARY[s.relic].name)}</b> — ${esc(RELIC_LIBRARY[s.relic].text)}<br>🪙 ${s.relicPrice}` : "Relic sold out"}</button>
        <button class="ware-btn" ${!s.potion || G.gold < s.potionPrice || G.potions.length >= 3 ? "disabled" : ""} onclick="buyShopPotion()">
          ${s.potion ? `${POTION_LIBRARY[s.potion].icon} <b>${esc(POTION_LIBRARY[s.potion].name)}</b> — ${esc(POTION_LIBRARY[s.potion].text)}<br>🪙 ${s.potionPrice}` : "Potion sold out"}</button>
        <button class="ware-btn" ${G.gold < s.removePrice ? "disabled" : ""}
          onclick="G.pendingRemove=true; render()">✂ <b>Remove a card</b> from your deck<br>🪙 ${s.removePrice}</button>
      </div>
    </div>
    <button class="big-btn" onclick="backToMap()">Leave the shop 🗺</button>
  </div>`;
}

function renderEvent() {
  const ev = G.event;
  stageEl().innerHTML = `<div class="center-screen">
    <div class="screen-heading">? ${esc(ev.title)}</div>
    <p class="screen-text">${esc(ev.body)}</p>
    <div style="display:flex; flex-direction:column; gap:14px">
      ${ev.choices.map((choice, i) =>
        `<button class="event-choice" onclick="chooseEvent(${i})">${esc(choice.label)}</button>`).join("")}
    </div>
  </div>`;
}

function renderEnd() {
  const won = G.screen === "win";
  stageEl().innerHTML = `<div class="center-screen">
    <div class="title-keeper">${keeperArt()}</div>
    <div class="screen-heading">${won ? "☀ The Vault Opens — Dawn Returns" : "💀 The Lantern Goes Out"}</div>
    <p class="screen-text">${won
      ? "The Warden kneels, the great lock turns, and sunlight pours into the vault for the first time in a hundred years. The tide itself bows to the keeper who carried the light all the way down."
      : `The dark water closes over floor ${Math.max(1, currentFloor())}. Somewhere above, another keeper trims a wick and starts the descent. The vault keeps what it takes — this time.`}</p>
    <div class="stats-row">
      <span><b>${G.stats.slain}</b>enemies slain</span>
      <span><b>${G.deck.length}</b>cards in deck</span>
      <span><b>${G.stats.cardsPlayed}</b>cards played</span>
      <span><b>${G.stats.goldEarned}</b>gold earned</span>
      <span><b>${G.relics.length}</b>relics</span>
    </div>
    <button class="big-btn" onclick="ensureAudio(); startRun()">🏮 ${won ? "Descend Again" : "Light Another Lantern"}</button>
  </div>`;
}

// ---------- input + ambience ----------
document.addEventListener("pointerdown", () => ensureAudio(), { once: true });
document.addEventListener("keydown", (event) => {
  if (event.key === "d" || event.key === "D") { toggleOverlay("deck"); return; }
  if (event.key === "Escape") { G.overlay = null; render(); return; }
  if (G.overlay) return;
  if (G.screen === "title" && (event.key === "Enter" || event.key === " ")) {
    ensureAudio(); startRun(); return;
  }
  if (G.screen !== "combat") return;
  if (event.key === " " || event.key === "Enter") { event.preventDefault(); endTurn(); return; }
  if (event.key === "Tab") {
    event.preventDefault();
    const c = G.combat;
    const living = c.enemies.map((e, i) => (e.dead ? -1 : i)).filter((i) => i >= 0);
    const at = living.indexOf(c.target);
    c.target = living[(at + 1) % living.length];
    render();
    return;
  }
  const num = parseInt(event.key, 10);
  if (num >= 1 && num <= 9) playCard(num - 1);
});

function spawnBubbles() {
  const box = document.getElementById("bubbles");
  for (let i = 0; i < 26; i++) {
    const b = document.createElement("div");
    b.className = "bubble";
    const size = 4 + Math.random() * 13;
    b.style.width = b.style.height = `${size}px`;
    b.style.left = `${Math.random() * 100}%`;
    b.style.animationDuration = `${9 + Math.random() * 14}s`;
    b.style.animationDelay = `${-Math.random() * 16}s`;
    box.appendChild(b);
  }
}

spawnBubbles();
render();
