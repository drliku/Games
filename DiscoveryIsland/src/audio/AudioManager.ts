import { CONFIG } from '../config';
import type { Surface } from '../core/EventBus';
import { loadSettings, saveSettings, type AudioSettings } from '../core/Settings';
import { MusicBox } from './MusicBox';

/**
 * WebAudio mixer: master → (music, sfx). Uses audio files from CONFIG when
 * they exist and load; otherwise falls back to small built-in synthesised
 * sounds, so the game is never silent because of a missing file and never
 * breaks because of one either.
 */
export class AudioManager {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private musicBus!: GainNode;
  private sfxBus!: GainNode;
  private buffers = new Map<string, AudioBuffer>();
  private music: MusicBox | null = null;
  private musicSource: AudioBufferSourceNode | null = null;
  settings: AudioSettings;

  constructor() {
    this.settings = loadSettings().audio;
  }

  /** Must be called from a user gesture (Play button). Safe to call repeatedly. */
  async start(): Promise<void> {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') await this.ctx.resume();
      return;
    }
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return; // no audio support: the game simply runs silent
    this.ctx = new Ctor();
    this.master = this.ctx.createGain();
    this.musicBus = this.ctx.createGain();
    this.sfxBus = this.ctx.createGain();
    this.musicBus.connect(this.master);
    this.sfxBus.connect(this.master);
    this.master.connect(this.ctx.destination);
    this.applyVolumes();

    await Promise.all(
      Object.entries(CONFIG.audio.files).map(async ([name, url]) => {
        if (!url) return;
        try {
          const res = await fetch(url);
          if (!res.ok) throw new Error(`${res.status}`);
          this.buffers.set(name, await this.ctx!.decodeAudioData(await res.arrayBuffer()));
        } catch (err) {
          console.warn(`[audio] "${url}" unavailable, using built-in sound.`, err);
        }
      }),
    );
    this.startMusic();
  }

  setVolume(kind: 'master' | 'music' | 'sfx', value: number): void {
    this.settings[kind] = Math.max(0, Math.min(1, value));
    this.applyVolumes();
    this.persist();
  }

  toggleMute(): boolean {
    this.settings.muted = !this.settings.muted;
    this.applyVolumes();
    this.persist();
    return this.settings.muted;
  }

  /** Silence everything (game hidden / closed). Scheduled music simply waits. */
  suspend(): void {
    if (this.ctx?.state === 'running') void this.ctx.suspend();
  }

  /** Undo suspend(); does nothing before the player has pressed Play. */
  resume(): void {
    if (this.ctx?.state === 'suspended') void this.ctx.resume();
  }

  /** Duck the music while paused. */
  setPaused(paused: boolean): void {
    if (!this.ctx) return;
    const target = paused ? 0.35 : 1;
    this.musicBus.gain.setTargetAtTime(this.settings.music * target, this.ctx.currentTime, 0.2);
  }

  footstep(surface: Surface, running: boolean): void {
    if (!this.ctx || this.settings.muted) return;
    const buf = this.buffers.get('footstep');
    if (buf) return this.playBuffer(buf, running ? 0.7 : 0.5, 0.9 + Math.random() * 0.2);

    // Synth: short filtered noise burst, tuned per surface.
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const tone = { grass: 900, dirt: 1300, stone: 2600, sand: 700 }[surface];
    const q = { grass: 0.7, dirt: 1.0, stone: 3.0, sand: 0.5 }[surface];
    const len = surface === 'stone' ? 0.05 : 0.09;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer();
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = tone * (0.85 + Math.random() * 0.3);
    filter.Q.value = q;
    const g = ctx.createGain();
    const vol = (running ? 0.32 : 0.22) * (surface === 'stone' ? 0.8 : 1);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    src.connect(filter).connect(g).connect(this.sfxBus);
    src.start(t, Math.random() * 0.5, len + 0.02);
  }

  /** Soft two-note chime. */
  chime(kind: 'open' | 'prompt' = 'open'): void {
    if (!this.ctx || this.settings.muted) return;
    const buf = this.buffers.get('interact');
    if (buf && kind === 'open') return this.playBuffer(buf, 0.8);
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const notes = kind === 'open' ? [880, 1318.5] : [1046.5];
    notes.forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      const g = ctx.createGain();
      const start = t + i * 0.09;
      const peak = kind === 'open' ? 0.16 : 0.06;
      g.gain.setValueAtTime(0, start);
      g.gain.linearRampToValueAtTime(peak, start + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.7);
      o.connect(g).connect(this.sfxBus);
      o.start(start);
      o.stop(start + 0.75);
    });
  }

  /** Springy take-off "boing": a quick upward pitch sweep. */
  jump(): void {
    if (!this.ctx || this.settings.muted) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(330, t);
    o.frequency.exponentialRampToValueAtTime(760, t + 0.14);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.1, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    o.connect(g).connect(this.sfxBus);
    o.start(t);
    o.stop(t + 0.22);
  }

  /** Soft thud on landing; `strength` 0–1 scales with the fall. */
  land(strength: number): void {
    if (!this.ctx || this.settings.muted) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 500;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.18 + strength * 0.25, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    src.connect(filter).connect(g).connect(this.sfxBus);
    src.start(t, Math.random() * 0.5, 0.18);
  }

  /** UI click blip. */
  click(): void {
    if (!this.ctx || this.settings.muted) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(660, t);
    o.frequency.exponentialRampToValueAtTime(990, t + 0.06);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.08, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    o.connect(g).connect(this.sfxBus);
    o.start(t);
    o.stop(t + 0.13);
  }

  dispose(): void {
    this.music?.stop();
    this.musicSource?.stop();
    void this.ctx?.close();
    this.ctx = null;
  }

  // ---------------------------------------------------------------------------

  private startMusic(): void {
    if (!this.ctx) return;
    const buf = this.buffers.get('music');
    if (buf) {
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(this.musicBus);
      src.start();
      this.musicSource = src;
    } else {
      this.music = new MusicBox(this.ctx, this.musicBus);
      this.music.start();
    }
  }

  private playBuffer(buf: AudioBuffer, volume: number, rate = 1): void {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const g = ctx.createGain();
    g.gain.value = volume;
    src.connect(g).connect(this.sfxBus);
    src.start();
  }

  private noise: AudioBuffer | null = null;
  private noiseBuffer(): AudioBuffer {
    if (this.noise) return this.noise;
    const ctx = this.ctx!;
    const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    return (this.noise = buf);
  }

  private applyVolumes(): void {
    if (!this.ctx) return;
    const s = this.settings;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(s.muted ? 0 : s.master, t, 0.05);
    this.musicBus.gain.setTargetAtTime(s.music, t, 0.05);
    this.sfxBus.gain.setTargetAtTime(s.sfx, t, 0.05);
  }

  private persist(): void {
    const all = loadSettings();
    all.audio = this.settings;
    saveSettings(all);
  }
}
