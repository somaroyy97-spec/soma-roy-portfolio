export type FogPreset = 'loading' | 'hero' | 'hero-foreground' | 'story' | 'karate' | 'footer';

export interface FogPresetConfig {
  /** Sun glow center in normalized screen UV (x: 0..1 left-to-right, y: 0..1 bottom-to-top) */
  sunPos: [number, number];
  /** Vermilion atmospheric scattering intensity (0..1) */
  sunIntensity: number;
  /** Overall atmospheric mist opacity multiplier */
  opacity: number;
  /** Layer intensity weights: [distant, midground, foreground, vermilion] */
  layerWeights: [number, number, number, number];
  /** Drift speed multiplier (1.0 = calibrated default) */
  speed: number;
  /** Upward rising drift bias (positive = fog rises gently from mountains, e.g. loading screen) */
  riseBias: number;
  /** Vertical band center & softness: [bottomBias, topFadeStart, topFadeEnd] in 0..1 bottom-up UV */
  verticalBand: [number, number, number];
  /** Protective clear ellipse [cx, cy, rx, ry] in bottom-up UV so face/headline remain crisp */
  clearZone: [number, number, number, number];
  /** Strength of clear-zone attenuation (0..1) */
  clearStrength: number;
}

/**
 * Calibrated drift periods (in seconds) for the 4 independent atmospheric fog layers:
 * - Layer 1 (Distant mountain mist): ~75s cycle (60–90s spec)
 * - Layer 2 (Midground rolling fog): ~36s cycle (30–45s spec)
 * - Layer 3 (Foreground cinematic mist): ~22s cycle (18–30s spec)
 * - Layer 4 (Vermilion atmospheric glow): ~14s organic breathing cycle
 */
export const FOG_LAYER_CYCLES_SEC = {
  distant: 75,
  midground: 36,
  foreground: 22,
  vermilionGlow: 14,
} as const;

export const FOG_PRESETS: Record<FogPreset, FogPresetConfig> = {
  loading: {
    sunPos: [0.26, 0.62],
    sunIntensity: 0.42,
    opacity: 0.92,
    layerWeights: [0.42, 0.72, 0.78, 0.52],
    speed: 1.15,
    riseBias: 0.042, // Fog gently rises from the lower mountain silhouettes
    verticalBand: [0.0, 0.14, 0.72],
    clearZone: [0.27, 0.68, 0.17, 0.24], // Keep Soma's face crisp
    clearStrength: 0.68,
  },
  hero: {
    sunPos: [0.71, 0.56],
    sunIntensity: 0.46,
    opacity: 0.94,
    layerWeights: [0.48, 0.78, 0.82, 0.56],
    speed: 1.08,
    riseBias: 0.008,
    verticalBand: [0.0, 0.12, 0.74],
    clearZone: [0.68, 0.62, 0.18, 0.24], // Keep Soma's portrait face clear
    clearStrength: 0.55,
  },
  'hero-foreground': {
    sunPos: [0.71, 0.56],
    sunIntensity: 0.14,
    opacity: 0.62,
    layerWeights: [0.0, 0.35, 0.85, 0.18],
    speed: 1.22,
    riseBias: 0.004,
    verticalBand: [0.0, 0.04, 0.32], // Strictly bottom landscape & Torii wisps
    clearZone: [0.5, 0.68, 0.48, 0.38],
    clearStrength: 0.95,
  },
  story: {
    sunPos: [0.5, 0.52],
    sunIntensity: 0.18,
    opacity: 0.86,
    layerWeights: [0.45, 0.72, 0.68, 0.22],
    speed: 0.86, // Slow cinematic mist across Mount Fuji
    riseBias: 0.006,
    verticalBand: [0.0, 0.15, 0.88],
    clearZone: [0.5, 0.9, 0.2, 0.12],
    clearStrength: 0.25,
  },
  karate: {
    sunPos: [0.28, 0.58],
    sunIntensity: 0.44,
    opacity: 0.84,
    layerWeights: [0.38, 0.74, 0.72, 0.54],
    speed: 1.32, // Slightly stronger dynamic atmospheric movement
    riseBias: 0.012,
    verticalBand: [0.0, 0.12, 0.82],
    clearZone: [0.62, 0.5, 0.34, 0.42], // Keep achievements text crisp
    clearStrength: 0.62,
  },
  footer: {
    sunPos: [0.5, 0.6],
    sunIntensity: 0.52,
    opacity: 0.92,
    layerWeights: [0.5, 0.78, 0.76, 0.62],
    speed: 1.0,
    riseBias: 0.01,
    verticalBand: [0.0, 0.14, 0.88],
    clearZone: [0.5, 0.75, 0.14, 0.14],
    clearStrength: 0.28,
  },
};

export interface RenderQualityParams {
  renderScale: number;
  maxDpr: number;
  octaves: number;
}

export function computeFogQuality(viewportWidth: number, devicePixelRatio: number): RenderQualityParams {
  const isMobile = viewportWidth < 768;
  const maxDpr = isMobile ? 1.0 : 1.5;
  const clampedDpr = Math.min(Math.max(1, devicePixelRatio || 1), maxDpr);
  return {
    renderScale: isMobile ? 0.4 : 0.52,
    maxDpr: clampedDpr,
    octaves: isMobile ? 4 : 5,
  };
}

export const FOG_VERTEX_SHADER = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

/**
 * GPU Fragment Shader implementing 4 independent volumetric atmospheric fog layers:
 * - Multi-octave Fractal Brownian Motion (FBM)
 * - Two-stage domain warping for organic curling/billowing evolution
 * - Depth-based parallax & atmospheric scattering
 * - Warm ivory mist + subtle vermilion sunset/sun scattering
 * - Protective clear-zone mask so portraits & typography stay crisp
 */
export function buildFogFragmentShader(octaves: number): string {
  const oct = Math.min(6, Math.max(3, Math.round(octaves)));
  return `
precision mediump float;

varying vec2 vUv;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uParallax;
uniform vec2 uSunPos;
uniform float uSunIntensity;
uniform float uOpacity;
uniform vec4 uLayerWeights;
uniform float uSpeed;
uniform float uRiseBias;
uniform vec3 uVerticalBand;
uniform vec4 uClearZone;
uniform float uClearStrength;

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.53);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  // Quintic Hermite interpolation for C2 smooth fog curves
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

const mat2 ROT = mat2(0.80, -0.60, 0.60, 0.80);

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.52;
  for (int i = 0; i < ${oct}; i++) {
    value += amp * vnoise(p);
    p = ROT * p * 2.03 + vec2(17.1, 31.7);
    amp *= 0.5;
  }
  return value;
}

float warpedFog(vec2 p, float t, float warpScale) {
  vec2 q = vec2(
    fbm(p + vec2(0.0, 0.0) + vec2(t * 0.11, -t * 0.06)),
    fbm(p + vec2(5.2, 1.3) + vec2(-t * 0.08, t * 0.09))
  );
  vec2 r = vec2(
    fbm(p + warpScale * q + vec2(1.7, 9.2) + vec2(t * 0.16, t * 0.05)),
    fbm(p + warpScale * q + vec2(8.3, 2.8) + vec2(-t * 0.12, -t * 0.07))
  );
  return fbm(p + (warpScale * 0.78) * r);
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(1.0, uResolution.y);
  vec2 pBase = vec2(uv.x * aspect, uv.y);

  float t = uTime * uSpeed;

  // Vertical atmospheric falloff (keeps upper sky/nav clean, concentrates mist over terrain)
  float verticalMask = 1.0 - smoothstep(uVerticalBand.y, uVerticalBand.z, uv.y);
  float lowerBoost = 1.0 - smoothstep(0.0, 0.44, uv.y);

  // Protective clear zone around Soma's face or primary editorial typography
  vec2 clearDelta = (uv - uClearZone.xy) / max(vec2(0.001), uClearZone.zw);
  float clearDist = length(clearDelta);
  float clearMask = mix(1.0 - uClearStrength, 1.0, smoothstep(0.42, 1.18, clearDist));

  // Layer 1 — Distant mountain mist (~75s cycle, slow drift, subtle density breath)
  vec2 p1 = pBase * vec2(1.45, 2.15)
    + vec2(-t * 0.022, -t * uRiseBias * 0.45)
    + uParallax * 0.035;
  float n1 = fbm(p1 + vec2(fbm(p1 * 0.65 + t * 0.015) * 0.9, 0.0));
  float breath1 = 0.86 + 0.14 * sin(t * 0.14 + uv.x * 2.1);
  float mist1 = smoothstep(0.32, 0.82, n1) * breath1 * uLayerWeights.x * (0.45 + 0.55 * verticalMask);

  // Layer 2 — Midground rolling fog (~36s cycle, visible domain-warped rolling billows)
  vec2 p2 = pBase * vec2(2.05, 2.85)
    + vec2(-t * 0.068, -t * uRiseBias * 0.85)
    + uParallax * 0.075;
  float n2 = warpedFog(p2, t * 0.24, 2.15);
  float mist2 = smoothstep(0.34, 0.80, n2) * uLayerWeights.y * verticalMask;

  // Layer 3 — Foreground cinematic mist (~22s cycle, soft swirling wisps near bottom)
  vec2 p3 = pBase * vec2(2.95, 3.65)
    + vec2(-t * 0.125, -t * (uRiseBias * 1.15 + 0.014))
    + uParallax * 0.13;
  float n3 = warpedFog(p3 + vec2(3.7, 1.9), t * 0.38, 2.55);
  float mist3 = smoothstep(0.38, 0.84, n3) * uLayerWeights.z * (lowerBoost * 0.88 + verticalMask * 0.22);

  // Layer 4 — Vermilion atmospheric glow around the red sun (organic breathing + scattering)
  vec2 sunDelta = vec2((uv.x - uSunPos.x) * aspect, uv.y - uSunPos.y);
  float sunDist = length(sunDelta);
  float sunHalo = exp(-sunDist * 2.45);
  float sunBreath = 0.82 + 0.18 * sin(t * 0.45) + 0.07 * sin(t * 0.82 + 1.4);
  float sunCloud = warpedFog(pBase * 2.1 + vec2(-t * 0.045, -t * 0.022), t * 0.2, 1.85);
  float vermilionMist = sunHalo * (0.45 + 0.75 * smoothstep(0.28, 0.78, sunCloud))
    * sunBreath * uSunIntensity * uLayerWeights.w;

  // Atmospheric color scattering (obsidian shadow -> warm ash ivory -> subtle vermilion rim)
  vec3 coolAsh = vec3(0.68, 0.65, 0.61);
  vec3 warmIvory = vec3(0.945, 0.914, 0.847); // #F1E9D8
  vec3 vermilion = vec3(0.776, 0.196, 0.145); // #C63225
  vec3 deepCrimson = vec3(0.549, 0.125, 0.102); // #8C201A

  float whiteDensity = (mist1 * 0.18 + mist2 * 0.27 + mist3 * 0.30) * clearMask;
  // Subtle vermilion edge-scattering where fog passes near the sun
  float sunScatter = sunHalo * (mist2 + mist3) * 0.45 * uSunIntensity;

  vec3 fogColor = mix(coolAsh, warmIvory, clamp(mist2 * 0.65 + mist3 * 0.55, 0.0, 1.0));
  vec3 color = fogColor * whiteDensity
    + mix(deepCrimson, vermilion, sunHalo) * (vermilionMist * 0.44 + sunScatter * 0.55);

  float alpha = clamp((whiteDensity * 0.82 + vermilionMist * 0.38 + sunScatter * 0.35) * uOpacity, 0.0, 0.76);

  // Soft edge vignette feathering at top & bottom boundaries
  float edgeFeather = smoothstep(0.0, 0.04, uv.y) * smoothstep(1.0, 0.92, uv.y);
  alpha *= (0.72 + 0.28 * edgeFeather);

  gl_FragColor = vec4(color * uOpacity, alpha);
}
`;
}
