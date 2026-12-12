// The seed-card library: 49 cards a gardener of the ark can sow, graft and harvest.
// A card is data; battle.js interprets the effect fields (dmg, block, sap, blight...).
// rarities: starter, common, uncommon, rare, curse. kinds: attack, skill, power.

export const CARD_LIBRARY = [
  // ---- starter deck ----
  { id:'prune', name:'Pruning Shears', cost:1, kind:'attack', rarity:'starter', art:'shears',
    text:'Deal <b>7</b> damage.', fx:{ dmg:7 }, up:{ text:'Deal <b>10</b> damage.', fx:{ dmg:10 } } },
  { id:'barkwrap', name:'Barkwrap', cost:1, kind:'skill', rarity:'starter', art:'bark',
    text:'Gain <b>6</b> Bark.', fx:{ block:6 }, up:{ text:'Gain <b>9</b> Bark.', fx:{ block:9 } } },
  { id:'sow', name:'Sow Wild', cost:0, kind:'skill', rarity:'starter', art:'seeds',
    text:'Draw <b>1</b> card. Gain <b>1</b> Sunlight.', fx:{ draw:1, energy:1 },
    up:{ text:'Draw <b>2</b> cards. Gain <b>1</b> Sunlight.', fx:{ draw:2, energy:1 } } },
  // ---- common attacks ----
  { id:'thornlash', name:'Thornlash', cost:1, kind:'attack', rarity:'common', art:'thorn',
    text:'Deal <b>5</b> damage twice.', fx:{ dmg:5, hits:2 }, up:{ text:'Deal <b>7</b> damage twice.', fx:{ dmg:7, hits:2 } } },
  { id:'sapshot', name:'Sapshot', cost:1, kind:'attack', rarity:'common', art:'sap',
    text:'Deal <b>6</b> damage. Apply <b>2</b> Sap.', fx:{ dmg:6, sap:2 },
    up:{ text:'Deal <b>8</b> damage. Apply <b>3</b> Sap.', fx:{ dmg:8, sap:3 } } },
  { id:'rootspike', name:'Rootspike', cost:2, kind:'attack', rarity:'common', art:'root',
    text:'Deal <b>15</b> damage.', fx:{ dmg:15 }, up:{ text:'Deal <b>20</b> damage.', fx:{ dmg:20 } } },
  { id:'petalstorm', name:'Petalstorm', cost:1, kind:'attack', rarity:'common', art:'petal', aoe:true,
    text:'Deal <b>5</b> damage to ALL foes.', fx:{ dmg:5, aoe:true },
    up:{ text:'Deal <b>8</b> damage to ALL foes.', fx:{ dmg:8, aoe:true } } },
  { id:'blightspore', name:'Blightspore', cost:1, kind:'attack', rarity:'common', art:'spore',
    text:'Apply <b>5</b> Blight.', fx:{ blight:5 }, up:{ text:'Apply <b>8</b> Blight.', fx:{ blight:8 } } },
  { id:'wiltcurse', name:'Wilt Hex', cost:0, kind:'skill', rarity:'common', art:'wilt',
    text:'Apply <b>2</b> Wilt.', fx:{ wilt:2 }, up:{ text:'Apply <b>3</b> Wilt.', fx:{ wilt:3 } } },
  { id:'honeytrap', name:'Honeytrap', cost:1, kind:'skill', rarity:'common', art:'honey',
    text:'Gain <b>5</b> Bark. Apply <b>1</b> Wilt.', fx:{ block:5, wilt:1 },
    up:{ text:'Gain <b>8</b> Bark. Apply <b>2</b> Wilt.', fx:{ block:8, wilt:2 } } },
  { id:'dewdrink', name:'Morning Dew', cost:1, kind:'skill', rarity:'common', art:'dew',
    text:'Heal <b>4</b>. Draw <b>1</b> card.', fx:{ heal:4, draw:1 },
    up:{ text:'Heal <b>7</b>. Draw <b>1</b> card.', fx:{ heal:7, draw:1 } } },
  { id:'compost', name:'Compost Heap', cost:1, kind:'skill', rarity:'common', art:'compost',
    text:'Discard your hand. Draw that many <b>+1</b>.', fx:{ compost:true },
    up:{ text:'Discard your hand. Draw that many <b>+2</b>.', fx:{ compost:true, draw:1 } } },
  { id:'sunbath', name:'Sunbath', cost:0, kind:'skill', rarity:'common', art:'sun', exhaust:true,
    text:'Gain <b>2</b> Sunlight. Exhaust.', fx:{ energy:2 },
    up:{ text:'Gain <b>3</b> Sunlight. Exhaust.', fx:{ energy:3 } } },
  { id:'hedgewall', name:'Hedgewall', cost:2, kind:'skill', rarity:'common', art:'hedge',
    text:'Gain <b>14</b> Bark.', fx:{ block:14 }, up:{ text:'Gain <b>19</b> Bark.', fx:{ block:19 } } },
  { id:'beesting', name:'Bee Sting', cost:0, kind:'attack', rarity:'common', art:'bee', exhaust:true,
    text:'Deal <b>4</b> damage. Exhaust.', fx:{ dmg:4 }, up:{ text:'Deal <b>7</b> damage. Exhaust.', fx:{ dmg:7 } } },
  { id:'vinewhip', name:'Vinewhip', cost:1, kind:'attack', rarity:'common', art:'vine',
    text:'Deal <b>8</b> damage. If the foe is Sapped, draw <b>1</b>.', fx:{ dmg:8, sapDraw:true },
    up:{ text:'Deal <b>11</b> damage. If the foe is Sapped, draw <b>1</b>.', fx:{ dmg:11, sapDraw:true } } },
  // ---- uncommon ----
  { id:'canopy', name:'Canopy Shelter', cost:2, kind:'power', rarity:'uncommon', art:'canopy',
    text:'At the start of your turn, gain <b>4</b> Bark.', fx:{ power:'canopy', amount:4 },
    up:{ text:'At the start of your turn, gain <b>6</b> Bark.', fx:{ power:'canopy', amount:6 } } },
  { id:'thornmail', name:'Thornmail Graft', cost:1, kind:'power', rarity:'uncommon', art:'thornmail',
    text:'Gain <b>3</b> Thorns.', fx:{ thorns:3 }, up:{ text:'Gain <b>5</b> Thorns.', fx:{ thorns:5 } } },
  { id:'photosynth', name:'Photosynthesis', cost:1, kind:'power', rarity:'uncommon', art:'leaf',
    text:'Gain <b>2</b> Regen.', fx:{ regen:2 }, up:{ text:'Gain <b>3</b> Regen.', fx:{ regen:3 } } },
  { id:'fertilize', name:'Fertilize', cost:1, kind:'skill', rarity:'uncommon', art:'fert', exhaust:true,
    text:'Gain <b>2</b> Vigor. Exhaust.', fx:{ vigor:2 }, up:{ text:'Gain <b>3</b> Vigor. Exhaust.', fx:{ vigor:3 } } },
  { id:'harvestmoon', name:'Harvest Moon', cost:2, kind:'attack', rarity:'uncommon', art:'moon', aoe:true,
    text:'Deal <b>10</b> damage to ALL foes. Heal <b>3</b>.', fx:{ dmg:10, aoe:true, heal:3 },
    up:{ text:'Deal <b>14</b> damage to ALL foes. Heal <b>4</b>.', fx:{ dmg:14, aoe:true, heal:4 } } },
  { id:'seedbomb', name:'Seedbomb', cost:1, kind:'attack', rarity:'uncommon', art:'bomb',
    text:'Deal <b>4</b> damage <b>3</b> times.', fx:{ dmg:4, hits:3 },
    up:{ text:'Deal <b>5</b> damage <b>3</b> times.', fx:{ dmg:5, hits:3 } } },
  { id:'graftknife', name:'Grafting Knife', cost:1, kind:'attack', rarity:'uncommon', art:'knife',
    text:'Deal <b>9</b> damage. Gain <b>4</b> Bark.', fx:{ dmg:9, block:4 },
    up:{ text:'Deal <b>12</b> damage. Gain <b>6</b> Bark.', fx:{ dmg:12, block:6 } } },
  { id:'rainbarrel', name:'Rain Barrel', cost:1, kind:'skill', rarity:'uncommon', art:'rain',
    text:'Draw <b>3</b> cards.', fx:{ draw:3 }, up:{ text:'Draw <b>4</b> cards.', fx:{ draw:4 } } },
  { id:'mycoweb', name:'Mycelium Web', cost:2, kind:'skill', rarity:'uncommon', art:'myco', aoe:true,
    text:'Apply <b>2</b> Sap and <b>2</b> Wilt to ALL foes.', fx:{ sap:2, wilt:2, aoe:true },
    up:{ text:'Apply <b>3</b> Sap and <b>2</b> Wilt to ALL foes.', fx:{ sap:3, wilt:2, aoe:true } } },
  { id:'pollendrift', name:'Pollen Drift', cost:0, kind:'skill', rarity:'uncommon', art:'pollen', exhaust:true,
    text:'Gain <b>1</b> Sunlight. Draw <b>2</b>. Exhaust.', fx:{ energy:1, draw:2 },
    up:{ text:'Gain <b>2</b> Sunlight. Draw <b>2</b>. Exhaust.', fx:{ energy:2, draw:2 } } },
  { id:'oakheart', name:'Oakheart', cost:2, kind:'skill', rarity:'uncommon', art:'oak',
    text:'Gain <b>10</b> Bark and <b>2</b> Thorns.', fx:{ block:10, thorns:2 },
    up:{ text:'Gain <b>14</b> Bark and <b>3</b> Thorns.', fx:{ block:14, thorns:3 } } },
  { id:'carnivore', name:'Snapjaw Bloom', cost:2, kind:'attack', rarity:'uncommon', art:'snap',
    text:'Deal <b>18</b> damage. Heal <b>4</b> if it kills.', fx:{ dmg:18, killHeal:4 },
    up:{ text:'Deal <b>24</b> damage. Heal <b>6</b> if it kills.', fx:{ dmg:24, killHeal:6 } } },
  { id:'secondbloom', name:'Second Bloom', cost:1, kind:'skill', rarity:'uncommon', art:'bloom', exhaust:true,
    text:'Return a random card from your discard to your hand. It costs <b>0</b>. Exhaust.',
    fx:{ retrieve:true }, up:{ cost:0, text:'Return a random card from your discard to your hand. It costs <b>0</b>. Exhaust.', fx:{ retrieve:true } } },
  { id:'glasshouse', name:'Glasshouse', cost:3, kind:'power', rarity:'uncommon', art:'glass',
    text:'Your Bark no longer fades at turn start.', fx:{ power:'glasshouse', amount:1 },
    up:{ cost:2, text:'Your Bark no longer fades at turn start.', fx:{ power:'glasshouse', amount:1 } } },
  // ---- rare ----
  { id:'worldtree', name:'World-Tree Cutting', cost:3, kind:'power', rarity:'rare', art:'worldtree',
    text:'At turn start: gain <b>1</b> Sunlight, draw <b>1</b>, gain <b>5</b> Bark.',
    fx:{ power:'worldtree', amount:1 }, up:{ cost:2, text:'At turn start: gain <b>1</b> Sunlight, draw <b>1</b>, gain <b>5</b> Bark.', fx:{ power:'worldtree', amount:1 } } },
  { id:'solarflare', name:'Solar Flare', cost:2, kind:'attack', rarity:'rare', art:'flare', aoe:true, exhaust:true,
    text:'Deal <b>22</b> damage to ALL foes. Exhaust.', fx:{ dmg:22, aoe:true },
    up:{ text:'Deal <b>30</b> damage to ALL foes. Exhaust.', fx:{ dmg:30, aoe:true } } },
  { id:'ancientgrove', name:'Ancient Grove', cost:2, kind:'skill', rarity:'rare', art:'grove',
    text:'Gain <b>16</b> Bark. Gain <b>3</b> Regen.', fx:{ block:16, regen:3 },
    up:{ text:'Gain <b>22</b> Bark. Gain <b>4</b> Regen.', fx:{ block:22, regen:4 } } },
  { id:'kudzu', name:'Kudzu Takeover', cost:1, kind:'attack', rarity:'rare', art:'kudzu',
    text:'Apply <b>9</b> Blight. Blight on the foe <b>doubles</b>.', fx:{ blight:9, blightDouble:true },
    up:{ text:'Apply <b>13</b> Blight. Blight on the foe <b>doubles</b>.', fx:{ blight:13, blightDouble:true } } },
  { id:'goldenapple', name:'Golden Apple', cost:1, kind:'skill', rarity:'rare', art:'apple', exhaust:true,
    text:'Heal <b>12</b>. Gain <b>40</b> Pollen. Exhaust.', fx:{ heal:12, gold:40 },
    up:{ text:'Heal <b>16</b>. Gain <b>60</b> Pollen. Exhaust.', fx:{ heal:16, gold:60 } } },
  { id:'stormcanopy', name:'Storm Canopy', cost:2, kind:'attack', rarity:'rare', art:'storm',
    text:'Deal <b>6</b> damage <b>4</b> times to random foes.', fx:{ dmg:6, hits:4, randomHits:true },
    up:{ text:'Deal <b>8</b> damage <b>4</b> times to random foes.', fx:{ dmg:8, hits:4, randomHits:true } } },
  { id:'everbloom', name:'Everbloom Engine', cost:2, kind:'power', rarity:'rare', art:'engine',
    text:'Whenever you play a <b>0-cost</b> card, draw <b>1</b>.', fx:{ power:'everbloom', amount:1 },
    up:{ cost:1, text:'Whenever you play a <b>0-cost</b> card, draw <b>1</b>.', fx:{ power:'everbloom', amount:1 } } },
  { id:'thorncrown', name:'Crown of Thorns', cost:2, kind:'power', rarity:'rare', art:'crown',
    text:'Gain <b>6</b> Thorns and <b>2</b> Vigor.', fx:{ thorns:6, vigor:2 },
    up:{ text:'Gain <b>9</b> Thorns and <b>3</b> Vigor.', fx:{ thorns:9, vigor:3 } } },
  { id:'seedvault', name:'Seed Vault', cost:1, kind:'skill', rarity:'rare', art:'vault', exhaust:true,
    text:'Add <b>2</b> random rare cards to your hand. They cost <b>0</b>. Exhaust.', fx:{ vault:true },
    up:{ cost:0, text:'Add <b>2</b> random rare cards to your hand. They cost <b>0</b>. Exhaust.', fx:{ vault:true } } },
  { id:'finalharvest', name:'The Final Harvest', cost:3, kind:'attack', rarity:'rare', art:'scythe',
    text:'Deal <b>34</b> damage. Double it if the foe is below half health.',
    fx:{ dmg:34, execute:true }, up:{ text:'Deal <b>44</b> damage. Double it if the foe is below half health.', fx:{ dmg:44, execute:true } } },
  // ---- more commons/uncommons to reach a deep pool ----
  { id:'mosscloak', name:'Moss Cloak', cost:1, kind:'skill', rarity:'common', art:'moss',
    text:'Gain <b>7</b> Bark. Heal <b>2</b>.', fx:{ block:7, heal:2 },
    up:{ text:'Gain <b>10</b> Bark. Heal <b>3</b>.', fx:{ block:10, heal:3 } } },
  { id:'acornshot', name:'Acorn Barrage', cost:1, kind:'attack', rarity:'common', art:'acorn',
    text:'Deal <b>3</b> damage <b>3</b> times.', fx:{ dmg:3, hits:3 },
    up:{ text:'Deal <b>4</b> damage <b>3</b> times.', fx:{ dmg:4, hits:3 } } },
  { id:'trellis', name:'Iron Trellis', cost:1, kind:'skill', rarity:'uncommon', art:'trellis',
    text:'Gain <b>8</b> Bark. Draw <b>1</b> card.', fx:{ block:8, draw:1 },
    up:{ text:'Gain <b>11</b> Bark. Draw <b>1</b> card.', fx:{ block:11, draw:1 } } },
  { id:'nightshade', name:'Nightshade Kiss', cost:1, kind:'attack', rarity:'uncommon', art:'night',
    text:'Deal <b>7</b> damage. Apply <b>4</b> Blight.', fx:{ dmg:7, blight:4 },
    up:{ text:'Deal <b>9</b> damage. Apply <b>6</b> Blight.', fx:{ dmg:9, blight:6 } } },
  { id:'wildgrowth', name:'Wild Growth', cost:1, kind:'skill', rarity:'uncommon', art:'wild', exhaust:true,
    text:'Gain <b>1</b> Vigor and <b>8</b> Bark. Exhaust.', fx:{ vigor:1, block:8 },
    up:{ text:'Gain <b>2</b> Vigor and <b>10</b> Bark. Exhaust.', fx:{ vigor:2, block:10 } } },
  { id:'sunseed', name:'Sunseed', cost:0, kind:'attack', rarity:'uncommon', art:'sunseed',
    text:'Deal <b>5</b> damage. Gain <b>1</b> Sunlight if it kills.', fx:{ dmg:5, killEnergy:1 },
    up:{ text:'Deal <b>8</b> damage. Gain <b>1</b> Sunlight if it kills.', fx:{ dmg:8, killEnergy:1 } } },
  { id:'frostfern', name:'Frostfern', cost:1, kind:'attack', rarity:'common', art:'frost',
    text:'Deal <b>7</b> damage. Apply <b>1</b> Wilt.', fx:{ dmg:7, wilt:1 },
    up:{ text:'Deal <b>10</b> damage. Apply <b>2</b> Wilt.', fx:{ dmg:10, wilt:2 } } },
  // ---- curses the ark gives you ----
  { id:'rot', name:'Rot', cost:0, kind:'skill', rarity:'curse', art:'rot', unplayable:true,
    text:'<b>Unplayable.</b> At end of turn, lose <b>2</b> HP.', fx:{ curseEnd:2 } },
  { id:'weeds', name:'Choking Weeds', cost:1, kind:'skill', rarity:'curse', art:'weeds',
    text:'Exhaust this card. Lose <b>3</b> HP.', fx:{ selfHarm:3 }, exhaust:true },
];

export const cardById = (id) => CARD_LIBRARY.find((c) => c.id === id);

// A fresh copy for a deck: upgrades swap in the stronger text/effects and add a +.
export function makeCard(id, upgraded = false) {
  const base = cardById(id);
  const card = { ...base, fx: { ...base.fx }, upgraded, uid: Math.random().toString(36).slice(2, 9) };
  if (upgraded && base.up) {
    if (base.up.text) card.text = base.up.text;
    if (base.up.fx) card.fx = { ...base.up.fx };
    if (base.up.cost !== undefined) card.cost = base.up.cost;
    card.name = base.name + '+';
  }
  return card;
}

export function starterDeck() {
  return ['prune','prune','prune','prune','barkwrap','barkwrap','barkwrap','barkwrap','sow','thornlash']
    .map((id) => makeCard(id));
}

// Weighted reward pool: rares stay rare until elites and bosses loosen the soil.
export function rollCardRewards(rng, count = 3, rareBoost = 0) {
  const pool = CARD_LIBRARY.filter((c) => ['common','uncommon','rare'].includes(c.rarity));
  const picked = [];
  while (picked.length < count) {
    const roll = rng();
    const rarity = roll < 0.06 + rareBoost ? 'rare' : roll < 0.42 + rareBoost ? 'uncommon' : 'common';
    const options = pool.filter((c) => c.rarity === rarity && !picked.includes(c.id));
    if (!options.length) continue;
    picked.push(options[Math.floor(rng() * options.length)].id);
  }
  return picked.map((id) => makeCard(id));
}
