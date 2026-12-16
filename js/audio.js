let ctx = null, master = null, vol = .5, ambNodes = null, noiseBuf = null;

export function setVol(v) { vol = v; if (master) master.gain.value = v; }

export function init() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = vol;
  master.connect(ctx.destination);
  const n = ctx.sampleRate;
  noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
}

function tone(freq, dur, type = 'sine', gain = .2, when = 0, slide = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(master);
  o.start(t); o.stop(t + dur + .02);
}

function noise(dur, gain = .3, freq = 1200, q = 1, when = 0) {
  if (!ctx || !noiseBuf) return;
  const t = ctx.currentTime + when;
  const s = ctx.createBufferSource(); s.buffer = noiseBuf;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq; f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(.001, t + dur);
  s.connect(f).connect(g).connect(master);
  s.start(t); s.stop(t + dur + .02);
}

export function shot(w) {
  const heavy = w && w.dmg > 60;
  noise(heavy ? .25 : .09, heavy ? .5 : .35, heavy ? 500 : 2200, 1);
  tone(heavy ? 90 : 150, .08, 'square', .12, 0, -60);
}
export function hit() { noise(.05, .15, 3000, 2); }
export function hurt() { tone(140, .25, 'sawtooth', .25, 0, -60); noise(.15, .2, 300); }
export function coin() { tone(880, .08, 'square', .1); tone(1320, .12, 'square', .1, .08); }
export function growl() { tone(70 + Math.random() * 30, .5, 'sawtooth', .06, 0, -30); }
export function reload() { noise(.04, .15, 1800, 2); noise(.04, .15, 900, 2, .12); noise(.05, .2, 600, 2, .3); }
export function step() { noise(.06, .08, 300, .7); }

export function ambient() {
  if (!ctx || ambNodes) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  const lfo = ctx.createOscillator(), lg = ctx.createGain();
  o.type = 'triangle'; o.frequency.value = 55;
  g.gain.value = .05;
  lfo.frequency.value = .1; lg.gain.value = .02;
  lfo.connect(lg).connect(g.gain);
  o.connect(g).connect(master);
  o.start(); lfo.start();
  ambNodes = { o, g, lfo };
}
