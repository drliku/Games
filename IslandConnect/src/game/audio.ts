/**
 * All sound is synthesised with the Web Audio API, so there are no assets to load.
 * Effects are short, soft and pitched to a pentatonic scale so they never clash.
 */

const PENTA = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0];

const CHORDS = [
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [146.83, 220.0, 261.63, 349.23], // Dm7
  [130.81, 196.0, 246.94, 329.63], // Cmaj7
  [164.81, 196.0, 261.63, 392.0], // C/E
];

class AudioEngine {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private sfxBus!: GainNode;
  private musicBus!: GainNode;
  private echo!: DelayNode;
  private noise!: AudioBuffer;
  private sfxOn = true;
  private musicOn = false;
  private musicTimer: number | null = null;
  private oceanSrc: AudioBufferSourceNode | null = null;
  private nextChord = 0;
  private nextBell = 0;
  private chordIndex = 0;

  /** Must be called from a user gesture before any sound plays. */
  unlock() {
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      const ctx = new Ctor();
      this.ctx = ctx;
      this.master = ctx.createGain();
      this.master.gain.value = 0.8;
      this.master.connect(ctx.destination);

      this.sfxBus = ctx.createGain();
      this.sfxBus.gain.value = 0.7;
      this.sfxBus.connect(this.master);

      this.musicBus = ctx.createGain();
      this.musicBus.gain.value = 0;
      this.musicBus.connect(this.master);

      // Soft echo shared by bells and effects for a sense of open space.
      this.echo = ctx.createDelay(1);
      this.echo.delayTime.value = 0.38;
      const fb = ctx.createGain();
      fb.gain.value = 0.32;
      const tone = ctx.createBiquadFilter();
      tone.type = 'lowpass';
      tone.frequency.value = 1800;
      this.echo.connect(tone);
      tone.connect(fb);
      fb.connect(this.echo);
      tone.connect(this.master);

      const len = ctx.sampleRate * 2;
      this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

      if (this.musicOn) this.startMusic();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  setSfx(on: boolean) {
    this.sfxOn = on;
  }

  setMusic(on: boolean) {
    this.musicOn = on;
    if (!this.ctx) return;
    if (on) this.startMusic();
    else this.stopMusic();
  }

  private tone(
    freq: number,
    opts: { type?: OscillatorType; attack?: number; decay?: number; gain?: number; delay?: number; echo?: number; dest?: AudioNode; glide?: number } = {},
  ) {
    const ctx = this.ctx;
    if (!ctx) return;
    const { type = 'sine', attack = 0.005, decay = 0.4, gain = 0.2, delay = 0, echo = 0, dest = this.sfxBus, glide } = opts;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (glide) osc.frequency.exponentialRampToValueAtTime(glide, t + decay);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    osc.connect(g);
    g.connect(dest);
    if (echo > 0) {
      const e = ctx.createGain();
      e.gain.value = echo;
      g.connect(e);
      e.connect(this.echo);
    }
    osc.start(t);
    osc.stop(t + attack + decay + 0.05);
  }

  private knock(freq: number, gain: number, delay = 0) {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = freq;
    bp.Q.value = 6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxBus);
    src.start(t, Math.random());
    src.stop(t + 0.12);
  }

  private get canPlay() {
    return this.sfxOn && this.ctx !== null;
  }

  select() {
    if (!this.canPlay) return;
    this.tone(659.25, { decay: 0.12, gain: 0.06, type: 'triangle' });
  }

  place(count: number) {
    if (!this.canPlay) return;
    // Wooden "tok" plus a soft tone that rises with the second plank.
    this.knock(900, 0.5);
    this.knock(1400, 0.3, 0.06);
    this.tone(count === 2 ? 392 : 329.63, { decay: 0.25, gain: 0.08, type: 'triangle' });
  }

  remove() {
    if (!this.canPlay) return;
    this.knock(500, 0.35);
    this.tone(246.94, { decay: 0.3, gain: 0.07, glide: 180 });
  }

  invalid() {
    if (!this.canPlay) return;
    this.tone(155.56, { decay: 0.22, gain: 0.12, type: 'triangle' });
    this.tone(146.83, { decay: 0.25, gain: 0.08, type: 'sine', delay: 0.07 });
  }

  satisfied(n: number) {
    if (!this.canPlay) return;
    const f = PENTA[Math.min(PENTA.length - 1, 3 + n)];
    this.tone(f, { decay: 0.6, gain: 0.07, echo: 0.4 });
    this.tone(f * 2, { decay: 0.4, gain: 0.025, delay: 0.02 });
  }

  hint() {
    if (!this.canPlay) return;
    this.tone(783.99, { decay: 0.5, gain: 0.05, echo: 0.5 });
    this.tone(1046.5, { decay: 0.6, gain: 0.04, delay: 0.12, echo: 0.5 });
  }

  undo() {
    if (!this.canPlay) return;
    this.tone(392, { decay: 0.15, gain: 0.05, glide: 330, type: 'triangle' });
  }

  click() {
    if (!this.canPlay) return;
    this.tone(523.25, { decay: 0.08, gain: 0.04, type: 'triangle' });
  }

  complete() {
    if (!this.canPlay) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, i) => this.tone(f, { decay: 1.1, gain: 0.075, delay: i * 0.11, echo: 0.45 }));
    [261.63, 329.63, 392].forEach((f) => this.tone(f, { attack: 0.3, decay: 2.2, gain: 0.05, delay: 0.5, type: 'triangle' }));
  }

  private startMusic() {
    const ctx = this.ctx;
    if (!ctx || this.musicTimer !== null) return;
    this.musicBus.gain.cancelScheduledValues(ctx.currentTime);
    this.musicBus.gain.setTargetAtTime(1, ctx.currentTime, 1.5);

    // Gentle ocean: brown noise, low-passed, with a slow swell.
    const len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      d[i] = last * 3.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;
    const swell = ctx.createGain();
    swell.gain.value = 0.05;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.035;
    lfo.connect(lfoGain);
    lfoGain.connect(swell.gain);
    src.connect(lp);
    lp.connect(swell);
    swell.connect(this.musicBus);
    src.start();
    lfo.start();
    src.onended = () => lfo.stop();
    this.oceanSrc = src;

    this.nextChord = ctx.currentTime + 0.3;
    this.nextBell = ctx.currentTime + 2;
    this.musicTimer = window.setInterval(() => this.scheduleMusic(), 250);
  }

  private scheduleMusic() {
    const ctx = this.ctx;
    if (!ctx) return;
    const ahead = ctx.currentTime + 0.5;
    while (this.nextChord < ahead) {
      const chord = CHORDS[this.chordIndex % CHORDS.length];
      this.chordIndex++;
      const delay = Math.max(0, this.nextChord - ctx.currentTime);
      chord.forEach((f, i) => {
        this.tone(f, { type: 'sine', attack: 2.5, decay: 6, gain: 0.022, delay: delay + i * 0.15, dest: this.musicBus });
        this.tone(f * 1.003, { type: 'triangle', attack: 3, decay: 5, gain: 0.008, delay: delay + i * 0.15, dest: this.musicBus });
      });
      this.nextChord += 8;
    }
    while (this.nextBell < ahead) {
      const f = PENTA[3 + Math.floor(Math.random() * 7)];
      const delay = Math.max(0, this.nextBell - ctx.currentTime);
      this.tone(f, { decay: 2.2, gain: 0.025, delay, echo: 0.6, dest: this.musicBus });
      this.nextBell += 1.8 + Math.random() * 3.5;
    }
  }

  private stopMusic() {
    const ctx = this.ctx;
    if (!ctx) return;
    if (this.musicTimer !== null) window.clearInterval(this.musicTimer);
    this.musicTimer = null;
    this.musicBus.gain.cancelScheduledValues(ctx.currentTime);
    this.musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
    const src = this.oceanSrc;
    this.oceanSrc = null;
    if (src) window.setTimeout(() => src.stop(), 2500);
  }
}

export const audio = new AudioEngine();
