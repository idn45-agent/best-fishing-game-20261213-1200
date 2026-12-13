// Synthesised lagoon sounds — cast, plip, nibble, strike, leap, catch —
// made with WebAudio so the game ships no audio files and stays offline.
let ctx = null;
let master = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
}

function tone(freq, dur, type = 'sine', gain = 0.2, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator(); const g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(g); g.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.15, freq = 900, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start(t0);
}

const SOUNDS = {
  cast: () => noise(0.35, 0.12, 1400),
  plip: () => { tone(620, 0.16, 'sine', 0.22, 240); noise(0.12, 0.08, 700); },
  nibble: () => tone(880, 0.07, 'sine', 0.1, 660),
  bite: () => { tone(1180, 0.12, 'triangle', 0.25); tone(1560, 0.16, 'triangle', 0.22, null, 0.09); },
  strike: () => { noise(0.2, 0.2, 500); tone(220, 0.25, 'triangle', 0.2, 440); },
  leap: () => { noise(0.4, 0.22, 800); tone(340, 0.3, 'sine', 0.14, 720); },
  escape: () => tone(420, 0.5, 'sine', 0.18, 140),
  catch: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.2, null, i * 0.11)),
  buy: () => { tone(988, 0.12, 'triangle', 0.2); tone(1318, 0.2, 'triangle', 0.2, null, 0.08); },
  spot: () => noise(0.5, 0.07, 600),
  dayend: () => [392, 523, 659].forEach((f, i) => tone(f, 0.5, 'sine', 0.16, null, i * 0.16)),
};

export function playEvents(events, muted) {
  if (!ctx || muted) return;
  for (const name of events) if (SOUNDS[name]) SOUNDS[name]();
}
