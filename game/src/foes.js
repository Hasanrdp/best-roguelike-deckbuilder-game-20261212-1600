// The blight bestiary: 16 pests of the ark and the 3 bosses who root each act.
// Every foe telegraphs an intent; patterns mix attacks, guards, buffs and hexes so
// the gardener plans around what is coming, not what already hit.

export const FOE_BESTIARY = [
  { id:'aphid', name:'Glass Aphid', hp:[26,32], art:'aphid', hue:'#9fd66a',
    moves:[{kind:'attack',dmg:6},{kind:'attack',dmg:8},{kind:'buff',vigor:2,label:'Swells'}] },
  { id:'mite', name:'Rust Mite', hp:[22,28], art:'mite', hue:'#d98a4a',
    moves:[{kind:'attack',dmg:5,hits:2},{kind:'debuff',wilt:1,label:'Rusts your tools'},{kind:'attack',dmg:9}] },
  { id:'slug', name:'Salt Slug', hp:[38,46], art:'slug', hue:'#7fd4c1',
    moves:[{kind:'attack',dmg:9},{kind:'guard',block:10,label:'Slime shell'},{kind:'attack',dmg:12}] },
  { id:'moth', name:'Lantern Moth', hp:[30,36], art:'moth', hue:'#e9c46a',
    moves:[{kind:'attack',dmg:7},{kind:'debuff',sap:1,label:'Dazzling dust'},{kind:'attack',dmg:6,hits:2}] },
  { id:'beetle', name:'Bark Beetle', hp:[44,52], art:'beetle', hue:'#8a6b34',
    moves:[{kind:'guard',block:12,label:'Bark plates'},{kind:'attack',dmg:11},{kind:'attack',dmg:14}] },
  { id:'wasp', name:'Paper Wasp', hp:[28,34], art:'wasp', hue:'#f2c14e',
    moves:[{kind:'attack',dmg:4,hits:3},{kind:'attack',dmg:10},{kind:'buff',vigor:1,label:'Sharpens sting'}] },
  { id:'fungus', name:'Choir Fungus', hp:[40,48], art:'fungus', hue:'#b79ced',
    moves:[{kind:'debuff',blight:3,label:'Spore hymn'},{kind:'attack',dmg:8},{kind:'heal',amount:8,label:'Feeds on rot'}] },
  { id:'snail', name:'Iron Snail', hp:[52,60], art:'snail', hue:'#9db8c9',
    moves:[{kind:'guard',block:16,label:'Iron shell'},{kind:'attack',dmg:13},{kind:'guard',block:10,label:'Withdraws'}] },
  { id:'crow', name:'Seed Crow', hp:[34,42], art:'crow', hue:'#4a5a8a',
    moves:[{kind:'attack',dmg:9},{kind:'debuff',curse:'weeds',label:'Plants weeds'},{kind:'attack',dmg:7,hits:2}] },
  { id:'locust', name:'Gilded Locust', hp:[36,44], art:'locust', hue:'#c9a227',
    moves:[{kind:'attack',dmg:6,hits:2},{kind:'buff',vigor:2,label:'Molts gold'},{kind:'attack',dmg:15}] },
  { id:'spider', name:'Loom Spider', hp:[42,50], art:'spider', hue:'#6b5a8a',
    moves:[{kind:'debuff',wilt:2,label:'Webs your hands'},{kind:'attack',dmg:12},{kind:'attack',dmg:8,hits:2}] },
  { id:'toad', name:'Pond Toad', hp:[58,68], art:'toad', hue:'#57b96a',
    moves:[{kind:'attack',dmg:14},{kind:'guard',block:12,label:'Inflates'},{kind:'attack',dmg:10,hits:2}] },
  { id:'mantis', name:'Glass Mantis', hp:[46,54], art:'mantis', hue:'#7fd4a8',
    moves:[{kind:'attack',dmg:16},{kind:'buff',vigor:2,label:'Whets blades'},{kind:'attack',dmg:9,hits:2}] },
  { id:'boar', name:'Root Boar', hp:[66,78], art:'boar', hue:'#a86a4a',
    moves:[{kind:'attack',dmg:17},{kind:'attack',dmg:9,hits:2},{kind:'buff',vigor:2,label:'Roots deeper'}] },
  { id:'heron', name:'Ash Heron', hp:[54,64], art:'heron', hue:'#c9d4dc',
    moves:[{kind:'attack',dmg:13},{kind:'debuff',sap:2,label:'Ashen gaze'},{kind:'attack',dmg:18}] },
  { id:'tortoise', name:'Verdigris Tortoise', hp:[84,96], art:'tortoise', hue:'#4aa88a',
    moves:[{kind:'guard',block:20,label:'Verdigris dome'},{kind:'attack',dmg:15},{kind:'heal',amount:10,label:'Slow mend'}] },
];

export const BOSS_ROSTER = [
  { id:'matriarch', name:'The Aphid Matriarch', hp:[150,150], art:'matriarch', hue:'#d94f70', boss:true,
    moves:[{kind:'attack',dmg:14},{kind:'summon',foe:'aphid',label:'Births a brood'},
           {kind:'attack',dmg:9,hits:2},{kind:'buff',vigor:2,label:'Royal jelly'}] },
  { id:'blightheart', name:'Blightheart, the Rotting Engine', hp:[210,210], art:'engineboss', hue:'#8b6fd8', boss:true,
    moves:[{kind:'debuff',blight:5,label:'Rot exhaust'},{kind:'attack',dmg:19},
           {kind:'guard',block:24,label:'Scrap bark'},{kind:'attack',dmg:11,hits:2}] },
  { id:'sunthief', name:'The Sun-Thief', hp:[280,280], art:'sunthief', hue:'#f08a1d', boss:true,
    moves:[{kind:'attack',dmg:22},{kind:'debuff',wilt:2,label:'Eclipses your light'},
           {kind:'attack',dmg:13,hits:3},{kind:'buff',vigor:3,label:'Drinks the sun'},
           {kind:'attack',dmg:28}] },
];

export const ELITE_FOES = ['mantis','boar','heron','tortoise'];

// Which foes haunt which act; later acts draw from deeper in the bestiary.
export function encounterFor(act, floor, rng, kind = 'battle') {
  if (kind === 'boss') return [spawnFoe(BOSS_ROSTER[act - 1], rng, act)];
  const start = (act - 1) * 4;
  const pool = FOE_BESTIARY.slice(start, start + 9);
  if (kind === 'elite') {
    const elite = FOE_BESTIARY.find((f) => f.id === ELITE_FOES[Math.min(act, 3) + (rng() < 0.5 ? 0 : 1) - 1] || f.id === 'mantis');
    return [spawnFoe(elite, rng, act, 1.45)];
  }
  const count = floor < 2 ? 1 : rng() < 0.55 ? 2 : rng() < 0.25 ? 3 : 1;
  const foes = [];
  for (let i = 0; i < count; i++) foes.push(spawnFoe(pool[Math.floor(rng() * pool.length)], rng, act));
  return foes;
}

export function spawnFoe(template, rng, act = 1, scale = 1) {
  const hp = Math.round((template.hp[0] + rng() * (template.hp[1] - template.hp[0])) * scale * (1 + (act - 1) * 0.12));
  return {
    ...template, hp, maxHp: hp, block: 0, vigor: 0, sap: 0, wilt: 0, blight: 0, act,
    moveIndex: Math.floor(rng() * template.moves.length), intent: null,
    uid: Math.random().toString(36).slice(2, 9),
  };
}

// The intent a foe shows this turn, with Vigor/Wilt already folded into the number.
export function intentFor(foe) {
  const move = foe.moves[foe.moveIndex % foe.moves.length];
  if (move.kind !== 'attack') return { ...move };
  const actScale = [0.82, 1, 1.12][(foe.act || 1) - 1] || 1;
  let dmg = Math.round(move.dmg * actScale) + foe.vigor;
  if (foe.wilt > 0) dmg = Math.floor(dmg * 0.75);
  return { ...move, dmg: Math.max(1, dmg) };
}

export function intentLabel(intent) {
  if (intent.kind === 'attack') return `⚔ ${intent.dmg}${intent.hits ? '×' + intent.hits : ''}`;
  if (intent.kind === 'guard') return `🛡 ${intent.label}`;
  if (intent.kind === 'buff') return `▲ ${intent.label}`;
  if (intent.kind === 'heal') return `✚ ${intent.label}`;
  if (intent.kind === 'summon') return `✦ ${intent.label}`;
  return `☠ ${intent.label}`;
}
