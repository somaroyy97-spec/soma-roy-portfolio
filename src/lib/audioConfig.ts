import type { SectionId } from './navigation';

export interface AudioPreferences {
  enabled: boolean;
  /** Master volume in range 0..1 (default 0.25 = 25%) */
  masterVolume: number;
  /** Background Japanese soundtrack volume in range 0..1 */
  musicVolume: number;
  /** Interface sound effects volume in range 0..1 */
  sfxVolume: number;
  /** Subtle atmospheric wind/foliage ambience volume in range 0..1 */
  ambienceVolume: number;
  /** Cinematic transitions (temple bell, taiko accents) volume in range 0..1 */
  cinematicVolume: number;
  musicEnabled: boolean;
  ambientEnabled: boolean;
  uiEnabled: boolean;
  cinematicEnabled: boolean;
}

export type AudioVolumeKey =
  | 'masterVolume'
  | 'musicVolume'
  | 'sfxVolume'
  | 'ambienceVolume'
  | 'cinematicVolume';

export type AudioChannelKey =
  | 'musicEnabled'
  | 'ambientEnabled'
  | 'uiEnabled'
  | 'cinematicEnabled';

export type StemKey = 'melody' | 'strings' | 'taiko' | 'electronic';

export interface SectionStemMix {
  /** Shakuhachi bamboo flute, Japanese Koto & Shamisen */
  melody: number;
  /** Cinematic orchestral strings, deep bass & temple bells */
  strings: number;
  /** Deep O-Daiko, Shime-Daiko & martial percussion */
  taiko: number;
  /** Refined electronic pulse for software engineering sections */
  electronic: number;
  /** Crossfade duration in seconds (2–4s smooth musical transition) */
  crossfadeSec: number;
  /** Editorial description of current musical arrangement */
  themeLabel: string;
}

export interface SectionAmbienceProfile {
  /** Gentle supporting mountain wind level (0..1; scaled internally to ~3–5% of overall mix) */
  wind: number;
  /** Subtle deep warmth texture (0..1) */
  drone: number;
  /** Subtle foliage / cherry blossom rustle (0..1) */
  foliage: number;
  /** Lowpass filter cutoff frequency in Hz for wind texture */
  windCutoffHz: number;
  /** Base harmonic root frequency in Hz */
  droneFreqHz: number;
  /** Probability weight for occasional restrained bell resonance */
  bellChance: number;
}

export type SoundEffectId =
  | 'navHover'
  | 'navSelect'
  | 'navMagnify'
  | 'kotoPluck'
  | 'paperBrush'
  | 'inkBrush'
  | 'taikoHeartbeat'
  | 'menuOpen'
  | 'menuClose'
  | 'mobileNav'
  | 'buttonHover'
  | 'buttonClick'
  | 'projectCard'
  | 'caseStudyOpen'
  | 'galleryOpen'
  | 'galleryClose'
  | 'sectionTransition'
  | 'storyChapter'
  | 'taikoResonance'
  | 'skillPop'
  | 'achievement'
  | 'cvView'
  | 'cvDownload'
  | 'socialHover'
  | 'socialClick'
  | 'emailCopy'
  | 'success'
  | 'error'
  | 'pwaInstall'
  | 'loadingSwell'
  | 'bellResonance'
  | 'sunIlluminate'
  | 'terminalKey'
  | 'terminalExec';

export type SoundBus = 'ui' | 'cinematic';

export const AUDIO_STORAGE_KEY = 'soma-roy-audio-preferences-v2';

export const STEM_ASSETS: Record<StemKey, string> = {
  melody: '/audio/stem-melody.mp3',
  strings: '/audio/stem-strings.mp3',
  taiko: '/audio/stem-taiko.mp3',
  electronic: '/audio/stem-electronic.mp3',
};

export const LOADING_CUE_ASSET = '/audio/cue-loading.mp3';

/**
 * Internal ceiling for wind/foliage texture so atmospheric wind remains
 * strictly a 3–5% supporting texture beneath the Japanese instrumental soundtrack.
 */
export const WIND_MIX_SCALAR = 0.048;
export const FOLIAGE_MIX_SCALAR = 0.018;

export const DEFAULT_AUDIO_PREFERENCES: AudioPreferences = {
  enabled: false, // Strictly OFF by default until explicit user interaction
  masterVolume: 0.25, // Default 25% master volume
  musicVolume: 0.85,
  sfxVolume: 0.7,
  ambienceVolume: 0.45,
  cinematicVolume: 0.75,
  musicEnabled: true,
  ambientEnabled: true,
  uiEnabled: true,
  cinematicEnabled: true,
};

/**
 * Adaptive section-specific stem mix for the synchronized 78 BPM Japanese soundtrack.
 * All 4 stems play phase-locked; scrolling smoothly crossfades levels over 2.4–3.6s.
 */
export const SECTION_MUSIC_PROFILES: Record<SectionId, SectionStemMix> = {
  home: {
    melody: 0.9,
    strings: 0.84,
    taiko: 0.7,
    electronic: 0.0,
    crossfadeSec: 2.8,
    themeLabel: 'Martial Arts Theme · Taiko, Koto & Strings',
  },
  about: {
    melody: 0.66,
    strings: 0.78,
    taiko: 0.14,
    electronic: 0.0,
    crossfadeSec: 3.0,
    themeLabel: 'Editorial Focus · Soft Instrumental',
  },
  story: {
    melody: 0.98,
    strings: 0.9,
    taiko: 0.06,
    electronic: 0.0,
    crossfadeSec: 3.2,
    themeLabel: 'My Story · Emotional Shakuhachi & Strings',
  },
  projects: {
    melody: 0.72,
    strings: 0.56,
    taiko: 0.3,
    electronic: 0.82,
    crossfadeSec: 2.6,
    themeLabel: 'Projects · Traditional & Electronic Fusion',
  },
  education: {
    melody: 0.6,
    strings: 0.82,
    taiko: 0.12,
    electronic: 0.18,
    crossfadeSec: 3.0,
    themeLabel: 'Education · Calm Focused Progression',
  },
  karate: {
    melody: 0.88,
    strings: 0.96,
    taiko: 1.0,
    electronic: 0.0,
    crossfadeSec: 2.4,
    themeLabel: 'Karate Journey · Taiko & Orchestral Climax',
  },
  resume: {
    melody: 0.56,
    strings: 0.72,
    taiko: 0.16,
    electronic: 0.24,
    crossfadeSec: 2.8,
    themeLabel: 'Curriculum Vitae · Refined Clarity',
  },
  skills: {
    melody: 0.58,
    strings: 0.44,
    taiko: 0.22,
    electronic: 0.92,
    crossfadeSec: 2.6,
    themeLabel: 'Technical Skills · Minimal Electronic Fusion',
  },
  contact: {
    melody: 0.74,
    strings: 0.7,
    taiko: 0.0,
    electronic: 0.0,
    crossfadeSec: 3.5,
    themeLabel: 'Resolution · Koto & Distant Temple Bells',
  },
};

export const SECTION_AMBIENCE_PROFILES: Record<SectionId, SectionAmbienceProfile> = {
  home: {
    wind: 0.58,
    drone: 0.0,
    foliage: 0.45,
    windCutoffHz: 460,
    droneFreqHz: 146.83, // D3
    bellChance: 0.2,
  },
  about: {
    wind: 0.36,
    drone: 0.0,
    foliage: 0.25,
    windCutoffHz: 380,
    droneFreqHz: 146.83,
    bellChance: 0.12,
  },
  story: {
    wind: 0.52,
    drone: 0.0,
    foliage: 0.35,
    windCutoffHz: 420,
    droneFreqHz: 146.83,
    bellChance: 0.35,
  },
  projects: {
    wind: 0.28,
    drone: 0.0,
    foliage: 0.18,
    windCutoffHz: 520,
    droneFreqHz: 146.83,
    bellChance: 0.08,
  },
  education: {
    wind: 0.3,
    drone: 0.0,
    foliage: 0.22,
    windCutoffHz: 400,
    droneFreqHz: 146.83,
    bellChance: 0.1,
  },
  karate: {
    wind: 0.54,
    drone: 0.0,
    foliage: 0.28,
    windCutoffHz: 390,
    droneFreqHz: 146.83,
    bellChance: 0.15,
  },
  resume: {
    wind: 0.24,
    drone: 0.0,
    foliage: 0.15,
    windCutoffHz: 380,
    droneFreqHz: 146.83,
    bellChance: 0.08,
  },
  skills: {
    wind: 0.25,
    drone: 0.0,
    foliage: 0.15,
    windCutoffHz: 540,
    droneFreqHz: 146.83,
    bellChance: 0.08,
  },
  contact: {
    wind: 0.62,
    drone: 0.0,
    foliage: 0.48,
    windCutoffHz: 440,
    droneFreqHz: 146.83,
    bellChance: 0.45,
  },
};

export const EFFECT_BUS_MAP: Record<SoundEffectId, SoundBus> = {
  navHover: 'ui',
  navSelect: 'ui',
  navMagnify: 'ui',
  kotoPluck: 'ui',
  paperBrush: 'ui',
  inkBrush: 'cinematic',
  taikoHeartbeat: 'cinematic',
  menuOpen: 'cinematic',
  menuClose: 'cinematic',
  mobileNav: 'ui',
  buttonHover: 'ui',
  buttonClick: 'ui',
  projectCard: 'ui',
  caseStudyOpen: 'cinematic',
  galleryOpen: 'cinematic',
  galleryClose: 'cinematic',
  sectionTransition: 'cinematic',
  storyChapter: 'cinematic',
  taikoResonance: 'cinematic',
  skillPop: 'ui',
  achievement: 'cinematic',
  cvView: 'ui',
  cvDownload: 'ui',
  socialHover: 'ui',
  socialClick: 'ui',
  emailCopy: 'ui',
  success: 'ui',
  error: 'ui',
  pwaInstall: 'ui',
  loadingSwell: 'cinematic',
  bellResonance: 'cinematic',
  sunIlluminate: 'cinematic',
  terminalKey: 'ui',
  terminalExec: 'ui',
};

export const EFFECT_COOLDOWN_MS: Record<SoundEffectId, number> = {
  navHover: 110,
  navSelect: 150,
  navMagnify: 240,
  kotoPluck: 140,
  paperBrush: 180,
  inkBrush: 650,
  taikoHeartbeat: 650,
  menuOpen: 260,
  menuClose: 260,
  mobileNav: 150,
  buttonHover: 120,
  buttonClick: 110,
  projectCard: 220,
  caseStudyOpen: 320,
  galleryOpen: 260,
  galleryClose: 260,
  sectionTransition: 900,
  storyChapter: 520,
  taikoResonance: 750,
  skillPop: 90,
  achievement: 280,
  cvView: 240,
  cvDownload: 240,
  socialHover: 120,
  socialClick: 150,
  emailCopy: 220,
  success: 220,
  error: 240,
  pwaInstall: 240,
  loadingSwell: 900,
  bellResonance: 1400,
  sunIlluminate: 900,
  terminalKey: 45,
  terminalExec: 140,
};

export function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_AUDIO_PREFERENCES.masterVolume;
  return Math.min(1, Math.max(0, Math.round(value * 100) / 100));
}

export function parseStoredAudioPreferences(raw: string | null): AudioPreferences {
  if (!raw) return { ...DEFAULT_AUDIO_PREFERENCES };
  try {
    const parsed = JSON.parse(raw) as Partial<AudioPreferences>;
    return {
      // Never auto-enable sound purely from storage without an explicit user gesture
      enabled: false,
      masterVolume:
        typeof parsed.masterVolume === 'number'
          ? clampVolume(parsed.masterVolume)
          : DEFAULT_AUDIO_PREFERENCES.masterVolume,
      musicVolume:
        typeof parsed.musicVolume === 'number'
          ? clampVolume(parsed.musicVolume)
          : DEFAULT_AUDIO_PREFERENCES.musicVolume,
      sfxVolume:
        typeof parsed.sfxVolume === 'number'
          ? clampVolume(parsed.sfxVolume)
          : DEFAULT_AUDIO_PREFERENCES.sfxVolume,
      ambienceVolume:
        typeof parsed.ambienceVolume === 'number'
          ? clampVolume(parsed.ambienceVolume)
          : DEFAULT_AUDIO_PREFERENCES.ambienceVolume,
      cinematicVolume:
        typeof parsed.cinematicVolume === 'number'
          ? clampVolume(parsed.cinematicVolume)
          : DEFAULT_AUDIO_PREFERENCES.cinematicVolume,
      musicEnabled:
        typeof parsed.musicEnabled === 'boolean'
          ? parsed.musicEnabled
          : DEFAULT_AUDIO_PREFERENCES.musicEnabled,
      ambientEnabled:
        typeof parsed.ambientEnabled === 'boolean'
          ? parsed.ambientEnabled
          : DEFAULT_AUDIO_PREFERENCES.ambientEnabled,
      uiEnabled:
        typeof parsed.uiEnabled === 'boolean'
          ? parsed.uiEnabled
          : DEFAULT_AUDIO_PREFERENCES.uiEnabled,
      cinematicEnabled:
        typeof parsed.cinematicEnabled === 'boolean'
          ? parsed.cinematicEnabled
          : DEFAULT_AUDIO_PREFERENCES.cinematicEnabled,
    };
  } catch {
    return { ...DEFAULT_AUDIO_PREFERENCES };
  }
}

export function serializeAudioPreferences(prefs: AudioPreferences): string {
  return JSON.stringify({
    masterVolume: clampVolume(prefs.masterVolume),
    musicVolume: clampVolume(prefs.musicVolume),
    sfxVolume: clampVolume(prefs.sfxVolume),
    ambienceVolume: clampVolume(prefs.ambienceVolume),
    cinematicVolume: clampVolume(prefs.cinematicVolume),
    musicEnabled: Boolean(prefs.musicEnabled),
    ambientEnabled: Boolean(prefs.ambientEnabled),
    uiEnabled: Boolean(prefs.uiEnabled),
    cinematicEnabled: Boolean(prefs.cinematicEnabled),
  });
}

export function isCooldownSatisfied(
  lastPlayedAt: number | undefined,
  nowMs: number,
  cooldownMs: number,
): boolean {
  if (lastPlayedAt === undefined) return true;
  return nowMs - lastPlayedAt >= cooldownMs;
}

export function canPlayEffect(
  effect: SoundEffectId,
  prefs: AudioPreferences,
  activeVoiceCount: number,
  maxVoices: number,
): boolean {
  if (!prefs.enabled || prefs.masterVolume <= 0) return false;
  if (activeVoiceCount >= maxVoices) return false;
  const bus = EFFECT_BUS_MAP[effect];
  if (bus === 'ui' && (!prefs.uiEnabled || prefs.sfxVolume <= 0)) return false;
  if (bus === 'cinematic' && (!prefs.cinematicEnabled || prefs.cinematicVolume <= 0)) return false;
  return true;
}

export function computeWindRatio(section: SectionId, prefs: AudioPreferences): number {
  const music = SECTION_MUSIC_PROFILES[section];
  const amb = SECTION_AMBIENCE_PROFILES[section];
  const musicEnergy =
    (prefs.musicEnabled ? prefs.musicVolume : 0) *
    (music.melody * 0.4 + music.strings * 0.35 + music.taiko * 0.25 + music.electronic * 0.2);
  const windEnergy =
    (prefs.ambientEnabled ? prefs.ambienceVolume : 0) * amb.wind * WIND_MIX_SCALAR;
  const total = musicEnergy + windEnergy;
  if (total <= 0) return 0;
  return windEnergy / total;
}
