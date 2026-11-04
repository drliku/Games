// Tiny synthesized sound kit (Web Audio, no asset files).
// Nothing is created until the first user gesture calls `unlock()`, so the
// game never autoplays audio.

type Ctx = AudioContext;

class SoundKit {
  private ctx: Ctx | null = null;
  private master: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private chordIndex = 0;
  sfxOn = true;
  musicOn = false;

  /** Call from a user-gesture handler. */
  unlock(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.9;
    this.master.connect(this.ctx.destination);
    if (this.musicOn) this.startMusic();
  }

  setSfx(on: boolean): void {
    this.sfxOn = on;
  }

  setMusic(on: boolean): void {
    this.musicOn = on;
    if (!this.ctx) return;
    if (on) this.startMusic();
    else this.stopMusic();
  }

  private tone(freq: number, opts: { type?: OscillatorType; dur?: number; gain?: number; delay?: number; to?: number; attack?: number } = {}) {
    if (!this.ctx || !this.master || !this.sfxOn) return;
    const { type = 'sine', dur = 0.12, gain = 0.06, delay = 0, to, attack = 0.005 } = opts;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  click(): void {
    this.tone(640, { type: 'triangle', dur: 0.07, gain: 0.05, to: 420 });
  }

  toggle(): void {
    this.tone(300, { type: 'square', dur: 0.05, gain: 0.018, to: 220 });
    this.tone(900, { type: 'triangle', dur: 0.06, gain: 0.03, delay: 0.03 });
  }

  activate(): void {
    this.tone(220, { dur: 0.45, gain: 0.04, to: 440, attack: 0.08 });
    this.tone(660, { type: 'triangle', dur: 0.35, gain: 0.02, delay: 0.08, attack: 0.05 });
  }

  short(): void {
    this.tone(110, { type: 'sawtooth', dur: 0.22, gain: 0.02, to: 70 });
  }

  hint(): void {
    this.tone(988, { dur: 0.5, gain: 0.03, attack: 0.01 });
  }

  chime(): void {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone(f, { dur: 1.3, gain: 0.045, delay: i * 0.09, attack: 0.01 });
      this.tone(f * 2, { type: 'triangle', dur: 0.6, gain: 0.008, delay: i * 0.09 });
    });
  }

  // --- Ambient pad -------------------------------------------------------
  private static CHORDS = [
    [130.81, 196.0, 246.94, 329.63], // Cmaj7
    [110.0, 164.81, 196.0, 261.63], // Am7
    [87.31, 130.81, 164.81, 220.0], // Fmaj7
    [98.0, 146.83, 196.0, 246.94], // G
  ];

  private startMusic(): void {
    if (!this.ctx || !this.master || this.musicTimer !== null) return;
    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.0001;
    this.musicGain.gain.exponentialRampToValueAtTime(0.5, this.ctx.currentTime + 2);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 900;
    this.musicGain.connect(lp).connect(this.master);
    const play = () => this.playChord();
    play();
    this.musicTimer = window.setInterval(play, 7000);
  }

  private playChord(): void {
    if (!this.ctx || !this.musicGain) return;
    const chord = SoundKit.CHORDS[this.chordIndex++ % SoundKit.CHORDS.length];
    const t0 = this.ctx.currentTime;
    for (const f of chord) {
      for (const detune of [-4, 4]) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = f;
        osc.detune.value = detune;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.012, t0 + 2.5);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 9);
        osc.connect(g).connect(this.musicGain);
        osc.start(t0);
        osc.stop(t0 + 9.2);
      }
    }
  }

  private stopMusic(): void {
    if (this.musicTimer !== null) window.clearInterval(this.musicTimer);
    this.musicTimer = null;
    if (this.ctx && this.musicGain) {
      const g = this.musicGain;
      g.gain.cancelScheduledValues(this.ctx.currentTime);
      g.gain.setValueAtTime(Math.max(g.gain.value, 0.0001), this.ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 1);
      window.setTimeout(() => g.disconnect(), 1200);
    }
    this.musicGain = null;
  }
}

export const sound = new SoundKit();
