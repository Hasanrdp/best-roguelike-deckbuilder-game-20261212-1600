// Rendering: a painted glasshouse backdrop on canvas, DOM for cards and foes so
// text stays crisp. Scenes: title, battle, map, reward, shop, rest, event, end.

import { foeArt, heroArt, cardArt, NODE_ICONS, NODE_LABELS } from './art.js';
import { intentLabel } from './foes.js';
import { relicById, tonicById } from './relics.js';
import { ACT_NAMES, FLOORS_PER_ACT, openNodes } from './run.js';

const $ = (sel) => document.querySelector(sel);
export const sceneEl = () => $('#scene');

export function paintGlasshouse(act = 1) {
  const canvas = $('#backdrop');
  const g = canvas.getContext('2d');
  const sky = g.createLinearGradient(0, 0, 0, 720);
  const palettes = [
    ['#cdeeda', '#8fd0ae', '#3d8a68', '#17493a'],
    ['#c4e6f2', '#7fc4c9', '#2e7d8a', '#123f4a'],
    ['#f7e3c0', '#eebd8a', '#a87a3d', '#4a3417'],
  ][act - 1] || ['#cdeeda', '#8fd0ae', '#3d8a68', '#17493a'];
  sky.addColorStop(0, palettes[0]); sky.addColorStop(0.42, palettes[1]);
  sky.addColorStop(0.74, palettes[2]); sky.addColorStop(1, palettes[3]);
  g.fillStyle = sky; g.fillRect(0, 0, 1280, 720);
  // Sun disc with rays, top right — the ark's stolen light, still shining.
  const sun = g.createRadialGradient(1080, 120, 10, 1080, 120, 190);
  sun.addColorStop(0, 'rgba(255,246,196,.95)'); sun.addColorStop(0.35, 'rgba(255,201,77,.55)');
  sun.addColorStop(1, 'rgba(255,201,77,0)');
  g.fillStyle = sun; g.fillRect(860, -90, 430, 430);
  g.fillStyle = '#fff3b3'; g.beginPath(); g.arc(1080, 120, 52, 0, 7); g.fill();
  // Glasshouse arches.
  g.strokeStyle = 'rgba(255,255,255,.34)'; g.lineWidth = 7;
  for (let i = 0; i < 5; i++) {
    g.beginPath(); g.arc(640, 760, 300 + i * 150, Math.PI, 2 * Math.PI); g.stroke();
  }
  g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 4;
  for (let x = 80; x < 1280; x += 160) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 60, 720); g.stroke(); }
  // Terraced planting beds.
  const beds = [[560, '#2e7d4f'], [620, '#256b42'], [680, '#1b5433']];
  for (const [y, color] of beds) {
    g.fillStyle = color; g.beginPath(); g.moveTo(0, y + 40);
    for (let x = 0; x <= 1280; x += 80) g.lineTo(x, y + Math.sin(x / 140 + y) * 16);
    g.lineTo(1280, 720); g.lineTo(0, 720); g.fill();
  }
  // Deterministic sprouts and flowers on the beds.
  let seed = 42 + act;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 130; i++) {
    const x = rnd() * 1280, y = 560 + rnd() * 150, s = 6 + rnd() * 13;
    g.strokeStyle = 'rgba(20,70,44,.8)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 3, y - s, x + (rnd() - 0.5) * 14, y - s * 1.7); g.stroke();
    g.fillStyle = ['#ffb3c4', '#ffe29a', '#ffffff', '#c8a8f0'][i % 4];
    g.beginPath(); g.arc(x + (rnd() - 0.5) * 14, y - s * 1.7, 3.4 + rnd() * 3, 0, 7); g.fill();
  }
  // Hanging vines from the arches.
  g.strokeStyle = 'rgba(27,84,51,.75)'; g.lineWidth = 4;
  for (let i = 0; i < 9; i++) {
    const x = 90 + i * 140 + rnd() * 40, len = 90 + rnd() * 150;
    g.beginPath(); g.moveTo(x, 0);
    g.quadraticCurveTo(x + 26, len / 2, x + (rnd() - 0.5) * 40, len); g.stroke();
    for (let j = 1; j < 5; j++) {
      g.fillStyle = '#3d9a5f';
      g.beginPath(); g.ellipse(x + (j % 2 ? 13 : -13), (len / 5) * j, 13, 7, j % 2 ? 0.7 : -0.7, 0, 7); g.fill();
    }
  }
}

export function renderHud(run) {
  const relics = run.relics.map((id) => {
    const r = relicById(id);
    return `<span class="relic-chip" title="${r.name}">${r.icon}</span>`;
  }).join('');
  const tonics = run.tonics.map((id, i) => {
    const t = tonicById(id);
    return `<span class="relic-chip tonic-chip" data-tonic="${i}" title="${t.name} — click to drink" style="cursor:pointer">${t.icon}</span>`;
  }).join('');
  $('#hud').innerHTML = `
    <div class="brand">VERDANT DRIFT<small>${ACT_NAMES[run.act - 1].toUpperCase()} · FLOOR ${run.floor + 1}</small></div>
    <div class="hud-stat"><span class="dot hp-dot">♥</span>${run.hp}/${run.maxHp}</div>
    <div class="hud-stat"><span class="dot gold-dot">✿</span>${run.gold} Pollen</div>
    <div class="hud-stat" id="hud-deck" style="cursor:pointer" title="View deck"><span class="dot deck-dot">🂠</span>Deck ${run.deck.length}</div>
    <div class="spacer"></div>
    <div class="relic-row">${tonics}${relics}</div>`;
}

export function cardHtml(card, extra = '') {
  return `<article class="card rarity-${card.rarity} ${extra}" data-card="${card.uid}" tabindex="0"
      aria-label="${card.name}, cost ${card.cost}">
    <div class="cost">${card.cost}</div>
    <div class="cname">${card.name}</div>
    ${cardArt(card)}
    <div class="ctype">${card.rarity.toUpperCase()} ${card.kind.toUpperCase()}</div>
    <p class="ctext">${card.text}</p>
  </article>`;
}

function statusChips(entity, isHero = false) {
  const chips = [];
  if (entity.sap) chips.push(`🍯 Sap ${entity.sap}`);
  if (entity.wilt) chips.push(`🥀 Wilt ${entity.wilt}`);
  if (entity.blight) chips.push(`☠ Blight ${entity.blight}`);
  if (entity.vigor) chips.push(`💪 Vigor ${entity.vigor}`);
  if (isHero && entity.thorns) chips.push(`🌵 Thorns ${entity.thorns}`);
  if (isHero && entity.regen) chips.push(`🍃 Regen ${entity.regen}`);
  if (isHero && entity.powers?.canopy) chips.push(`🌳 Canopy ${entity.powers.canopy}`);
  if (isHero && entity.powers?.glasshouse) chips.push('🪟 Glasshouse');
  if (isHero && entity.powers?.worldtree) chips.push('🌲 World-Tree');
  if (isHero && entity.powers?.everbloom) chips.push('⚙️ Everbloom');
  return chips.map((c) => `<span class="status-chip">${c}</span>`).join('');
}

export function renderBattle(run, battle, selectedUid) {
  const foes = battle.foes.filter((f) => f.hp > 0).map((foe) => `
    <div class="foe ${selectedUid ? 'targetable' : ''}" data-foe="${foe.uid}">
      <div class="intent ${foe.intent?.kind === 'buff' || foe.intent?.kind === 'guard' || foe.intent?.kind === 'heal' ? 'buff' : foe.intent?.kind === 'debuff' ? 'debuff' : ''}">${intentLabel(foe.intent)}</div>
      <div class="body">${foeArt(foe, foe.boss ? 228 : 196)}</div>
      <div class="name">${foe.name}</div>
      <div class="hpbar"><i style="width:${(foe.hp / foe.maxHp) * 100}%"></i><span>${foe.hp} / ${foe.maxHp}${foe.block ? ` · 🛡${foe.block}` : ''}</span></div>
      <div class="status-row">${statusChips(foe)}</div>
    </div>`).join('');
  const hand = battle.hand.map((card, i) => {
    const angle = (i - (battle.hand.length - 1) / 2) * 4.5;
    const lift = Math.abs(i - (battle.hand.length - 1) / 2) * 7;
    const playable = !card.unplayable && card.cost <= battle.energy;
    return cardHtml(card, `${playable ? '' : 'unplayable'} ${card.uid === selectedUid ? 'selected' : ''}`)
      .replace('class="card', `style="transform:rotate(${angle}deg) translateY(${lift}px)" class="card`)
      .replace('</article>', `<span class="key-hint">${i + 1}</span></article>`);
  }).join('');
  sceneEl().innerHTML = `
    <div class="turn-banner">TURN ${battle.turn} · ${battle.kind === 'boss' ? 'BOSS OF ' + ACT_NAMES[run.act - 1].toUpperCase() : battle.kind === 'elite' ? 'ELITE PEST' : 'BLIGHT PATCH'}</div>
    <div class="hero">
      <div class="body">${heroArt(206)}</div>
      ${battle.block ? `<div class="bark-badge">${battle.block}</div>` : ''}
      <div class="name">Wren, Ark Keeper</div>
      <div class="hpbar"><i style="width:${(run.hp / run.maxHp) * 100}%"></i><span>${run.hp} / ${run.maxHp}</span></div>
      <div class="status-row">${statusChips(battle, true)}</div>
    </div>
    <div class="foe-row">${foes}</div>
    <div class="energy-orb"><div><b>${battle.energy}</b><small>/${battle.maxEnergy} SUNLIGHT</small></div></div>
    <div class="pile draw"><div><b>${battle.drawPile.length}</b><br><small>DRAW</small></div></div>
    <div class="pile discard"><div><b>${battle.discardPile.length}</b><br><small>DISCARD</small></div></div>
    <div class="pile exhaust"><div><b>${battle.exhaustPile.length}</b><br><small>EXHAUST</small></div></div>
    <button class="btn end-turn" id="end-turn">End Turn ⏎</button>
    <div class="hand">${hand}</div>
    <div class="controls-hint">Click a card, then a foe · keys 1–${Math.min(9, battle.hand.length)} play · E ends turn</div>`;
}

export function renderMap(run) {
  const open = new Set(openNodes(run).map((n) => n.id));
  const W = 1080, H = 535;
  const pos = (node) => [node.x * W, H - 34 - (node.floor / FLOORS_PER_ACT) * (H - 92)];
  let edges = '';
  for (const floor of run.map) for (const node of floor) {
    for (const nextId of node.next) {
      const next = run.map.flat().find((n) => n.id === nextId);
      const [x1, y1] = pos(node), [x2, y2] = pos(next);
      const lit = node.id === run.currentNode || (!run.currentNode && node.floor === 0);
      edges += `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 - 14} ${x2} ${y2}"
        stroke="${lit ? '#ffb63d' : 'rgba(255,255,255,.55)'}" stroke-width="${lit ? 5 : 3.5}"
        stroke-dasharray="${lit ? '' : '7 8'}" fill="none" stroke-linecap="round"/>`;
    }
  }
  const nodes = run.map.flat().map((node) => {
    const [x, y] = pos(node);
    const cls = node.done ? 'done' : open.has(node.id) ? 'open' : '';
    return `<div class="map-node ${node.type === 'boss' ? 'boss' : ''} ${cls}" data-node="${node.id}"
        style="left:${x}px; top:${y}px" title="${NODE_LABELS[node.type]}">
      <span style="font-size:${node.type === 'boss' ? 38 : 24}px">${NODE_ICONS[node.type]}</span>
      <span class="nlabel">${node.type === 'boss' ? '👑 ' : ''}${NODE_LABELS[node.type]}</span></div>`;
  }).join('');
  sceneEl().innerHTML = `
    <div class="map-wrap">
      <div class="map-title">Act ${run.act} — ${ACT_NAMES[run.act - 1]}</div>
      <div class="map-sub">Choose your route through the ark. Every path ends at the boss; not every path survives it.</div>
      <div class="map-board">
        <svg width="${W}" height="${H}" style="position:absolute; inset:0">${edges}</svg>
        ${nodes}
      </div>
    </div>`;
}

export function renderTitle() {
  $('#hud').innerHTML = '';
  sceneEl().innerHTML = `
    <div class="center-col" style="justify-content:flex-start; padding-top:64px">
      <div style="display:flex; align-items:center; gap:34px">
        <div>${heroArt(238)}</div>
        <div>
          <h1 class="title">VERDANT<br>DRIFT</h1>
          <p class="tagline">The last greenhouse ark is drifting into blight.<br>
          Sow a deck. Read every intent. Harvest the Sun-Thief.</p>
        </div>
      </div>
      <div class="panel" style="display:flex; gap:34px; font-weight:800; font-size:17px">
        <span>🂠 49 seed-cards</span><span>🐛 16 pests + 3 bosses</span>
        <span>🪴 18 graft relics</span><span>🗺️ 3 acts of branching rooms</span>
      </div>
      <button class="btn" id="start-run" style="font-size:24px; padding:17px 52px">🌱 Begin the Run</button>
      <p class="sub-heading" style="color:#17493a; text-shadow:none">Mouse or keys 1–9 play cards · E ends the turn · every foe shows its intent before it strikes</p>
    </div>`;
}

export function renderReward(run, rewards, cards, relic) {
  sceneEl().innerHTML = `
    <div class="center-col">
      <div class="big-heading">🌼 The patch is clear!</div>
      <p class="sub-heading">Spoils: <b>${rewards.gold} Pollen</b>${relic ? ` · graft found: <b>${relic.icon} ${relic.name}</b> — ${relic.text}` : ''}. Choose one seed-card for your deck, or skip.</p>
      <div class="choice-row">${cards.map((c) => cardHtml(c)).join('')}</div>
      <button class="btn ghost" id="skip-reward">Skip — keep the deck lean</button>
    </div>`;
}

export function renderShop(run, stock, removeCost) {
  const items = stock.map((item, i) => item.card
    ? `<div>${cardHtml(item.card)}<div class="price-tag">✿ ${item.price} Pollen</div></div>`
    : `<div class="panel" style="width:190px; height:262px; text-align:center; cursor:pointer" data-shop="${i}">
         <div style="font-size:64px">${item.icon}</div>
         <div style="font-weight:900; font-size:19px; margin:10px 0">${item.name}</div>
         <p style="font-weight:650; line-height:1.4">${item.text}</p>
         <div class="price-tag">✿ ${item.price} Pollen</div></div>`).join('');
  sceneEl().innerHTML = `
    <div class="center-col">
      <div class="big-heading">🛒 The Pollen Market</div>
      <p class="sub-heading">You carry <b>${run.gold} Pollen</b>. The mole merchant accepts no haggling, only compliments.</p>
      <div class="choice-row">${items}</div>
      <div style="display:flex; gap:16px">
        <button class="btn ghost" id="shop-remove">🪚 Prune a card from your deck (${removeCost === 0 ? 'free' : removeCost + ' Pollen'})</button>
        <button class="btn" id="shop-leave">Leave the market</button>
      </div>
    </div>`;
}

export function renderRest(run, healAmount) {
  sceneEl().innerHTML = `
    <div class="center-col">
      <div class="big-heading">🏕️ A Sun Nook</div>
      <p class="sub-heading">Warm glass, soft moss, one quiet hour before the blight finds you again. HP ${run.hp}/${run.maxHp}.</p>
      <div style="display:flex; gap:20px">
        <button class="btn" id="rest-heal" style="font-size:20px">☀️ Bask — heal ${healAmount} HP</button>
        <button class="btn" id="rest-upgrade" style="font-size:20px">🌱 Graft — upgrade a card</button>
      </div>
    </div>`;
}

export function renderEvent(event) {
  sceneEl().innerHTML = `
    <div class="center-col">
      <div style="font-size:84px; filter:drop-shadow(0 12px 16px rgba(0,0,0,.4))">${event.art}</div>
      <div class="big-heading">${event.title}</div>
      <p class="sub-heading">${event.body}</p>
      <div class="event-choices">
        ${event.choices.map((c, i) => `<button class="event-choice" data-choice="${i}">${c.label}</button>`).join('')}
      </div>
    </div>`;
}

export function renderTreasure(relic, gold) {
  sceneEl().innerHTML = `
    <div class="center-col">
      <div style="font-size:96px">🎁</div>
      <div class="big-heading">A Seed Cache!</div>
      <p class="sub-heading">Inside the hollow stump: <b>${gold} Pollen</b>${relic ? ` and a graft — <b>${relic.icon} ${relic.name}</b>: ${relic.text}` : ''}.</p>
      <button class="btn" id="treasure-take" style="font-size:20px">Take it all</button>
    </div>`;
}

export function renderDeckView(run, mode, onPickLabel) {
  const cards = [...run.deck].sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name));
  sceneEl().innerHTML = `
    <div class="center-col" style="justify-content:flex-start; padding-top:26px">
      <div class="big-heading" style="font-size:36px">${mode === 'view' ? `🂠 Your Deck — ${run.deck.length} cards` : onPickLabel}</div>
      <div class="deck-grid">${cards.map((c) => cardHtml(c)).join('')}</div>
      ${mode === 'view' ? '<button class="btn" id="deck-close">Back</button>' : ''}
    </div>`;
}

export function renderEnd(run) {
  sceneEl().innerHTML = `
    <div class="center-col">
      <div style="font-size:96px">${run.won ? '🌻' : '🥀'}</div>
      <div class="big-heading">${run.won ? 'The ark blooms again!' : 'The blight takes the ark…'}</div>
      <p class="sub-heading">${run.won
        ? 'The Sun-Thief withers, light floods the terraces, and Wren plants the first seed of the next world.'
        : `Wren falls on Act ${run.act}, floor ${run.floor + 1}. The seeds remember. Another keeper will sow again.`}</p>
      <div class="panel" style="display:flex; gap:30px; font-weight:850; font-size:17px">
        <span>⚔️ ${run.score.battles} battles</span><span>💀 ${run.score.elites} elites</span>
        <span>👑 ${run.score.bosses} bosses</span><span>🂠 ${run.score.cardsPlayed} cards played</span>
        <span>🌱 deck of ${run.deck.length}</span>
      </div>
      <button class="btn" id="restart" style="font-size:22px; padding:15px 44px">🌱 Sow a New Run</button>
    </div>`;
}

export function floater(x, y, text, cls = '') {
  const el = document.createElement('div');
  el.className = `floater ${cls}`;
  el.textContent = text;
  el.style.left = `${x}px`; el.style.top = `${y}px`;
  $('#floaters').appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

let toastTimer = null;
export function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  $('#sr-status').textContent = message;
}
