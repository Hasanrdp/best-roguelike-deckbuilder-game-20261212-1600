// Battle engine: Sunlight, a hand of seed-cards, telegraphed intents, statuses
// that stack into plans — Sap makes foes take half again, Blight ticks, Thorns answer.

import { makeCard, rollCardRewards } from './cards.js';
import { encounterFor, intentFor, spawnFoe, FOE_BESTIARY } from './foes.js';

export function startBattle(run, kind) {
  const foes = encounterFor(run.act, run.floor, run.rng, kind);
  const battle = {
    kind, foes, turn: 0, energy: 3, maxEnergy: 3,
    drawPile: shuffle([...run.deck], run.rng), hand: [], discardPile: [], exhaustPile: [],
    block: 0, vigor: 0, thorns: 0, regen: 0, powers: {}, firstAttackUsed: false,
    log: [], over: false, won: false,
  };
  if (run.relics.includes('ironbark')) battle.block += 10;
  if (run.relics.includes('thornseed')) battle.thorns += 3;
  if (run.relics.includes('sapvial')) foes.forEach((f) => { f.sap += 2; });
  if (run.relics.includes('moonmoth')) foes.forEach((f) => { f.wilt += 2; });
  if (run.relics.includes('stormjar')) foes.forEach((f) => damageFoe(run, battle, f, 8, true));
  if (run.relics.includes('seedpouch')) battle.hand.push(makeCard('sunseed'));
  beginPlayerTurn(run, battle, true);
  return battle;
}

export function shuffle(cards, rng) {
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}

export function drawCards(run, battle, count) {
  for (let i = 0; i < count; i++) {
    if (!battle.drawPile.length) {
      if (!battle.discardPile.length) return;
      battle.drawPile = shuffle(battle.discardPile, run.rng);
      battle.discardPile = [];
    }
    if (battle.hand.length < 10) battle.hand.push(battle.drawPile.pop());
  }
}

export function beginPlayerTurn(run, battle, first = false) {
  battle.turn++;
  if (!first && !battle.powers.glasshouse) battle.block = 0;
  battle.energy = battle.maxEnergy
    + (first && run.relics.includes('sunlens') ? 1 : 0)
    + (battle.powers.worldtree ? 1 : 0)
    + (run.relics.includes('tideclock') && battle.turn % 3 === 0 ? 2 : 0);
  if (battle.powers.canopy) battle.block += battle.powers.canopy;
  if (battle.powers.worldtree) battle.block += 5;
  if (battle.regen > 0) run.hp = Math.min(run.maxHp, run.hp + battle.regen);
  if (run.relics.includes('beehive')) {
    const alive = battle.foes.filter((f) => f.hp > 0);
    if (alive.length) damageFoe(run, battle, alive[Math.floor(run.rng() * alive.length)], 3, true);
  }
  drawCards(run, battle, 5 + (run.relics.includes('deeppots') ? 1 : 0) + (battle.powers.worldtree ? 1 : 0));
  battle.foes.forEach((f) => { f.intent = intentFor(f); });
  checkBattleEnd(run, battle);
}

// Damage to a foe, with Sap amplification. Returns damage actually dealt to HP.
export function damageFoe(run, battle, foe, amount, ignoreSap = false) {
  if (foe.hp <= 0) return 0;
  let dmg = amount;
  if (!ignoreSap && foe.sap > 0) dmg = Math.floor(dmg * 1.5);
  const absorbed = Math.min(foe.block, dmg);
  foe.block -= absorbed;
  foe.hp -= dmg - absorbed;
  if (foe.hp <= 0) {
    foe.hp = 0;
    battle.log.push(`${foe.name} withers away.`);
    if (run.relics.includes('glassbell')) battle.energy += 1;
  }
  return dmg - absorbed;
}

export function damageHero(run, battle, amount) {
  const absorbed = Math.min(battle.block, amount);
  battle.block -= absorbed;
  run.hp -= amount - absorbed;
  return amount - absorbed;
}

const needsTarget = (card) => !card.aoe && (card.fx.dmg || card.fx.sap || card.fx.wilt || card.fx.blight) && !card.fx.randomHits;
export const cardNeedsTarget = needsTarget;

export function canPlay(battle, card) {
  return !card.unplayable && card.cost <= battle.energy && !battle.over;
}

// Play a card from hand at a foe (or the whole row). Returns events for the renderer.
export function playCard(run, battle, cardUid, targetUid) {
  const index = battle.hand.findIndex((c) => c.uid === cardUid);
  if (index < 0) return [];
  const card = battle.hand[index];
  if (!canPlay(battle, card)) return [];
  const events = [];
  battle.hand.splice(index, 1);
  battle.energy -= card.cost;
  run.score.cardsPlayed++;
  const fx = card.fx;
  const alive = () => battle.foes.filter((f) => f.hp > 0);
  let target = battle.foes.find((f) => f.uid === targetUid && f.hp > 0) || alive()[0];
  const targets = card.aoe || fx.aoe ? alive() : target ? [target] : [];

  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      const victims = fx.randomHits ? [alive()[Math.floor(run.rng() * alive().length)]].filter(Boolean) : targets;
      for (const foe of victims) {
        let dmg = fx.dmg + battle.vigor;
        if (!battle.firstAttackUsed && run.relics.includes('emberpot')) { dmg += 8; }
        if (fx.execute && foe.hp < foe.maxHp / 2) dmg *= 2;
        const wasAlive = foe.hp > 0;
        const dealt = damageFoe(run, battle, foe, dmg);
        events.push({ type: 'hit', foe: foe.uid, amount: dealt });
        if (wasAlive && foe.hp <= 0) {
          if (fx.killHeal) { run.hp = Math.min(run.maxHp, run.hp + fx.killHeal); events.push({ type: 'heal', amount: fx.killHeal }); }
          if (fx.killEnergy) battle.energy += fx.killEnergy;
        }
      }
    }
    battle.firstAttackUsed = true;
    if (fx.sapDraw && target && target.sap > 0) drawCards(run, battle, 1);
  }
  for (const foe of targets) {
    if (fx.sap) foe.sap += fx.sap;
    if (fx.wilt) foe.wilt += fx.wilt;
    if (fx.blight) foe.blight += fx.blight;
    if (fx.blightDouble) foe.blight *= 2;
  }
  if (fx.block) { battle.block += fx.block; events.push({ type: 'block', amount: fx.block }); }
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); events.push({ type: 'heal', amount: fx.heal }); }
  if (fx.gold) run.gold += fx.gold;
  if (fx.energy) battle.energy += fx.energy;
  if (fx.vigor) battle.vigor += fx.vigor;
  if (fx.thorns) battle.thorns += fx.thorns;
  if (fx.regen) battle.regen += fx.regen;
  if (fx.power) battle.powers[fx.power] = (battle.powers[fx.power] || 0) + (fx.power === 'canopy' ? fx.amount : 1);
  if (fx.selfHarm) run.hp -= fx.selfHarm;
  if (fx.compost) {
    const n = battle.hand.length;
    battle.discardPile.push(...battle.hand);
    battle.hand = [];
    drawCards(run, battle, n + 1 + (fx.draw || 0));
  } else if (fx.draw) drawCards(run, battle, fx.draw);
  if (fx.retrieve && battle.discardPile.length) {
    const i = Math.floor(run.rng() * battle.discardPile.length);
    const [back] = battle.discardPile.splice(i, 1);
    battle.hand.push({ ...back, cost: 0 });
  }
  if (fx.vault) rollCardRewards(run.rng, 2, 1).forEach((c) => battle.hand.push({ ...c, cost: 0 }));
  if (card.cost === 0 && battle.powers.everbloom) drawCards(run, battle, 1);

  (card.exhaust ? battle.exhaustPile : battle.discardPile).push(card);
  checkBattleEnd(run, battle);
  return events;
}

export function endPlayerTurn(run, battle) {
  const events = [];
  for (const card of battle.hand) {
    if (card.fx.curseEnd) { run.hp -= card.fx.curseEnd; events.push({ type: 'curse', amount: card.fx.curseEnd }); }
  }
  battle.discardPile.push(...battle.hand);
  battle.hand = [];
  for (const foe of battle.foes) {
    if (foe.hp <= 0) continue;
    if (foe.blight > 0) {
      foe.hp -= foe.blight;
      events.push({ type: 'blight', foe: foe.uid, amount: foe.blight });
      foe.blight = Math.max(0, foe.blight - 1);
      if (foe.hp <= 0) { foe.hp = 0; battle.log.push(`${foe.name} rots away.`); continue; }
    }
    foe.block = 0;
    const intent = foe.intent || intentFor(foe);
    if (intent.kind === 'attack') {
      const hits = intent.hits || 1;
      for (let h = 0; h < hits; h++) {
        const dealt = damageHero(run, battle, intent.dmg);
        events.push({ type: 'heroHit', foe: foe.uid, amount: dealt });
        if (battle.thorns > 0 && foe.hp > 0) {
          const back = damageFoe(run, battle, foe, battle.thorns, true);
          events.push({ type: 'thorns', foe: foe.uid, amount: back });
        }
      }
    } else if (intent.kind === 'guard') foe.block += intent.block;
    else if (intent.kind === 'buff') foe.vigor += intent.vigor || 0;
    else if (intent.kind === 'heal') foe.hp = Math.min(foe.maxHp, foe.hp + intent.amount);
    else if (intent.kind === 'summon') {
      const template = FOE_BESTIARY.find((f) => f.id === intent.foe);
      if (template && battle.foes.filter((f) => f.hp > 0).length < 4) {
        battle.foes.push(spawnFoe(template, run.rng, run.act));
      }
    } else if (intent.kind === 'debuff') {
      if (intent.wilt) battle.vigor = Math.max(-3, battle.vigor - 0); // wilt on hero tracked below
      if (intent.blight) run.hp -= intent.blight;
      if (intent.sap) battle.block = Math.max(0, battle.block - 4);
      if (intent.curse) battle.discardPile.push(makeCard(intent.curse));
      events.push({ type: 'hex', foe: foe.uid, label: intent.label });
    }
    foe.moveIndex++;
    if (foe.sap > 0) foe.sap--;
    if (foe.wilt > 0) foe.wilt--;
    if (run.hp <= 0) break;
  }
  checkBattleEnd(run, battle);
  if (!battle.over) beginPlayerTurn(run, battle);
  return events;
}

export function checkBattleEnd(run, battle) {
  if (battle.foes.every((f) => f.hp <= 0)) { battle.over = true; battle.won = true; }
  if (run.hp <= 0) { run.hp = 0; battle.over = true; battle.won = false; run.over = true; }
  return battle.over;
}

export function battleRewards(run, battle) {
  const base = battle.kind === 'boss' ? 90 : battle.kind === 'elite' ? 55 : 24 + Math.floor(run.rng() * 14);
  return { gold: base, cardChoices: run.relics.includes('oldcompass') ? 4 : 3,
           rareBoost: battle.kind === 'boss' ? 0.5 : battle.kind === 'elite' ? 0.22 : 0 };
}
