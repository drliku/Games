/** Soft synthesized UI sounds (Web Audio). Nothing plays unless enabled. */
let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, start: number, duration: number, volume = 0.05, type: OscillatorType = 'sine') {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + start;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(volume, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

// Pentatonic steps so successive selections sound pleasant.
const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];

export const sounds = {
  select(index: number) {
    tone(SCALE[Math.min(index, SCALE.length - 1)], 0, 0.12, 0.035);
  },
  correct() {
    tone(659.25, 0, 0.18, 0.045);
    tone(880, 0.08, 0.22, 0.045);
  },
  bonus() {
    tone(783.99, 0, 0.15, 0.04, 'triangle');
    tone(1046.5, 0.07, 0.2, 0.035, 'triangle');
  },
  invalid() {
    tone(220, 0, 0.16, 0.035, 'triangle');
    tone(196, 0.06, 0.18, 0.03, 'triangle');
  },
  complete() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.09, 0.35, 0.04));
  },
};
