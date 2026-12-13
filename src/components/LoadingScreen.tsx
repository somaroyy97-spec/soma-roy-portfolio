import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check } from 'lucide-react';
import { MEDIA_ASSETS, CRITICAL_PRELOAD_IMAGES } from '../data/media';
import { SITE_PROFILE } from '../data/profile';
import { computeLoadingStage, LOADING_STAGES } from '../lib/navigation';
import { AtmosphereCanvas } from './AtmosphereCanvas';
import { VolumetricFogCanvas } from './VolumetricFogCanvas';
import { useAudio } from '../context/AudioContext';

interface LoadingScreenProps {
  visible: boolean;
  isReduced: boolean;
  onComplete: () => void;
}

const MAX_LOADER_MS = 5500;
const MIN_CINEMATIC_MS = 4750;
const KANJI_CHARS = ['空', '手', '道'] as const;

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  visible,
  isReduced,
  onComplete,
}) => {
  const { prefs, playSound, playLoadingCue } = useAudio();

  const [loadedAssets, setLoadedAssets] = useState(0);
  const [fontsReady, setFontsReady] = useState(false);
  const [displayPercent, setDisplayPercent] = useState(8);
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [branchFailed, setBranchFailed] = useState(false);
  const [mountainFailed, setMountainFailed] = useState(false);

  // Refs prevent re-renders from restarting the independent 3.5s safety timer
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const completedRef = useRef(false);
  const hardTimeoutRef = useRef<number | null>(null);
  const mountStartRef = useRef<number>(0);
  const targetPercentRef = useRef<number>(10);
  const displayPercentRef = useRef<number>(8);
  const assetsSettledRef = useRef<boolean>(false);

  const finishIntro = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    if (hardTimeoutRef.current !== null) {
      window.clearTimeout(hardTimeoutRef.current);
      hardTimeoutRef.current = null;
    }
    document.body.style.overflow = '';
    onCompleteRef.current();
  };

  // Independent 3.5-second hard safety cap (NEVER restarts on re-renders)
  useEffect(() => {
    if (!visible) return;
    completedRef.current = false;
    mountStartRef.current = performance.now();
    targetPercentRef.current = 12;
    displayPercentRef.current = 8;
    assetsSettledRef.current = false;
    setLoadedAssets(0);
    setFontsReady(false);
    setDisplayPercent(isReduced ? 100 : 8);

    // Lock scroll cleanly while loader overlay is active, always restored on cleanup
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    hardTimeoutRef.current = window.setTimeout(() => {
      finishIntro();
    }, MAX_LOADER_MS);

    return () => {
      if (hardTimeoutRef.current !== null) {
        window.clearTimeout(hardTimeoutRef.current);
        hardTimeoutRef.current = null;
      }
      document.body.style.overflow = prevOverflow;
    };
  }, [visible, isReduced]);

  // Synchronized audio choreography (only when visitor already enabled sound; never blocks loading)
  useEffect(() => {
    if (!visible || !prefs.enabled) return;

    void playLoadingCue();
    playSound('bellResonance');
    const brushTimer = window.setTimeout(() => playSound('inkBrush'), 450);
    const taikoTimer = window.setTimeout(() => playSound('taikoHeartbeat'), 1150);

    return () => {
      window.clearTimeout(brushTimer);
      window.clearTimeout(taikoTimer);
    };
  }, [visible, prefs.enabled, playSound, playLoadingCue]);

  // Real critical asset & font settlement (portrait + hero artwork + fonts; never waits for APIs/audio)
  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    let settled = 0;

    // Only wait for essential above-the-fold portraits & artwork
    const essentialImages = CRITICAL_PRELOAD_IMAGES.slice(0, 2);
    const total = essentialImages.length;

    const markSettled = () => {
      if (cancelled) return;
      settled += 1;
      setLoadedAssets(settled);
    };

    essentialImages.forEach((src) => {
      const img = new Image();
      img.onload = markSettled;
      img.onerror = markSettled;
      img.src = src;
    });

    const fontFallback = window.setTimeout(() => {
      if (!cancelled) setFontsReady(true);
    }, 1600);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready
        .then(() => {
          if (!cancelled) {
            window.clearTimeout(fontFallback);
            setFontsReady(true);
          }
        })
        .catch(() => {
          if (!cancelled) setFontsReady(true);
        });
    } else {
      window.clearTimeout(fontFallback);
      setFontsReady(true);
    }

    // Asset settlement safety guard at 2.4s so slow networks still progress gracefully
    const assetFallback = window.setTimeout(() => {
      if (!cancelled) {
        setLoadedAssets(total);
        setFontsReady(true);
      }
    }, 2400);

    return () => {
      cancelled = true;
      window.clearTimeout(fontFallback);
      window.clearTimeout(assetFallback);
    };
  }, [visible]);

  const totalCritical = Math.min(2, CRITICAL_PRELOAD_IMAGES.length);
  const rawStage = computeLoadingStage(loadedAssets, totalCritical, fontsReady);

  useEffect(() => {
    targetPercentRef.current = rawStage.percent;
    assetsSettledRef.current = rawStage.stage === 'ready';
  }, [rawStage.percent, rawStage.stage]);

  // Smooth rAF progress interpolation synced with 0–3.0s choreography & real readiness
  useEffect(() => {
    if (!visible) return;

    if (isReduced) {
      setDisplayPercent(100);
      const quickExit = window.setTimeout(() => finishIntro(), 220);
      return () => window.clearTimeout(quickExit);
    }

    let rafId = 0;
    let completionScheduled = false;
    let exitTimer: number | null = null;

    const tick = (now: number) => {
      const elapsed = now - mountStartRef.current;
      // Choreographed ceiling allows real progress to glide smoothly across 0.2s–2.85s
      const timelineCap = Math.min(100, Math.max(12, Math.round((elapsed / MIN_CINEMATIC_MS) * 100)));
      const effectiveTarget = assetsSettledRef.current
        ? timelineCap
        : Math.min(targetPercentRef.current, Math.min(92, timelineCap));

      const current = displayPercentRef.current;
      const next = current + (effectiveTarget - current) * 0.14;
      const rounded = Math.min(100, Math.max(current, Math.round(next)));

      if (rounded !== current) {
        displayPercentRef.current = rounded;
        setDisplayPercent(rounded);
      }

      if (assetsSettledRef.current && elapsed >= MIN_CINEMATIC_MS && rounded >= 99) {
        displayPercentRef.current = 100;
        setDisplayPercent(100);
        if (!completionScheduled) {
          completionScheduled = true;
          if (prefs.enabled) {
            playSound('kotoPluck');
            playSound('bellResonance');
          }
          exitTimer = window.setTimeout(() => {
            finishIntro();
          }, 320);
        }
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (exitTimer !== null) window.clearTimeout(exitTimer);
    };
  }, [visible, isReduced, prefs.enabled, playSound]);

  // Derive milestone completion smoothly from interpolated displayPercent
  const activeStageIndex =
    displayPercent >= 98 ? 4 : displayPercent >= 78 ? 3 : displayPercent >= 50 ? 2 : displayPercent >= 22 ? 1 : 0;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="soma-loading-screen"
          data-testid="loading-screen"
          data-loading-percent={displayPercent}
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: isReduced ? 0.14 : 0.65, ease: [0.16, 1, 0.3, 1] },
          }}
          className="fixed inset-0 z-[100] flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#101010] text-[#F1E9D8]"
          style={{
            paddingTop: 'env(safe-area-inset-top, 0px)',
            paddingBottom: 'env(safe-area-inset-bottom, 0px)',
          }}
          aria-live="polite"
          aria-label="Loading Soma Roy Portfolio"
        >
          {/* Layer 1: Subtle cinematic film grain & dark edge vignette */}
          <div aria-hidden="true" className="film-grain pointer-events-none absolute inset-0 z-[1] opacity-45" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[2] bg-[radial-gradient(ellipse_at_center,transparent_44%,rgba(8,8,8,0.82)_100%)]"
          />

          {/* Layer 2 (0–0.4s): Mountain landscape silhouette emerging through animated fog */}
          {!mountainFailed && (
            <motion.img
              src={MEDIA_ASSETS.loaderMountainPeak.src}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              onError={() => setMountainFailed(true)}
              initial={isReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 0.88, y: 0 }}
              transition={{ duration: isReduced ? 0.05 : 0.55, delay: 0, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute right-0 bottom-0 z-[2] w-[340px] max-w-[82vw] mix-blend-lighten select-none sm:w-[540px] lg:w-[680px]"
              style={{
                maskImage:
                  'radial-gradient(ellipse 84% 78% at 78% 82%, black 38%, transparent 94%)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 84% 78% at 78% 82%, black 38%, transparent 94%)',
              }}
            />
          )}

          {/* Layer 3: Upper-right crimson maple branches matching reference */}
          {!branchFailed && (
            <motion.img
              src={MEDIA_ASSETS.loaderCrimsonBranch.src}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              onError={() => setBranchFailed(true)}
              initial={isReduced ? false : { opacity: 0, x: 16 }}
              animate={{ opacity: 0.92, x: 0 }}
              transition={{ duration: isReduced ? 0.05 : 0.75, delay: isReduced ? 0 : 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute top-0 right-0 z-[3] w-[220px] max-w-[54vw] mix-blend-lighten select-none sm:w-[380px] lg:w-[460px]"
              style={{
                maskImage:
                  'linear-gradient(205deg, black 26%, rgba(0,0,0,0.85) 42%, transparent 56%)',
                WebkitMaskImage:
                  'linear-gradient(205deg, black 26%, rgba(0,0,0,0.85) 42%, transparent 56%)',
              }}
            />
          )}

          {/* Layer 4: True GPU Volumetric FBM Fog rising from the mountains */}
          <VolumetricFogCanvas preset="loading" isReduced={isReduced} className="z-[4]" />

          {/* Layer 5: Subtle drifting crimson maple petals */}
          <AtmosphereCanvas palette="crimson" density={16} isReduced={isReduced} className="z-[5]" />

          {/* Layer 6 (1.0–1.6s): Far-left Desktop Vertical Calligraphy 空手道 + Vermilion Line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[18%] left-5 z-[12] hidden flex-col items-center gap-3 md:left-8 lg:flex"
          >
            <div className="flex flex-col items-center gap-2" style={{ fontFamily: 'var(--font-jp)' }}>
              {KANJI_CHARS.map((char, idx) => (
                <motion.span
                  key={char}
                  initial={isReduced ? false : { opacity: 0, y: -10 }}
                  animate={{ opacity: 0.86, y: 0 }}
                  transition={{
                    duration: isReduced ? 0.05 : 0.36,
                    delay: isReduced ? 0 : 1.0 + idx * 0.16,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="text-[1.95rem] leading-none text-[#AAA49A] select-none"
                >
                  {char}
                </motion.span>
              ))}
            </div>
            <motion.span
              initial={isReduced ? false : { scaleY: 0, opacity: 0 }}
              animate={{ scaleY: 1, opacity: 1 }}
              transition={{
                duration: isReduced ? 0.05 : 0.55,
                delay: isReduced ? 0 : 1.35,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="mt-1 h-44 w-[1.5px] origin-top bg-gradient-to-b from-[#C63225] via-[#C63225]/65 to-transparent"
            />
          </div>

          {/* ================= MAIN RESPONSIVE COMPOSITION ================= */}
          <motion.div
            exit={isReduced ? { opacity: 0 } : { opacity: 0, y: -14, transition: { duration: 0.45 } }}
            className="relative z-[10] mx-auto flex h-full w-full max-w-[1380px] flex-col justify-between px-5 py-5 sm:px-8 md:grid md:grid-cols-12 md:items-center md:gap-8 md:px-14 md:py-0 lg:px-20"
          >
            {/* MOBILE TOP BRANDING (dedicated portrait composition < md) */}
            <motion.div
              initial={isReduced ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: isReduced ? 0.05 : 0.6, delay: isReduced ? 0 : 0.25 }}
              className="flex flex-col items-center pt-1 text-center md:hidden"
            >
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="h-[1px] w-7 bg-[#C63225]/70" />
                <span className="text-xs font-medium tracking-[0.38em] uppercase text-[#F1E9D8]">
                  {SITE_PROFILE.brand}
                </span>
                <span aria-hidden="true" className="h-[1px] w-7 bg-[#C63225]/70" />
              </div>
              <p className="mt-1 text-[9px] tracking-[0.34em] uppercase text-[#AAA49A]">
                {SITE_PROFILE.heroKicker}
              </p>
            </motion.div>

            {/* LEFT COLUMN (Desktop) / UPPER REGION (Mobile): Vermilion Ink Sun + Karate Portrait */}
            <div className="relative flex min-h-0 flex-1 items-end justify-center md:col-span-6 md:h-[94dvh] md:justify-start">
              {/* Mobile vertical Japanese calligraphy alongside portrait */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-[12%] left-0 z-[12] flex flex-col items-center gap-1.5 md:hidden"
              >
                <div className="flex flex-col items-center gap-1" style={{ fontFamily: 'var(--font-jp)' }}>
                  {KANJI_CHARS.map((char, idx) => (
                    <motion.span
                      key={char}
                      initial={isReduced ? false : { opacity: 0, y: -6 }}
                      animate={{ opacity: 0.85, y: 0 }}
                      transition={{
                        duration: isReduced ? 0.05 : 0.3,
                        delay: isReduced ? 0 : 0.9 + idx * 0.14,
                      }}
                      className="text-lg leading-none text-[#AAA49A]"
                    >
                      {char}
                    </motion.span>
                  ))}
                </div>
                <motion.span
                  initial={isReduced ? false : { scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.45, delay: 1.25 }}
                  className="mt-1 h-16 w-[1px] origin-top bg-gradient-to-b from-[#C63225] to-transparent"
                />
              </div>

              {/* 0.4–0.9s: Circular Japanese Ink-Brush Sun Reveal behind portrait */}
              <motion.div
                aria-hidden="true"
                initial={isReduced ? false : { opacity: 0, scale: 0.86, rotate: -24 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{
                  duration: isReduced ? 0.05 : 0.65,
                  delay: isReduced ? 0 : 0.4,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="pointer-events-none absolute top-[8%] left-1/2 h-[220px] w-[220px] -translate-x-1/2 sm:h-[290px] sm:w-[290px] md:top-[10%] md:left-[6%] md:h-[400px] md:w-[400px] md:translate-x-0 lg:h-[460px] lg:w-[460px]"
              >
                {/* Warm vermilion ambient halo */}
                <div className="animate-sun-breathe absolute inset-4 rounded-full bg-[#C63225]/26 blur-3xl" />
                {/* Circular Japanese brush-stroke ensō animation */}
                <svg viewBox="0 0 220 220" className="h-full w-full opacity-55">
                  <motion.circle
                    cx="110"
                    cy="110"
                    r="94"
                    fill="none"
                    stroke="#C63225"
                    strokeWidth="6"
                    strokeLinecap="round"
                    initial={isReduced ? false : { pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 0.96, opacity: 0.52 }}
                    transition={{
                      duration: isReduced ? 0.05 : 0.55,
                      delay: isReduced ? 0 : 0.4,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />
                </svg>
              </motion.div>

              {/* 0.7–1.3s: Exact HD Monochrome Karate Portrait (/images/hd/loader.webp) */}
              {!portraitFailed ? (
                <motion.img
                  src={MEDIA_ASSETS.loaderPortraitSun.src}
                  alt={MEDIA_ASSETS.loaderPortraitSun.alt}
                  referrerPolicy="no-referrer"
                  onError={() => setPortraitFailed(true)}
                  initial={
                    isReduced
                      ? false
                      : {
                          opacity: 0,
                          scale: 1.025,
                          clipPath: 'inset(8% 0% 0% 0%)',
                        }
                  }
                  animate={{
                    opacity: 1,
                    scale: 1,
                    clipPath: 'inset(0% 0% 0% 0%)',
                  }}
                  transition={{
                    duration: isReduced ? 0.05 : 0.65,
                    delay: isReduced ? 0 : 0.7,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="portrait-blend relative z-10 h-full max-h-[38dvh] w-auto max-w-full object-contain object-bottom drop-shadow-[0_24px_48px_rgba(0,0,0,0.85)] select-none md:max-h-[92dvh]"
                  fetchPriority="high"
                />
              ) : (
                /* Graceful static fallback if portrait image fails offline */
                <div
                  aria-hidden="true"
                  className="relative z-10 mb-8 flex h-48 w-48 items-center justify-center rounded-full border-4 border-[#C63225]/70 bg-[#C63225]/15 md:mb-24 md:ml-14 md:h-72 md:w-72"
                >
                  <span className="font-serif text-5xl text-[#F1E9D8]/80" style={{ fontFamily: 'var(--font-jp)' }}>
                    道
                  </span>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN (Desktop) / LOWER REGION (Mobile): Typography + Progress & 4 Milestones */}
            <div className="flex flex-col items-center justify-center pb-2 text-center md:col-span-6 md:items-start md:pb-0 md:text-left">
              {/* Desktop SOMA ROY + Personal Portfolio (1.2–2.0s) */}
              <motion.div
                initial={isReduced ? false : { opacity: 0, letterSpacing: '0.58em' }}
                animate={{ opacity: 1, letterSpacing: '0.42em' }}
                transition={{
                  duration: isReduced ? 0.05 : 0.55,
                  delay: isReduced ? 0 : 1.2,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="hidden items-center gap-4 md:flex"
              >
                <span className="text-base font-medium uppercase text-[#F1E9D8] lg:text-[1.05rem]">
                  {SITE_PROFILE.brand}
                </span>
                <motion.span
                  aria-hidden="true"
                  initial={isReduced ? false : { scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.45, delay: isReduced ? 0 : 1.35 }}
                  className="h-[1.5px] w-14 origin-left bg-[#C63225]"
                />
              </motion.div>

              <motion.p
                initial={isReduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: isReduced ? 0.05 : 0.45, delay: isReduced ? 0 : 1.3 }}
                className="mt-2 hidden text-[11px] tracking-[0.38em] uppercase text-[#AAA49A] md:block lg:text-xs"
              >
                {SITE_PROFILE.heroKicker}
              </motion.p>

              {/* Discipline Meets Code. Masked Editorial Serif Reveal (1.2–2.0s) */}
              <h1 className="mt-2 font-serif text-[clamp(2.15rem,9vw,3.1rem)] leading-[1.03] font-normal tracking-[-0.015em] text-[#F1E9D8] md:mt-5 md:text-[clamp(3.3rem,5.4vw,4.9rem)]">
                <span className="block overflow-hidden">
                  <motion.span
                    className="block"
                    initial={isReduced ? false : { y: '100%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    transition={{
                      duration: isReduced ? 0.05 : 0.55,
                      delay: isReduced ? 0 : 1.28,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    Discipline
                  </motion.span>
                </span>
                <span className="block overflow-hidden">
                  <motion.span
                    className="inline-block"
                    initial={isReduced ? false : { y: '100%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    transition={{
                      duration: isReduced ? 0.05 : 0.55,
                      delay: isReduced ? 0 : 1.44,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    Meets{' '}
                  </motion.span>
                  <motion.em
                    className="inline-block font-serif italic text-[#C63225]"
                    initial={
                      isReduced
                        ? false
                        : { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.4 }
                    }
                    animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
                    transition={{
                      duration: isReduced ? 0.05 : 0.58,
                      delay: isReduced ? 0 : 1.62,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    Code.
                  </motion.em>
                </span>
              </h1>

              {/* LEARN • BUILD • EVOLVE */}
              <motion.p
                initial={isReduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: isReduced ? 0.05 : 0.5, delay: isReduced ? 0 : 1.65 }}
                className="mt-3 flex items-center gap-3 text-[10px] tracking-[0.34em] uppercase text-[#AAA49A] sm:text-[11px] md:mt-5 md:gap-4 md:tracking-[0.38em]"
              >
                <span>LEARN</span>
                <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#C63225]" />
                <span>BUILD</span>
                <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#C63225]" />
                <span>EVOLVE</span>
              </motion.p>

              {/* 1.5–3.0s: Functional Progress Bar & 4 Connected Milestones */}
              <motion.div
                initial={isReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: isReduced ? 0.05 : 0.5, delay: isReduced ? 0 : 1.45 }}
                className="mt-5 w-full max-w-[340px] sm:max-w-[440px] md:mt-9 md:max-w-[540px]"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={displayPercent}
                    aria-label="Portfolio loading progress"
                    className="relative h-[9px] flex-1 overflow-hidden rounded-full border border-[#F1E9D8]/22 bg-[#171717]/90"
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#A5271D] via-[#C63225] to-[#D64436] transition-[width] duration-150 ease-out"
                      style={{ width: `${displayPercent}%` }}
                    />
                  </div>
                  <span className="w-10 text-right font-mono text-xs font-medium tabular-nums text-[#F1E9D8] sm:text-sm">
                    {displayPercent}%
                  </span>
                </div>

                {/* 4 Connected Circular Milestones matching reference */}
                <div className="mt-4 grid grid-cols-4 gap-1.5 sm:mt-6 sm:gap-2">
                  {LOADING_STAGES.map((step, index) => {
                    const isDone = index < activeStageIndex || displayPercent >= 100;
                    const isCurrent = index === activeStageIndex && displayPercent < 100;

                    return (
                      <div key={step.id} className="relative flex flex-col items-center text-center">
                        {/* Thin horizontal connecting rule between milestone circles */}
                        {index < LOADING_STAGES.length - 1 && (
                          <span
                            aria-hidden="true"
                            className={`absolute top-[11px] left-[calc(50%+14px)] h-[1px] w-[calc(100%-28px)] transition-colors duration-300 ${
                              isDone ? 'bg-[#C63225]/60' : 'bg-[#F1E9D8]/16'
                            }`}
                          />
                        )}

                        <span
                          className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full border transition-all duration-300 ${
                            isDone
                              ? 'border-[#C63225] bg-[#C63225] text-[#101010]'
                              : isCurrent
                                ? 'border-[#C63225] bg-[#101010] text-[#C63225] shadow-[0_0_12px_rgba(198,50,37,0.45)]'
                                : 'border-[#F1E9D8]/30 bg-[#101010] text-transparent'
                          }`}
                        >
                          {isDone ? (
                            <Check className="h-3.5 w-3.5 stroke-[2.8]" />
                          ) : isCurrent ? (
                            <>
                              {!isReduced && (
                                <span
                                  aria-hidden="true"
                                  className="absolute -inset-1 animate-ping rounded-full border border-[#C63225]/45 opacity-60"
                                />
                              )}
                              <span className="h-2 w-2 rounded-full bg-[#C63225]" />
                            </>
                          ) : null}
                        </span>

                        <span
                          className={`mt-2 text-[8px] leading-[1.25] tracking-[0.12em] uppercase transition-colors sm:mt-2.5 sm:text-[9.5px] sm:tracking-[0.14em] ${
                            isDone || isCurrent ? 'text-[#F1E9D8]/90' : 'text-[#AAA49A]/55'
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Discreet Skip Intro control (always clickable, keyboard-accessible, never blocked) */}
          <button
            type="button"
            onClick={() => {
              playSound('kotoPluck');
              finishIntro();
            }}
            className="absolute right-4 bottom-4 z-20 min-h-[38px] border border-[#F1E9D8]/18 bg-[#141414]/75 px-3.5 py-1.5 text-[10px] tracking-[0.2em] uppercase text-[#AAA49A] backdrop-blur-md transition-colors hover:border-[#C63225] hover:text-[#F1E9D8] sm:right-6 sm:bottom-6"
            style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
          >
            Skip Intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
