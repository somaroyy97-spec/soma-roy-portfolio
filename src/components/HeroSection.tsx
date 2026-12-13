import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ArrowDown, Award, Code2, GraduationCap } from 'lucide-react';
import { SITE_PROFILE } from '../data/profile';
import { MEDIA_ASSETS } from '../data/media';
import { AtmosphereCanvas } from './AtmosphereCanvas';
import { VolumetricFogCanvas } from './VolumetricFogCanvas';
import { HeroUnitReveal, MaskedLineReveal } from './TextReveal';
import { useAudio } from '../context/AudioContext';

interface HeroSectionProps {
  isReduced: boolean;
  heroRevealReady?: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  isReduced,
  heroRevealReady = true,
}) => {
  const { playSound } = useAudio();
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const revealReady = isReduced || heroRevealReady;

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (isReduced || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setPointer({ x: nx, y: ny });
  };

  const handlePointerLeave = () => {
    setPointer({ x: 0, y: 0 });
  };

  const scrollToSection = (id: string) => {
    playSound('buttonClick');
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: isReduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="home"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="Hero — Soma Roy, Built With Discipline"
      className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#0D0D0D] pt-[calc(4.65rem+env(safe-area-inset-top))] pb-[calc(5.55rem+env(safe-area-inset-bottom))] md:pt-24 min-[1220px]:pb-10"
    >
      {/* Layer 1: Film grain & subtle obsidian vignette */}
      <div aria-hidden="true" className="film-grain pointer-events-none absolute inset-0 z-[1] opacity-40" />

      {/* Layer 2: Misty Mountain & Torii Landscape (bottom-center / left desktop atmosphere) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[44%] overflow-hidden"
        style={{
          transform: isReduced
            ? undefined
            : `translate3d(${pointer.x * -10}px, ${pointer.y * -6}px, 0)`,
          transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Soft distant mountain ridge SVG silhouette */}
        <svg
          viewBox="0 0 1440 340"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-full w-full opacity-95"
        >
          <path
            d="M0 190 L130 225 L260 250 L390 232 L540 245 L690 215 L840 245 L1030 205 L1220 235 L1440 195 L1440 340 L0 340 Z"
            fill="#141413"
          />
          <path
            d="M0 240 L180 265 L350 285 L520 260 L710 282 L940 255 L1180 278 L1440 245 L1440 340 L0 340 Z"
            fill="#0F0F0F"
          />
        </svg>

        {/* Authentic Torii gate silhouette extracted from Reference #3 with soft radial blend */}
        <img
          src={MEDIA_ASSETS.heroTorii.src}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute bottom-0 left-[10%] hidden w-[55%] opacity-85 mix-blend-lighten brightness-90 contrast-110 select-none md:block"
          style={{
            maskImage:
              'radial-gradient(ellipse 56% 52% at 50% 58%, black 20%, transparent 86%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 56% 52% at 50% 58%, black 20%, transparent 86%)',
          }}
        />
      </div>

      {/* Layer 3: Multi-layer GPU WebGL FBM Volumetric Mountain & Midground Fog (behind portrait) */}
      <VolumetricFogCanvas
        preset="hero"
        isReduced={isReduced}
        parallax={pointer}
        className="z-[3]"
      />

      {/* Layer 4: Outer-Edge Cherry Blossom Extension (far top-right only, never intersecting face) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-14 right-0 z-[5] hidden w-[240px] md:block lg:w-[290px]"
        style={{
          transform: isReduced
            ? undefined
            : `translate3d(${pointer.x * 14}px, ${pointer.y * 8}px, 0)`,
          transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <img
          src={MEDIA_ASSETS.heroBlossoms.src}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="h-auto w-full opacity-60 mix-blend-lighten select-none"
          style={{
            maskImage: 'radial-gradient(ellipse 85% 85% at 88% 18%, black 38%, transparent 92%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 85% 85% at 88% 18%, black 38%, transparent 92%)',
          }}
        />
      </div>

      {/* Layer 5: Desktop Right Karate Portrait + Luminous Vermilion Sun (exact Reference #3) */}
      <div
        className="pointer-events-none absolute right-[max(1%,calc(50%-720px))] -bottom-1 z-[4] hidden h-[90%] w-[51%] max-w-[750px] items-end justify-end md:flex lg:right-[max(4%,calc(50%-680px))]"
        style={{
          transform: isReduced
            ? undefined
            : `translate3d(${pointer.x * 12}px, ${pointer.y * 8}px, 0)`,
          transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Subtle illuminating vermilion aura behind the textured sun */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0.25, scale: 0.92 }}
          animate={{ opacity: 0.85, scale: 1 }}
          transition={{ duration: isReduced ? 0.1 : 1.4, ease: [0.16, 1, 0.3, 1] }}
          className="animate-sun-breathe absolute bottom-[15%] right-[10%] aspect-square w-[82%] rounded-full bg-[#C63225]/15 blur-3xl"
        />

        <motion.img
          src={MEDIA_ASSETS.heroPortraitSun.src}
          alt={MEDIA_ASSETS.heroPortraitSun.alt}
          referrerPolicy="no-referrer"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: isReduced ? 0.1 : 1.05, ease: [0.16, 1, 0.3, 1] }}
          className="portrait-blend relative z-10 h-auto max-h-full w-auto max-w-full select-none"
          fetchPriority="high"
        />
      </div>

      {/* Layer 5b: Subtle Lower-Third Foreground Volumetric Fog Wisps (kept below face & copy) */}
      <VolumetricFogCanvas
        preset="hero-foreground"
        isReduced={isReduced}
        parallax={pointer}
        className="z-[5]"
      />

      {/* Layer 6: Far-Right Vertical Japanese Calligraphy (空手道) + Red Hanko Seal (Reference #3) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[54%] right-4 z-[6] hidden -translate-y-1/2 flex-col items-center gap-3 md:flex lg:right-8"
      >
        <span
          className="text-4xl leading-none tracking-[0.22em] text-[#F1E9D8]/85 drop-shadow-[0_4px_14px_rgba(0,0,0,0.8)] lg:text-[2.6rem]"
          style={{ writingMode: 'vertical-rl', fontFamily: 'var(--font-jp)' }}
        >
          空手
        </span>
        <span
          className="flex h-10 w-10 items-center justify-center border-2 border-[#C63225] bg-[#0D0D0D]/55 text-xl text-[#C63225] shadow-[0_0_16px_rgba(198,50,37,0.35)]"
          style={{ fontFamily: 'var(--font-jp)' }}
        >
          道
        </span>
      </div>

      {/* Layer 7: Falling Cherry Blossom Petals Canvas */}
      <AtmosphereCanvas palette="sakura" density={24} isReduced={isReduced} className="z-[7]" />

      {/* FOREGROUND EDITORIAL CONTENT */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-between px-5 md:px-10">
        {/* ================= DESKTOP HERO COMPOSITION (matches Reference #3) ================= */}
        <div className="hidden flex-1 flex-col justify-center md:flex">
          <div className="max-w-[660px] pt-6 lg:max-w-[760px]">
            {/* 1. Kicker + Hairline Rule */}
            <HeroUnitReveal
              ready={revealReady}
              isReduced={isReduced}
              delay={0.04}
              duration={0.36}
              y={10}
              className="flex items-center gap-5"
            >
              <span className="text-xs tracking-[0.36em] uppercase text-[#AAA49A]">
                {SITE_PROFILE.heroKicker}
              </span>
              <span aria-hidden="true" className="h-[1px] w-36 bg-[#F1E9D8]/35" />
            </HeroUnitReveal>

            {/* 2. Oversized BUILT WITH DISCIPLINE. Headline — masked line reveal (75ms stagger) */}
            <h1 className="relative mt-4 font-serif text-[clamp(3.6rem,7.65vw,6.85rem)] leading-[0.91] font-bold tracking-[-0.024em] uppercase text-[#F1E9D8]">
              <MaskedLineReveal
                ready={revealReady}
                isReduced={isReduced}
                delay={0.1}
                duration={0.46}
              >
                BUILT
              </MaskedLineReveal>
              <MaskedLineReveal
                ready={revealReady}
                isReduced={isReduced}
                delay={0.175}
                duration={0.46}
              >
                WITH
              </MaskedLineReveal>
              <span className="relative inline-block">
                <MaskedLineReveal
                  ready={revealReady}
                  isReduced={isReduced}
                  delay={0.25}
                  duration={0.46}
                  maskClassName="relative z-10"
                >
                  <span className="italic">DISCIPLINE</span>
                  <span className="text-[#F1E9D8]">.</span>
                </MaskedLineReveal>
                {/* Signature Vermilion Japanese Ink Brushstroke beneath DISCIPLINE */}
                <motion.svg
                  aria-hidden="true"
                  viewBox="0 0 560 44"
                  preserveAspectRatio="none"
                  initial={isReduced ? false : { opacity: 0, scaleX: 0.72 }}
                  animate={revealReady ? { opacity: 1, scaleX: 1 } : { opacity: 0, scaleX: 0.72 }}
                  transition={{
                    duration: isReduced ? 0.01 : 0.44,
                    delay: revealReady && !isReduced ? 0.3 : 0,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="pointer-events-none absolute -bottom-3 left-[18%] z-0 h-7 w-[88%] origin-left lg:-bottom-4 lg:h-9"
                >
                  <path
                    d="M8 24 C115 11, 290 6, 488 12 C522 13, 548 19, 554 24 C480 28, 360 31, 224 34 C128 36, 48 34, 6 29 Z"
                    fill="#C63225"
                    opacity="0.92"
                  />
                  <path
                    d="M52 33 C170 29, 340 27, 520 34 C440 39, 260 40, 88 38 Z"
                    fill="#8C201A"
                    opacity="0.82"
                  />
                </motion.svg>
              </span>
            </h1>

            {/* 3. Editorial Italic Serif Subtitle with thin vermilion vertical marker */}
            <HeroUnitReveal
              ready={revealReady}
              isReduced={isReduced}
              delay={0.38}
              duration={0.4}
              y={12}
              className="mt-9 flex max-w-[min(44vw,34rem)] items-stretch gap-4"
            >
              <span aria-hidden="true" className="w-[2px] shrink-0 bg-[#C63225]" />
              <p className="font-serif text-[clamp(1rem,1.54vw,1.22rem)] leading-snug italic text-[#F1E9D8]/95">
                {SITE_PROFILE.heroSubtitle}
              </p>
            </HeroUnitReveal>

            {/* 4. Primary CTA Button animated as a single cohesive unit */}
            <HeroUnitReveal
              ready={revealReady}
              isReduced={isReduced}
              delay={0.48}
              duration={0.4}
              y={12}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <button
                type="button"
                onMouseEnter={() => playSound('buttonHover')}
                onClick={() => scrollToSection('projects')}
                className="group inline-flex min-h-[48px] items-center gap-4 border border-[#F1E9D8]/55 bg-[#0D0D0D]/55 px-7 py-3 text-xs font-medium tracking-[0.24em] uppercase text-[#F1E9D8] backdrop-blur-sm transition-all duration-200 hover:border-[#C63225] hover:bg-[#C63225]/18 hover:shadow-[0_0_28px_rgba(198,50,37,0.28)] whitespace-nowrap"
              >
                <span>{SITE_PROFILE.heroCta}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1.5" />
              </button>
            </HeroUnitReveal>
          </div>
        </div>

        {/* Desktop Bottom Identity Highlights Strip + Scroll Indicator */}
        <HeroUnitReveal
          ready={revealReady}
          isReduced={isReduced}
          delay={0.56}
          duration={0.38}
          y={10}
          className="relative z-10 hidden items-end justify-between pt-7 md:flex"
        >
          <div className="hero-credentials flex flex-wrap items-center gap-y-3">
            {SITE_PROFILE.heroHighlights.map((item, idx) => (
              <div
                key={item.label}
                className={`flex items-center gap-3 ${
                  idx > 0 ? 'border-l border-[#F1E9D8]/18 pl-6 lg:pl-8' : ''
                } ${idx < SITE_PROFILE.heroHighlights.length - 1 ? 'pr-6 lg:pr-8' : ''}`}
              >
                <span className="flex h-9 w-9 items-center justify-center text-[#C63225]">
                  {item.icon === 'medal' && <Award className="h-6 w-6 stroke-[1.6]" />}
                  {item.icon === 'code' && <Code2 className="h-6 w-6 stroke-[1.6]" />}
                  {item.icon === 'education' && <GraduationCap className="h-6 w-6 stroke-[1.6]" />}
                </span>
                <div className="leading-tight">
                  <span className="block text-[10px] font-medium tracking-[0.22em] uppercase text-[#F1E9D8]">
                    {item.label}
                  </span>
                  <span className="mt-0.5 block text-[10px] tracking-[0.2em] uppercase text-[#AAA49A]">
                    {item.detail}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onMouseEnter={() => playSound('buttonHover')}
            onClick={() => scrollToSection('about')}
            aria-label="Scroll down to About section"
            className="group flex flex-col items-center gap-2 drop-shadow-lg px-1 py-2 text-[10px] tracking-[0.28em] uppercase text-[#AAA49A] transition-colors hover:text-[#F1E9D8]"
          >
            <span className="h-12 w-[1px] bg-gradient-to-b from-[#F1E9D8] via-[#F1E9D8]/50 to-transparent" />
            <span>SCROLL</span>
            <ArrowDown className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-y-1" />
          </button>
        </HeroUnitReveal>

        {/* ================= MOBILE HERO COMPOSITION (matches Reference #1 top strip) ================= */}
        <div className="flex flex-1 flex-col justify-between gap-2 md:hidden">
          <div>
            <HeroUnitReveal
              ready={revealReady}
              isReduced={isReduced}
              delay={0.04}
              duration={0.34}
              y={8}
            >
              <p className="text-[11px] tracking-[0.26em] uppercase text-[#AAA49A]">
                {SITE_PROFILE.mobileIdentityLine}
              </p>
            </HeroUnitReveal>

            <h1 className="mt-2 font-condensed text-[clamp(2.6rem,min(14.4vw,7.2svh),4.5rem)] leading-[0.92] font-bold tracking-[0.01em] uppercase text-[#F1E9D8]">
              <MaskedLineReveal
                ready={revealReady}
                isReduced={isReduced}
                delay={0.1}
                duration={0.44}
              >
                DISCIPLINE
              </MaskedLineReveal>
              <MaskedLineReveal
                ready={revealReady}
                isReduced={isReduced}
                delay={0.175}
                duration={0.44}
              >
                MEETS
              </MaskedLineReveal>
              <MaskedLineReveal
                ready={revealReady}
                isReduced={isReduced}
                delay={0.25}
                duration={0.44}
                className="text-[#f0523e]"
              >
                CODE.
              </MaskedLineReveal>
            </h1>
          </div>

          {/* Mobile Portrait + Vermilion Sun + Vertical Calligraphy (exact Reference #1 composition) */}
          <div className="relative flex min-h-[190px] flex-1 items-center justify-center">
            <div
              aria-hidden="true"
              className="animate-sun-breathe pointer-events-none absolute top-4 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-[#C63225]/35 blur-3xl"
            />
            <img
              src={MEDIA_ASSETS.loaderPortraitSun.src}
              alt={MEDIA_ASSETS.loaderPortraitSun.alt}
              referrerPolicy="no-referrer"
              className="portrait-blend relative z-10 h-auto max-h-[clamp(190px,calc(76svh-270px),480px)] w-auto max-w-[92%]"
              fetchPriority="high"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-4 right-1 z-20 text-3xl tracking-[0.2em] text-[#AAA49A]/85"
              style={{ writingMode: 'vertical-rl', fontFamily: 'var(--font-jp)' }}
            >
              空手道
            </span>
          </div>

          {/* Mobile Identity Line + Explore My Journey CTA */}
          <div className="relative z-10 space-y-3">
            <HeroUnitReveal
              ready={revealReady}
              isReduced={isReduced}
              delay={0.38}
              duration={0.38}
              y={10}
            >
              <p className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-center text-xs text-[#F1E9D8]/85">
                <span>BCA Student</span>
                <span aria-hidden="true" className="text-[#C63225]">·</span>
                <span>Software Developer</span>
                <span aria-hidden="true" className="text-[#C63225]">·</span>
                <span>AI Automation</span>
                <span aria-hidden="true" className="text-[#C63225]">·</span>
                <span>Karate Athlete</span>
              </p>
            </HeroUnitReveal>

            <HeroUnitReveal
              ready={revealReady}
              isReduced={isReduced}
              delay={0.48}
              duration={0.38}
              y={10}
            >
              <button
                type="button"
                onClick={() => scrollToSection('about')}
                className="flex min-h-[48px] w-full items-center justify-center gap-3 border border-[#F1E9D8]/45 bg-[#171717]/75 px-5 py-3 text-sm font-medium text-[#F1E9D8] backdrop-blur-sm transition-colors hover:border-[#C63225] hover:bg-[#C63225]/20"
              >
                <span>{SITE_PROFILE.mobileHeroCta}</span>
                <ArrowRight className="h-4 w-4 text-[#C63225]" />
              </button>
            </HeroUnitReveal>
          </div>
        </div>
      </div>
    </section>
  );
};
