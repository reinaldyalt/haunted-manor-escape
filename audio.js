// Hexwood Manor — synthesized Halloween audio. No audio files, pure WebAudio.
let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, when) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const t0 = ac.currentTime + (when || 0);
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, filterFreq) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq || 400;
  const gain = ac.createGain();
  gain.gain.value = vol || 0.25;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start();
}

const Sounds = {
  unlock() { tone(523, 0.25, 'sine', 0.12); tone(659, 0.25, 'sine', 0.12, 0.12); tone(784, 0.5, 'sine', 0.14, 0.24); },
  click() { tone(330, 0.08, 'triangle', 0.08); },
  wrong() { tone(110, 0.4, 'sawtooth', 0.08); tone(104, 0.4, 'sawtooth', 0.08, 0.05); },
  scare() { noiseBurst(0.9, 0.3, 900); tone(55, 1.0, 'sawtooth', 0.12); tone(58, 1.0, 'sawtooth', 0.12, 0.1); },
  thunder() { noiseBurst(1.6, 0.22, 220); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.4, 'sine', 0.12, i * 0.15)); },
  lose() { [392, 370, 349, 311].forEach((f, i) => tone(f, 0.5, 'triangle', 0.1, i * 0.22)); },
  toggleMute() {
    muted = !muted;
    return muted;
  },
  isMuted() { return muted; },
  unlockAudio() { ensureCtx(); },
};
