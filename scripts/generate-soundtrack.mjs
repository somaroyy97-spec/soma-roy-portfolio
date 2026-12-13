#!/usr/bin/env node
/**
 * Offline Cinematic Japanese Martial Arts Soundtrack Composer & Physical-Modeling Renderer
 * for Soma Roy — Discipline Meets Code.
 *
 * Composes and renders an original 32-bar (98.46s @ 78 BPM) D Hirajoshi / D Minor
 * cinematic instrumental work into 4 time-aligned stereo MP3 stems + 1 Loading Intro Cue:
 *   1. public/audio/stem-melody.mp3     (Shakuhachi bamboo flute, Koto, Shamisen)
 *   2. public/audio/stem-strings.mp3    (Cinematic orchestral strings, deep bass, temple bells)
 *   3. public/audio/stem-taiko.mp3      (O-Daiko, Shime-Daiko, Fuchi wooden rim)
 *   4. public/audio/stem-electronic.mp3 (Refined modern tech pulse & glassy arpeggio)
 *   5. public/audio/cue-loading.mp3     (Single deep temple bell + rising Shakuhachi motif)
 *
 * Uses overlap-add reverb wrap-around so the 32-bar loop boundary is mathematically seamless.
 * Encoded via ffmpeg to 44.1 kHz stereo MP3. Zero external assets or copyright dependencies.
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const SAMPLE_RATE = 44100;
const BPM = 78;
const BEAT_SEC = 60 / BPM; // 0.76923077s
const BAR_SEC = BEAT_SEC * 4; // 3.07692308s
const TOTAL_BARS = 32;
const LOOP_SEC = TOTAL_BARS * BAR_SEC; // 98.461538s
const LOOP_SAMPLES = Math.round(LOOP_SEC * SAMPLE_RATE);
const TAIL_SEC = 5.0; // Extra tail wrapped back into loop start for seamless reverb
const RENDER_SAMPLES = LOOP_SAMPLES + Math.round(TAIL_SEC * SAMPLE_RATE);

const OUT_DIR = path.resolve(process.cwd(), 'public/audio');
fs.mkdirSync(OUT_DIR, { recursive: true });

// Deterministic PRNG (Mulberry32) so renders are reproducible
function createRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = createRng(20260781);

// MIDI note to Hz
function midiToHz(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Note table (D minor / D Hirajoshi / Okinawan-inflected cinema palette)
const N = {
  D1: 26, E1: 28, F1: 29, G1: 31, A1: 33, Bb1: 34, C2: 36,
  D2: 38, E2: 40, F2: 41, G2: 43, A2: 45, Bb2: 46, C3: 48,
  D3: 50, E3: 52, F3: 53, G3: 55, A3: 57, Bb3: 58, C4: 60,
  D4: 62, E4: 64, F4: 65, G4: 67, A4: 69, Bb4: 70, C5: 72,
  D5: 74, E5: 76, F5: 77, G5: 79, A5: 81, Bb5: 82, C6: 84,
  D6: 86,
};

function createStereoBuffer(numSamples) {
  return {
    L: new Float32Array(numSamples),
    R: new Float32Array(numSamples),
    length: numSamples,
  };
}

function addSample(buf, idx, lVal, rVal) {
  if (idx >= 0 && idx < buf.length) {
    buf.L[idx] += lVal;
    buf.R[idx] += rVal;
  }
}

// Constant-power stereo pan (-1 left .. +1 right)
function panGains(pan) {
  const angle = ((pan + 1) * 0.5) * (Math.PI * 0.5);
  return [Math.cos(angle), Math.sin(angle)];
}

/**
 * Simple 2-pole Biquad filter processor (in-place or per-sample helper)
 */
function createBiquad(type, freq, q = 0.707) {
  const w0 = (2 * Math.PI * Math.min(freq, SAMPLE_RATE * 0.45)) / SAMPLE_RATE;
  const cosw = Math.cos(w0);
  const sinw = Math.sin(w0);
  const alpha = sinw / (2 * Math.max(0.05, q));
  let b0 = 1, b1 = 0, b2 = 0, a0 = 1, a1 = 0, a2 = 0;

  if (type === 'lowpass') {
    b0 = (1 - cosw) / 2;
    b1 = 1 - cosw;
    b2 = (1 - cosw) / 2;
    a0 = 1 + alpha;
    a1 = -2 * cosw;
    a2 = 1 - alpha;
  } else if (type === 'highpass') {
    b0 = (1 + cosw) / 2;
    b1 = -(1 + cosw);
    b2 = (1 + cosw) / 2;
    a0 = 1 + alpha;
    a1 = -2 * cosw;
    a2 = 1 - alpha;
  } else if (type === 'bandpass') {
    b0 = alpha;
    b1 = 0;
    b2 = -alpha;
    a0 = 1 + alpha;
    a1 = -2 * cosw;
    a2 = 1 - alpha;
  }

  const nb0 = b0 / a0, nb1 = b1 / a0, nb2 = b2 / a0;
  const na1 = a1 / a0, na2 = a2 / a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;

  return (x) => {
    const y = nb0 * x + nb1 * x1 + nb2 * x2 - na1 * y1 - na2 * y2;
    x2 = x1; x1 = x;
    y2 = y1; y1 = y;
    return y;
  };
}

/**
 * 1. JAPANESE KOTO — Karplus-Strong physical plucked string with wooden soundboard resonance
 */
function renderKotoPluck(buf, startSec, midi, durSec, vel = 0.65, pan = 0, bendCents = 0) {
  const freq = midiToHz(midi);
  const startIdx = Math.round(startSec * SAMPLE_RATE);
  const totalSamples = Math.round(durSec * SAMPLE_RATE);
  const delayLen = Math.max(12, Math.round(SAMPLE_RATE / freq));
  const ring = new Float32Array(delayLen);

  // Pick excitation with realistic ivory plectrum (tsume) burst + pick-position comb
  const pickPos = Math.max(2, Math.floor(delayLen * 0.19));
  let prevNoise = 0;
  for (let i = 0; i < delayLen; i++) {
    const white = rng() * 2 - 1;
    // Slight warm tilt on initial pluck burst
    const shaped = white * 0.65 + prevNoise * 0.35;
    prevNoise = shaped;
    ring[i] = shaped;
  }
  // Comb notch for pick position (gives unmistakable plucked zither timbre)
  for (let i = delayLen - 1; i >= pickPos; i--) {
    ring[i] -= ring[i - pickPos] * 0.52;
  }

  // Paulownia wood body resonators
  const body1 = createBiquad('bandpass', 260, 2.2);
  const body2 = createBiquad('bandpass', 690, 2.6);
  const body3 = createBiquad('bandpass', 1520, 2.0);
  const warmLp = createBiquad('lowpass', Math.min(7200, freq * 7.5), 0.72);

  const [gL, gR] = panGains(pan);
  const decay = 0.9964 - Math.min(0.004, (freq / 2000) * 0.0025);
  let ptr = 0;
  let lpState = 0;
  let phaseShift = 0;

  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    const progress = i / totalSamples;
    // Optional traditional oshide pitch bend after attack
    const bendRatio = bendCents !== 0 && t > 0.06
      ? Math.pow(2, (bendCents * Math.sin(Math.min(1, (t - 0.06) / 0.45) * Math.PI * 0.5)) / 1200)
      : 1.0;

    // Fractional read when bending
    let sample;
    if (bendCents !== 0) {
      phaseShift = (phaseShift + bendRatio) % delayLen;
      const idx0 = Math.floor(phaseShift);
      const idx1 = (idx0 + 1) % delayLen;
      const frac = phaseShift - idx0;
      sample = ring[idx0] * (1 - frac) + ring[idx1] * frac;
    } else {
      sample = ring[ptr];
    }

    const nextPtr = (ptr + 1) % delayLen;
    // Damped waveguide averaging filter
    const avg = (ring[ptr] * 0.54 + ring[nextPtr] * 0.46) * decay;
    lpState = lpState * 0.18 + avg * 0.82;
    ring[ptr] = lpState;
    ptr = nextPtr;

    const env = Math.min(1, i / 55) * Math.pow(1 - progress, 1.35);
    const bodySig = sample * 0.72 + body1(sample) * 0.45 + body2(sample) * 0.32 + body3(sample) * 0.16;
    const out = warmLp(bodySig) * env * vel * 0.52;
    addSample(buf, startIdx + i, out * gL, out * gR);
  }
}

/**
 * 2. SHAMISEN — Crisp bachi plectrum slap + sawari buzzing string overtone
 */
function renderShamisen(buf, startSec, midi, durSec, vel = 0.6, pan = 0.18) {
  const freq = midiToHz(midi);
  const startIdx = Math.round(startSec * SAMPLE_RATE);
  const totalSamples = Math.round(durSec * SAMPLE_RATE);
  const delayLen = Math.max(12, Math.round(SAMPLE_RATE / freq));
  const ring = new Float32Array(delayLen);

  for (let i = 0; i < delayLen; i++) {
    ring[i] = (rng() * 2 - 1) * (1 - i / (delayLen * 1.4));
  }

  const skinBp = createBiquad('bandpass', 1250, 2.8);
  const snapHp = createBiquad('highpass', 320, 0.8);
  const [gL, gR] = panGains(pan);
  let ptr = 0;

  for (let i = 0; i < totalSamples; i++) {
    const progress = i / totalSamples;
    const s = ring[ptr];
    const nextPtr = (ptr + 1) % delayLen;
    // Faster decay + subtle sawari buzz nonlinearity
    const nextVal = (ring[ptr] * 0.52 + ring[nextPtr] * 0.48) * 0.9922;
    ring[ptr] = nextVal;
    ptr = nextPtr;

    // Characteristic sawari bridge buzz on stronger amplitudes
    const sawari = Math.tanh(s * 2.4) * 0.55 + s * 0.45;
    // Crisp bachi slap transient in first 12ms
    const slap = i < 520 ? skinBp(rng() * 2 - 1) * Math.exp(-i / 110) * 0.55 : 0;
    const env = Math.min(1, i / 28) * Math.pow(1 - progress, 1.85);
    const out = (snapHp(sawari) * 0.68 + slap) * env * vel * 0.46;
    addSample(buf, startIdx + i, out * gL, out * gR);
  }
}

/**
 * 3. SHAKUHACHI BAMBOO FLUTE — Expressive blown-tube harmonic model with breath chiff,
 *    meri/kari pitch scoop, natural yuri vibrato, and warm bamboo resonance.
 */
function renderShakuhachi(buf, startSec, midi, durSec, vel = 0.72, opts = {}) {
  const {
    pan = -0.12,
    scoopCents = -75, // Expressive upward slide into note
    vibratoRate = 4.6,
    vibratoDepthCents = 18,
    breathAmount = 0.24,
    attackSec = 0.16,
    releaseSec = 0.28,
  } = opts;

  const baseFreq = midiToHz(midi);
  const startIdx = Math.round(startSec * SAMPLE_RATE);
  const totalSamples = Math.round(durSec * SAMPLE_RATE);
  const [gL, gR] = panGains(pan);

  const breathBp1 = createBiquad('bandpass', Math.min(3600, baseFreq * 2.1), 2.4);
  const breathBp2 = createBiquad('bandpass', Math.min(5400, baseFreq * 4.2), 1.8);
  const boreLp = createBiquad('lowpass', Math.min(5200, baseFreq * 5.8), 0.85);
  const bodyHp = createBiquad('highpass', 180, 0.7);

  let phase = 0;
  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    const rem = (totalSamples - i) / SAMPLE_RATE;

    // Expressive dynamic breath contour (swells gently in mid-phrase)
    const atk = Math.min(1, t / Math.max(0.03, attackSec));
    const atkSmooth = atk * atk * (3 - 2 * atk);
    const rel = Math.min(1, rem / Math.max(0.05, releaseSec));
    const relSmooth = rel * rel * (3 - 2 * rel);
    const phraseSwell = 0.86 + 0.14 * Math.sin((t / Math.max(0.2, durSec)) * Math.PI);
    const env = atkSmooth * relSmooth * phraseSwell;

    // Meri/kari pitch scoop during opening 220ms
    const scoopFactor = Math.exp(-t / 0.11);
    // Natural yuri vibrato blooming after 0.35s
    const vibBloom = Math.min(1, Math.max(0, (t - 0.28) / 0.55));
    const vibCents = Math.sin(2 * Math.PI * vibratoRate * t) * vibratoDepthCents * vibBloom;
    const totalCents = scoopCents * scoopFactor + vibCents;
    const instFreq = baseFreq * Math.pow(2, totalCents / 1200);

    phase += (2 * Math.PI * instFreq) / SAMPLE_RATE;

    // Bamboo open-pipe harmonic profile (hollow odd-accented warmth + gentle 2nd/3rd harmonics)
    const pressure = 0.55 + 0.45 * env;
    const h1 = Math.sin(phase) * 0.72;
    const h2 = Math.sin(phase * 2 + 0.25) * (0.28 * pressure);
    const h3 = Math.sin(phase * 3 + 0.6) * (0.14 * pressure);
    const h4 = Math.sin(phase * 4) * (0.055 * pressure * pressure);
    const h5 = Math.sin(phase * 5) * (0.028 * pressure * pressure);
    const tone = h1 + h2 + h3 + h4 + h5;

    // Chiff air onset burst + continuous subtle bamboo breath halo
    const noise = rng() * 2 - 1;
    const chiffEnv = Math.exp(-t / 0.085) * Math.min(1, t / 0.015);
    const breath =
      breathBp1(noise) * (breathAmount * 0.9 + chiffEnv * 0.85) +
      breathBp2(noise) * (breathAmount * 0.45 + chiffEnv * 0.55);

    const out = bodyHp(boreLp(tone * 0.78 + breath * 0.48)) * env * vel * 0.44;
    addSample(buf, startIdx + i, out * gL, out * gR);
  }
}

/**
 * 4. CINEMATIC ORCHESTRAL STRINGS — Multi-voice chorused bowed ensemble (cellos/violas/violins)
 */
function renderStringEnsemble(buf, startSec, midiNotes, durSec, vel = 0.55, opts = {}) {
  const { attackSec = 0.75, releaseSec = 1.05, brightness = 2400 } = opts;
  const startIdx = Math.round(startSec * SAMPLE_RATE);
  const totalSamples = Math.round(durSec * SAMPLE_RATE);

  // Build 5 detuned bowed voices per note across stereo field
  const voices = [];
  const detuneCents = [-11, -5, 0, 5.5, 11.5];
  const pans = [-0.62, -0.28, 0.0, 0.30, 0.64];

  for (const midi of midiNotes) {
    const baseHz = midiToHz(midi);
    for (let v = 0; v < detuneCents.length; v++) {
      const hz = baseHz * Math.pow(2, detuneCents[v] / 1200);
      const [gL, gR] = panGains(pans[v]);
      voices.push({
        hz,
        phase: rng() * Math.PI * 2,
        vibPhase: rng() * Math.PI * 2,
        vibRate: 4.8 + rng() * 1.1,
        gL: gL / Math.sqrt(midiNotes.length * detuneCents.length),
        gR: gR / Math.sqrt(midiNotes.length * detuneCents.length),
      });
    }
  }

  const lpL = createBiquad('lowpass', brightness, 0.72);
  const lpR = createBiquad('lowpass', brightness, 0.72);
  const bodyL = createBiquad('bandpass', 420, 0.9);
  const bodyR = createBiquad('bandpass', 420, 0.9);
  const hpL = createBiquad('highpass', 55, 0.7);
  const hpR = createBiquad('highpass', 55, 0.7);

  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    const rem = (totalSamples - i) / SAMPLE_RATE;
    const atk = Math.min(1, t / Math.max(0.05, attackSec));
    const rel = Math.min(1, rem / Math.max(0.05, releaseSec));
    const env = (atk * atk * (3 - 2 * atk)) * (rel * rel * (3 - 2 * rel));

    let sumL = 0;
    let sumR = 0;
    for (let v = 0; v < voices.length; v++) {
      const vc = voices[v];
      const vib = Math.sin(vc.vibPhase + 2 * Math.PI * vc.vibRate * t) * 0.0045;
      vc.phase += (2 * Math.PI * vc.hz * (1 + vib)) / SAMPLE_RATE;
      // Bandlimited warm bowed-saw approximation (6 rich harmonics)
      const p = vc.phase;
      const bow =
        Math.sin(p) * 0.56 +
        Math.sin(p * 2) * 0.28 +
        Math.sin(p * 3) * 0.17 +
        Math.sin(p * 4) * 0.10 +
        Math.sin(p * 5) * 0.06 +
        Math.sin(p * 6) * 0.035;
      sumL += bow * vc.gL;
      sumR += bow * vc.gR;
    }

    const outL = hpL(lpL(sumL) * 0.82 + bodyL(sumL) * 0.28) * env * vel * 0.72;
    const outR = hpR(lpR(sumR) * 0.82 + bodyR(sumR) * 0.28) * env * vel * 0.72;
    addSample(buf, startIdx + i, outL, outR);
  }
}

/**
 * 5. DEEP ATMOSPHERIC BASS — Warm sub-contrabass & orchestral low anchor
 */
function renderDeepBass(buf, startSec, midi, durSec, vel = 0.5) {
  const hz = midiToHz(midi);
  const startIdx = Math.round(startSec * SAMPLE_RATE);
  const totalSamples = Math.round(durSec * SAMPLE_RATE);
  const lp = createBiquad('lowpass', 210, 0.8);
  let p1 = 0, p2 = 0;

  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    const rem = (totalSamples - i) / SAMPLE_RATE;
    const env = Math.min(1, t / 0.35) * Math.min(1, rem / 0.45);
    p1 += (2 * Math.PI * hz) / SAMPLE_RATE;
    p2 += (2 * Math.PI * hz * 2.002) / SAMPLE_RATE;
    const sig = lp(Math.sin(p1) * 0.78 + Math.sin(p2) * 0.26 + Math.sin(p1 * 3) * 0.08);
    const out = sig * env * vel * 0.48;
    addSample(buf, startIdx + i, out, out);
  }
}

/**
 * 6. BONSHO TEMPLE BELL — Authentic inharmonic Japanese bronze bell partials + wooden beam strike
 */
function renderTempleBell(buf, startSec, baseHz = 146.83, vel = 0.65, pan = 0) {
  const startIdx = Math.round(startSec * SAMPLE_RATE);
  const durSec = 6.5;
  const totalSamples = Math.round(durSec * SAMPLE_RATE);
  const [gL, gR] = panGains(pan);

  // Authentic temple bell partial ratios with dual-mode stereo beating
  const partials = [
    { ratio: 0.5, amp: 0.42, decay: 5.2, beat: 0.35 },
    { ratio: 1.0, amp: 0.70, decay: 4.4, beat: 0.65 },
    { ratio: 2.0, amp: 0.38, decay: 3.1, beat: 1.1 },
    { ratio: 2.756, amp: 0.24, decay: 2.3, beat: 1.6 },
    { ratio: 4.07, amp: 0.14, decay: 1.5, beat: 2.2 },
    { ratio: 5.404, amp: 0.08, decay: 0.95, beat: 2.8 },
  ];

  const strikeLp = createBiquad('lowpass', 420, 1.2);

  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    const atk = Math.min(1, t / 0.014);
    let lSum = 0;
    let rSum = 0;
    for (let k = 0; k < partials.length; k++) {
      const p = partials[k];
      const f = baseHz * p.ratio;
      const env = Math.exp(-t / p.decay);
      // Slight L/R beating creates iconic undulating bronze bell shimmer
      lSum += Math.sin(2 * Math.PI * f * t) * p.amp * env;
      rSum += Math.sin(2 * Math.PI * (f + p.beat) * t + 0.4) * p.amp * env;
    }
    // Soft wooden mallet (shumoku) strike transient
    const mallet = i < 1600 ? strikeLp(rng() * 2 - 1) * Math.exp(-t / 0.018) * 0.45 : 0;
    const outL = (lSum * 0.36 + mallet) * atk * vel * gL;
    const outR = (rSum * 0.36 + mallet) * atk * vel * gR;
    addSample(buf, startIdx + i, outL, outR);
  }
}

/**
 * 7. DEEP O-DAIKO & SHIME-DAIKO TAIKO DRUMS + FUCHI RIM
 */
function renderODaiko(buf, startSec, vel = 0.85, pan = 0, pitchHz = 56) {
  const startIdx = Math.round(startSec * SAMPLE_RATE);
  const durSec = 1.65;
  const totalSamples = Math.round(durSec * SAMPLE_RATE);
  const [gL, gR] = panGains(pan);

  const skinBp = createBiquad('bandpass', 240, 1.4);
  const subLp = createBiquad('lowpass', 180, 0.9);
  let phase1 = 0;
  let phase2 = 0;

  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    // Realistic membrane pitch drop on impact
    const f1 = pitchHz + pitchHz * 1.45 * Math.exp(-t / 0.042);
    const f2 = (pitchHz * 2.18) + pitchHz * 1.1 * Math.exp(-t / 0.035);
    phase1 += (2 * Math.PI * f1) / SAMPLE_RATE;
    phase2 += (2 * Math.PI * f2) / SAMPLE_RATE;

    const sub = Math.sin(phase1) * Math.exp(-t / 0.42);
    const shell = Math.sin(phase2) * Math.exp(-t / 0.19) * 0.38;
    const slap = i < 2400 ? skinBp(rng() * 2 - 1) * Math.exp(-t / 0.022) * 0.72 : 0;
    const atk = Math.min(1, t / 0.004);

    // Warm saturation for authentic wooden barrel weight
    const raw = subLp(sub * 0.95) + shell + slap;
    const out = Math.tanh(raw * 1.35) * atk * vel * 0.78;
    addSample(buf, startIdx + i, out * gL, out * gR);
  }
}

function renderShimeDaiko(buf, startSec, vel = 0.65, pan = 0.22) {
  const startIdx = Math.round(startSec * SAMPLE_RATE);
  const durSec = 0.45;
  const totalSamples = Math.round(durSec * SAMPLE_RATE);
  const [gL, gR] = panGains(pan);

  const crackBp = createBiquad('bandpass', 780, 1.8);
  let phase = 0;

  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    const f = 175 + 145 * Math.exp(-t / 0.018);
    phase += (2 * Math.PI * f) / SAMPLE_RATE;
    const body = Math.sin(phase) * Math.exp(-t / 0.095);
    const crack = i < 1200 ? crackBp(rng() * 2 - 1) * Math.exp(-t / 0.014) * 0.65 : 0;
    const atk = Math.min(1, t / 0.0025);
    const out = Math.tanh((body * 0.8 + crack) * 1.2) * atk * vel * 0.54;
    addSample(buf, startIdx + i, out * gL, out * gR);
  }
}

function renderFuchiRim(buf, startSec, vel = 0.42, pan = -0.3) {
  const startIdx = Math.round(startSec * SAMPLE_RATE);
  const totalSamples = Math.round(0.14 * SAMPLE_RATE);
  const [gL, gR] = panGains(pan);
  const woodBp = createBiquad('bandpass', 1750, 5.0);

  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    const knock =
      Math.sin(2 * Math.PI * 1380 * t) * 0.45 +
      Math.sin(2 * Math.PI * 2460 * t) * 0.35 +
      woodBp(rng() * 2 - 1) * 0.5;
    const env = Math.min(1, t / 0.0012) * Math.exp(-t / 0.016);
    const out = knock * env * vel * 0.45;
    addSample(buf, startIdx + i, out * gL, out * gR);
  }
}

/**
 * 8. REFINED ELECTRONIC / TECH-CRAFT STEM (Projects & Skills fusion)
 */
function renderElectronicPulse(buf, startSec, midi, durSec, vel = 0.45, pan = 0) {
  const hz = midiToHz(midi);
  const startIdx = Math.round(startSec * SAMPLE_RATE);
  const totalSamples = Math.round(durSec * SAMPLE_RATE);
  const [gL, gR] = panGains(pan);
  const lp = createBiquad('lowpass', Math.min(1600, hz * 3.8), 1.4);
  let phase = 0;

  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    phase += (2 * Math.PI * hz) / SAMPLE_RATE;
    const sig = Math.sin(phase) * 0.65 + (Math.sin(phase * 2) * 0.25) + (Math.sin(phase * 3) * 0.1);
    const env = Math.min(1, t / 0.008) * Math.exp(-t / Math.max(0.06, durSec * 0.42));
    const out = lp(sig) * env * vel * 0.44;
    addSample(buf, startIdx + i, out * gL, out * gR);
  }
}

function renderSoftTechTick(buf, startSec, vel = 0.25, pan = 0, bright = false) {
  const startIdx = Math.round(startSec * SAMPLE_RATE);
  const totalSamples = Math.round(0.08 * SAMPLE_RATE);
  const [gL, gR] = panGains(pan);
  const bp = createBiquad('bandpass', bright ? 5800 : 2800, 3.2);

  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    const env = Math.min(1, t / 0.0015) * Math.exp(-t / (bright ? 0.014 : 0.022));
    const out = bp(rng() * 2 - 1) * env * vel * 0.42;
    addSample(buf, startIdx + i, out * gL, out * gR);
  }
}

/**
 * STUDIO STEREO HALL REVERB (4-channel Hadamard FDN with warm HF damping)
 */
function applyStereoHallReverb(buf, wetMix = 0.28, decay = 0.78) {
  const delays = [1487, 1933, 2411, 2953]; // Prime sample lengths (~34ms..67ms)
  const lines = delays.map((d) => new Float32Array(d));
  const ptrs = [0, 0, 0, 0];
  const lpStates = [0, 0, 0, 0];
  const damp = 0.34;
  const inv2 = 0.5;

  for (let i = 0; i < buf.length; i++) {
    const inL = buf.L[i];
    const inR = buf.R[i];
    const monoIn = (inL + inR) * 0.5;

    const d0 = lines[0][ptrs[0]];
    const d1 = lines[1][ptrs[1]];
    const d2 = lines[2][ptrs[2]];
    const d3 = lines[3][ptrs[3]];

    // Orthogonal 4x4 Hadamard feedback mixing matrix
    const m0 = (d0 + d1 + d2 + d3) * inv2;
    const m1 = (d0 - d1 + d2 - d3) * inv2;
    const m2 = (d0 + d1 - d2 - d3) * inv2;
    const m3 = (d0 - d1 - d2 + d3) * inv2;
    const mixed = [m0, m1, m2, m3];

    for (let c = 0; c < 4; c++) {
      lpStates[c] = lpStates[c] * damp + mixed[c] * (1 - damp);
      const inject = c % 2 === 0 ? inL * 0.45 + monoIn * 0.25 : inR * 0.45 + monoIn * 0.25;
      lines[c][ptrs[c]] = lpStates[c] * decay + inject;
      ptrs[c] = (ptrs[c] + 1) % delays[c];
    }

    const wetL = (d0 + d2) * 0.5;
    const wetR = (d1 + d3) * 0.5;
    buf.L[i] = inL * (1 - wetMix * 0.35) + wetL * wetMix;
    buf.R[i] = inR * (1 - wetMix * 0.35) + wetR * wetMix;
  }
}

/**
 * Overlap-add tail wrap so LOOP_SAMPLES wraps seamlessly with zero reverb cutoff or clicks
 */
function foldSeamlessLoop(buf, loopSamples) {
  const out = createStereoBuffer(loopSamples);
  for (let i = 0; i < loopSamples; i++) {
    out.L[i] = buf.L[i];
    out.R[i] = buf.R[i];
  }
  const tailLen = buf.length - loopSamples;
  for (let i = 0; i < tailLen && i < loopSamples; i++) {
    // Smooth cosine fade-out on the tail wrap
    const fade = Math.cos((i / tailLen) * Math.PI * 0.5);
    out.L[i] += buf.L[loopSamples + i] * fade;
    out.R[i] += buf.R[loopSamples + i] * fade;
  }
  return out;
}

/**
 * Soft-knee mastering limiter & peak normalization (target -1.8 dBFS ceiling)
 */
function masterStereoBuffer(buf, targetPeak = 0.81) {
  let maxAbs = 0.0001;
  for (let i = 0; i < buf.length; i++) {
    const a = Math.max(Math.abs(buf.L[i]), Math.abs(buf.R[i]));
    if (a > maxAbs) maxAbs = a;
  }
  const gain = targetPeak / maxAbs;
  for (let i = 0; i < buf.length; i++) {
    buf.L[i] = Math.tanh(buf.L[i] * gain * 1.05) * 0.96;
    buf.R[i] = Math.tanh(buf.R[i] * gain * 1.05) * 0.96;
  }
}

/**
 * Write 16-bit PCM WAV then encode via ffmpeg to stereo MP3 (44.1 kHz, 128 kbps)
 */
function exportMp3(buf, outputFilename) {
  const tmpWav = path.join(os.tmpdir(), `${outputFilename}.wav`);
  const outMp3 = path.join(OUT_DIR, outputFilename);

  const numChannels = 2;
  const bitsPerSample = 16;
  const byteRate = (SAMPLE_RATE * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = buf.length * blockAlign;
  const header = Buffer.alloc(44);

  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(SAMPLE_RATE, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);

  const pcm = Buffer.alloc(dataSize);
  for (let i = 0; i < buf.length; i++) {
    const l = Math.max(-1, Math.min(1, buf.L[i]));
    const r = Math.max(-1, Math.min(1, buf.R[i]));
    pcm.writeInt16LE(Math.round(l * 32767), i * 4);
    pcm.writeInt16LE(Math.round(r * 32767), i * 4 + 2);
  }

  fs.writeFileSync(tmpWav, Buffer.concat([header, pcm]));

  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-v', 'error',
      '-i', tmpWav,
      '-codec:a', 'libmp3lame',
      '-b:a', '128k',
      '-ar', String(SAMPLE_RATE),
      '-ac', '2',
      outMp3,
    ],
    { stdio: 'inherit' },
  );

  fs.unlinkSync(tmpWav);
  const stats = fs.statSync(outMp3);
  console.log(`Rendered ${outputFilename} (${(stats.size / 1024).toFixed(1)} KB, ${(buf.length / SAMPLE_RATE).toFixed(2)}s)`);
}

// ============================================================================
// MUSICAL COMPOSITION — "THE WAY OF DISCIPLINE" (32 Bars @ 78 BPM = 98.46s)
// Key: D Minor / D Hirajoshi (D, E, F, A, Bb) with Doric/Cinematic Harmony
// ============================================================================

// Harmonic Progression across 32 bars (each entry = 1 bar)
// A (1-8):   Dm -> Dm -> Bbmaj7 -> Gm7 -> Dm -> C6 -> Bbmaj7 -> Asus4
// B (9-16):  Dm9 -> C -> Bbmaj7 -> Gm9 -> Dm -> F -> Gm7 -> A7sus4
// C (17-24): Dm -> Bbmaj7 -> C -> Dm -> Bbmaj7 -> C -> Gm7 -> A7sus4 (Climax!)
// D (25-32): Dm -> Bbmaj7 -> Gm7 -> Dm -> Bbmaj7 -> C6 -> Asus4 -> Dm (Resolution)
const PROGRESSION = [
  // Section A: Opening Meditation & Discipline (Bars 0..7)
  { root: N.D2, bass: N.D1, chord: [N.D3, N.A3, N.D4, N.F4], koto: [N.D3, N.A3, N.D4, N.E4, N.F4, N.A4] },
  { root: N.D2, bass: N.D1, chord: [N.D3, N.A3, N.E4, N.F4], koto: [N.D3, N.F3, N.A3, N.D4, N.E4, N.A4] },
  { root: N.Bb1, bass: N.Bb1, chord: [N.Bb2, N.F3, N.A3, N.D4], koto: [N.Bb2, N.F3, N.A3, N.D4, N.F4, N.A4] },
  { root: N.G1, bass: N.G1, chord: [N.G2, N.D3, N.F3, N.Bb3], koto: [N.G2, N.D3, N.G3, N.Bb3, N.D4, N.F4] },
  { root: N.D2, bass: N.D1, chord: [N.D3, N.A3, N.D4, N.F4], koto: [N.D3, N.A3, N.D4, N.F4, N.A4, N.D5] },
  { root: N.C2, bass: N.C2, chord: [N.C3, N.G3, N.A3, N.E4], koto: [N.C3, N.G3, N.C4, N.E4, N.G4, N.A4] },
  { root: N.Bb1, bass: N.Bb1, chord: [N.Bb2, N.F3, N.Bb3, N.D4], koto: [N.Bb2, N.F3, N.Bb3, N.D4, N.F4, N.A4] },
  { root: N.A1, bass: N.A1, chord: [N.A2, N.E3, N.A3, N.D4, N.E4], koto: [N.A2, N.E3, N.A3, N.D4, N.E4, N.A4] },

  // Section B: Rising Focus & Craft (Bars 8..15)
  { root: N.D2, bass: N.D1, chord: [N.D3, N.A3, N.E4, N.F4, N.A4], koto: [N.D3, N.A3, N.D4, N.E4, N.F4, N.A4] },
  { root: N.C2, bass: N.C2, chord: [N.C3, N.G3, N.C4, N.E4, N.G4], koto: [N.C3, N.G3, N.C4, N.D4, N.E4, N.G4] },
  { root: N.Bb1, bass: N.Bb1, chord: [N.Bb2, N.F3, N.A3, N.D4, N.F4], koto: [N.Bb2, N.F3, N.A3, N.D4, N.F4, N.A4] },
  { root: N.G1, bass: N.G1, chord: [N.G2, N.D3, N.A3, N.Bb3, N.D4], koto: [N.G2, N.D3, N.G3, N.A3, N.Bb3, N.D4] },
  { root: N.D2, bass: N.D1, chord: [N.D3, N.A3, N.D4, N.F4, N.A4], koto: [N.D3, N.A3, N.D4, N.F4, N.A4, N.D5] },
  { root: N.F1, bass: N.F1, chord: [N.F2, N.C3, N.F3, N.A3, N.C4], koto: [N.F2, N.C3, N.F3, N.A3, N.C4, N.F4] },
  { root: N.G1, bass: N.G1, chord: [N.G2, N.D3, N.G3, N.Bb3, N.D4], koto: [N.G2, N.D3, N.F3, N.Bb3, N.D4, N.G4] },
  { root: N.A1, bass: N.A1, chord: [N.A2, N.E3, N.G3, N.D4, N.E4], koto: [N.A2, N.E3, N.A3, N.D4, N.E4, N.A4] },

  // Section C: Martial Arts Climax / Championship Drive (Bars 16..23)
  { root: N.D2, bass: N.D1, chord: [N.D3, N.A3, N.D4, N.F4, N.A4, N.D5], koto: [N.D3, N.A3, N.D4, N.E4, N.F4, N.A4] },
  { root: N.Bb1, bass: N.Bb1, chord: [N.Bb2, N.F3, N.Bb3, N.D4, N.F4, N.Bb4], koto: [N.Bb2, N.F3, N.A3, N.D4, N.F4, N.Bb4] },
  { root: N.C2, bass: N.C2, chord: [N.C3, N.G3, N.C4, N.E4, N.G4, N.C5], koto: [N.C3, N.G3, N.C4, N.E4, N.G4, N.C5] },
  { root: N.D2, bass: N.D1, chord: [N.D3, N.A3, N.D4, N.F4, N.A4, N.D5], koto: [N.D3, N.A3, N.D4, N.F4, N.A4, N.D5] },
  { root: N.Bb1, bass: N.Bb1, chord: [N.Bb2, N.F3, N.A3, N.D4, N.F4, N.A4], koto: [N.Bb2, N.F3, N.Bb3, N.D4, N.F4, N.A4] },
  { root: N.C2, bass: N.C2, chord: [N.C3, N.G3, N.C4, N.E4, N.G4, N.C5], koto: [N.C3, N.G3, N.C4, N.D4, N.E4, N.G4] },
  { root: N.G1, bass: N.G1, chord: [N.G2, N.D3, N.G3, N.Bb3, N.D4, N.G4], koto: [N.G2, N.D3, N.G3, N.Bb3, N.D4, N.F4] },
  { root: N.A1, bass: N.A1, chord: [N.A2, N.E3, N.A3, N.D4, N.E4, N.A4], koto: [N.A2, N.E3, N.A3, N.D4, N.E4, N.A4] },

  // Section D: Noble Resolution & Seamless Return (Bars 24..31)
  { root: N.D2, bass: N.D1, chord: [N.D3, N.A3, N.D4, N.F4, N.A4], koto: [N.D3, N.A3, N.D4, N.E4, N.F4, N.A4] },
  { root: N.Bb1, bass: N.Bb1, chord: [N.Bb2, N.F3, N.A3, N.D4], koto: [N.Bb2, N.F3, N.A3, N.D4, N.F4, N.A4] },
  { root: N.G1, bass: N.G1, chord: [N.G2, N.D3, N.G3, N.Bb3], koto: [N.G2, N.D3, N.G3, N.Bb3, N.D4, N.F4] },
  { root: N.D2, bass: N.D1, chord: [N.D3, N.A3, N.D4, N.F4], koto: [N.D3, N.A3, N.D4, N.F4, N.A4, N.D5] },
  { root: N.Bb1, bass: N.Bb1, chord: [N.Bb2, N.F3, N.Bb3, N.D4], koto: [N.Bb2, N.F3, N.A3, N.D4, N.F4, N.A4] },
  { root: N.C2, bass: N.C2, chord: [N.C3, N.G3, N.A3, N.E4], koto: [N.C3, N.G3, N.C4, N.E4, N.G4, N.A4] },
  { root: N.A1, bass: N.A1, chord: [N.A2, N.E3, N.A3, N.D4], koto: [N.A2, N.E3, N.A3, N.D4, N.E4, N.A4] },
  { root: N.D2, bass: N.D1, chord: [N.D3, N.A3, N.D4, N.F4], koto: [N.D3, N.A3, N.D4, N.E4, N.F4, N.A4] },
];

// Identifiable Lyrical Shakuhachi Theme across 32 bars: [bar, beatOffset, midi, durationBeats, velocity, scoopCents]
const SHAKUHACHI_MELODY = [
  // Section A — Iconic Opening Motif (Bars 0..7)
  [0, 1.0, N.A4, 2.5, 0.72, -90],
  [0, 3.5, N.Bb4, 0.5, 0.62, -30],
  [1, 0.0, N.A4, 1.5, 0.76, 0],
  [1, 1.5, N.F4, 1.0, 0.68, -40],
  [1, 2.5, N.E4, 0.75, 0.62, 0],
  [1, 3.25, N.D4, 2.25, 0.74, -65],

  [2, 2.0, N.F4, 1.0, 0.68, -50],
  [2, 3.0, N.A4, 1.0, 0.76, -40],
  [3, 0.0, N.Bb4, 1.75, 0.80, -60],
  [3, 1.75, N.A4, 0.75, 0.70, 0],
  [3, 2.5, N.G4, 1.5, 0.66, -35],

  [4, 0.5, N.A4, 1.5, 0.75, -75],
  [4, 2.0, N.D5, 1.5, 0.84, -85],
  [4, 3.5, N.C5, 0.5, 0.70, 0],
  [5, 0.0, N.A4, 2.0, 0.74, -30],
  [5, 2.5, N.G4, 1.25, 0.68, -40],

  [6, 0.0, N.F4, 1.5, 0.76, -60],
  [6, 1.5, N.A4, 1.0, 0.74, -30],
  [6, 2.5, N.F4, 1.25, 0.66, 0],
  [7, 0.0, N.E4, 3.25, 0.78, -95],

  // Section B — Emotional Development & Rise (Bars 8..15)
  [8, 0.5, N.D5, 2.0, 0.82, -85],
  [8, 2.5, N.E5, 0.75, 0.74, -30],
  [8, 3.25, N.F5, 0.75, 0.80, -25],
  [9, 0.0, N.E5, 1.75, 0.84, 0],
  [9, 1.75, N.D5, 0.75, 0.76, 0],
  [9, 2.5, N.C5, 1.5, 0.72, -35],

  [10, 0.0, N.D5, 2.0, 0.86, -70],
  [10, 2.0, N.A4, 1.75, 0.74, -40],
  [11, 0.0, N.Bb4, 1.5, 0.80, -60],
  [11, 1.5, N.A4, 1.0, 0.72, 0],
  [11, 2.5, N.G4, 1.5, 0.68, -45],

  [12, 0.0, N.A4, 1.5, 0.82, -80],
  [12, 1.5, N.D5, 1.0, 0.84, -40],
  [12, 2.5, N.F5, 1.5, 0.90, -70],
  [13, 0.0, N.E5, 1.5, 0.82, 0],
  [13, 1.5, N.C5, 1.0, 0.74, 0],
  [13, 2.5, N.A4, 1.5, 0.76, -35],

  [14, 0.0, N.Bb4, 1.75, 0.82, -55],
  [14, 1.75, N.C5, 0.75, 0.76, 0],
  [14, 2.5, N.D5, 1.25, 0.84, -40],
  [15, 0.0, N.E5, 3.0, 0.88, -90],

  // Section C — Heroic Climax / Warrior's Focus (Bars 16..23)
  [16, 0.0, N.F5, 2.0, 0.94, -85],
  [16, 2.0, N.E5, 1.0, 0.84, 0],
  [16, 3.0, N.D5, 1.0, 0.86, 0],
  [17, 0.0, N.D5, 1.5, 0.88, -40],
  [17, 1.5, N.Bb4, 1.0, 0.80, 0],
  [17, 2.5, N.A4, 1.5, 0.82, -45],

  [18, 0.0, N.C5, 1.5, 0.88, -60],
  [18, 1.5, N.D5, 1.0, 0.86, -25],
  [18, 2.5, N.E5, 1.5, 0.92, -55],
  [19, 0.0, N.D5, 3.25, 0.94, -70],

  [20, 0.5, N.F5, 1.5, 0.96, -80],
  [20, 2.0, N.G5, 1.0, 0.92, -45],
  [20, 3.0, N.F5, 1.0, 0.88, 0],
  [21, 0.0, N.E5, 2.0, 0.92, -35],
  [21, 2.0, N.C5, 1.5, 0.82, 0],

  [22, 0.0, N.D5, 1.5, 0.90, -60],
  [22, 1.5, N.Bb4, 1.0, 0.80, 0],
  [22, 2.5, N.A4, 1.5, 0.84, -40],
  [23, 0.0, N.A4, 2.25, 0.86, -50],
  [23, 2.25, N.E5, 1.5, 0.88, -95],

  // Section D — Poignant Resolution & Peaceful Cadence (Bars 24..31)
  [24, 0.0, N.F5, 2.25, 0.82, -65],
  [24, 2.25, N.E5, 0.75, 0.74, 0],
  [24, 3.0, N.D5, 1.0, 0.78, 0],
  [25, 0.0, N.D5, 2.5, 0.76, -35],
  [25, 2.5, N.A4, 1.5, 0.70, -40],

  [26, 0.5, N.Bb4, 1.5, 0.74, -55],
  [26, 2.0, N.A4, 1.0, 0.68, 0],
  [26, 3.0, N.G4, 1.0, 0.65, 0],
  [27, 0.0, N.F4, 2.5, 0.74, -60],
  [27, 2.5, N.D4, 1.5, 0.68, -40],

  [28, 0.5, N.F4, 1.5, 0.70, -50],
  [28, 2.0, N.A4, 1.75, 0.76, -65],
  [29, 0.0, N.G4, 2.0, 0.70, -35],
  [29, 2.0, N.E4, 1.75, 0.64, -40],

  [30, 0.0, N.E4, 2.5, 0.70, -70],
  [30, 2.5, N.F4, 0.75, 0.64, -20],
  [30, 3.25, N.E4, 0.75, 0.60, 0],
  [31, 0.0, N.D4, 3.6, 0.74, -85],
];

// ============================================================================
// RENDER ALL 4 SYNCHRONIZED STEMS
// ============================================================================

console.log(`Composing Soma Roy cinematic soundtrack (${TOTAL_BARS} bars @ ${BPM} BPM = ${LOOP_SEC.toFixed(2)}s)...`);

const stemMelody = createStereoBuffer(RENDER_SAMPLES);
const stemStrings = createStereoBuffer(RENDER_SAMPLES);
const stemTaiko = createStereoBuffer(RENDER_SAMPLES);
const stemElectronic = createStereoBuffer(RENDER_SAMPLES);

// --- 1. MELODY STEM: Shakuhachi + Koto + Shamisen ---
for (const [bar, beat, midi, durBeats, vel, scoop] of SHAKUHACHI_MELODY) {
  const startSec = bar * BAR_SEC + beat * BEAT_SEC;
  const durSec = durBeats * BEAT_SEC;
  renderShakuhachi(stemMelody, startSec, midi, durSec, vel, {
    pan: -0.10 + Math.sin(bar * 0.4) * 0.08,
    scoopCents: scoop,
    vibratoRate: 4.5 + (bar % 3) * 0.2,
    vibratoDepthCents: durBeats >= 2 ? 20 : 12,
    breathAmount: 0.22,
    attackSec: durBeats >= 1.5 ? 0.16 : 0.08,
    releaseSec: 0.26,
  });
}

// Koto arpeggios, glissandi & Shamisen rhythmic accents across all 32 bars
const HIRAJOSHI_GLISS = [N.D3, N.E3, N.F3, N.A3, N.Bb3, N.D4, N.E4, N.F4, N.A4, N.Bb4, N.D5, N.F5];

for (let bar = 0; bar < TOTAL_BARS; bar++) {
  const prog = PROGRESSION[bar];
  const barStart = bar * BAR_SEC;
  const isSectionA = bar < 8;
  const isSectionB = bar >= 8 && bar < 16;
  const isSectionC = bar >= 16 && bar < 24;
  const isSectionD = bar >= 24;

  // Sweeping traditional Koto glissando entering Sections B, C, and D
  if (bar === 7 || bar === 15 || bar === 23) {
    const glissStart = barStart + 3.0 * BEAT_SEC;
    HIRAJOSHI_GLISS.forEach((note, idx) => {
      const t = glissStart + idx * (BEAT_SEC / 12.5);
      renderKotoPluck(stemMelody, t, note, 2.2, 0.34 + idx * 0.025, -0.35 + (idx / 12) * 0.7);
    });
  }

  // Koto accompaniment pattern per section
  if (isSectionA || isSectionD) {
    // Elegant contemplative Koto arpeggio with occasional oshide pitch bend
    const beats = [0, 0.5, 1.0, 2.0, 2.5, 3.0, 3.5];
    const indices = [0, 2, 4, 1, 3, 5, 2];
    beats.forEach((b, k) => {
      const note = prog.koto[indices[k] % prog.koto.length];
      const bend = k === 5 && bar % 2 === 1 ? 100 : 0;
      const pan = -0.32 + (k / beats.length) * 0.64;
      renderKotoPluck(stemMelody, barStart + b * BEAT_SEC, note, 2.1, isSectionD ? 0.44 : 0.48, pan, bend);
    });
  } else if (isSectionB) {
    // Flowing 8th-note Koto motion
    const pattern = [0, 2, 3, 5, 4, 2, 3, 1];
    for (let step = 0; step < 8; step++) {
      const note = prog.koto[pattern[step] % prog.koto.length];
      const accent = step % 2 === 0 ? 0.52 : 0.38;
      const pan = -0.35 + (step / 7) * 0.70;
      renderKotoPluck(stemMelody, barStart + (step * 0.5) * BEAT_SEC, note, 1.65, accent, pan);
    }
    // Shamisen syncopated accents on beats 1.5, 2.75, 3.5
    const shamBeats = [0.0, 1.5, 2.75, 3.5];
    const shamNotes = [prog.koto[0], prog.koto[2], prog.koto[3], prog.koto[1]];
    shamBeats.forEach((b, idx) => {
      renderShamisen(stemMelody, barStart + b * BEAT_SEC, shamNotes[idx], 0.65, 0.36 + (idx === 0 ? 0.08 : 0), 0.28);
    });
  } else if (isSectionC) {
    // Driving Koto + assertive Shamisen martial rhythm
    const pattern = [0, 3, 2, 5, 4, 3, 5, 2];
    for (let step = 0; step < 8; step++) {
      const note = prog.koto[pattern[step] % prog.koto.length] + (step === 3 || step === 6 ? 12 : 0);
      const accent = step % 2 === 0 ? 0.56 : 0.42;
      renderKotoPluck(stemMelody, barStart + (step * 0.5) * BEAT_SEC, note, 1.5, accent, -0.38 + (step / 7) * 0.76);
    }
    // Energetic Shamisen ostinato
    const shamSteps = [0, 0.5, 1.5, 2.0, 2.75, 3.25, 3.5];
    shamSteps.forEach((b, idx) => {
      const note = prog.koto[idx % 4];
      renderShamisen(stemMelody, barStart + b * BEAT_SEC, note, 0.52, idx % 3 === 0 ? 0.50 : 0.36, 0.30);
    });
  }
}

// --- 2. STRINGS STEM: Cinematic Orchestral Strings + Deep Atmospheric Bass + Bonsho Temple Bells ---
for (let bar = 0; bar < TOTAL_BARS; bar++) {
  const prog = PROGRESSION[bar];
  const barStart = bar * BAR_SEC;
  const isSectionA = bar < 8;
  const isSectionB = bar >= 8 && bar < 16;
  const isSectionC = bar >= 16 && bar < 24;

  const strVel = isSectionC ? 0.74 : isSectionB ? 0.58 : isSectionA ? 0.46 : 0.48;
  const brightness = isSectionC ? 3400 : isSectionB ? 2450 : 1800;

  renderStringEnsemble(stemStrings, barStart, prog.chord, BAR_SEC + 0.55, strVel, {
    attackSec: isSectionC ? 0.45 : 0.85,
    releaseSec: 0.95,
    brightness,
  });

  // Deep atmospheric sub-contrabass
  renderDeepBass(stemStrings, barStart, prog.bass, BAR_SEC + 0.3, isSectionC ? 0.64 : 0.46);

  // Soaring high octave violin counter-line in Climax (Section C)
  if (isSectionC) {
    const highLine = [N.D5, N.F5, N.E5, N.D5, N.F5, N.G5, N.F5, N.E5];
    renderStringEnsemble(stemStrings, barStart, [highLine[bar - 16]], BAR_SEC + 0.45, 0.44, {
      attackSec: 0.5,
      releaseSec: 0.8,
      brightness: 3800,
    });
  }

  // Resonant Bonsho Temple Bells on major structural pillars
  if (bar === 0) {
    renderTempleBell(stemStrings, barStart + 0.02, midiToHz(N.D3), 0.72, -0.18);
  } else if (bar === 8) {
    renderTempleBell(stemStrings, barStart + 0.02, midiToHz(N.A2), 0.48, 0.22);
  } else if (bar === 16) {
    renderTempleBell(stemStrings, barStart + 0.02, midiToHz(N.D3), 0.78, 0.0);
  } else if (bar === 24) {
    renderTempleBell(stemStrings, barStart + 0.02, midiToHz(N.D3), 0.65, -0.15);
  } else if (bar === 30) {
    renderTempleBell(stemStrings, barStart + 2.0 * BEAT_SEC, midiToHz(N.A2), 0.52, 0.20);
  }
}

// --- 3. TAIKO STEM: Deep O-Daiko + Shime-Daiko + Fuchi Rim ---
for (let bar = 0; bar < TOTAL_BARS; bar++) {
  const barStart = bar * BAR_SEC;

  if (bar < 8) {
    // Section A: Disciplined ceremonial heartbeat
    renderODaiko(stemTaiko, barStart, 0.72, 0, 54);
    if (bar % 2 === 1) {
      renderODaiko(stemTaiko, barStart + 2.5 * BEAT_SEC, 0.55, -0.15, 58);
      renderFuchiRim(stemTaiko, barStart + 3.5 * BEAT_SEC, 0.34, -0.32);
    } else {
      renderFuchiRim(stemTaiko, barStart + 2.0 * BEAT_SEC, 0.28, 0.30);
    }
  } else if (bar < 16) {
    // Section B: Steady martial katas rhythm
    renderODaiko(stemTaiko, barStart, 0.84, 0, 54);
    renderODaiko(stemTaiko, barStart + 1.5 * BEAT_SEC, 0.68, -0.18, 58);
    renderODaiko(stemTaiko, barStart + 2.5 * BEAT_SEC, 0.78, 0.16, 52);

    // Shime-Daiko disciplined subdivisions
    renderShimeDaiko(stemTaiko, barStart + 1.0 * BEAT_SEC, 0.48, 0.26);
    renderShimeDaiko(stemTaiko, barStart + 2.0 * BEAT_SEC, 0.52, 0.22);
    renderShimeDaiko(stemTaiko, barStart + 3.25 * BEAT_SEC, 0.44, 0.28);
    renderShimeDaiko(stemTaiko, barStart + 3.5 * BEAT_SEC, 0.54, 0.20);
    renderFuchiRim(stemTaiko, barStart + 3.0 * BEAT_SEC, 0.40, -0.30);

    // Roll into Climax at bar 15
    if (bar === 15) {
      for (let s = 0; s < 8; s++) {
        renderShimeDaiko(stemTaiko, barStart + (2.0 + s * 0.25) * BEAT_SEC, 0.36 + s * 0.055, (s % 2 ? 0.24 : -0.24));
      }
      renderODaiko(stemTaiko, barStart + 3.5 * BEAT_SEC, 0.90, 0, 50);
    }
  } else if (bar < 24) {
    // Section C: Full Cinematic Championship Taiko Climax
    renderODaiko(stemTaiko, barStart, 0.96, 0, 50);
    renderODaiko(stemTaiko, barStart + 0.75 * BEAT_SEC, 0.66, -0.22, 58);
    renderODaiko(stemTaiko, barStart + 1.5 * BEAT_SEC, 0.82, 0.20, 54);
    renderODaiko(stemTaiko, barStart + 2.0 * BEAT_SEC, 0.92, 0, 50);
    renderODaiko(stemTaiko, barStart + 3.0 * BEAT_SEC, 0.80, -0.15, 56);
    if (bar % 2 === 1) {
      renderODaiko(stemTaiko, barStart + 3.5 * BEAT_SEC, 0.88, 0.18, 52);
    }

    // Driving Shime-Daiko & Fuchi accents
    const shimePattern = [0.5, 1.0, 1.25, 2.5, 2.75, 3.25, 3.75];
    shimePattern.forEach((b, idx) => {
      renderShimeDaiko(stemTaiko, barStart + b * BEAT_SEC, idx % 2 === 0 ? 0.64 : 0.50, idx % 2 === 0 ? 0.26 : -0.22);
    });
    renderFuchiRim(stemTaiko, barStart + 1.0 * BEAT_SEC, 0.48, -0.35);
    renderFuchiRim(stemTaiko, barStart + 3.0 * BEAT_SEC, 0.50, 0.35);
  } else {
    // Section D: Graceful tapering back to stillness
    if (bar < 28) {
      renderODaiko(stemTaiko, barStart, 0.72 - (bar - 24) * 0.08, 0, 54);
      renderFuchiRim(stemTaiko, barStart + 2.0 * BEAT_SEC, 0.30, -0.25);
    } else if (bar === 28 || bar === 30) {
      renderODaiko(stemTaiko, barStart, 0.45, 0, 56);
    }
  }
}

// --- 4. ELECTRONIC STEM: Subtle Software-Craft Rhythm & Glassy Pentatonic Pulse ---
for (let bar = 0; bar < TOTAL_BARS; bar++) {
  const prog = PROGRESSION[bar];
  const barStart = bar * BAR_SEC;

  // Warm muted sub-electronic bass pulse on 8th-note syncopation
  const bassSteps = [0, 0.75, 1.5, 2.0, 2.75, 3.5];
  bassSteps.forEach((b, idx) => {
    const vel = idx === 0 || idx === 3 ? 0.54 : 0.34;
    renderElectronicPulse(stemElectronic, barStart + b * BEAT_SEC, prog.root, 0.42, vel, 0);
  });

  // Minimal glassy pentatonic arpeggio (representing clean structured code)
  for (let step = 0; step < 8; step++) {
    const arpNote = prog.koto[(step * 2 + (bar % 3)) % prog.koto.length] + 12;
    const vel = step % 2 === 0 ? 0.24 : 0.16;
    const pan = -0.40 + (step / 7) * 0.80;
    renderElectronicPulse(stemElectronic, barStart + (step * 0.5) * BEAT_SEC, arpNote, 0.28, vel, pan);
  }

  // Crisp subtle micro-percussion (16th-note brushed ticks)
  for (let s = 0; s < 16; s++) {
    if (s % 2 === 0 || s === 7 || s === 15) {
      const bright = s % 4 === 2;
      renderSoftTechTick(
        stemElectronic,
        barStart + (s * 0.25) * BEAT_SEC,
        bright ? 0.30 : 0.18,
        s % 4 === 0 ? -0.22 : 0.22,
        bright,
      );
    }
  }
}

// Apply tailored studio hall reverb to each stem
console.log('Applying studio hall reverb & seamless loop wrap...');
applyStereoHallReverb(stemMelody, 0.32, 0.78);
applyStereoHallReverb(stemStrings, 0.40, 0.84);
applyStereoHallReverb(stemTaiko, 0.28, 0.74);
applyStereoHallReverb(stemElectronic, 0.18, 0.65);

// Fold reverb tails seamlessly across loop boundary & master each stem
const finalMelody = foldSeamlessLoop(stemMelody, LOOP_SAMPLES);
const finalStrings = foldSeamlessLoop(stemStrings, LOOP_SAMPLES);
const finalTaiko = foldSeamlessLoop(stemTaiko, LOOP_SAMPLES);
const finalElectronic = foldSeamlessLoop(stemElectronic, LOOP_SAMPLES);

masterStereoBuffer(finalMelody, 0.80);
masterStereoBuffer(finalStrings, 0.78);
masterStereoBuffer(finalTaiko, 0.84);
masterStereoBuffer(finalElectronic, 0.74);

exportMp3(finalMelody, 'stem-melody.mp3');
exportMp3(finalStrings, 'stem-strings.mp3');
exportMp3(finalTaiko, 'stem-taiko.mp3');
exportMp3(finalElectronic, 'stem-electronic.mp3');

// --- 5. LOADING INTRO CUE (9.5s): Single Deep Temple Bell + Rising Bamboo Flute Melody ---
console.log('Rendering loading intro cue (temple bell + rising bamboo flute)...');
const CUE_SAMPLES = Math.round(9.5 * SAMPLE_RATE);
const cueLoading = createStereoBuffer(CUE_SAMPLES);

// 0.08s: Single deep resonant Bonsho Temple Bell
renderTempleBell(cueLoading, 0.08, midiToHz(N.D3), 0.85, 0);
// Warm low string bed supporting the rising flute
renderStringEnsemble(cueLoading, 0.6, [N.D2, N.A2, N.D3, N.A3], 7.8, 0.42, {
  attackSec: 1.6,
  releaseSec: 2.2,
  brightness: 1650,
});
// Rising lyrical Shakuhachi phrase (D4 -> F4 -> A4 -> Bb4 -> D5)
renderShakuhachi(cueLoading, 1.35, N.D4, 1.45, 0.64, { scoopCents: -85, pan: -0.08, attackSec: 0.22 });
renderShakuhachi(cueLoading, 2.65, N.F4, 1.10, 0.72, { scoopCents: -55, pan: -0.04, attackSec: 0.14 });
renderShakuhachi(cueLoading, 3.65, N.A4, 1.25, 0.78, { scoopCents: -60, pan: 0.02, attackSec: 0.14 });
renderShakuhachi(cueLoading, 4.80, N.Bb4, 0.90, 0.74, { scoopCents: -30, pan: 0.06, attackSec: 0.10 });
renderShakuhachi(cueLoading, 5.60, N.D5, 2.75, 0.86, { scoopCents: -90, pan: 0.0, attackSec: 0.20, releaseSec: 0.95 });
// Delicate Koto harmonic shimmer at peak
renderKotoPluck(cueLoading, 5.65, N.D4, 3.0, 0.42, -0.25);
renderKotoPluck(cueLoading, 5.95, N.A4, 2.8, 0.38, 0.25);

applyStereoHallReverb(cueLoading, 0.38, 0.82);
// Smooth final fade-out over last 0.6s
const fadeOutLen = Math.round(0.6 * SAMPLE_RATE);
for (let i = 0; i < fadeOutLen; i++) {
  const idx = CUE_SAMPLES - fadeOutLen + i;
  const g = Math.cos((i / fadeOutLen) * Math.PI * 0.5);
  cueLoading.L[idx] *= g;
  cueLoading.R[idx] *= g;
}
masterStereoBuffer(cueLoading, 0.80);
exportMp3(cueLoading, 'cue-loading.mp3');

console.log('All soundtrack assets generated successfully in public/audio/');
