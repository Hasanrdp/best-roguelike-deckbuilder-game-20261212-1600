// Run structure: three acts of the ark, each a branching map of rooms that ends
// in a boss. Deterministic from a seed so a run can be replayed and screenshotted.

import { starterDeck, makeCard } from './cards.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const ACT_NAMES = ['The Sun Deck', 'The Flooded Terraces', 'The Crown Canopy'];
export const FLOORS_PER_ACT = 8;

export function newRun(seed = 20261212) {
  return {
    seed, rng: mulberry32(seed),
    act: 1, floor: 0, hp: 80, maxHp: 80, gold: 99,
    deck: starterDeck(), relics: [], tonics: ['suntonic'],
    map: generateActMap(mulberry32(seed + 1), 1),
    visited: [], currentNode: null, score: { battles: 0, elites: 0, bosses: 0, cardsPlayed: 0 },
    over: false, won: false,
  };
}

// A lattice of rooms: each floor holds 2-4 nodes, edges only to the floor above,
// so every route through the act is a real choice with a boss at the top.
export function generateActMap(rng, act) {
  const floors = [];
  for (let f = 0; f < FLOORS_PER_ACT; f++) {
    const count = f === 0 ? 3 : 2 + Math.floor(rng() * 3);
    const nodes = [];
    for (let i = 0; i < count; i++) {
      nodes.push({
        id: `a${act}f${f}n${i}`, floor: f, slot: i,
        x: (i + 1) / (count + 1) + (rng() - 0.5) * 0.06,
        type: nodeTypeFor(f, rng), next: [], done: false,
      });
    }
    floors.push(nodes);
  }
  floors.push([{ id: `a${act}boss`, floor: FLOORS_PER_ACT, slot: 0, x: 0.5, type: 'boss', next: [], done: false }]);
  for (let f = 0; f < floors.length - 1; f++) {
    for (const node of floors[f]) {
      const above = floors[f + 1];
      const sorted = [...above].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng() < 0.55) node.next.push(sorted[1].id);
    }
    // No orphan rooms: every node above keeps at least one path in.
    for (const up of floors[f + 1]) {
      if (!floors[f].some((n) => n.next.includes(up.id))) {
        const nearest = [...floors[f]].sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.next.push(up.id);
      }
    }
  }
  return floors;
}

function nodeTypeFor(floor, rng) {
  if (floor === 0) return 'battle';
  if (floor === FLOORS_PER_ACT - 1) return rng() < 0.6 ? 'rest' : 'shop';
  const roll = rng();
  if (roll < 0.44) return 'battle';
  if (roll < 0.58) return 'event';
  if (roll < 0.70) return 'elite';
  if (roll < 0.80) return 'rest';
  if (roll < 0.92) return 'shop';
  return 'treasure';
}

export function openNodes(run) {
  if (!run.currentNode) return run.map[0];
  const current = findNode(run, run.currentNode);
  if (!current) return [];
  return current.next.map((id) => findNode(run, id)).filter(Boolean);
}

export function findNode(run, id) {
  for (const floor of run.map) for (const node of floor) if (node.id === id) return node;
  return null;
}

export function advanceToAct(run, act) {
  run.act = act;
  run.floor = 0;
  run.currentNode = null;
  run.visited = [];
  run.map = generateActMap(mulberry32(run.seed + act * 977), act);
}

export function healRun(run, amount) {
  run.hp = Math.min(run.maxHp, run.hp + amount);
}

export function gainGold(run, amount) {
  const bonus = run.relics.includes('goldshovel') ? Math.round(amount * 0.25) : 0;
  run.gold += amount + bonus;
  return amount + bonus;
}

export function addRelic(run, relic) {
  if (!relic || run.relics.includes(relic.id)) return;
  run.relics.push(relic.id);
  if (relic.id === 'heartwood') { run.maxHp += 14; healRun(run, 14); }
}

// Strange-growth events: a choice with a price, written for this ark only.
export const ARK_EVENTS = [
  { id:'singingpond', title:'The Singing Pond', art:'🎶',
    body:'A pond in the bilge hums a tune your grandmother planted. The water is warm and smells of rain that has not fallen yet.',
    choices:[
      { label:'Drink deep — <b>heal 16 HP</b>, gain a <b>Rot</b> curse', apply:(run)=>{ healRun(run,16); run.deck.push(makeCard('rot')); return 'Sweet, then bitter. Something roots in your deck.'; } },
      { label:'Bottle the song — gain a random <b>tonic</b>', apply:(run,helpers)=>{ run.tonics.push(helpers.rollTonic(run.rng).id); return 'The bottle hums on your belt.'; } },
      { label:'Leave it singing', apply:()=>'The tune follows you up the stairs, kindly.' },
    ] },
  { id:'oldgardener', title:'The Old Gardener', art:'🧑‍🌾',
    body:'A gardener older than the ark offers to graft one of your cards onto stronger stock. "No charge. I like your pruning hand."',
    choices:[
      { label:'Accept the graft — <b>upgrade a random card</b>', apply:(run)=>{ const c=run.deck.filter(x=>!x.upgraded&&x.rarity!=='curse'); if(c.length){ const pick=c[Math.floor(run.rng()*c.length)]; const i=run.deck.indexOf(pick); run.deck[i]=makeCard(pick.id,true); return `${pick.name} grows stronger.`; } return 'Nothing left to graft.'; } },
      { label:'Ask for pollen instead — gain <b>60 Pollen</b>', apply:(run)=>{ gainGold(run,60); return 'He laughs and fills your pouch.'; } },
    ] },
  { id:'beeswarm', title:'A Parliament of Bees', art:'🐝',
    body:'Ten thousand bees debate whether you are a flower. The vote is close. Their queen awaits your argument.',
    choices:[
      { label:'Offer 30 Pollen — gain the <b>Ark Beehive</b> graft', needs:(run)=>run.gold>=30, apply:(run,helpers)=>{ run.gold-=30; addRelic(run,helpers.relicById('beehive')); return 'The motion carries. The hive moves in.'; } },
      { label:'Stand very still — <b>heal 8 HP</b>', apply:(run)=>{ healRun(run,8); return 'They dust you with pollen and move on.'; } },
      { label:'Run — lose <b>6 HP</b>', apply:(run)=>{ run.hp-=6; return 'The parliament votes with stings.'; } },
    ] },
  { id:'seedvaultdoor', title:'The Sealed Seed Door', art:'🚪',
    body:'A brass door marked with every extinct flower. Behind it, something taps in a rhythm like rain on glass.',
    choices:[
      { label:'Force it — lose <b>10 HP</b>, gain a <b>rare card</b>', apply:(run,helpers)=>{ run.hp-=10; const rare=helpers.rollCardRewards(run.rng,1,1)[0]; run.deck.push(rare); return `Inside: ${rare.name}, still warm.`; } },
      { label:'Knock politely — gain <b>45 Pollen</b>', apply:(run)=>{ gainGold(run,45); return 'A slot opens. Pollen, and a thank-you note.'; } },
      { label:'Walk away', apply:()=>'The tapping fades, patient as winter.' },
    ] },
  { id:'mirrorfern', title:'The Mirror Fern', art:'🪞',
    body:'Each frond shows your deck as it could be: leaner, sharper, without the card you keep drawing at the worst moment.',
    choices:[
      { label:'Prune the reflection — <b>remove a random starter card</b>', apply:(run)=>{ const i=run.deck.findIndex(c=>c.rarity==='starter'); if(i>=0){ const [gone]=run.deck.splice(i,1); return `${gone.name} falls away like a dead leaf.`; } return 'Your deck is already lean.'; } },
      { label:'Study it — <b>upgrade 2 random cards</b>', apply:(run)=>{ const c=run.deck.filter(x=>!x.upgraded&&x.rarity!=='curse'); let n=0; while(c.length&&n<2){ const pick=c.splice(Math.floor(run.rng()*c.length),1)[0]; run.deck[run.deck.indexOf(pick)]=makeCard(pick.id,true); n++; } return 'You see exactly where to cut.'; } },
    ] },
];

export function rollEvent(rng) {
  return ARK_EVENTS[Math.floor(rng() * ARK_EVENTS.length)];
}
