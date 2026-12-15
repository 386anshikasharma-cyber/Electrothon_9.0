let ctx, masterBus, hallReverb;

function getMaster(c) {
  if (masterBus) return masterBus;
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 3400;
  lp.Q.value = 0.5;
  const comp = c.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.knee.value = 16;
  comp.ratio.value = 5;
  comp.attack.value = 0.004;
  comp.release.value = 0.18;
  const gain = c.createGain();
  gain.gain.value = 0.68;
  lp.connect(comp).connect(gain).connect(c.destination);
  return (masterBus = lp);
}

function getReverb(c) {
  if (hallReverb) return hallReverb;
  const len = Math.floor(c.sampleRate * 0.55);
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4.2) * 0.22;
  }
  hallReverb = c.createConvolver();
  hallReverb.buffer = buf;
  hallReverb.connect(getMaster(c));
  return hallReverb;
}

function makeNoiseBuffer(c, duration, shape) {
  const len = Math.floor(c.sampleRate * duration);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const out = buf.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1, p = i / len;
    if (shape === "wind") {
      b0 = 0.997 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.296; b2 = 0.57 * b2 + w * 1.052;
      out[i] = (b0 + b1 + b2 + w * 0.184) * 0.24 * Math.pow(Math.sin(p * Math.PI), 1.35);
    } else {
      out[i] = w * Math.exp(-p * 11);
    }
  }
  return buf;
}

function triggerSlice(c, t, pitch = 1, panDir = 1) {
  const out = getMaster(c), reverb = getReverb(c);
  const pan = c.createStereoPanner ? c.createStereoPanner() : null;
  if (pan) {
    pan.pan.setValueAtTime(-0.65 * panDir, t);
    pan.pan.linearRampToValueAtTime(0.65 * panDir, t + 0.22);
    pan.connect(out);
  }
  const dest = pan || out;

  // 1. Air-cut tachikaze dual bandpass sweep
  const wind = c.createBufferSource();
  wind.buffer = makeNoiseBuffer(c, 0.22, "wind");
  const wGain = c.createGain();
  wGain.gain.setValueAtTime(0.01, t);
  wGain.gain.linearRampToValueAtTime(0.75, t + 0.055);
  wGain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
  [[520, 2450, 780, 3.6, 0.09], [950, 3200, 1100, 4.2, 0.085]].forEach(([f0, f1, f2, q, peak]) => {
    const bp = c.createBiquadFilter();
    bp.type = "bandpass"; bp.Q.value = q;
    bp.frequency.setValueAtTime(f0 * pitch, t);
    bp.frequency.exponentialRampToValueAtTime(f1 * pitch, t + peak);
    bp.frequency.exponentialRampToValueAtTime(f2 * pitch, t + 0.22);
    wind.connect(bp).connect(wGain);
  });
  wGain.connect(dest); wGain.connect(reverb); wind.start(t);

  // 2. Target severing snap
  const st = t + 0.075;
  const slice = c.createBufferSource();
  slice.buffer = makeNoiseBuffer(c, 0.13, "snap");
  const fiber = c.createBiquadFilter();
  fiber.type = "bandpass"; fiber.Q.value = 1.9;
  fiber.frequency.setValueAtTime(1650 * pitch, st);
  fiber.frequency.exponentialRampToValueAtTime(640 * pitch, st + 0.13);
  const sGain = c.createGain();
  sGain.gain.setValueAtTime(0.85, st);
  sGain.gain.exponentialRampToValueAtTime(0.001, st + 0.13);
  slice.connect(fiber).connect(sGain);
  sGain.connect(dest); sGain.connect(reverb); slice.start(st);

  // 3. Tempered steel ring partials + 4. Cleave body thud
  const rt = t + 0.06;
  [[1840, 0.075, 0.34], [1847, 0.065, 0.32], [2790, 0.032, 0.22]].forEach(([freq, amp, dec]) => {
    const osc = c.createOscillator(), g = c.createGain();
    osc.frequency.setValueAtTime(freq * pitch * 0.96, rt);
    osc.frequency.exponentialRampToValueAtTime(freq * pitch, rt + 0.035);
    g.gain.setValueAtTime(0.0001, rt);
    g.gain.linearRampToValueAtTime(amp, rt + 0.018);
    g.gain.exponentialRampToValueAtTime(0.0001, rt + dec);
    osc.connect(g); g.connect(dest); g.connect(reverb);
    osc.start(rt); osc.stop(rt + dec + 0.02);
  });
  const body = c.createOscillator(), bGain = c.createGain();
  body.frequency.setValueAtTime(135, st);
  body.frequency.exponentialRampToValueAtTime(38, st + 0.2);
  bGain.gain.setValueAtTime(0.42, st);
  bGain.gain.exponentialRampToValueAtTime(0.001, st + 0.22);
  body.connect(bGain).connect(out);
  body.start(st); body.stop(st + 0.24);
}

export function playKatanaSlash(doubleSlash = false) {
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    if (!ctx) ctx = new AudioCtor();
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    const now = ctx.currentTime;
    triggerSlice(ctx, now, 0.98, 1);
    if (doubleSlash) triggerSlice(ctx, now + 0.17, 1.08, -1);
  } catch { /* Web Audio may be blocked prior to user gesture */ }
}
