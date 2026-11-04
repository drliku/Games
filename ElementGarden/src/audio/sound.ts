export type SoundName = 'pickup' | 'drop' | 'combine' | 'discover' | 'achievement' | 'fail' | 'click' | 'hint';

/**
 * Tiny synthesized sound engine using the Web Audio API.
 * The AudioContext is only created after the first user gesture, so nothing ever autoplays.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private unlocked = false;
  enabled = true;
  volume = 0.6;

  constructor() {
    if (typeof window === 'undefined') return;
    const unlock = () => {
      this.unlocked = true;
      this.ensure();
      this.ctx?.resume().catch(() => {});
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
  }

  private ensure(): AudioContext | null {
    if (!this.unlocked) return null;
    if (this.ctx) return this.ctx;
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    this.ctx = new Ctor();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.volume;
    this.master.connect(this.ctx.destination);
    return this.ctx;
  }

  setVolume(v: number) {
    this.volume = v;
    if (this.master) this.master.gain.value = v;
  }

  private tone(freq: number, start: number, dur: number, opts: { type?: OscillatorType; gain?: number; slideTo?: number } = {}) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = opts.type ?? 'sine';
    const t0 = ctx.currentTime + start;
    osc.frequency.setValueAtTime(freq, t0);
    if (opts.slideTo) osc.frequency.exponentialRampToValueAtTime(opts.slideTo, t0 + dur);
    const peak = opts.gain ?? 0.2;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(this.master!);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  play(name: SoundName) {
    if (!this.enabled || this.volume <= 0) return;
    const ctx = this.ensure();
    if (!ctx || !this.master) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    switch (name) {
      case 'pickup':
        this.tone(520, 0, 0.09, { type: 'sine', gain: 0.12, slideTo: 760 });
        break;
      case 'drop':
        this.tone(300, 0, 0.12, { type: 'sine', gain: 0.12, slideTo: 180 });
        break;
      case 'click':
        this.tone(660, 0, 0.06, { type: 'triangle', gain: 0.08 });
        break;
      case 'fail':
        this.tone(220, 0, 0.14, { type: 'triangle', gain: 0.1, slideTo: 196 });
        this.tone(208, 0.08, 0.16, { type: 'triangle', gain: 0.08, slideTo: 175 });
        break;
      case 'combine':
        this.tone(523.25, 0, 0.22, { type: 'sine', gain: 0.16 });
        this.tone(783.99, 0.06, 0.3, { type: 'sine', gain: 0.13 });
        break;
      case 'hint':
        this.tone(880, 0, 0.18, { type: 'sine', gain: 0.1 });
        this.tone(1174.66, 0.08, 0.25, { type: 'sine', gain: 0.08 });
        break;
      case 'discover': {
        const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
        notes.forEach((f, i) => this.tone(f, i * 0.07, 0.5, { type: 'sine', gain: 0.13 }));
        this.tone(2093, 0.36, 0.6, { type: 'triangle', gain: 0.04 });
        break;
      }
      case 'achievement': {
        const chord = [392, 493.88, 587.33];
        chord.forEach((f) => this.tone(f, 0, 0.35, { type: 'triangle', gain: 0.08 }));
        [523.25, 659.25, 783.99].forEach((f) => this.tone(f, 0.18, 0.7, { type: 'triangle', gain: 0.09 }));
        break;
      }
    }
  }
}

export const sound = new SoundEngine();

export function haptic(enabled: boolean, pattern: number | number[] = 12) {
  if (!enabled) return;
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* unsupported */
  }
}
