import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FOG_PRESETS,
  FOG_LAYER_CYCLES_SEC,
  FOG_VERTEX_SHADER,
  buildFogFragmentShader,
  computeFogQuality,
  type FogPreset,
} from './fogShaders';

test('all 6 volumetric fog presets define valid opacity, speed, vertical band, and sun scattering parameters', () => {
  const presetIds: FogPreset[] = ['loading', 'hero', 'hero-foreground', 'story', 'karate', 'footer'];
  for (const id of presetIds) {
    const preset = FOG_PRESETS[id];
    assert.ok(preset, `Missing fog preset ${id}`);
    assert.ok(preset.opacity > 0 && preset.opacity <= 1);
    assert.ok(preset.speed > 0);
    assert.ok(preset.verticalBand[2] > preset.verticalBand[1]);
    assert.ok(preset.sunIntensity >= 0 && preset.sunIntensity <= 1);
  }
});

test('volumetric fog cycles respect multi-depth timing hierarchy (distant slower than midground slower than foreground)', () => {
  assert.ok(FOG_LAYER_CYCLES_SEC.distant > FOG_LAYER_CYCLES_SEC.midground);
  assert.ok(FOG_LAYER_CYCLES_SEC.midground > FOG_LAYER_CYCLES_SEC.foreground);
  assert.ok(FOG_LAYER_CYCLES_SEC.distant >= 60 && FOG_LAYER_CYCLES_SEC.distant <= 90);
  assert.ok(FOG_LAYER_CYCLES_SEC.midground >= 30 && FOG_LAYER_CYCLES_SEC.midground <= 45);
  assert.ok(FOG_LAYER_CYCLES_SEC.foreground >= 18 && FOG_LAYER_CYCLES_SEC.foreground <= 30);
});

test('computeFogQuality adapts render resolution scale, DPR, and octaves for desktop vs mobile devices', () => {
  const desktop = computeFogQuality(1440, 2);
  const mobile = computeFogQuality(390, 3);
  assert.ok(desktop.renderScale > mobile.renderScale);
  assert.ok(mobile.renderScale <= 0.45);
  assert.ok(mobile.maxDpr <= 1.0);
  assert.ok(desktop.octaves >= mobile.octaves);
});

test('GLSL shaders include domain-warped FBM and multi-layer atmospheric uniforms', () => {
  const frag = buildFogFragmentShader(5);
  assert.ok(FOG_VERTEX_SHADER.includes('aPosition'));
  assert.ok(frag.includes('fbm'));
  assert.ok(frag.includes('warpedFog'));
  assert.ok(frag.includes('uTime'));
  assert.ok(frag.includes('uLayerWeights'));
});
