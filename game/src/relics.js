// Grafts: 18 relics the gardener grafts onto the ark, plus tonics for emergencies.
// battle.js and run.js read these flags; each graft changes a rule, not just a number.

export const GRAFT_RELICS = [
  { id:'sunlens', name:'Sun Lens', icon:'☀', text:'Start each battle with <b>+1</b> Sunlight.' },
  { id:'deeppots', name:'Deep Pots', icon:'🪴', text:'Draw <b>+1</b> card each turn.' },
  { id:'ironbark', name:'Ironbark Heart', icon:'🛡', text:'Start each battle with <b>10</b> Bark.' },
  { id:'beehive', name:'Ark Beehive', icon:'🐝', text:'Deal <b>3</b> damage to a random foe each turn.' },
  { id:'rainchain', name:'Rain Chain', icon:'💧', text:'Heal <b>2</b> HP after every battle.' },
  { id:'goldshovel', name:'Golden Shovel', icon:'⛏', text:'Gain <b>25%</b> more Pollen.' },
  { id:'thornseed', name:'Thornseed', icon:'🌵', text:'Start each battle with <b>3</b> Thorns.' },
  { id:'sapvial', name:'Sap Vial', icon:'🧪', text:'Foes start each battle with <b>2</b> Sap.' },
  { id:'oldcompass', name:'Old Compass', icon:'🧭', text:'Card rewards offer <b>4</b> choices.' },
  { id:'moonmoth', name:'Moon Moth', icon:'🦋', text:'At battle start, apply <b>2</b> Wilt to all foes.' },
  { id:'rootcellar', name:'Root Cellar', icon:'🥔', text:'Rest sites heal <b>+15</b> more HP.' },
  { id:'pruningsaw', name:'Pruning Saw', icon:'🪚', text:'Removing a card at shops is <b>free</b>.' },
  { id:'emberpot', name:'Ember Pot', icon:'🔥', text:'Your first attack each battle deals <b>+8</b>.' },
  { id:'glassbell', name:'Glass Bell', icon:'🔔', text:'Gain <b>1</b> Sunlight when a foe dies.' },
  { id:'seedpouch', name:'Seed Pouch', icon:'🌰', text:'Start each battle with a <b>Sunseed</b> in hand.' },
  { id:'tideclock', name:'Tide Clock', icon:'🕰', text:'Every 3rd turn, gain <b>2</b> Sunlight.' },
  { id:'heartwood', name:'Heartwood', icon:'💚', text:'Raise max HP by <b>14</b> and heal <b>14</b>.' },
  { id:'stormjar', name:'Storm Jar', icon:'⚡', text:'At battle start, deal <b>8</b> damage to all foes.' },
];

export const TONICS = [
  { id:'suntonic', name:'Sun Tonic', icon:'🧡', text:'Gain <b>2</b> Sunlight.', fx:{ energy:2 } },
  { id:'barktonic', name:'Bark Tonic', icon:'💙', text:'Gain <b>14</b> Bark.', fx:{ block:14 } },
  { id:'bloodsap', name:'Bloodsap', icon:'❤️', text:'Heal <b>12</b> HP.', fx:{ heal:12 } },
  { id:'blightbomb', name:'Blight Bomb', icon:'💜', text:'Apply <b>8</b> Blight to all foes.', fx:{ blightAll:8 } },
  { id:'swiftpollen', name:'Swift Pollen', icon:'💛', text:'Draw <b>3</b> cards.', fx:{ draw:3 } },
];

export const relicById = (id) => GRAFT_RELICS.find((r) => r.id === id);
export const tonicById = (id) => TONICS.find((t) => t.id === id);

export function rollRelic(rng, owned) {
  const pool = GRAFT_RELICS.filter((r) => !owned.includes(r.id));
  return pool.length ? pool[Math.floor(rng() * pool.length)] : null;
}

export function rollTonic(rng) {
  return TONICS[Math.floor(rng() * TONICS.length)];
}
