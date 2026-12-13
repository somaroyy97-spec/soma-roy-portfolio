import {
  AUDIO_STORAGE_KEY,
  DEFAULT_AUDIO_PREFERENCES,
  EFFECT_BUS_MAP,
  EFFECT_COOLDOWN_MS,
  FOLIAGE_MIX_SCALAR,
  LOADING_CUE_ASSET,
  SECTION_AMBIENCE_PROFILES,
  SECTION_MUSIC_PROFILES,
  STEM_ASSETS,
  WIND_MIX_SCALAR,
  canPlayEffect,
  clampVolume,
  isCooldownSatisfied,
  parseStoredAudioPreferences,
  serializeAudioPreferences,
  type AudioChannelKey,
  type AudioPreferences,
  type AudioVolumeKey,
  type SoundEffectId,
  type StemKey,
} from './audioConfig';
import type { SectionId } from './navigation';

interface AmbientNodes {
  windSource: AudioBufferSourceNode;
  windFilter: BiquadFilterNode;
  windGain: GainNode;
  foliageSource: AudioBufferSourceNode;
  foliageFilter: BiquadFilterNode;
  foliageGain: GainNode;
}

interface StemNodeGroup {
  source: AudioBufferSourceNode;
  gain: GainNode;
}

export interface AudioDiagnostics {
  supported: boolean;
  enabled: boolean;
  contextState: AudioContextState | 'uninitialized';
  stemsLoaded: boolean;
  stemsPlaying: boolean;
  currentSection: SectionId;
  themeLabel: string;
  stemGains: Record<StemKey, number>;
  windGain: number;
  rmsEnergy: number;
}

const MAX_CONCURRENT_VOICES = 8;
const SECTION_DEBOUNCE_MS = 320;
const D_HIRAJOSHI_HZ = [293.66, 329.63, 349.23, 440.0, 466.16, 587.33]; // D4, E4, F4, A4, Bb4, D5

/**
 * Production-grade singleton Web Audio API adaptive soundtrack & cinematic SFX engine.
 * - Lazy-loads 4 synchronized 78 BPM Japanese orchestral stems (98.46s seamless loop)
 *   only after explicit user opt-in (zero initial-load overhead)
 * - Smoothly crossfades musical arrangements across sections (2.4–3.5s) without ever
 *   restarting playback or overlapping incompatible melodies
 * - Keeps atmospheric wind strictly subtle (~3–5% of overall mix)
 * - Protective DynamicsCompressor + live AnalyserNode for real-time audio visualizer
 * - Clean visibility/pagehide fading, debounced scroll transitions, mobile Safari/Chrome safe
 */
class CinematicAudioManager {
  private ctx: AudioContext | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private analyser: AnalyserNode | null = null;
  private masterGain: GainNode | null = null;
  private musicBusGain: GainNode | null = null;
  private ambienceBusGain: GainNode | null = null;
  private uiBusGain: GainNode | null = null;
  private cinematicBusGain: GainNode | null = null;

  private ambientNodes: AmbientNodes | null = null;
  private stemBuffers: Partial<Record<StemKey, AudioBuffer>> = {};
  private stemNodes: Partial<Record<StemKey, StemNodeGroup>> = {};
  private loadingCueBuffer: AudioBuffer | null = null;
  private loadingCueSource: AudioBufferSourceNode | null = null;
  private stemsLoadingPromise: Promise<boolean> | null = null;
  private stemsStarted = false;

  private bufferCache = new Map<string, AudioBuffer>();
  private lastPlayed = new Map<SoundEffectId, number>();
  private activeVoices = 0;
  private kotoStepIndex = 0;
  private analyserData: Uint8Array<ArrayBuffer> | null = null;

  private prefs: AudioPreferences = { ...DEFAULT_AUDIO_PREFERENCES };
  private currentSection: SectionId = 'home';
  private pendingSectionTimer: number | null = null;
  private bellTimer: number | null = null;
  private listeners = new Set<(prefs: AudioPreferences) => void>();
  private lifecycleBound = false;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const stored = window.localStorage.getItem(AUDIO_STORAGE_KEY);
        this.prefs = parseStoredAudioPreferences(stored);
      } catch {
        this.prefs = { ...DEFAULT_AUDIO_PREFERENCES };
      }
      this.bindLifecycleHandlers();
      (window as unknown as { __SOMA_AUDIO_DIAG__?: () => AudioDiagnostics }).__SOMA_AUDIO_DIAG__ =
        () => this.getDiagnostics();
    }
  }

  public isSupported(): boolean {
    if (typeof window === 'undefined') return false;
    return Boolean(
      window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext,
    );
  }

  public getPreferences(): AudioPreferences {
    return { ...this.prefs };
  }

  public getCurrentSection(): SectionId {
    return this.currentSection;
  }

  public getThemeLabel(): string {
    return SECTION_MUSIC_PROFILES[this.currentSection].themeLabel;
  }

  public subscribe(listener: (prefs: AudioPreferences) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const snapshot = this.getPreferences();
    this.listeners.forEach((fn) => fn(snapshot));
  }

  private persist(): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(AUDIO_STORAGE_KEY, serializeAudioPreferences(this.prefs));
    } catch {
      // ignore storage failures in private browsing or restricted iframes
    }
  }

  private bindLifecycleHandlers(): void {
    if (this.lifecycleBound || typeof document === 'undefined') return;
    this.lifecycleBound = true;

    const fadeAndSuspend = () => {
      if (!this.ctx || !this.masterGain) return;
      this.stopBellScheduler();
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.08);
      window.setTimeout(() => {
        if ((document.hidden || !this.prefs.enabled) && this.ctx && this.ctx.state === 'running') {
          this.ctx.suspend().catch(() => {});
        }
      }, 280);
    };

    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) {
        fadeAndSuspend();
      } else if (this.prefs.enabled) {
        this.ctx
          .resume()
          .then(() => {
            this.syncGains(0.55);
            this.scheduleOccasionalBell();
          })
          .catch(() => {});
      }
    });

    window.addEventListener('pagehide', fadeAndSuspend);
  }

  private ensureContext(): AudioContext | null {
    if (!this.isSupported()) return null;
    if (this.ctx) return this.ctx;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    try {
      const ctx = new AudioCtx();
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 4.5;
      compressor.attack.value = 0.008;
      compressor.release.value = 0.2;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.78;
      this.analyserData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.0001;

      const musicBusGain = ctx.createGain();
      musicBusGain.gain.value = this.prefs.musicEnabled ? Math.max(0.0001, this.prefs.musicVolume) : 0.0001;

      const ambienceBusGain = ctx.createGain();
      ambienceBusGain.gain.value = this.prefs.ambientEnabled
        ? Math.max(0.0001, this.prefs.ambienceVolume)
        : 0.0001;

      const uiBusGain = ctx.createGain();
      uiBusGain.gain.value = this.prefs.uiEnabled ? Math.max(0.0001, this.prefs.sfxVolume) : 0.0001;

      const cinematicBusGain = ctx.createGain();
      cinematicBusGain.gain.value = this.prefs.cinematicEnabled
        ? Math.max(0.0001, this.prefs.cinematicVolume)
        : 0.0001;

      musicBusGain.connect(masterGain);
      ambienceBusGain.connect(masterGain);
      uiBusGain.connect(masterGain);
      cinematicBusGain.connect(masterGain);

      masterGain.connect(compressor);
      compressor.connect(analyser);
      analyser.connect(ctx.destination);

      this.ctx = ctx;
      this.compressor = compressor;
      this.analyser = analyser;
      this.masterGain = masterGain;
      this.musicBusGain = musicBusGain;
      this.ambienceBusGain = ambienceBusGain;
      this.uiBusGain = uiBusGain;
      this.cinematicBusGain = cinematicBusGain;

      return ctx;
    } catch {
      return null;
    }
  }

  /**
   * Lazy-loads and decodes all 4 synchronized soundtrack stems once, then starts them
   * sample-accurately locked to the exact same start timestamp.
   */
  private async ensureSoundtrackStems(ctx: AudioContext): Promise<boolean> {
    if (this.stemsStarted) return true;
    if (this.stemsLoadingPromise) return this.stemsLoadingPromise;

    this.stemsLoadingPromise = (async () => {
      try {
        const stemKeys: StemKey[] = ['melody', 'strings', 'taiko', 'electronic'];
        const results = await Promise.all(
          stemKeys.map(async (key) => {
            if (this.stemBuffers[key]) return [key, this.stemBuffers[key]] as const;
            const res = await fetch(STEM_ASSETS[key]);
            if (!res.ok) throw new Error(`Failed to fetch ${STEM_ASSETS[key]}`);
            const arrayBuf = await res.arrayBuffer();
            const audioBuf = await ctx.decodeAudioData(arrayBuf.slice(0));
            this.stemBuffers[key] = audioBuf;
            return [key, audioBuf] as const;
          }),
        );

        if (!this.ctx || !this.musicBusGain || this.stemsStarted) {
          return this.stemsStarted;
        }

        const startAt = this.ctx.currentTime + 0.08;
        const mix = SECTION_MUSIC_PROFILES[this.currentSection];

        for (const [key, audioBuf] of results) {
          if (!audioBuf) continue;
          const source = this.ctx.createBufferSource();
          source.buffer = audioBuf;
          source.loop = true;

          const gain = this.ctx.createGain();
          // Start silent then smoothly bloom in over 1.8s
          gain.gain.setValueAtTime(0.0001, startAt);
          gain.gain.setTargetAtTime(Math.max(0.0001, mix[key]), startAt, 0.58);

          source.connect(gain);
          gain.connect(this.musicBusGain);
          source.start(startAt);

          this.stemNodes[key] = { source, gain };
        }

        this.stemsStarted = true;
        return true;
      } catch {
        this.stemsLoadingPromise = null;
        return false;
      }
    })();

    return this.stemsLoadingPromise;
  }

  /**
   * Plays the dedicated Loading Intro Cue (deep temple bell + rising Shakuhachi bamboo flute)
   * when sound is already enabled during the loading sequence.
   */
  public async playLoadingCue(): Promise<void> {
    if (!this.prefs.enabled || !this.prefs.musicEnabled || !this.ctx || !this.musicBusGain) return;
    if (this.ctx.state !== 'running') return;

    try {
      if (!this.loadingCueBuffer) {
        const res = await fetch(LOADING_CUE_ASSET);
        if (!res.ok) return;
        const arr = await res.arrayBuffer();
        this.loadingCueBuffer = await this.ctx.decodeAudioData(arr.slice(0));
      }
      if (!this.ctx || !this.musicBusGain || !this.loadingCueBuffer) return;

      if (this.loadingCueSource) {
        try {
          this.loadingCueSource.stop();
        } catch {
          // ignore
        }
      }

      const src = this.ctx.createBufferSource();
      src.buffer = this.loadingCueBuffer;
      const cueGain = this.ctx.createGain();
      const now = this.ctx.currentTime;
      cueGain.gain.setValueAtTime(0.0001, now);
      cueGain.gain.linearRampToValueAtTime(0.92, now + 0.12);
      cueGain.gain.setTargetAtTime(0.0001, now + 7.2, 0.85);

      src.connect(cueGain);
      cueGain.connect(this.musicBusGain);
      src.start(now);
      this.loadingCueSource = src;
    } catch {
      // Never block loading if cue fails
    }
  }

  /**
   * Generates seamless loopable pink-noise buffer (cached in memory for zero re-allocation).
   */
  private getNoiseBuffer(ctx: AudioContext, key: string, seconds: number, warmth: number): AudioBuffer {
    const cached = this.bufferCache.get(key);
    if (cached) return cached;

    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * seconds);
    const buffer = ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch += 1) {
      const data = buffer.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.055;
        b6 = white * 0.115926;

        const fadeSamples = Math.floor(sampleRate * 0.35);
        let env = 1;
        if (i < fadeSamples) env = i / fadeSamples;
        else if (i > length - fadeSamples) env = (length - i) / fadeSamples;

        data[i] = pink * warmth * env;
      }
    }

    this.bufferCache.set(key, buffer);
    return buffer;
  }

  /**
   * Ultra-subtle supporting mountain wind & foliage texture (~3–5% of overall mix).
   */
  private ensureAmbientBed(ctx: AudioContext): void {
    if (this.ambientNodes || !this.ambienceBusGain) return;

    const profile = SECTION_AMBIENCE_PROFILES[this.currentSection];

    const windBuf = this.getNoiseBuffer(ctx, 'wind-pink', 6, 1.0);
    const windSource = ctx.createBufferSource();
    windSource.buffer = windBuf;
    windSource.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.value = profile.windCutoffHz;
    windFilter.Q.value = 0.85;

    const windGain = ctx.createGain();
    windGain.gain.value = profile.wind * WIND_MIX_SCALAR;

    windSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(this.ambienceBusGain);

    const foliageBuf = this.getNoiseBuffer(ctx, 'foliage-rustle', 5, 0.72);
    const foliageSource = ctx.createBufferSource();
    foliageSource.buffer = foliageBuf;
    foliageSource.loop = true;

    const foliageFilter = ctx.createBiquadFilter();
    foliageFilter.type = 'bandpass';
    foliageFilter.frequency.value = 1850;
    foliageFilter.Q.value = 1.6;

    const foliageGain = ctx.createGain();
    foliageGain.gain.value = profile.foliage * FOLIAGE_MIX_SCALAR;

    foliageSource.connect(foliageFilter);
    foliageFilter.connect(foliageGain);
    foliageGain.connect(this.ambienceBusGain);

    windSource.start();
    foliageSource.start();

    this.ambientNodes = {
      windSource,
      windFilter,
      windGain,
      foliageSource,
      foliageFilter,
      foliageGain,
    };
  }

  private scheduleOccasionalBell(): void {
    this.stopBellScheduler();
    if (!this.prefs.enabled || !this.prefs.ambientEnabled || typeof window === 'undefined') return;

    const delayMs = 22000 + Math.random() * 18000;
    this.bellTimer = window.setTimeout(() => {
      if (this.prefs.enabled && this.prefs.ambientEnabled && !document.hidden) {
        const profile = SECTION_AMBIENCE_PROFILES[this.currentSection];
        if (Math.random() <= profile.bellChance) {
          this.play('bellResonance');
        }
      }
      this.scheduleOccasionalBell();
    }, delayMs);
  }

  private stopBellScheduler(): void {
    if (this.bellTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.bellTimer);
      this.bellTimer = null;
    }
  }

  public async setEnabled(enable: boolean): Promise<void> {
    if (enable) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      if (ctx.state === 'suspended') {
        try {
          await ctx.resume();
        } catch {
          return;
        }
      }
      this.prefs = { ...this.prefs, enabled: true };
      this.ensureAmbientBed(ctx);
      this.syncGains(0.45);
      this.applySectionMix(this.currentSection);
      this.scheduleOccasionalBell();
      this.persist();
      this.emit();

      // Lazy-load & launch the 4 synchronized Japanese soundtrack stems
      void this.ensureSoundtrackStems(ctx);
      this.play('kotoPluck');
    } else {
      this.prefs = { ...this.prefs, enabled: false };
      this.stopBellScheduler();
      this.syncGains(0.28);
      this.persist();
      this.emit();
      if (this.ctx && this.ctx.state === 'running') {
        window.setTimeout(() => {
          if (!this.prefs.enabled && this.ctx && this.ctx.state === 'running') {
            this.ctx.suspend().catch(() => {});
          }
        }, 340);
      }
    }
  }

  public async toggleEnabled(): Promise<void> {
    await this.setEnabled(!this.prefs.enabled);
  }

  public setMasterVolume(volume: number): void {
    this.setVolume('masterVolume', volume);
  }

  public setVolume(key: AudioVolumeKey, volume: number): void {
    const clamped = clampVolume(volume);
    this.prefs = { ...this.prefs, [key]: clamped };
    this.syncGains(0.14);
    this.persist();
    this.emit();
  }

  public setChannel(channel: AudioChannelKey, value: boolean): void {
    this.prefs = { ...this.prefs, [channel]: value };
    this.syncGains(0.22);
    if (channel === 'ambientEnabled') {
      if (value && this.prefs.enabled) this.scheduleOccasionalBell();
      else this.stopBellScheduler();
    }
    this.persist();
    this.emit();
  }

  private syncGains(timeConstant: number): void {
    if (
      !this.ctx ||
      !this.masterGain ||
      !this.musicBusGain ||
      !this.ambienceBusGain ||
      !this.uiBusGain ||
      !this.cinematicBusGain
    ) {
      return;
    }

    const now = this.ctx.currentTime;
    const masterTarget = this.prefs.enabled ? Math.max(0.0001, this.prefs.masterVolume) : 0.0001;
    const musicTarget = this.prefs.musicEnabled ? Math.max(0.0001, this.prefs.musicVolume) : 0.0001;
    const ambTarget = this.prefs.ambientEnabled ? Math.max(0.0001, this.prefs.ambienceVolume) : 0.0001;
    const uiTarget = this.prefs.uiEnabled ? Math.max(0.0001, this.prefs.sfxVolume) : 0.0001;
    const cineTarget = this.prefs.cinematicEnabled
      ? Math.max(0.0001, this.prefs.cinematicVolume)
      : 0.0001;

    this.masterGain.gain.setTargetAtTime(masterTarget, now, timeConstant * 0.42);
    this.musicBusGain.gain.setTargetAtTime(musicTarget, now, timeConstant * 0.55);
    this.ambienceBusGain.gain.setTargetAtTime(ambTarget, now, timeConstant * 0.5);
    this.uiBusGain.gain.setTargetAtTime(uiTarget, now, timeConstant * 0.25);
    this.cinematicBusGain.gain.setTargetAtTime(cineTarget, now, timeConstant * 0.35);
  }

  /**
   * Debounces rapid scroll section changes, then smoothly crossfades the 4 musical stems
   * over 2.4–3.5s without ever restarting playback.
   */
  public setActiveSection(section: SectionId): void {
    if (section === this.currentSection) return;

    if (this.pendingSectionTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.pendingSectionTimer);
    }

    this.pendingSectionTimer = window.setTimeout(() => {
      this.pendingSectionTimer = null;
      if (section === this.currentSection) return;
      this.currentSection = section;
      this.applySectionMix(section);
      this.emit();

      // Notify VolumetricFogCanvas to gently swell atmosphere on section transition
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('soma:atmosphere-pulse', { detail: { section } }));
      }

      if (this.prefs.enabled && this.prefs.cinematicEnabled) {
        if (section === 'karate') {
          this.play('taikoResonance');
        } else if (section === 'contact') {
          this.play('bellResonance');
        }
      }
    }, SECTION_DEBOUNCE_MS);
  }

  private applySectionMix(section: SectionId): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const musicMix = SECTION_MUSIC_PROFILES[section];
    const ambProfile = SECTION_AMBIENCE_PROFILES[section];
    // Exponential timeConstant ≈ crossfadeSec / 3 gives smooth 2.4–3.5s 95% crossfade
    const tc = musicMix.crossfadeSec / 3.0;

    const keys: StemKey[] = ['melody', 'strings', 'taiko', 'electronic'];
    for (const key of keys) {
      const node = this.stemNodes[key];
      if (node) {
        node.gain.gain.setTargetAtTime(Math.max(0.0001, musicMix[key]), now, tc);
      }
    }

    if (this.ambientNodes) {
      this.ambientNodes.windGain.gain.setTargetAtTime(ambProfile.wind * WIND_MIX_SCALAR, now, tc);
      this.ambientNodes.windFilter.frequency.setTargetAtTime(ambProfile.windCutoffHz, now, tc);
      this.ambientNodes.foliageGain.gain.setTargetAtTime(
        ambProfile.foliage * FOLIAGE_MIX_SCALAR,
        now,
        tc,
      );
    }
  }

  /**
   * Reads real-time normalized frequency levels (0..1) from the Web Audio AnalyserNode
   * for driving the liquid-glass audio visualizer without React state thrashing.
   */
  public getVisualizerLevels(barCount = 4): number[] {
    if (!this.analyser || !this.analyserData || !this.prefs.enabled || this.ctx?.state !== 'running') {
      return Array.from({ length: barCount }, () => 0.15);
    }
    this.analyser.getByteFrequencyData(this.analyserData);
    const levels: number[] = [];
    const usableBins = Math.min(20, this.analyserData.length);
    const step = Math.max(1, Math.floor(usableBins / barCount));

    for (let i = 0; i < barCount; i += 1) {
      let sum = 0;
      for (let j = 0; j < step; j += 1) {
        sum += this.analyserData[Math.min(usableBins - 1, i * step + j)] || 0;
      }
      const norm = sum / (step * 255);
      // Scale gently so visualizer feels alive even at 25% master volume
      levels.push(Math.min(1, Math.max(0.18, norm * 2.4)));
    }
    return levels;
  }

  public getDiagnostics(): AudioDiagnostics {
    const stemGains: Record<StemKey, number> = {
      melody: this.stemNodes.melody?.gain.gain.value ?? 0,
      strings: this.stemNodes.strings?.gain.gain.value ?? 0,
      taiko: this.stemNodes.taiko?.gain.gain.value ?? 0,
      electronic: this.stemNodes.electronic?.gain.gain.value ?? 0,
    };

    let rmsEnergy = 0;
    if (this.analyser && this.analyserData && this.ctx?.state === 'running') {
      this.analyser.getByteTimeDomainData(this.analyserData);
      let sq = 0;
      for (let i = 0; i < this.analyserData.length; i += 1) {
        const v = (this.analyserData[i] - 128) / 128;
        sq += v * v;
      }
      rmsEnergy = Math.sqrt(sq / this.analyserData.length);
    }

    return {
      supported: this.isSupported(),
      enabled: this.prefs.enabled,
      contextState: this.ctx ? this.ctx.state : 'uninitialized',
      stemsLoaded: Object.keys(this.stemBuffers).length === 4,
      stemsPlaying: this.stemsStarted && this.ctx?.state === 'running',
      currentSection: this.currentSection,
      themeLabel: this.getThemeLabel(),
      stemGains,
      windGain: this.ambientNodes?.windGain.gain.value ?? 0,
      rmsEnergy,
    };
  }

  /**
   * Plays a refined acoustic UI or cinematic interaction cue with cooldown & voice cap.
   */
  public play(effect: SoundEffectId): void {
    if (!this.ctx || this.ctx.state !== 'running') return;
    if (!canPlayEffect(effect, this.prefs, this.activeVoices, MAX_CONCURRENT_VOICES)) return;

    const nowMs = performance.now();
    const cooldown = EFFECT_COOLDOWN_MS[effect] ?? 110;
    if (!isCooldownSatisfied(this.lastPlayed.get(effect), nowMs, cooldown)) return;
    this.lastPlayed.set(effect, nowMs);

    const bus = EFFECT_BUS_MAP[effect];
    const targetBus = bus === 'ui' ? this.uiBusGain : this.cinematicBusGain;
    if (!targetBus) return;

    this.synthesizeEffect(this.ctx, targetBus, effect);
  }

  private trackVoice(durationSec: number): void {
    this.activeVoices += 1;
    window.setTimeout(() => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
    }, Math.ceil(durationSec * 1000) + 40);
  }

  private playTone(
    ctx: AudioContext,
    dest: AudioNode,
    opts: {
      type?: OscillatorType;
      freqStart: number;
      freqEnd?: number;
      gain: number;
      attack?: number;
      duration: number;
      delay?: number;
    },
  ): void {
    const now = ctx.currentTime + (opts.delay ?? 0);
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = opts.type ?? 'sine';
    osc.frequency.setValueAtTime(opts.freqStart, now);
    if (opts.freqEnd && opts.freqEnd !== opts.freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.freqEnd), now + opts.duration);
    }

    const attack = opts.attack ?? 0.008;
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(opts.gain, now + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

    osc.connect(env);
    env.connect(dest);

    this.trackVoice(opts.duration + (opts.delay ?? 0));
    osc.start(now);
    osc.stop(now + opts.duration + 0.02);
  }

  private playFilteredBurst(
    ctx: AudioContext,
    dest: AudioNode,
    opts: { freq: number; freqEnd?: number; q: number; gain: number; duration: number; attack?: number },
  ): void {
    const now = ctx.currentTime;
    const buf = this.getNoiseBuffer(ctx, 'ui-burst', 0.6, 1.0);
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(opts.freq, now);
    if (opts.freqEnd) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(80, opts.freqEnd), now + opts.duration);
    }
    filter.Q.value = opts.q;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(opts.gain, now + (opts.attack ?? 0.014));
    env.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

    src.connect(filter);
    filter.connect(env);
    env.connect(dest);

    this.trackVoice(opts.duration);
    src.start(now);
    src.stop(now + opts.duration + 0.02);
  }

  /**
   * Subtle acoustic Japanese Koto pluck (D Hirajoshi pentatonic pitch + plucked string harmonics)
   */
  private playKotoPluck(ctx: AudioContext, dest: AudioNode, pitchHz: number, gain = 0.095): void {
    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(pitchHz * 6.5, now);
    filter.frequency.exponentialRampToValueAtTime(pitchHz * 1.4, now + 0.42);
    filter.connect(dest);

    // Fundamental + bright 2nd & 3rd string overtones with quick wood-body decay
    this.playTone(ctx, filter, {
      type: 'triangle',
      freqStart: pitchHz,
      gain,
      attack: 0.003,
      duration: 0.52,
    });
    this.playTone(ctx, filter, {
      type: 'sine',
      freqStart: pitchHz * 2,
      gain: gain * 0.48,
      attack: 0.002,
      duration: 0.28,
    });
    this.playFilteredBurst(ctx, filter, {
      freq: pitchHz * 3.2,
      q: 2.2,
      gain: gain * 0.35,
      duration: 0.035,
      attack: 0.002,
    });
  }

  private synthesizeEffect(ctx: AudioContext, dest: AudioNode, effect: SoundEffectId): void {
    switch (effect) {
      case 'navHover':
      case 'buttonHover':
      case 'socialHover':
        this.playFilteredBurst(ctx, dest, {
          freq: 1450,
          freqEnd: 1100,
          q: 2.4,
          gain: 0.028,
          duration: 0.055,
          attack: 0.008,
        });
        break;

      // Subtle Japanese Koto pluck on selected navigation actions
      case 'kotoPluck':
      case 'navSelect':
      case 'mobileNav': {
        const noteHz = D_HIRAJOSHI_HZ[this.kotoStepIndex % D_HIRAJOSHI_HZ.length];
        this.kotoStepIndex += 1;
        this.playKotoPluck(ctx, dest, noteHz, 0.09);
        break;
      }

      case 'buttonClick':
      case 'socialClick':
        this.playKotoPluck(ctx, dest, 440, 0.065);
        break;

      case 'navMagnify':
        this.playTone(ctx, dest, {
          type: 'sine',
          freqStart: 587.33,
          freqEnd: 659.25,
          gain: 0.035,
          attack: 0.012,
          duration: 0.14,
        });
        break;

      // Restrained Japanese washi paper-brush sound on project interactions
      case 'paperBrush':
      case 'projectCard':
        this.playFilteredBurst(ctx, dest, {
          freq: 920,
          freqEnd: 1680,
          q: 1.15,
          gain: 0.085,
          duration: 0.18,
          attack: 0.022,
        });
        break;

      // Sumi-e ink-brush sweep during vermilion sun reveal
      case 'inkBrush':
        this.playFilteredBurst(ctx, dest, {
          freq: 620,
          freqEnd: 1480,
          q: 0.9,
          gain: 0.12,
          duration: 0.42,
          attack: 0.045,
        });
        break;

      case 'menuOpen':
        this.playFilteredBurst(ctx, dest, { freq: 680, freqEnd: 1200, q: 1.1, gain: 0.1, duration: 0.24 });
        this.playKotoPluck(ctx, dest, 293.66, 0.065);
        break;

      case 'menuClose':
        this.playFilteredBurst(ctx, dest, { freq: 920, freqEnd: 480, q: 1.3, gain: 0.085, duration: 0.2 });
        break;

      case 'caseStudyOpen':
      case 'galleryOpen':
        this.playFilteredBurst(ctx, dest, { freq: 840, freqEnd: 1420, q: 1.1, gain: 0.09, duration: 0.22 });
        this.playKotoPluck(ctx, dest, 440, 0.085);
        window.setTimeout(() => {
          if (this.ctx && this.cinematicBusGain) {
            this.playKotoPluck(this.ctx, this.cinematicBusGain, 587.33, 0.075);
          }
        }, 70);
        break;

      case 'galleryClose':
        this.playFilteredBurst(ctx, dest, { freq: 1100, freqEnd: 560, q: 1.2, gain: 0.075, duration: 0.18 });
        break;

      case 'skillPop':
        this.playTone(ctx, dest, {
          type: 'sine',
          freqStart: 587.33,
          freqEnd: 880,
          gain: 0.055,
          attack: 0.004,
          duration: 0.085,
        });
        break;

      case 'sectionTransition':
        this.playFilteredBurst(ctx, dest, { freq: 480, freqEnd: 740, q: 0.85, gain: 0.055, duration: 0.34 });
        break;

      // Authentic inharmonic Bonsho temple bell resonance
      case 'storyChapter':
      case 'bellResonance': {
        const root = 293.66; // D4 temple bell
        this.playTone(ctx, dest, { type: 'sine', freqStart: root * 0.5, gain: 0.065, attack: 0.012, duration: 2.2 });
        this.playTone(ctx, dest, { type: 'sine', freqStart: root, gain: 0.085, attack: 0.008, duration: 1.9 });
        this.playTone(ctx, dest, { type: 'sine', freqStart: root * 2.0, gain: 0.04, attack: 0.008, duration: 1.3 });
        this.playTone(ctx, dest, { type: 'sine', freqStart: root * 2.756, gain: 0.025, attack: 0.006, duration: 0.95 });
        break;
      }

      // Soft deep O-Daiko Taiko accent (Karate Journey, loading heartbeat & achievements)
      case 'taikoResonance':
      case 'taikoHeartbeat':
      case 'achievement': {
        const isSoft = effect === 'taikoHeartbeat';
        this.playTone(ctx, dest, {
          type: 'sine',
          freqStart: isSoft ? 98 : 118,
          freqEnd: 48,
          gain: isSoft ? 0.16 : 0.24,
          attack: 0.006,
          duration: isSoft ? 0.48 : 0.62,
        });
        this.playFilteredBurst(ctx, dest, {
          freq: 220,
          q: 1.2,
          gain: isSoft ? 0.08 : 0.14,
          duration: 0.085,
        });
        break;
      }

      case 'loadingSwell':
      case 'sunIlluminate':
        this.playTone(ctx, dest, {
          type: 'sine',
          freqStart: 146.83,
          freqEnd: 220,
          gain: 0.08,
          attack: 0.2,
          duration: 1.15,
        });
        this.playTone(ctx, dest, {
          type: 'sine',
          freqStart: 440,
          gain: 0.045,
          attack: 0.08,
          duration: 1.35,
          delay: 0.08,
        });
        break;

      case 'emailCopy':
      case 'cvView':
      case 'cvDownload':
      case 'pwaInstall':
      case 'success':
        this.playKotoPluck(ctx, dest, 440, 0.075);
        window.setTimeout(() => {
          if (this.ctx && this.uiBusGain) {
            this.playKotoPluck(this.ctx, this.uiBusGain, 587.33, 0.075);
          }
        }, 85);
        break;

      case 'error':
        this.playTone(ctx, dest, {
          type: 'triangle',
          freqStart: 220,
          freqEnd: 164.81,
          gain: 0.09,
          attack: 0.006,
          duration: 0.22,
        });
        break;

      case 'terminalKey':
        this.playTone(ctx, dest, {
          type: 'triangle',
          freqStart: 780,
          freqEnd: 620,
          gain: 0.032,
          attack: 0.002,
          duration: 0.03,
        });
        break;

      case 'terminalExec':
        this.playKotoPluck(ctx, dest, 587.33, 0.06);
        break;
    }
  }

  public dispose(): void {
    this.stopBellScheduler();
    if (this.pendingSectionTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.pendingSectionTimer);
      this.pendingSectionTimer = null;
    }
    const keys: StemKey[] = ['melody', 'strings', 'taiko', 'electronic'];
    for (const k of keys) {
      try {
        this.stemNodes[k]?.source.stop();
      } catch {
        // already stopped
      }
    }
    this.stemNodes = {};
    this.stemsStarted = false;
    if (this.ambientNodes) {
      try {
        this.ambientNodes.windSource.stop();
        this.ambientNodes.foliageSource.stop();
      } catch {
        // already stopped
      }
      this.ambientNodes = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.bufferCache.clear();
  }
}

export const audioManager = new CinematicAudioManager();
