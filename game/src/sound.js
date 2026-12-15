// Tiny WebAudio synth: no audio files, everything is oscillators.
// Sounds: a rising chime per find (pitch climbs with the streak), a soft
// thud for a wrong click, a hint shimmer and a small win fanfare.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.16) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

/** Find chime; `streak` lifts the pitch so quick finds sing higher. */
export function playFind(streak = 0) {
  const base = 659.25 * Math.pow(2, Math.min(streak, 6) / 12); // E5 upward
  tone(base, 0, 0.22, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.3, 'sine', 0.16);
  tone(base * 2, 0.14, 0.36, 'triangle', 0.1);
}

export function playWrong() {
  tone(164.81, 0, 0.2, 'triangle', 0.14); // E3
  tone(155.56, 0.05, 0.26, 'triangle', 0.12); // Eb3, a sour step down
}

export function playHint() {
  tone(1174.66, 0, 0.34, 'sine', 0.1);
  tone(1567.98, 0.1, 0.42, 'sine', 0.09);
}

export function playTick() {
  tone(987.77, 0, 0.07, 'square', 0.045);
}

export function playWin() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
  notes.forEach((f, i) => tone(f, i * 0.13, 0.42, 'triangle', 0.16));
  tone(1318.5, 0.82, 0.7, 'sine', 0.14);
}

export function playLose() {
  [392, 349.23, 311.13, 261.63].forEach((f, i) => tone(f, i * 0.19, 0.4, 'triangle', 0.13));
}

export function playClick() {
  tone(880, 0, 0.06, 'sine', 0.07);
}
