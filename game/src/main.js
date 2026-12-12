// Verdant Drift — boot, screen flow, input, and staged screenshot scenes.
// Flow: title → map → (battle | event | rest | shop | treasure) → reward → map …
// three acts, three bosses, one ark to save.

import { makeCard, rollCardRewards } from './cards.js';
import { rollRelic, rollTonic, relicById, tonicById } from './relics.js';
import { newRun, openNodes, findNode, advanceToAct, healRun, gainGold, addRelic, rollEvent } from './run.js';
import { startBattle, playCard, endPlayerTurn, cardNeedsTarget, canPlay, battleRewards, drawCards } from './battle.js';
import { spawnFoe, FOE_BESTIARY, intentFor } from './foes.js';
import * as view from './render.js';
import { unlockAudio, sfx } from './audio.js';

const state = {
  run: null, battle: null, selectedUid: null, screen: 'title',
  reward: null, shop: null, event: null, deckReturn: null, removeCost: 75,
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

function show(screen) {
  state.screen = screen;
  if (state.run) { view.paintGlasshouse(state.run.act); view.renderHud(state.run); bindHud(); }
}

function bindHud() {
  const deckBtn = $('#hud-deck');
  if (deckBtn) deckBtn.onclick = () => {
    if (state.screen === 'deck') return;
    state.deckReturn = state.screen;
    state.screen = 'deck';
    view.renderDeckView(state.run, 'view');
    $('#deck-close').onclick = () => restoreScreen();
  };
  $$('[data-tonic]').forEach((el) => {
    el.onclick = () => drinkTonic(Number(el.dataset.tonic));
  });
}

function restoreScreen() {
  const back = state.deckReturn || 'map';
  if (back === 'battle') return showBattle();
  if (back === 'reward') return showReward();
  if (back === 'shop') return showShop();
  return showMap();
}

function drinkTonic(index) {
  const run = state.run;
  const tonic = tonicById(run.tonics[index]);
  if (!tonic) return;
  if (state.screen !== 'battle' && tonic.id !== 'bloodsap') {
    view.toast(`${tonic.name} is for battle — save it.`);
    return;
  }
  run.tonics.splice(index, 1);
  const fx = tonic.fx;
  if (state.battle) {
    if (fx.energy) state.battle.energy += fx.energy;
    if (fx.block) state.battle.block += fx.block;
    if (fx.draw) drawCards(run, state.battle, fx.draw);
    if (fx.blightAll) state.battle.foes.forEach((f) => { if (f.hp > 0) f.blight += fx.blightAll; });
  }
  if (fx.heal) healRun(run, fx.heal);
  sfx.heal();
  view.toast(`${tonic.icon} ${tonic.name} drunk.`);
  if (state.screen === 'battle') showBattle(); else { view.renderHud(run); bindHud(); }
}

// ---------- title / map ----------

function showTitle() {
  state.screen = 'title';
  view.paintGlasshouse(1);
  view.renderTitle();
  $('#start-run').onclick = () => { unlockAudio(); sfx.mapStep(); beginRun(); };
}

function beginRun(seed = (Date.now() % 1000000000)) {
  state.run = newRun(seed);
  state.battle = null;
  showMap();
  view.toast('Act 1 — The Sun Deck. Choose a glowing room.');
}

function showMap() {
  show('map');
  view.renderMap(state.run);
  const open = new Set(openNodes(state.run).map((n) => n.id));
  $$('.map-node').forEach((el) => {
    if (!open.has(el.dataset.node)) return;
    el.onclick = () => { unlockAudio(); enterNode(el.dataset.node); };
  });
}

function enterNode(nodeId) {
  const run = state.run;
  const node = findNode(run, nodeId);
  node.done = true;
  run.currentNode = nodeId;
  run.floor = node.floor;
  run.visited.push(nodeId);
  sfx.mapStep();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') return beginBattle(node.type);
  if (node.type === 'event') return showEvent();
  if (node.type === 'rest') return showRest();
  if (node.type === 'shop') return openShop();
  if (node.type === 'treasure') return showTreasure();
}

// ---------- battle ----------

function beginBattle(kind) {
  state.battle = startBattle(state.run, kind);
  state.selectedUid = null;
  showBattle();
}

function showBattle() {
  show('battle');
  view.renderBattle(state.run, state.battle, state.selectedUid);
  $$('.card').forEach((el) => {
    el.onclick = () => onCardClicked(el.dataset.card);
  });
  $$('.foe').forEach((el) => {
    el.onclick = () => onFoeClicked(el.dataset.foe);
  });
  $('#end-turn').onclick = () => onEndTurn();
}

function onCardClicked(uid) {
  unlockAudio();
  const { run, battle } = state;
  const card = battle.hand.find((c) => c.uid === uid);
  if (!card || battle.over) return;
  if (!canPlay(battle, card)) {
    view.toast(card.unplayable ? `${card.name} cannot be played.` : `Not enough Sunlight for ${card.name}.`);
    return;
  }
  if (cardNeedsTarget(card) && battle.foes.filter((f) => f.hp > 0).length > 1) {
    state.selectedUid = state.selectedUid === uid ? null : uid;
    sfx.select();
    showBattle();
    if (state.selectedUid) view.toast(`${card.name} — now choose a foe.`);
    return;
  }
  resolvePlay(uid, null);
}

function onFoeClicked(foeUid) {
  if (!state.selectedUid) return;
  const uid = state.selectedUid;
  state.selectedUid = null;
  resolvePlay(uid, foeUid);
}

function resolvePlay(uid, foeUid) {
  const { run, battle } = state;
  const card = battle.hand.find((c) => c.uid === uid);
  const events = playCard(run, battle, uid, foeUid);
  sfx.playCard();
  showBattle();
  animateEvents(events);
  if (card && card.fx.dmg) sfx.hit();
  if (battle.over) setTimeout(() => finishBattle(), 750);
}

function onEndTurn() {
  const { run, battle } = state;
  if (battle.over) return;
  state.selectedUid = null;
  const events = endPlayerTurn(run, battle);
  sfx.turn();
  showBattle();
  animateEvents(events);
  if (events.some((e) => e.type === 'heroHit' && e.amount > 0)) {
    sfx.hurt();
    $('#stage').classList.remove('shake'); void $('#stage').offsetWidth;
    $('#stage').classList.add('shake');
  }
  if (battle.over) setTimeout(() => finishBattle(), 850);
}

function animateEvents(events) {
  for (const event of events) {
    if (event.type === 'hit' || event.type === 'blight' || event.type === 'thorns') {
      const el = document.querySelector(`[data-foe="${event.foe}"]`);
      if (el && event.amount > 0) {
        const r = el.getBoundingClientRect(), s = $('#stage').getBoundingClientRect();
        view.floater(r.left - s.left + r.width / 2 - 24, r.top - s.top + 70, `-${event.amount}`);
      }
    } else if (event.type === 'heroHit' && event.amount > 0) {
      view.floater(150, 300, `-${event.amount}`);
    } else if (event.type === 'heal') {
      view.floater(150, 300, `+${event.amount} HP`, 'heal');
    } else if (event.type === 'block') {
      view.floater(150, 330, `🛡 +${event.amount}`, 'block');
    } else if (event.type === 'hex') {
      view.toast(`☠ ${event.label}`);
    }
  }
}

function finishBattle() {
  const { run, battle } = state;
  if (!battle.won) { sfx.defeat(); return showEnd(); }
  sfx.victory();
  if (battle.kind === 'boss') run.score.bosses++;
  else if (battle.kind === 'elite') run.score.elites++;
  else run.score.battles++;
  if (run.relics.includes('rainchain')) healRun(run, 2);
  if (run.tonics.length < 3 && run.rng() < 0.35) run.tonics.push(rollTonic(run.rng).id);
  const rewards = battleRewards(run, battle);
  const gold = gainGold(run, rewards.gold);
  const relic = battle.kind === 'battle' ? null : rollRelic(run.rng, run.relics);
  if (relic) addRelic(run, relic);
  state.reward = {
    gold, relic,
    cards: rollCardRewards(run.rng, rewards.cardChoices, rewards.rareBoost),
    boss: battle.kind === 'boss',
  };
  sfx.coin();
  showReward();
}

function showReward() {
  show('reward');
  view.renderReward(state.run, state.reward, state.reward.cards, state.reward.relic);
  $$('.choice-row .card').forEach((el) => {
    el.onclick = () => {
      const card = state.reward.cards.find((c) => c.uid === el.dataset.card);
      state.run.deck.push(card);
      sfx.select();
      view.toast(`${card.name} sown into your deck (${state.run.deck.length} cards).`);
      afterReward();
    };
  });
  $('#skip-reward').onclick = () => afterReward();
}

function afterReward() {
  const { run, reward } = state;
  state.reward = null;
  state.battle = null;
  if (reward.boss) {
    if (run.act >= 3) { run.won = true; run.over = true; return showEnd(); }
    healRun(run, Math.round(run.maxHp * 0.35));
    advanceToAct(run, run.act + 1);
    view.toast(`Act ${run.act} — the ark groans upward.`);
  }
  showMap();
}

// ---------- rooms ----------

function showEvent() {
  show('event');
  state.event = rollEvent(state.run.rng);
  view.renderEvent(state.event);
  $$('.event-choice').forEach((el) => {
    el.onclick = () => {
      const choice = state.event.choices[Number(el.dataset.choice)];
      if (choice.needs && !choice.needs(state.run)) { view.toast('You cannot afford that.'); return; }
      const message = choice.apply(state.run, { rollTonic, relicById, rollCardRewards });
      sfx.select();
      if (state.run.hp <= 0) { state.run.hp = 0; state.run.over = true; return showEnd(); }
      view.toast(message);
      showMap();
    };
  });
}

function showRest() {
  show('rest');
  const healAmount = Math.round(state.run.maxHp * 0.3) + (state.run.relics.includes('rootcellar') ? 15 : 0);
  view.renderRest(state.run, healAmount);
  $('#rest-heal').onclick = () => { healRun(state.run, healAmount); sfx.heal(); view.toast(`Basked. +${healAmount} HP.`); showMap(); };
  $('#rest-upgrade').onclick = () => pickFromDeck('🌱 Choose a card to graft (upgrade)', (card) => {
    const i = state.run.deck.indexOf(card);
    state.run.deck[i] = makeCard(card.id, true);
    sfx.heal();
    view.toast(`${card.name} upgraded.`);
    showMap();
  }, (c) => !c.upgraded && c.rarity !== 'curse');
}

function showTreasure() {
  show('treasure');
  const gold = gainGold(state.run, 35 + Math.floor(state.run.rng() * 30));
  const relic = rollRelic(state.run.rng, state.run.relics);
  if (relic) addRelic(state.run, relic);
  view.renderTreasure(relic, gold);
  sfx.coin();
  $('#treasure-take').onclick = () => showMap();
}

function openShop() {
  const run = state.run;
  const cards = rollCardRewards(run.rng, 3, 0.15).map((card) => ({
    card, price: card.rarity === 'rare' ? 150 : card.rarity === 'uncommon' ? 95 : 55,
  }));
  const relic = rollRelic(run.rng, run.relics);
  const tonic = rollTonic(run.rng);
  state.shop = [
    ...cards,
    ...(relic ? [{ ...relic, price: 165, isRelic: true }] : []),
    { ...tonic, price: 45, isTonic: true },
  ];
  showShop();
}

function showShop() {
  show('shop');
  const removeCost = state.run.relics.includes('pruningsaw') ? 0 : state.removeCost;
  view.renderShop(state.run, state.shop, removeCost);
  $$('.choice-row .card').forEach((el) => {
    el.onclick = () => {
      const item = state.shop.find((i) => i.card && i.card.uid === el.dataset.card);
      if (item) buyShopItem(item);
    };
  });
  $$('[data-shop]').forEach((el) => {
    el.onclick = () => buyShopItem(state.shop[Number(el.dataset.shop)]);
  });
  $('#shop-remove').onclick = () => {
    if (state.run.gold < removeCost) { view.toast('Not enough Pollen.'); return; }
    pickFromDeck('🪚 Choose a card to prune forever', (card) => {
      state.run.gold -= removeCost;
      state.removeCost += 25;
      state.run.deck.splice(state.run.deck.indexOf(card), 1);
      sfx.select();
      view.toast(`${card.name} pruned from the deck.`);
      showShop();
    });
  };
  $('#shop-leave').onclick = () => showMap();
}

function buyShopItem(item) {
  const run = state.run;
  if (run.gold < item.price) { view.toast('Not enough Pollen for that.'); return; }
  run.gold -= item.price;
  if (item.card) { run.deck.push(item.card); view.toast(`${item.card.name} sown into your deck.`); }
  else if (item.isRelic) { addRelic(run, item); view.toast(`${item.icon} ${item.name} grafted.`); }
  else if (item.isTonic) { run.tonics.push(item.id); view.toast(`${item.icon} ${item.name} bottled.`); }
  state.shop = state.shop.filter((i) => i !== item);
  sfx.coin();
  showShop();
}

function pickFromDeck(label, onPick, filter = () => true) {
  state.screen = 'pick';
  view.paintGlasshouse(state.run.act);
  view.renderHud(state.run); bindHud();
  const viewRun = { ...state.run, deck: state.run.deck.filter(filter) };
  view.renderDeckView(viewRun, 'pick', label);
  $$('.deck-grid .card').forEach((el) => {
    el.onclick = () => {
      const card = state.run.deck.find((c) => c.uid === el.dataset.card);
      if (card) onPick(card);
    };
  });
}

function showEnd() {
  show('end');
  view.renderEnd(state.run);
  $('#restart').onclick = () => { unlockAudio(); beginRun(); };
}

// ---------- keyboard ----------

document.addEventListener('keydown', (event) => {
  if (state.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    unlockAudio(); beginRun(); return;
  }
  if (state.screen !== 'battle' || !state.battle) return;
  if (event.key >= '1' && event.key <= '9') {
    const card = state.battle.hand[Number(event.key) - 1];
    if (card) onCardClicked(card.uid);
  } else if (event.key === 'e' || event.key === 'E' || event.key === 'Enter') {
    onEndTurn();
  } else if (event.key === 'Escape') {
    state.selectedUid = null; showBattle();
  }
});

// ---------- staged screenshot scenes (?shot=…) ----------
// Deterministic mid-run tableaus so screenshots show the real game at its best:
// a hand mid-plan, a branching map, a reward choice, and the final boss.

function stageShot(name) {
  const run = newRun(20261212);
  state.run = run;
  run.gold = 187; run.hp = 58;
  run.relics = ['sunlens', 'beehive', 'ironbark', 'oldcompass'];
  run.tonics = ['suntonic', 'barktonic'];
  ['thornlash', 'sapshot', 'petalstorm', 'canopy', 'seedbomb', 'harvestmoon', 'thornmail', 'rainbarrel']
    .forEach((id, i) => run.deck.push(makeCard(id, i % 3 === 0)));

  if (name === 'map') {
    run.floor = 3;
    run.map[0][1].done = true; run.map[1][1].done = true; run.map[2][0].done = true;
    run.currentNode = run.map[2][0].id;
    if (!run.map[2][0].next.length) run.map[2][0].next = run.map[3].map((n) => n.id);
    showMap();
    return;
  }
  if (name === 'reward') {
    run.floor = 5;
    state.reward = {
      gold: 64, boss: false,
      relic: relicById('stormjar'),
      cards: [makeCard('worldtree'), makeCard('kudzu', true), makeCard('stormcanopy'), makeCard('ancientgrove')],
    };
    showReward();
    return;
  }
  // battle + boss: a real battle, staged mid-turn with statuses already stacked.
  run.act = name === 'boss' ? 3 : 2;
  run.floor = name === 'boss' ? 8 : 4;
  const battle = startBattle(run, name === 'boss' ? 'boss' : 'elite');
  state.battle = battle;
  if (name !== 'boss' && battle.foes.length < 2) {
    const friend = spawnFoe(FOE_BESTIARY.find((f) => f.id === 'fungus'), run.rng, run.act);
    friend.intent = intentFor(friend);
    battle.foes.push(friend);
  }
  battle.turn = name === 'boss' ? 6 : 3;
  battle.energy = 3; battle.block = 11; battle.thorns = 3; battle.regen = 2; battle.vigor = 1;
  battle.powers = { canopy: 4 };
  battle.foes.forEach((foe, i) => {
    foe.hp = Math.round(foe.maxHp * (i === 0 ? 0.62 : 0.84));
    foe.sap = i === 0 ? 2 : 0;
    foe.blight = i === 0 ? 5 : 3;
    foe.wilt = i === 1 ? 1 : 0;
    foe.intent = foe.moves.find((m) => m.kind === 'attack') || foe.intent;
    if (foe.intent.kind === 'attack') foe.intent = { ...foe.intent, dmg: foe.intent.dmg + foe.vigor };
  });
  battle.hand = name === 'boss'
    ? ['finalharvest', 'solarflare', 'ancientgrove', 'kudzu', 'pollendrift', 'thornlash'].map((id, i) => makeCard(id, i === 2))
    : ['harvestmoon', 'seedbomb', 'sapshot', 'oakheart', 'sow', 'vinewhip'].map((id, i) => makeCard(id, i === 0));
  showBattle();
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
else showTitle();
