// Hand-drawn vector art: every foe, the gardener, and card vignettes as inline SVG.
// One consistent language — round bodies, bold silhouettes, leaf-and-glass palette.

const eye = (x, y, r = 7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + 2}" cy="${y + 1}" r="${r * 0.55}" fill="#17352a"/>`;
const legs = (n, y, spread, color) => Array.from({ length: n }, (_, i) => {
  const x = 100 + (i - (n - 1) / 2) * spread;
  return `<path d="M${x} ${y} q${i < n / 2 ? -18 : 18} 26 ${i < n / 2 ? -26 : 26} 44" stroke="${color}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
}).join('');

const FOE_SHAPES = {
  aphid: (c) => `<ellipse cx="100" cy="105" rx="58" ry="66" fill="${c}"/><ellipse cx="100" cy="118" rx="38" ry="46" fill="#eaf7c8"/>${legs(6,150,26,c)}<path d="M78 46 q-16-30-38-36M122 46 q16-30 38-36" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>${eye(80,92)}${eye(120,92)}<path d="M88 122 q12 10 24 0" stroke="#17352a" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  mite: (c) => `<circle cx="100" cy="108" r="58" fill="${c}"/><circle cx="100" cy="108" r="38" fill="#f4c99a"/>${legs(8,148,22,c)}${eye(82,100,8)}${eye(118,100,8)}<path d="M84 130 l10 12 10-12 10 12 10-12" stroke="#7a3d12" stroke-width="5" fill="none"/>`,
  slug: (c) => `<path d="M28 168 q6-58 74-66 q72-8 74 40 q2 30-30 30 l-96 0 q-24 0-22-4z" fill="${c}"/><path d="M70 104 q-8-40-30-52M104 100 q0-42-16-58" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/>${eye(38,48,9)}${eye(86,38,9)}<ellipse cx="128" cy="140" rx="34" ry="18" fill="#d8f6ee"/>`,
  moth: (c) => `<ellipse cx="52" cy="96" rx="48" ry="70" fill="${c}" transform="rotate(-24 52 96)"/><ellipse cx="148" cy="96" rx="48" ry="70" fill="${c}" transform="rotate(24 148 96)"/><circle cx="52" cy="86" r="14" fill="#fff3cf"/><circle cx="148" cy="86" r="14" fill="#fff3cf"/><ellipse cx="100" cy="112" rx="26" ry="62" fill="#8a6b34"/>${eye(90,72)}${eye(110,72)}<path d="M88 52 q-20-28-40-30M112 52 q20-28 40-30" stroke="#8a6b34" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  beetle: (c) => `<ellipse cx="100" cy="112" rx="64" ry="70" fill="${c}"/><path d="M100 46 v132" stroke="#5a421f" stroke-width="6"/><path d="M48 88 q52 22 104 0M44 128 q56 22 112 0" stroke="#5a421f" stroke-width="5" fill="none"/>${legs(6,156,30,c)}<circle cx="100" cy="44" r="24" fill="#6b4f26"/>${eye(90,42,6)}${eye(110,42,6)}`,
  wasp: (c) => `<ellipse cx="100" cy="118" rx="46" ry="66" fill="${c}"/><path d="M58 96 h84M56 128 h88M66 158 h68" stroke="#3a2c08" stroke-width="12"/><ellipse cx="52" cy="66" rx="40" ry="18" fill="#dff4ff" opacity=".85" transform="rotate(-28 52 66)"/><ellipse cx="148" cy="66" rx="40" ry="18" fill="#dff4ff" opacity=".85" transform="rotate(28 148 66)"/><circle cx="100" cy="52" r="26" fill="#f7d774"/>${eye(90,50)}${eye(110,50)}<path d="M100 184 l-8 22 h16z" fill="#3a2c08"/>`,
  fungus: (c) => `<path d="M22 96 a78 62 0 0 1 156 0 q-78 22-156 0z" fill="${c}"/><circle cx="66" cy="66" r="12" fill="#e6def7"/><circle cx="122" cy="50" r="9" fill="#e6def7"/><circle cx="140" cy="80" r="8" fill="#e6def7"/><path d="M78 104 h44 l8 70 h-60z" fill="#f3ead2"/>${eye(90,132)}${eye(112,132)}<path d="M90 154 q11 8 22 0" stroke="#17352a" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  snail: (c) => `<circle cx="88" cy="102" r="66" fill="${c}"/><path d="M88 102 m-44 0 a44 44 0 1 1 44 44 a30 30 0 1 0-30-30 a17 17 0 1 1 17 17" stroke="#5f7d8f" stroke-width="8" fill="none"/><path d="M40 178 q70-26 128-8 q16 6 6 14 l-128 2 q-18-2-6-8z" fill="#c9d8a8"/><path d="M158 166 q14-44 4-74M178 168 q22-36 18-66" stroke="#c9d8a8" stroke-width="9" fill="none" stroke-linecap="round"/>${eye(160,88,8)}${eye(194,98,8)}`,
  crow: (c) => `<ellipse cx="100" cy="116" rx="52" ry="64" fill="${c}"/><ellipse cx="100" cy="134" rx="32" ry="42" fill="#7d90c2"/><path d="M52 96 q-44 26-40 74 q30-8 48-34zM148 96 q44 26 40 74 q-30-8-48-34z" fill="#33436e"/><circle cx="100" cy="54" r="30" fill="${c}"/><path d="M122 58 l40 10-38 14z" fill="#f2a93b"/>${eye(92,50,8)}<path d="M84 182 v18M116 182 v18" stroke="#f2a93b" stroke-width="6" stroke-linecap="round"/>`,
  locust: (c) => `<ellipse cx="100" cy="120" rx="40" ry="64" fill="${c}"/><path d="M64 108 h72M62 140 h76" stroke="#8a6b08" stroke-width="9"/><path d="M60 140 q-46 6-52 52M140 140 q46 6 52 52" stroke="${c}" stroke-width="11" fill="none" stroke-linecap="round"/><ellipse cx="56" cy="84" rx="42" ry="16" fill="#fff3cf" opacity=".8" transform="rotate(-32 56 84)"/><ellipse cx="144" cy="84" rx="42" ry="16" fill="#fff3cf" opacity=".8" transform="rotate(32 144 84)"/><circle cx="100" cy="56" r="27" fill="#e3bc3a"/>${eye(90,54,8)}${eye(112,54,8)}`,
  spider: (c) => `${legs(8,140,30,c)}<ellipse cx="100" cy="126" rx="54" ry="52" fill="${c}"/><circle cx="100" cy="72" r="34" fill="#57467a"/>${eye(86,66,8)}${eye(114,66,8)}${eye(100,84,6)}<path d="M84 96 l8 14 8-10 8 10 8-14" stroke="#e6def7" stroke-width="5" fill="none"/>`,
  toad: (c) => `<ellipse cx="100" cy="126" rx="76" ry="58" fill="${c}"/><ellipse cx="100" cy="146" rx="48" ry="36" fill="#d8f2c8"/><circle cx="62" cy="76" r="20" fill="${c}"/><circle cx="138" cy="76" r="20" fill="${c}"/>${eye(62,74,10)}${eye(138,74,10)}<path d="M58 128 q42 26 84 0" stroke="#17352a" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="48" cy="112" r="7" fill="#2e7d4f"/><circle cx="154" cy="104" r="6" fill="#2e7d4f"/>`,
  mantis: (c) => `<path d="M100 60 q30 60 12 122 l-24 0 q-18-62 12-122z" fill="${c}"/><path d="M84 96 q-52-6-64-52 l34 6 q6 26 36 30zM116 96 q52-6 64-52 l-34 6 q-6 26-36 30z" fill="#4aa87a"/><path d="M100 22 l26 30-26 22-26-22z" fill="#8fe0b8"/>${eye(88,48,9)}${eye(112,48,9)}<path d="M78 182 l-30 22M122 182 l30 22" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`,
  boar: (c) => `<ellipse cx="100" cy="122" rx="72" ry="60" fill="${c}"/><ellipse cx="100" cy="134" rx="30" ry="24" fill="#e8b48f"/><circle cx="90" cy="134" r="5" fill="#7a3d12"/><circle cx="110" cy="134" r="5" fill="#7a3d12"/><path d="M66 152 q-16 16-30 8 q16-4 22-20zM134 152 q16 16 30 8 q-16-4-22-20z" fill="#fff8e6"/>${eye(66,104,8)}${eye(134,104,8)}<path d="M56 74 l-12-30 34 14zM144 74 l12-30-34 14z" fill="#8a5530"/><path d="M70 182 v16M130 182 v16" stroke="#8a5530" stroke-width="12" stroke-linecap="round"/>`,
  heron: (c) => `<ellipse cx="96" cy="138" rx="56" ry="46" fill="${c}"/><path d="M128 116 q30-52 8-88" stroke="${c}" stroke-width="24" fill="none" stroke-linecap="round"/><circle cx="140" cy="34" r="22" fill="${c}"/><path d="M158 36 l44 8-42 12z" fill="#f2a93b"/>${eye(142,32,7)}<path d="M52 118 q-40 4-52 40 q34 6 58-16z" fill="#9db4c2"/><path d="M84 182 v24M112 182 v24" stroke="#f2a93b" stroke-width="6" stroke-linecap="round"/>`,
  tortoise: (c) => `<path d="M18 156 a82 74 0 0 1 164 0z" fill="${c}"/><path d="M58 96 l42-14 42 14 6 44-48 16-48-16zM58 96 l-14 44M142 96 l14 44" stroke="#2b6b54" stroke-width="6" fill="none"/><circle cx="186" cy="146" r="20" fill="#8fd0b2"/>${eye(190,142,7)}<path d="M44 164 v18M156 164 v18" stroke="#2b6b54" stroke-width="13" stroke-linecap="round"/>`,
  matriarch: (c) => `<path d="M100 8 l16 34 30-18-8 36h-76l-8-36 30 18z" fill="#f2c14e"/><ellipse cx="100" cy="120" rx="66" ry="72" fill="${c}"/><ellipse cx="100" cy="136" rx="42" ry="50" fill="#ffd3de"/>${legs(6,168,30,c)}${eye(80,104,9)}${eye(120,104,9)}<path d="M84 138 q16 12 32 0" stroke="#7a1f3a" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="52" cy="70" r="13" fill="#ffb3c4"/><circle cx="148" cy="70" r="13" fill="#ffb3c4"/>`,
  engineboss: (c) => `<rect x="38" y="66" width="124" height="112" rx="26" fill="${c}"/><circle cx="100" cy="122" r="36" fill="#3d2f5c"/><circle cx="100" cy="122" r="20" fill="#b79ced"/><path d="M100 86 v-30M64 66 q-20-34-46-38M136 66 q20-34 46-38" stroke="#57467a" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="100" cy="44" r="14" fill="#d94f70"/>${eye(66,92,7)}${eye(134,92,7)}<path d="M58 196 v14M142 196 v14" stroke="#57467a" stroke-width="14" stroke-linecap="round"/>`,
  sunthief: (c) => `<circle cx="100" cy="104" r="62" fill="${c}"/><circle cx="100" cy="104" r="44" fill="#ffd97a"/>${Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return `<path d="M${100+Math.cos(a)*68} ${104+Math.sin(a)*68} l${Math.cos(a)*26} ${Math.sin(a)*26}" stroke="${c}" stroke-width="11" stroke-linecap="round"/>`}).join('')}${eye(84,96,9)}${eye(116,96,9)}<path d="M78 128 q22-14 44 0" stroke="#7a3d12" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M52 62 q48-34 96 0 l-10-26 q-38-20-76 0z" fill="#3d2f5c"/>`,
};

export function foeArt(foe, size = 200) {
  const shape = FOE_SHAPES[foe.art] || FOE_SHAPES.aphid;
  return `<svg width="${size}" height="${size}" viewBox="0 0 200 215" role="img" aria-label="${foe.name}">${shape(foe.hue)}</svg>`;
}

export function heroArt(size = 210) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 200 215" role="img" aria-label="Wren, keeper of the ark">
    <path d="M100 118 q-52 8-58 74 l116 0 q-6-66-58-74z" fill="#2e7d4f"/>
    <path d="M100 118 q-30 6-34 74 l68 0 q-4-68-34-74z" fill="#f7efdb"/>
    <circle cx="100" cy="82" r="40" fill="#f2c49b"/>
    <path d="M58 82 a42 42 0 0 1 84 0 l0-14 a42 34 0 0 0-84 0z" fill="#5a3d22"/>
    <ellipse cx="100" cy="44" rx="66" ry="15" fill="#e9c46a"/>
    <path d="M64 44 a36 26 0 0 1 72 0z" fill="#f2d488"/>
    <path d="M128 26 q22-18 34-6 q-8 20-30 18z" fill="#57b96a"/>
    ${eye(86,84,7)}${eye(114,84,7)}
    <path d="M90 102 q10 8 20 0" stroke="#8a5530" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="72" cy="98" r="8" fill="#f2a7a7" opacity=".8"/><circle cx="128" cy="98" r="8" fill="#f2a7a7" opacity=".8"/>
    <path d="M48 140 q-30 18-34 48" stroke="#2e7d4f" stroke-width="17" fill="none" stroke-linecap="round"/>
    <path d="M152 140 q34-8 40-40" stroke="#2e7d4f" stroke-width="17" fill="none" stroke-linecap="round"/>
    <path d="M192 100 l6-44M186 78 l14-8M198 84 l-14-6" stroke="#8a6b34" stroke-width="6" stroke-linecap="round"/>
    <path d="M198 56 q18-14 26-4 q-6 16-24 14z" fill="#57b96a"/>
  </svg>`;
}

// Card vignettes: one bold motif per art key on a tinted ground.
const CARD_MOTIFS = {
  shears:'✂', bark:'🪵', seeds:'🌱', thorn:'🌵', sap:'🍯', root:'🥕', petal:'🌸', spore:'🍄',
  wilt:'🥀', honey:'🐝', dew:'💧', compost:'♻️', sun:'☀️', hedge:'🌿', bee:'🐝', vine:'🌀',
  canopy:'🌳', thornmail:'🦔', leaf:'🍃', fert:'✨', moon:'🌕', bomb:'💣', knife:'🔪', rain:'🌧️',
  myco:'🕸️', pollen:'🌼', oak:'🌳', snap:'🌺', bloom:'🌷', glass:'🪟', worldtree:'🌲',
  flare:'🌞', grove:'🏞️', kudzu:'🍀', apple:'🍎', storm:'⛈️', engine:'⚙️', crown:'👑',
  vault:'🗄️', scythe:'🌾', moss:'🟢', acorn:'🌰', trellis:'🪜', night:'🌙', wild:'🌴',
  sunseed:'🌻', frost:'❄️', rot:'🦠', weeds:'🌾',
};
const ART_TINTS = ['#d8f2c8','#ffe9b8','#c8ecf2','#f7d8e2','#e2dcf7','#d2ecd8'];

export function cardArt(card) {
  const tint = ART_TINTS[[...card.id].reduce((a, ch) => a + ch.charCodeAt(0), 0) % ART_TINTS.length];
  return `<div class="art" style="background:radial-gradient(circle at 50% 38%,#ffffff88,transparent 62%),linear-gradient(160deg,${tint},#a8d8a8)">
    <span style="font-size:52px; line-height:1; filter:drop-shadow(0 5px 5px rgba(23,53,42,.35))">${CARD_MOTIFS[card.art] || '🌱'}</span></div>`;
}

export const NODE_ICONS = {
  battle:'⚔️', elite:'💀', event:'❓', rest:'🏕️', shop:'🛒', treasure:'🎁', boss:'👑',
};
export const NODE_LABELS = {
  battle:'Blight patch', elite:'Elite pest', event:'Strange growth', rest:'Sun nook',
  shop:'Pollen market', treasure:'Seed cache', boss:'Act boss',
};
