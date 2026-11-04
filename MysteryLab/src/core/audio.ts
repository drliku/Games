/** Tiny synthesized sound kit: no audio files needed. */
type Sfx = 'tap' | 'rotate' | 'place' | 'pickup' | 'zap' | 'snip' | 'toggle' | 'success' | 'star' | 'fail' | 'hint' | 'water' | 'click';

class AudioKit {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private sfxBus!: GainNode;
  private musicBus!: GainNode;
  private delay!: DelayNode;
  private musicTimer: number | null = null;
  private padNodes: AudioNode[] = [];
  sfxOn = true;
  musicOn = true;
  volume = 0.7;

  /** Must be called from a user gesture (browsers block audio before that). */
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume;
      this.master.connect(this.ctx.destination);
      this.sfxBus = this.ctx.createGain(); this.sfxBus.connect(this.master);
      this.musicBus = this.ctx.createGain(); this.musicBus.gain.value = 0; this.musicBus.connect(this.master);
      // soft echo for the music
      this.delay = this.ctx.createDelay(1);
      this.delay.delayTime.value = 0.38;
      const fb = this.ctx.createGain(); fb.gain.value = 0.35;
      const wet = this.ctx.createGain(); wet.gain.value = 0.4;
      this.delay.connect(fb); fb.connect(this.delay); this.delay.connect(wet); wet.connect(this.musicBus);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    this.applyMusic();
  }

  configure(o: { sfx: boolean; music: boolean; volume: number }) {
    this.sfxOn = o.sfx; this.musicOn = o.music; this.volume = o.volume;
    if (this.ctx) { this.master.gain.value = this.volume; this.applyMusic(); }
  }

  private tone(freq: number, dur: number, opt: { type?: OscillatorType; gain?: number; at?: number; slide?: number; bus?: AudioNode } = {}) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + (opt.at ?? 0);
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = opt.type ?? 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (opt.slide) o.frequency.exponentialRampToValueAtTime(opt.slide, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(opt.gain ?? 0.2, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(opt.bus ?? this.sfxBus);
    o.start(t); o.stop(t + dur + 0.05);
    return g;
  }

  private noise(dur: number, freq: number, gain: number, at = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + at;
    const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * dur), this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(this.sfxBus);
    src.start(t);
  }

  play(s: Sfx) {
    if (!this.ctx || !this.sfxOn) return;
    switch (s) {
      case 'click': this.tone(660, 0.07, { type: 'triangle', gain: 0.12 }); break;
      case 'tap': this.tone(520, 0.09, { type: 'triangle', gain: 0.15 }); break;
      case 'rotate': this.tone(380, 0.06, { type: 'square', gain: 0.05 }); this.tone(760, 0.05, { type: 'triangle', gain: 0.08, at: 0.03 }); break;
      case 'place': this.tone(180, 0.12, { type: 'sine', gain: 0.3, slide: 90 }); this.noise(0.06, 2500, 0.08); break;
      case 'pickup': this.tone(300, 0.1, { type: 'sine', gain: 0.15, slide: 520 }); break;
      case 'zap': this.tone(900, 0.12, { type: 'sawtooth', gain: 0.05, slide: 1800 }); this.tone(1400, 0.06, { type: 'triangle', gain: 0.08, at: 0.04 }); break;
      case 'snip': this.tone(1200, 0.05, { type: 'square', gain: 0.05, slide: 600 }); break;
      case 'toggle': this.tone(240, 0.05, { type: 'square', gain: 0.07 }); this.tone(480, 0.05, { type: 'square', gain: 0.05, at: 0.04 }); break;
      case 'water': this.noise(0.9, 700, 0.06); this.tone(420, 0.15, { gain: 0.06, slide: 700, at: 0.1 }); break;
      case 'hint': [880, 1175].forEach((f, i) => this.tone(f, 0.25, { type: 'sine', gain: 0.1, at: i * 0.09 })); break;
      case 'fail': this.tone(220, 0.25, { type: 'triangle', gain: 0.15, slide: 110 }); break;
      case 'star': this.tone(1320, 0.2, { type: 'triangle', gain: 0.14 }); this.tone(1980, 0.25, { type: 'sine', gain: 0.08, at: 0.05 }); break;
      case 'success': [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.35, { type: 'triangle', gain: 0.16, at: i * 0.09 })); break;
    }
  }

  private applyMusic() {
    if (!this.ctx) return;
    const on = this.musicOn;
    this.musicBus.gain.cancelScheduledValues(this.ctx.currentTime);
    this.musicBus.gain.linearRampToValueAtTime(on ? 0.5 : 0, this.ctx.currentTime + 0.8);
    if (on && this.musicTimer === null) this.startMusic();
    if (!on && this.musicTimer !== null) { window.clearInterval(this.musicTimer); this.musicTimer = null; this.stopPad(); }
  }

  private stopPad() { this.padNodes.forEach((n) => { try { (n as OscillatorNode).stop(); } catch { /* already stopped */ } }); this.padNodes = []; }

  /** Gentle generative loop: a slow pad and pentatonic plucks through an echo. */
  private startMusic() {
    if (!this.ctx) return;
    const chords = [[220, 277.2, 329.6], [196, 246.9, 293.7], [174.6, 220, 261.6], [196, 246.9, 329.6]];
    const scale = [440, 493.9, 554.4, 659.3, 740, 880, 987.8, 1108.7];
    let beat = 0;
    const playPad = (ch: number[]) => {
      if (!this.ctx) return;
      this.stopPad();
      const t = this.ctx.currentTime;
      ch.forEach((f) => {
        const o = this.ctx!.createOscillator(); o.type = 'sine'; o.frequency.value = f;
        const g = this.ctx!.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.035, t + 1.5);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 7.6);
        o.connect(g); g.connect(this.musicBus); o.start(t); o.stop(t + 7.8);
        this.padNodes.push(o);
      });
    };
    const tick = () => {
      if (!this.ctx) return;
      if (beat % 16 === 0) playPad(chords[(beat / 16) % chords.length]);
      if (Math.random() < 0.55) {
        const f = scale[Math.floor(Math.random() * scale.length)];
        const g = this.tone(f, 0.9, { type: 'triangle', gain: 0.045, bus: this.musicBus });
        if (g) g.connect(this.delay);
      }
      beat++;
    };
    tick();
    this.musicTimer = window.setInterval(tick, 480);
  }
}

export const audio = new AudioKit();
