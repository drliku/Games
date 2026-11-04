let ctx: AudioContext | null = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** A soft, short key click. Errors get a lower, duller tone. */
export function playKey(correct: boolean) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const filter = ac.createBiquadFilter();
  osc.type = correct ? 'triangle' : 'square';
  osc.frequency.setValueAtTime(correct ? 1250 + Math.random() * 150 : 190, t);
  osc.frequency.exponentialRampToValueAtTime(correct ? 600 : 140, t + 0.04);
  filter.type = 'lowpass';
  filter.frequency.value = correct ? 3200 : 900;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(correct ? 0.07 : 0.05, t + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + (correct ? 0.05 : 0.09));
  osc.connect(filter).connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + 0.1);
}
