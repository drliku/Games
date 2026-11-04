/**
 * Gentle procedural background music: a soft pad + music-box arpeggio over a
 * slow I–vi–IV–V progression in F major. Scheduled ahead with the WebAudio
 * clock, so it never drifts or stutters with the frame rate.
 */
export class MusicBox {
  private timer: number | null = null;
  private nextTime = 0;
  private step = 0;
  private readonly bpm = 76;
  private out: GainNode;

  // MIDI chords (F, Dm, Bb, C) with an added colour note each.
  private readonly chords = [
    [53, 57, 60, 64],
    [50, 53, 57, 60],
    [46, 50, 53, 57],
    [48, 52, 55, 62],
  ];
  // Arpeggio pattern: indices into chord (+12 = octave up), -1 = rest.
  private readonly pattern = [0, 2, 1, 3, 2 + 12, 3, 1, -1];

  constructor(private ctx: AudioContext, destination: AudioNode) {
    this.out = ctx.createGain();
    this.out.gain.value = 0.5;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2400;
    this.out.connect(lp).connect(destination);
  }

  start(): void {
    this.nextTime = this.ctx.currentTime + 0.3;
    this.timer = window.setInterval(() => this.schedule(), 100);
  }

  stop(): void {
    if (this.timer !== null) clearInterval(this.timer);
    this.timer = null;
  }

  private schedule(): void {
    const eighth = 60 / this.bpm / 2;
    while (this.nextTime < this.ctx.currentTime + 0.4) {
      const bar = Math.floor(this.step / 8) % this.chords.length;
      const chord = this.chords[bar];
      const pos = this.step % 8;
      if (pos === 0) this.pad(chord, this.nextTime, eighth * 8);
      const idx = this.pattern[pos];
      if (idx >= 0) {
        const octave = idx >= 12 ? 12 : 0;
        const note = chord[idx % 12] + 12 + octave;
        this.bell(note, this.nextTime, pos % 4 === 0 ? 0.09 : 0.06);
      }
      // Every 4 bars, a soft high sparkle.
      if (this.step % 32 === 28) this.bell(chord[3] + 24, this.nextTime + eighth / 2, 0.035);
      this.nextTime += eighth;
      this.step++;
    }
  }

  private freq(midi: number): number {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  private bell(midi: number, t: number, vol: number): void {
    const o = this.ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = this.freq(midi);
    const o2 = this.ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.value = this.freq(midi) * 2.01;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 1.6);
    const g2 = this.ctx.createGain();
    g2.gain.value = 0.25;
    o.connect(g);
    o2.connect(g2).connect(g);
    g.connect(this.out);
    o.start(t);
    o2.start(t);
    o.stop(t + 1.7);
    o2.stop(t + 1.7);
  }

  private pad(chord: number[], t: number, dur: number): void {
    for (const n of chord.slice(0, 3)) {
      const o = this.ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.value = this.freq(n);
      o.detune.value = (Math.random() - 0.5) * 8;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.03, t + dur * 0.35);
      g.gain.linearRampToValueAtTime(0.0, t + dur * 1.05);
      o.connect(g).connect(this.out);
      o.start(t);
      o.stop(t + dur * 1.1);
    }
  }
}
