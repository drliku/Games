/** Procedurally generated, gentle ambient audio and SFX using the Web Audio API. */

interface Ambience {
  water: number;
  wind: number;
  rain: number;
  birds: number;
  insects: number;
  surf: number;
  night: boolean;
  underwater: boolean;
}

class AudioEngine {
  ctx: AudioContext | null = null;
  master!: GainNode;
  muffle!: BiquadFilterNode;
  noise!: AudioBuffer;
  private water!: GainNode;
  private waterFilter!: BiquadFilterNode;
  private wind!: GainNode;
  private windFilter!: BiquadFilterNode;
  private rain!: GainNode;
  private surf!: GainNode;
  private amb: Ambience = { water: 0, wind: 0, rain: 0, birds: 0, insects: 0, surf: 0, night: false, underwater: false };
  private volume = 0.7;
  private muted = false;
  private birdTimer: number | null = null;
  private lastTick = 0;

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : this.volume;
    this.muffle = ctx.createBiquadFilter();
    this.muffle.type = 'lowpass';
    this.muffle.frequency.value = 18000;
    this.muffle.connect(this.master);
    this.master.connect(ctx.destination);

    const len = ctx.sampleRate * 3;
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    // pink-ish noise
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + w * 0.099046;
      b1 = 0.963 * b1 + w * 0.2965164;
      b2 = 0.57 * b2 + w * 1.0526913;
      d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.18;
    }

    const loop = (filterType: BiquadFilterType, freq: number, q = 0.7) => {
      const src = ctx.createBufferSource();
      src.buffer = this.noise;
      src.loop = true;
      src.playbackRate.value = 0.8 + Math.random() * 0.4;
      const f = ctx.createBiquadFilter();
      f.type = filterType;
      f.frequency.value = freq;
      f.Q.value = q;
      const g = ctx.createGain();
      g.gain.value = 0;
      src.connect(f).connect(g).connect(this.muffle);
      src.start(0, Math.random() * 2);
      return { g, f };
    };

    const w = loop('lowpass', 500);
    this.water = w.g;
    this.waterFilter = w.f;
    const wi = loop('bandpass', 380, 0.5);
    this.wind = wi.g;
    this.windFilter = wi.f;
    this.rain = loop('highpass', 2500).g;
    this.surf = loop('lowpass', 350).g;

    this.scheduleBird();
    this.applyAmbience();
  }

  setVolume(v: number, muted: boolean) {
    this.volume = v;
    this.muted = muted;
    if (this.ctx) this.master.gain.setTargetAtTime(muted ? 0 : v, this.ctx.currentTime, 0.1);
  }

  setAmbience(a: Ambience) {
    this.amb = a;
    this.applyAmbience();
  }

  private applyAmbience() {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    const a = this.amb;
    this.water.gain.setTargetAtTime(0.08 + a.water * 0.35, t, 0.8);
    this.waterFilter.frequency.setTargetAtTime(300 + a.water * 700, t, 0.8);
    this.wind.gain.setTargetAtTime(a.wind * 0.45, t, 0.8);
    this.windFilter.frequency.setTargetAtTime(250 + a.wind * 500, t, 1);
    this.rain.gain.setTargetAtTime(a.rain * 0.22, t, 1);
    this.surf.gain.setTargetAtTime(a.surf * 0.5, t, 1);
    this.muffle.frequency.setTargetAtTime(a.underwater ? 420 : 18000, t, 0.25);
  }

  /** occasional wave swell on the reef */
  tickSurf(time: number) {
    if (!this.ctx || this.amb.surf <= 0) return;
    const swell = 0.35 + 0.25 * Math.sin(time * 0.6) + 0.15 * Math.sin(time * 0.23);
    this.surf.gain.setTargetAtTime(this.amb.surf * swell, this.ctx.currentTime, 0.4);
  }

  private scheduleBird() {
    const delay = 1500 + Math.random() * 5000;
    this.birdTimer = window.setTimeout(() => {
      const a = this.amb;
      if (!a.underwater) {
        if (!a.night && Math.random() < a.birds * (a.rain > 0 ? 0.35 : 1)) this.bird();
        if (a.night && Math.random() < 0.5 + a.insects * 0.5) this.cricket();
        if (!a.night && a.insects > 0.6 && Math.random() < 0.25) this.cricket(0.4);
      }
      this.scheduleBird();
    }, delay);
  }

  dispose() {
    if (this.birdTimer) clearTimeout(this.birdTimer);
  }

  private env(g: GainNode, t: number, peak: number, attack: number, decay: number) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }

  private pan(x: number): AudioNode {
    const ctx = this.ctx!;
    const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (!p) return this.muffle;
    p.pan.value = Math.max(-1, Math.min(1, x));
    p.connect(this.muffle);
    return p;
  }

  bird() {
    const ctx = this.ctx!;
    const out = this.pan(Math.random() * 1.6 - 0.8);
    const base = 2200 + Math.random() * 2200;
    const notes = 2 + Math.floor(Math.random() * 5);
    let t = ctx.currentTime + 0.05;
    const style = Math.random();
    for (let i = 0; i < notes; i++) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      const f0 = base * (0.85 + Math.random() * 0.3);
      o.frequency.setValueAtTime(f0, t);
      if (style < 0.5) o.frequency.exponentialRampToValueAtTime(f0 * 1.5, t + 0.08);
      else o.frequency.exponentialRampToValueAtTime(f0 * 0.7, t + 0.12);
      this.env(g, t, 0.035, 0.01, 0.12);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + 0.2);
      t += 0.09 + Math.random() * 0.12;
    }
  }

  cricket(vol = 1) {
    const ctx = this.ctx!;
    const out = this.pan(Math.random() * 1.6 - 0.8);
    let t = ctx.currentTime + 0.05;
    const f = 4200 + Math.random() * 800;
    const bursts = 3 + Math.floor(Math.random() * 4);
    for (let b = 0; b < bursts; b++) {
      for (let i = 0; i < 4; i++) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.frequency.value = f;
        this.env(g, t, 0.012 * vol, 0.004, 0.025);
        o.connect(g).connect(out);
        o.start(t);
        o.stop(t + 0.04);
        t += 0.035;
      }
      t += 0.25;
    }
  }

  private noiseBurst(opts: { type: BiquadFilterType; freq: number; freqEnd?: number; q?: number; peak: number; attack: number; decay: number; pan?: number; delay?: number }) {
    const ctx = this.ctx!;
    const t = ctx.currentTime + (opts.delay ?? 0);
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = opts.type;
    f.Q.value = opts.q ?? 0.8;
    f.frequency.setValueAtTime(opts.freq, t);
    if (opts.freqEnd) f.frequency.exponentialRampToValueAtTime(opts.freqEnd, t + opts.attack + opts.decay);
    const g = ctx.createGain();
    this.env(g, t, opts.peak, opts.attack, opts.decay);
    src.connect(f).connect(g).connect(opts.pan !== undefined ? this.pan(opts.pan) : this.muffle);
    src.start(t, Math.random() * 2);
    src.stop(t + opts.attack + opts.decay + 0.05);
  }

  cast() {
    if (!this.ctx) return;
    this.noiseBurst({ type: 'bandpass', freq: 500, freqEnd: 2600, q: 1.5, peak: 0.25, attack: 0.12, decay: 0.35 });
    // reel spinning out
    for (let i = 0; i < 14; i++) this.tick(0.04 + i * 0.045, 0.05);
  }

  splash(size = 1, pan = 0) {
    if (!this.ctx) return;
    const s = Math.min(2, size);
    this.noiseBurst({ type: 'lowpass', freq: 1800 + s * 600, freqEnd: 300, peak: 0.12 + s * 0.15, attack: 0.008, decay: 0.25 + s * 0.35, pan });
    const ctx = this.ctx;
    const drops = Math.round(2 + s * 3);
    for (let i = 0; i < drops; i++) {
      const t = ctx.currentTime + 0.05 + Math.random() * 0.35 * s;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const f = 500 + Math.random() * 900;
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 2.2, t + 0.05);
      this.env(g, t, 0.03 * s, 0.003, 0.06);
      o.connect(g).connect(this.muffle);
      o.start(t);
      o.stop(t + 0.1);
    }
  }

  plop() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(420, t);
    o.frequency.exponentialRampToValueAtTime(140, t + 0.12);
    this.env(g, t, 0.12, 0.005, 0.15);
    o.connect(g).connect(this.muffle);
    o.start(t);
    o.stop(t + 0.2);
    this.noiseBurst({ type: 'lowpass', freq: 1200, peak: 0.06, attack: 0.005, decay: 0.12 });
  }

  tick(delay = 0, vol = 0.07) {
    if (!this.ctx) return;
    this.noiseBurst({ type: 'highpass', freq: 3500, peak: vol, attack: 0.002, decay: 0.018, delay });
  }

  /** call each frame while reeling; speed in m/s */
  reel(speed: number, time: number) {
    if (!this.ctx || speed <= 0.05) return;
    const interval = 0.25 / (0.4 + speed * 1.6);
    if (time - this.lastTick > interval) {
      this.lastTick = time;
      this.tick(0, 0.035 + Math.min(0.04, speed * 0.015));
    }
  }

  /** drag clicking when fish takes line */
  drag(speed: number, time: number) {
    if (!this.ctx || speed <= 0.1) return;
    const interval = 0.1 / (0.5 + speed);
    if (time - this.lastTick > interval) {
      this.lastTick = time;
      this.tick(0, 0.05);
    }
  }

  snap() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(1100, t);
    o.frequency.exponentialRampToValueAtTime(180, t + 0.25);
    this.env(g, t, 0.12, 0.003, 0.3);
    o.connect(g).connect(this.muffle);
    o.start(t);
    o.stop(t + 0.35);
    this.noiseBurst({ type: 'highpass', freq: 2000, peak: 0.15, attack: 0.002, decay: 0.05 });
  }

  chime() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    [523.25, 659.25, 783.99].forEach((f, i) => {
      const t = ctx.currentTime + i * 0.11;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      this.env(g, t, 0.05, 0.02, 1.1);
      o.connect(g).connect(this.master);
      o.start(t);
      o.stop(t + 1.3);
    });
  }
}

export const audio = new AudioEngine();
