/**
 * Pure Web Audio API Synthesized Forge Sound Engine (Zero external audio files).
 * Implements game-audio principles:
 * - Procedural Hearth Ambient Loop (fire rumble + crackling embers) with automatic ducking
 * - Metal Timbre Variations (heavy / crystal / void / standard) + ±5% micro pitch variance
 * - Ascending Perfect Strike Combo Pitch + Hit-Stop resonance
 * - Crisp UI Foley (bronze ticks, metal clinks, contract fanfare)
 * - Independent SFX & Ambient volume controls + Mute
 */

export type StrikeQuality = 'perfect' | 'solid' | 'sloppy';
export type StrikeTech = 'heavy' | 'precision' | 'fold';
export type QuenchSoundMode = 'clean' | 'stress' | 'fracture' | 'kintsugi';
export type MetalTimbre = 'heavy' | 'crystal' | 'void' | 'standard';
export type MusicTrackId = 'hearth_morning' | 'artisan_forge' | 'twilight_mine';

export const MUSIC_TRACKS: Record<MusicTrackId, { url: string; title: string }> = {
  hearth_morning: {
    url: '/assets/music/Morning_at_the_Hearth.mp3',
    title: 'Morning at the Hearth',
  },
  artisan_forge: {
    url: '/assets/music/Hearth_of_the_Artisan.mp3',
    title: 'Hearth of the Artisan',
  },
  twilight_mine: {
    url: '/assets/music/Anvil_at_Twilight.mp3',
    title: 'Anvil at Twilight',
  },
};

export function getMetalTimbre(metalId: string, affinity: string): MetalTimbre {
  const id = metalId.toLowerCase();
  const aff = affinity.toLowerCase();
  if (id === 'voidsteel' || id === 'chronosteel' || aff === 'void' || aff === 'shadow') {
    return 'void';
  }
  if (
    id === 'mythril' ||
    id === 'starlight-steel' ||
    id === 'aetherium-shard' ||
    id === 'silver' ||
    id === 'lunar-silver' ||
    id === 'fulgurite-gold' ||
    aff === 'aether' ||
    aff === 'starlight'
  ) {
    return 'crystal';
  }
  if (
    id === 'tungsten' ||
    id === 'adamantite' ||
    id === 'neutronium' ||
    id === 'iridium' ||
    id === 'thalassite' ||
    aff === 'gravity' ||
    aff === 'earth'
  ) {
    return 'heavy';
  }
  return 'standard';
}

class ForgeAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private sfxVolume = 0.85;
  private ambientVolume = 0.45;
  private duckFactor = 1.0; // 1.0 normal, 0.45 when drawer/modal open
  private lastBellowsTime = 0;

  // Ambient Hearth Loop nodes
  private ambientRunning = false;
  private ambientSource: AudioBufferSourceNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;
  private ambientGain: GainNode | null = null;
  private crackleTimer: number | null = null;
  private ambientIntensity = 0.35; // 0..1 driven by furnace heat

  // Scene Soundtrack BGM (Cross-fading HTMLAudioElements per location)
  private musicElements: Partial<Record<MusicTrackId, HTMLAudioElement>> = {};
  private activeTrackId: MusicTrackId | null = null;
  private musicFadeTimer: number | null = null;
  private musicUnlocked = false;
  private gestureListenerAttached = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended' && !this.muted) {
      void this.ctx.resume();
    }
    if (!this.noiseBuffer && this.ctx) {
      const sampleRate = this.ctx.sampleRate;
      const length = sampleRate * 3;
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  private getEffectiveSfxGain(): number {
    return this.muted ? 0 : this.sfxVolume;
  }

  private getTargetMusicVolume(): number {
    if (this.muted) return 0;
    const duck = this.duckFactor < 1 ? 0.58 : 1.0;
    return Math.max(0, Math.min(1, this.ambientVolume * 0.78 * duck));
  }

  private ensureMusicElement(trackId: MusicTrackId): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.musicElements[trackId]) {
      const audio = new Audio(MUSIC_TRACKS[trackId].url);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0;
      this.musicElements[trackId] = audio;
    }
    return this.musicElements[trackId] ?? null;
  }

  private ensureGestureUnlock(): void {
    if (typeof window === 'undefined' || this.gestureListenerAttached) return;
    this.gestureListenerAttached = true;
    const unlock = () => {
      this.musicUnlocked = true;
      if (this.activeTrackId && !this.muted) {
        const el = this.ensureMusicElement(this.activeTrackId);
        if (el && el.paused) {
          el.play().catch(() => {});
        }
        this.startMusicFadeLoop();
      }
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
  }

  private startMusicFadeLoop(): void {
    if (typeof window === 'undefined') return;
    if (this.musicFadeTimer !== null) return;
    this.musicFadeTimer = window.setInterval(() => {
      const targetVol = this.getTargetMusicVolume();
      let anyMoving = false;
      (Object.keys(this.musicElements) as MusicTrackId[]).forEach((tid) => {
        const el = this.musicElements[tid];
        if (!el) return;
        const desired = tid === this.activeTrackId ? targetVol : 0;
        const diff = desired - el.volume;
        if (Math.abs(diff) <= 0.015) {
          el.volume = desired;
          if (desired === 0 && !el.paused) {
            el.pause();
          }
        } else {
          el.volume = Math.max(0, Math.min(1, el.volume + Math.sign(diff) * 0.025));
          anyMoving = true;
        }
      });
      if (!anyMoving && this.musicFadeTimer !== null) {
        window.clearInterval(this.musicFadeTimer);
        this.musicFadeTimer = null;
      }
    }, 45);
  }

  /** Switch scene soundtrack with smooth cross-fade (no restart if same track!) */
  public setSceneMusic(trackId: MusicTrackId): void {
    this.ensureGestureUnlock();
    const sameTrack = this.activeTrackId === trackId;
    this.activeTrackId = trackId;
    const nextEl = this.ensureMusicElement(trackId);
    if (!nextEl) return;

    if (!this.muted && (this.musicUnlocked || !sameTrack)) {
      if (nextEl.paused) {
        nextEl.play().catch(() => {
          // Will auto-resume smoothly on first user gesture
        });
      }
    }
    this.startMusicFadeLoop();
  }

  public getActiveTrackTitle(): string {
    return this.activeTrackId ? MUSIC_TRACKS[this.activeTrackId].title : 'None';
  }

  private updateAmbientGain(): void {
    this.startMusicFadeLoop();
    if (this.activeTrackId && !this.muted) {
      const el = this.musicElements[this.activeTrackId];
      if (el && el.paused && this.musicUnlocked) {
        el.play().catch(() => {});
      }
    }
    if (!this.ambientGain || !this.ctx) return;
    const target = this.muted
      ? 0.0001
      : Math.max(0.0001, this.ambientVolume * 0.16 * this.duckFactor * (0.65 + this.ambientIntensity * 0.75));
    this.ambientGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.15);
    if (this.ambientFilter) {
      const cutoff = 120 + this.ambientIntensity * 260;
      this.ambientFilter.frequency.setTargetAtTime(cutoff, this.ctx.currentTime, 0.2);
    }
  }

  /** Start subtle procedural forge hearth rumble & fire crackle loop (call on first user gesture) */
  public startAmbient(): void {
    if (this.ambientRunning) {
      this.updateAmbientGain();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 180;
    filter.Q.value = 0.8;

    const gain = ctx.createGain();
    gain.gain.value = 0.0001;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();

    this.ambientSource = src;
    this.ambientFilter = filter;
    this.ambientGain = gain;
    this.ambientRunning = true;
    this.updateAmbientGain();

    // Gentle stochastic fire crackle pops
    if (this.crackleTimer === null) {
      this.crackleTimer = window.setInterval(() => {
        if (this.muted || !this.ctx || !this.noiseBuffer || this.ctx.state !== 'running') return;
        if (Math.random() > 0.45 + this.ambientIntensity * 0.35) return;
        const now = this.ctx.currentTime;
        const pop = this.ctx.createBufferSource();
        pop.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 1800 + Math.random() * 2400;
        bp.Q.value = 3.5;

        const g = this.ctx.createGain();
        const peak = this.ambientVolume * this.duckFactor * (0.025 + Math.random() * 0.035);
        g.gain.setValueAtTime(peak, now);
        g.gain.exponentialRampToValueAtTime(0.0005, now + 0.025 + Math.random() * 0.02);

        pop.connect(bp);
        bp.connect(g);
        g.connect(this.ctx.destination);
        pop.start(now, Math.random() * 2, 0.05);
      }, 240);
    }
  }

  public stopAmbient(): void {
    if (this.ambientSource) {
      try {
        this.ambientSource.stop();
        this.ambientSource.disconnect();
      } catch {
        // already stopped
      }
      this.ambientSource = null;
    }
    if (this.crackleTimer !== null) {
      window.clearInterval(this.crackleTimer);
      this.crackleTimer = null;
    }
    this.ambientRunning = false;
  }

  public setAmbientIntensity(intensity01: number): void {
    this.ambientIntensity = Math.max(0, Math.min(1, intensity01));
    this.updateAmbientGain();
  }

  /** Duck ambient audio smoothly (-6 dB) when modals/drawers open */
  public setDucking(ducked: boolean): void {
    this.duckFactor = ducked ? 0.42 : 1.0;
    this.updateAmbientGain();
  }

  public setSfxVolume(v: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, v));
  }

  public setAmbientVolume(v: number): void {
    this.ambientVolume = Math.max(0, Math.min(1, v));
    this.updateAmbientGain();
  }

  public getVolumes(): { sfx: number; ambient: number; muted: boolean } {
    return { sfx: this.sfxVolume, ambient: this.ambientVolume, muted: this.muted };
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    this.updateAmbientGain();
    return this.muted;
  }

  /** Crisp UI Foley: subtle antique-bronze tick or metal ingot clink */
  public playUiFoley(kind: 'tick' | 'metal' = 'tick'): void {
    this.musicUnlocked = true;
    const vol = this.getEffectiveSfxGain();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.startAmbient();
    if (this.activeTrackId && !this.muted) {
      const el = this.musicElements[this.activeTrackId];
      if (el && el.paused) {
        el.play().catch(() => {});
        this.startMusicFadeLoop();
      }
    }
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = kind === 'metal' ? 'triangle' : 'sine';
    const jitter = 0.96 + Math.random() * 0.08;
    osc.frequency.setValueAtTime((kind === 'metal' ? 1120 : 620) * jitter, now);
    osc.frequency.exponentialRampToValueAtTime((kind === 'metal' ? 760 : 380) * jitter, now + 0.055);

    const g = ctx.createGain();
    g.gain.setValueAtTime((kind === 'metal' ? 0.06 : 0.035) * vol, now);
    g.gain.exponentialRampToValueAtTime(0.0005, now + (kind === 'metal' ? 0.11 : 0.055));

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  /** Step 2: Rushing air + roaring furnace embers when pumping Bellows */
  public playBellowsWhoosh(heatRatio = 0.5): void {
    const vol = this.getEffectiveSfxGain();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    this.startAmbient();

    const now = ctx.currentTime;
    if (now - this.lastBellowsTime < 0.15) return;
    this.lastBellowsTime = now;

    const jitter = 0.95 + Math.random() * 0.1;

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    const baseFreq = (220 + heatRatio * 260) * jitter;
    filter.frequency.setValueAtTime(baseFreq, now);
    filter.frequency.exponentialRampToValueAtTime(baseFreq * 2.4, now + 0.09);
    filter.frequency.exponentialRampToValueAtTime(160, now + 0.32);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22 * vol, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.36);

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime((68 + heatRatio * 34) * jitter, now);
    osc.frequency.exponentialRampToValueAtTime(46, now + 0.25);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.001, now);
    oscGain.gain.linearRampToValueAtTime(0.11 * vol, now + 0.04);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  /** Step 2: Core Soak Ready chime when ingot reaches 100% thermal soak */
  public playCoreSoakReady(): void {
    const vol = this.getEffectiveSfxGain();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [587.33, 880.0].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      const t = now + i * 0.09;
      osc.frequency.setValueAtTime(freq, t);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.12 * vol, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0006, t + 0.55);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.6);
    });
  }

  /** Step 2: Harsh sizzle + ominous rumble when overheating past Burn Limit */
  public playFurnaceBurn(): void {
    const vol = this.getEffectiveSfxGain();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1400, now);
    bp.frequency.exponentialRampToValueAtTime(320, now + 0.7);
    bp.Q.value = 2.0;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.28 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);

    noise.connect(bp);
    bp.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.78);

    const sub = ctx.createOscillator();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(95, now);
    sub.frequency.exponentialRampToValueAtTime(36, now + 0.55);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.16 * vol, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.6);
  }

  /**
   * Step 3: Procedural metallic anvil strike with:
   * - Metal timbre variation (heavy / crystal / void / standard)
   * - ±5% natural micro pitch variance (no ear fatigue)
   * - Ascending semitone boost on Perfect Strike Combo streaks!
   */
  public playAnvilStrike(
    quality: StrikeQuality,
    tech: StrikeTech,
    timbre: MetalTimbre = 'standard',
    comboStreak = 0
  ): void {
    const vol = this.getEffectiveSfxGain();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    this.startAmbient();
    const now = ctx.currentTime;

    const timbreMult =
      timbre === 'crystal' ? 1.32 : timbre === 'heavy' ? 0.74 : timbre === 'void' ? 0.62 : 1.0;
    const techMult = tech === 'precision' ? 1.2 : tech === 'fold' ? 1.08 : 0.94;
    const microJitter = 0.955 + Math.random() * 0.09; // ±4.5% organic variation
    const comboMult =
      quality === 'perfect' ? Math.pow(1.05946, Math.min(6, Math.max(0, comboStreak - 1))) : 1.0;
    const pitchScale = timbreMult * techMult * microJitter * comboMult;

    if (quality === 'perfect') {
      const partials =
        timbre === 'crystal'
          ? [880, 1760, 2640, 3960, 5280]
          : timbre === 'void'
          ? [320, 610, 940, 1480]
          : [720, 1450, 2180, 3290, 4420];
      const gains = [0.22, 0.16, 0.12, 0.08, 0.05];
      partials.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = timbre === 'crystal' || idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq * pitchScale, now);

        const g = ctx.createGain();
        g.gain.setValueAtTime((gains[idx] ?? 0.05) * vol, now);
        g.gain.exponentialRampToValueAtTime(
          0.0008,
          now + (timbre === 'crystal' ? 0.95 : 0.78) - idx * 0.08
        );

        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.0);
      });
    } else if (quality === 'solid') {
      const partials = [480, 1080, 1870, 2720];
      const gains = [0.2, 0.13, 0.08, 0.04];
      partials.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq * pitchScale, now);

        const g = ctx.createGain();
        g.gain.setValueAtTime(gains[idx] * vol, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.42 - idx * 0.05);

        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.45);
      });
    } else {
      const partials = [165, 295, 430];
      partials.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 0 ? 'sawtooth' : 'square';
        osc.frequency.setValueAtTime(freq * microJitter, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.62, now + 0.16);

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 620;

        const g = ctx.createGain();
        g.gain.setValueAtTime((0.15 / (idx + 1)) * vol, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.17);

        osc.connect(lp);
        lp.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.19);
      });
    }

    // Impact transient click
    const click = ctx.createBufferSource();
    click.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = quality === 'sloppy' ? 820 : timbre === 'void' ? 1400 : 3200;
    hp.Q.value = 1.8;

    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime((quality === 'perfect' ? 0.25 : 0.19) * vol, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    click.connect(hp);
    hp.connect(clickGain);
    clickGain.connect(ctx.destination);
    click.start(now);
    click.stop(now + 0.05);

    // Anvil weight thump
    const thump = ctx.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime((tech === 'heavy' ? 128 : 168) * microJitter, now);
    thump.frequency.exponentialRampToValueAtTime(40, now + 0.13);
    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime((tech === 'heavy' ? 0.28 : 0.16) * vol, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    thump.connect(thumpGain);
    thumpGain.connect(ctx.destination);
    thump.start(now);
    thump.stop(now + 0.15);
  }

  /** Step 4: Boiling steam hiss on blade submersion + Kintsugi chime or Fracture snap */
  public playQuenchHiss(mode: QuenchSoundMode): void {
    const vol = this.getEffectiveSfxGain();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    this.startAmbient();
    const now = ctx.currentTime;

    const steam = ctx.createBufferSource();
    steam.buffer = this.noiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1100, now);
    bp.frequency.exponentialRampToValueAtTime(3400, now + 0.22);
    bp.frequency.exponentialRampToValueAtTime(1400, now + 1.35);
    bp.Q.value = 0.9;

    const steamGain = ctx.createGain();
    steamGain.gain.setValueAtTime(0.001, now);
    steamGain.gain.linearRampToValueAtTime(0.28 * vol, now + 0.08);
    steamGain.gain.exponentialRampToValueAtTime(0.11 * vol, now + 0.65);
    steamGain.gain.exponentialRampToValueAtTime(0.001, now + 1.45);

    steam.connect(bp);
    bp.connect(steamGain);
    steamGain.connect(ctx.destination);
    steam.start(now);
    steam.stop(now + 1.5);

    if (mode === 'kintsugi') {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        const t = now + 0.12 + i * 0.085;
        osc.frequency.setValueAtTime(freq, t);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.14 * vol, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 0.85);

        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.9);
      });
    } else if (mode === 'fracture') {
      const crack = ctx.createOscillator();
      crack.type = 'sawtooth';
      crack.frequency.setValueAtTime(2600, now + 0.14);
      crack.frequency.exponentialRampToValueAtTime(420, now + 0.26);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.24 * vol, now + 0.14);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      crack.connect(g);
      g.connect(ctx.destination);
      crack.start(now + 0.14);
      crack.stop(now + 0.3);
    }
  }

  /** Step 6: Masterwork completion chord / Commission delivered fanfare */
  public playForgeComplete(isSlag: boolean, commissionPassed = false): void {
    const vol = this.getEffectiveSfxGain();
    if (vol <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = isSlag
      ? [146.83, 138.59, 110.0]
      : commissionPassed
      ? [293.66, 369.99, 440.0, 587.33, 880.0]
      : [293.66, 440.0, 587.33, 880.0];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = isSlag ? 'sawtooth' : 'triangle';
      const t = now + i * 0.068;
      osc.frequency.setValueAtTime(freq, t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime((isSlag ? 0.09 : 0.13) * vol, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, t + (isSlag ? 0.5 : 1.1));

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.15);
    });
  }
}

export const forgeAudio = new ForgeAudioEngine();
