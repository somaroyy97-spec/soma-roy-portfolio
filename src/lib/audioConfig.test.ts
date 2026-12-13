import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_AUDIO_PREFERENCES,
  SECTION_MUSIC_PROFILES,
  STEM_ASSETS,
  LOADING_CUE_ASSET,
  clampVolume,
  parseStoredAudioPreferences,
  serializeAudioPreferences,
  isCooldownSatisfied,
  canPlayEffect,
  computeWindRatio,
} from './audioConfig';

test('audio defaults keep sound OFF with 25% master volume and all buses ready', () => {
  assert.equal(DEFAULT_AUDIO_PREFERENCES.enabled, false);
  assert.equal(DEFAULT_AUDIO_PREFERENCES.masterVolume, 0.25);
  assert.equal(DEFAULT_AUDIO_PREFERENCES.musicEnabled, true);
  assert.equal(DEFAULT_AUDIO_PREFERENCES.ambientEnabled, true);
  assert.equal(DEFAULT_AUDIO_PREFERENCES.uiEnabled, true);
  assert.equal(DEFAULT_AUDIO_PREFERENCES.cinematicEnabled, true);
  assert.ok(DEFAULT_AUDIO_PREFERENCES.musicVolume > 0.7);
  assert.ok(DEFAULT_AUDIO_PREFERENCES.ambienceVolume <= 0.6);
});

test('clampVolume safely bounds volume between 0 and 1', () => {
  assert.equal(clampVolume(-0.5), 0);
  assert.equal(clampVolume(1.8), 1);
  assert.equal(clampVolume(0.254), 0.25);
  assert.equal(clampVolume(Number.NaN), 0.25);
});

test('stored audio preferences preserve independent bus sliders & toggles while enforcing autoplay opt-in', () => {
  const saved = serializeAudioPreferences({
    enabled: true,
    masterVolume: 0.42,
    musicVolume: 0.88,
    sfxVolume: 0.64,
    ambienceVolume: 0.35,
    cinematicVolume: 0.77,
    musicEnabled: true,
    ambientEnabled: false,
    uiEnabled: true,
    cinematicEnabled: false,
  });

  const restored = parseStoredAudioPreferences(saved);
  assert.equal(restored.enabled, false); // Requires explicit gesture on fresh load
  assert.equal(restored.masterVolume, 0.42);
  assert.equal(restored.musicVolume, 0.88);
  assert.equal(restored.sfxVolume, 0.64);
  assert.equal(restored.ambienceVolume, 0.35);
  assert.equal(restored.cinematicVolume, 0.77);
  assert.equal(restored.musicEnabled, true);
  assert.equal(restored.ambientEnabled, false);
  assert.equal(restored.uiEnabled, true);
  assert.equal(restored.cinematicEnabled, false);

  const malformed = parseStoredAudioPreferences('{broken');
  assert.deepEqual(malformed, DEFAULT_AUDIO_PREFERENCES);
});

test('canPlayEffect enforces bus toggles, master mute, and concurrent voice limit', () => {
  const activePrefs = { ...DEFAULT_AUDIO_PREFERENCES, enabled: true };
  assert.equal(canPlayEffect('skillPop', activePrefs, 0, 8), true);
  assert.equal(canPlayEffect('skillPop', activePrefs, 8, 8), false);
  assert.equal(canPlayEffect('skillPop', { ...activePrefs, uiEnabled: false }, 0, 8), false);
  assert.equal(canPlayEffect('taikoResonance', { ...activePrefs, uiEnabled: false }, 0, 8), true);
  assert.equal(canPlayEffect('taikoResonance', { ...activePrefs, cinematicEnabled: false }, 0, 8), false);
  assert.equal(canPlayEffect('navSelect', { ...activePrefs, enabled: false }, 0, 8), false);
});

test('isCooldownSatisfied blocks rapid duplicate triggers within cooldown window', () => {
  assert.equal(isCooldownSatisfied(undefined, 1000, 120), true);
  assert.equal(isCooldownSatisfied(1000, 1080, 120), false);
  assert.equal(isCooldownSatisfied(1000, 1120, 120), true);
});

test('every portfolio section has a valid adaptive 4-stem music profile with subtle wind ratio', () => {
  const sections = ['home', 'about', 'story', 'projects', 'education', 'karate', 'resume', 'skills', 'contact'] as const;
  assert.equal(Object.keys(STEM_ASSETS).length, 4);
  assert.ok(LOADING_CUE_ASSET.endsWith('.mp3'));

  for (const s of sections) {
    const profile = SECTION_MUSIC_PROFILES[s];
    assert.ok(profile);
    assert.ok(profile.themeLabel.length > 0);
    assert.ok(profile.melody >= 0 && profile.melody <= 1);
    assert.ok(profile.strings >= 0 && profile.strings <= 1);
    assert.ok(profile.taiko >= 0 && profile.taiko <= 1);
    assert.ok(profile.electronic >= 0 && profile.electronic <= 1);
    const windRatio = computeWindRatio(s, DEFAULT_AUDIO_PREFERENCES);
    assert.ok(windRatio <= 0.08, `Expected wind ratio <= 8% for ${s}, got ${(windRatio * 100).toFixed(2)}%`);
  }

  // Karate section should bring strongest Taiko percussion; Projects/Skills should bring electronic fusion
  assert.ok(SECTION_MUSIC_PROFILES.karate.taiko > SECTION_MUSIC_PROFILES.contact.taiko);
  assert.ok(SECTION_MUSIC_PROFILES.projects.electronic > SECTION_MUSIC_PROFILES.home.electronic);
});
