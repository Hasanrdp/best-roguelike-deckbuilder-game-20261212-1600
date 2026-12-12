// Synthesized sound: no audio files, just WebAudio oscillators shaped like
// leaves, bells and soft thuds. Starts on first interaction, as browsers require.

let ctx = null;
let master = null;

export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.32;
    master.connect(ctx.destination);
    startGlasshousePad();
  } catch { /* silent ark */ }
}

function tone(freq, dur, type = 'sine', gain = 0.5, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(gain, t + 0.015);
  env.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(env).connect(master);
  osc.start(t); osc.stop(t + dur + 0.05);
}

function startGlasshousePad() {
  // Two slow detuned triangles: morning light through glass, looping forever.
  [196, 294, 392].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    osc.type = 'triangle'; osc.frequency.value = freq;
    gain.gain.value = 0.028;
    lfo.frequency.value = 0.07 + i * 0.045;
    lfoGain.gain.value = 0.016;
    lfo.connect(lfoGain).connect(gain.gain);
    osc.connect(gain).connect(master);
    osc.start(); lfo.start();
  });
}

export const sfx = {
  playCard() { tone(520, 0.16, 'triangle', 0.35, 880); },
  hit() { tone(160, 0.18, 'square', 0.28, 70); tone(90, 0.22, 'sine', 0.5, 45); },
  block() { tone(330, 0.14, 'triangle', 0.3, 440); },
  heal() { tone(660, 0.3, 'sine', 0.3, 990); tone(880, 0.34, 'sine', 0.22, 1320, 0.08); },
  hurt() { tone(220, 0.25, 'sawtooth', 0.22, 110); },
  coin() { tone(1180, 0.12, 'square', 0.16); tone(1560, 0.2, 'square', 0.14, null, 0.07); },
  select() { tone(740, 0.09, 'triangle', 0.25, 920); },
  turn() { tone(440, 0.16, 'triangle', 0.3, 660); },
  victory() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.42, 'triangle', 0.32, null, i * 0.13)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, 'triangle', 0.3, null, i * 0.18)); },
  mapStep() { tone(392, 0.14, 'triangle', 0.28, 587); },
};
