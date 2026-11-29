// audio.js — Lullock's sound: one very soft synthesised pad that only ever
// gets quieter as the night deepens. No samples, no network, no sudden
// changes in volume: every gain moves slowly toward its target.

export function createAudio() {
  return {
    ctx: null,
    master: null,
    padGain: null,
    started: false,
    muted: false,
    // 1 at dusk, fading toward 0.25 as the night deepens.
    level: 1,
  };
}

function ensureAudio(audio) {
  if (audio.ctx) return true;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    audio.ctx = new AC();
    audio.master = audio.ctx.createGain();
    audio.master.gain.value = 0;
    audio.master.connect(audio.ctx.destination);
    audio.padGain = audio.ctx.createGain();
    audio.padGain.gain.value = 0.05;
    audio.padGain.connect(audio.master);
    // Two detuned triangle waves a fifth apart, through a low-pass filter:
    // a warm, slow, sleepy chord that never hurries.
    const filter = audio.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.connect(audio.padGain);
    for (const freq of [196.0, 294.66, 392.0]) {
      const osc = audio.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = (freq === 294.66 ? 3 : -2);
      const g = audio.ctx.createGain();
      g.gain.value = 0.33;
      osc.connect(g);
      g.connect(filter);
      osc.start();
    }
    // A slow swell, rising and falling over sixteen seconds.
    const lfo = audio.ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 1 / 16;
    const lfoGain = audio.ctx.createGain();
    lfoGain.gain.value = 0.02;
    lfo.connect(lfoGain);
    lfoGain.connect(audio.padGain.gain);
    lfo.start();
    audio.started = true;
    return true;
  } catch (err) {
    return false;
  }
}

// Called on the first user gesture; browsers need one before sound starts.
export function startAudio(audio) {
  if (!ensureAudio(audio)) return;
  if (audio.ctx.state === 'suspended') audio.ctx.resume();
  audio.master.gain.setTargetAtTime(audio.muted ? 0 : 0.9, audio.ctx.currentTime, 2.5);
}

// The pad's level follows the dimming: quieter as the night deepens.
export function setAudioLevel(audio, dim) {
  if (!audio.ctx || !audio.padGain) return;
  audio.level = 1 - 0.75 * dim;
  audio.padGain.gain.setTargetAtTime(0.05 * audio.level, audio.ctx.currentTime, 3);
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  if (audio.ctx && audio.master) {
    audio.master.gain.setTargetAtTime(audio.muted ? 0 : 0.9, audio.ctx.currentTime, 1.5);
  }
  return audio.muted;
}

// One soft chime when the moon settles into its cradle.
export function playSettleChime(audio) {
  if (!audio.ctx || audio.muted) return;
  const t = audio.ctx.currentTime;
  for (const [freq, delay] of [[523.25, 0], [659.25, 0.35], [783.99, 0.7]]) {
    const osc = audio.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const g = audio.ctx.createGain();
    g.gain.setValueAtTime(0, t + delay);
    g.gain.linearRampToValueAtTime(0.08, t + delay + 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + delay + 3.5);
    osc.connect(g);
    g.connect(audio.master);
    osc.start(t + delay);
    osc.stop(t + delay + 4);
  }
}

// A single low, soft tone that swells with each breath in.
export function playBreathTone(audio, duration) {
  if (!audio.ctx || audio.muted) return;
  const t = audio.ctx.currentTime;
  const osc = audio.ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = 174.61;
  const g = audio.ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.05, t + duration * 0.6);
  g.gain.linearRampToValueAtTime(0, t + duration);
  osc.connect(g);
  g.connect(audio.master);
  osc.start(t);
  osc.stop(t + duration + 0.1);
}
