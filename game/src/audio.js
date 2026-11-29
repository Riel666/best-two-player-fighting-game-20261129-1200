// Synthesized WebAudio sound, no audio files: thuds, whooshes, block clinks,
// the round bell and the KO boom. Created lazily on the first user gesture,
// so the page never needs an autoplay permission.
let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type, vol, slideTo) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, vol, lowpass) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(t);
}

export function playEvent(name) {
  if (!ctx) return;
  switch (name) {
    case 'punch': tone(160, 0.09, 'square', 0.25, 70); noise(0.07, 0.2, 1800); break;
    case 'kick': tone(110, 0.13, 'square', 0.3, 50); noise(0.1, 0.25, 1200); break;
    case 'block': tone(880, 0.07, 'triangle', 0.2, 660); noise(0.05, 0.12, 4000); break;
    case 'special': tone(300, 0.22, 'sawtooth', 0.18, 900); noise(0.18, 0.15, 3000); break;
    case 'jump': tone(220, 0.1, 'sine', 0.12, 440); break;
    case 'fight': tone(660, 0.12, 'square', 0.25); setTimeout(() => tone(880, 0.2, 'square', 0.25), 130); break;
    case 'ko': tone(90, 0.7, 'sawtooth', 0.35, 35); noise(0.6, 0.3, 700); break;
    case 'timeout': tone(440, 0.3, 'triangle', 0.2, 330); break;
    case 'draw': tone(520, 0.2, 'triangle', 0.18, 520); break;
    case 'click': tone(700, 0.05, 'triangle', 0.15); break;
    default: break;
  }
}
