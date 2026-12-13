import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Award,
  ShieldCheck,
  Star,
  Scale,
  X,
  ChevronLeft,
  ChevronRight,
  FileCheck,
} from 'lucide-react';
import {
  KARATE_DATA,
  type KarateAchievement,
  type KarateGalleryItem,
} from '../data/karate';
import { EditorialImage } from './EditorialImage';
import { VolumetricFogCanvas } from './VolumetricFogCanvas';
import { ScrollTextReveal } from './TextReveal';
import { useAudio } from '../context/AudioContext';

interface KarateSectionProps {
  isReduced: boolean;
}

const AchievementIcon: React.FC<{ icon: KarateAchievement['icon'] }> = ({ icon }) => {
  const cls = 'h-5 w-5 text-[#C63225]';
  switch (icon) {
    case 'medal':
      return <Award className={cls} />;
    case 'belt':
      return <ShieldCheck className={cls} />;
    case 'star':
      return <Star className={cls} />;
    case 'judge':
      return <Scale className={cls} />;
  }
};

export const KarateSection: React.FC<KarateSectionProps> = ({ isReduced }) => {
  const { playSound } = useAudio();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [selectedCredential, setSelectedCredential] = useState<KarateAchievement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const activePhoto: KarateGalleryItem | null =
    lightboxIndex !== null ? KARATE_DATA.gallery[lightboxIndex] ?? null : null;

  useEffect(() => {
    if (lightboxIndex === null && !selectedCredential) return;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
        setSelectedCredential(null);
      } else if (lightboxIndex !== null && e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % KARATE_DATA.gallery.length,
        );
      } else if (lightboxIndex !== null && e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + KARATE_DATA.gallery.length) % KARATE_DATA.gallery.length,
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex, selectedCredential]);

  return (
    <section
      id="karate"
      aria-labelledby="karate-heading"
      className="relative overflow-hidden border-t border-[#F1E9D8]/10 bg-[#0D0D0D] py-20 md:py-28"
    >
      {/* Dynamic volumetric dojo fog atmosphere */}
      <VolumetricFogCanvas preset="karate" isReduced={isReduced} className="z-[2]" />

      <div className="relative z-10 mx-auto max-w-[1240px] px-5 md:px-10">
        {/* Heading */}
        <ScrollTextReveal isReduced={isReduced}>
          <p className="font-mono text-xs tracking-[0.26em] tabular-nums text-[#AAA49A]">
            05 / 08
          </p>
          <div className="mt-2 flex items-center gap-5">
            <h2
              id="karate-heading"
              className="font-serif text-3xl font-bold tracking-[0.04em] uppercase text-[#F1E9D8] md:text-5xl"
            >
              {KARATE_DATA.heading}
            </h2>
            <span aria-hidden="true" className="h-[1.5px] w-16 bg-[#C63225] md:w-24" />
          </div>
        </ScrollTextReveal>
        <ScrollTextReveal isReduced={isReduced} delay={0.08}>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#AAA49A] md:text-base">
            {KARATE_DATA.subheading}
          </p>
        </ScrollTextReveal>

        {/* Main Editorial Split: Left Back-of-Gi Portrait with Red Sun | Right Karate Achievements */}
        <div className="mt-12 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Portrait matching Reference #1 column 3 */}
          <motion.div
            initial={isReduced ? false : { opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex justify-center lg:col-span-5"
          >
            <div
              aria-hidden="true"
              className="animate-sun-breathe pointer-events-none absolute top-10 left-1/2 h-60 w-60 -translate-x-1/2 rounded-full bg-[#C63225]/28 blur-3xl"
            />
            <div className="relative w-full max-w-[380px] overflow-hidden border border-[#F1E9D8]/12 bg-[#0D0D0D]">
              <EditorialImage
                src={KARATE_DATA.heroImage.src}
                alt={KARATE_DATA.heroImage.alt}
                className="aspect-[3/4] w-full"
                imgClassName="object-cover object-top"
                fallbackTitle="Karate-do"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0D0D0D] to-transparent"
              />
            </div>
          </motion.div>

          {/* Right: 4 Verified Achievements with Hairline Separators */}
          <div className="lg:col-span-7">
            <ul className="divide-y divide-[#F1E9D8]/12 border-y border-[#F1E9D8]/12">
              {KARATE_DATA.achievements.map((achievement) => (
                <li key={achievement.id}>
                  <ScrollTextReveal isReduced={isReduced}>
                    <div className="group flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-center">
                      <div className="flex items-start gap-4">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#C63225]/35 bg-[#171717] transition-all duration-200 group-hover:scale-105 group-hover:border-[#C63225] group-hover:shadow-[0_0_20px_rgba(198,50,37,0.3)]">
                          <AchievementIcon icon={achievement.icon} />
                        </span>
                        <div>
                          <h3 className="font-serif text-lg font-semibold text-[#F1E9D8] md:text-xl">
                            {achievement.title}
                          </h3>
                          <p className="mt-0.5 text-xs tracking-[0.14em] uppercase text-[#C63225]">
                            {achievement.subtitle}
                          </p>
                          <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#AAA49A]">
                            {achievement.description}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onMouseEnter={() => playSound('taikoResonance')}
                        onClick={() => {
                          playSound('achievement');
                          setSelectedCredential(achievement);
                        }}
                        className="inline-flex min-h-[40px] shrink-0 items-center gap-2 self-start border border-[#F1E9D8]/20 px-3.5 py-2 text-[11px] tracking-[0.16em] uppercase text-[#AAA49A] transition-colors hover:border-[#C63225] hover:text-[#F1E9D8] sm:self-center whitespace-nowrap"
                      >
                        <FileCheck className="h-3.5 w-3.5 text-[#C63225]" />
                        <span>Details</span>
                      </button>
                    </div>
                  </ScrollTextReveal>
                </li>
              ))}
            </ul>

            {/* 3-Photo Monochrome Gallery Strip (matches Reference #1 column 3) */}
            <div className="mt-8">
              <ScrollTextReveal isReduced={isReduced}>
                <p className="text-[11px] tracking-[0.24em] uppercase text-[#AAA49A]">
                  Dojo & Competition Photography
                </p>
              </ScrollTextReveal>
              <div className="mt-4 grid grid-cols-3 gap-3 sm:gap-4">
                {KARATE_DATA.gallery.map((photo, idx) => (
                  <ScrollTextReveal key={photo.id} isReduced={isReduced} delay={idx * 0.06}>
                    <button
                      type="button"
                      onClick={() => {
                        playSound('galleryOpen');
                        setLightboxIndex(idx);
                      }}
                      aria-label={`View karate photograph: ${photo.title}`}
                      className="group relative block w-full overflow-hidden border border-[#F1E9D8]/14 bg-[#171717] text-left transition-colors hover:border-[#C63225]/70"
                    >
                      <EditorialImage
                        src={photo.src}
                        alt={photo.alt}
                        className="aspect-[3/4] w-full"
                        imgClassName="grayscale contrast-115 transition-transform duration-500 group-hover:scale-105"
                        fallbackTitle={photo.title}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-2.5 sm:p-3"
                      >
                        <span className="block text-[11px] font-medium text-[#F1E9D8] sm:text-xs">
                          {photo.title}
                        </span>
                      </div>
                    </button>
                  </ScrollTextReveal>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Photography Lightbox Modal */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[85] flex items-center justify-center bg-black/88 p-4 backdrop-blur-md"
            onClick={() => {
              playSound('galleryClose');
              setLightboxIndex(null);
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl border border-[#F1E9D8]/16 bg-[#121212] p-4 sm:p-6"
            >
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] tracking-[0.22em] uppercase text-[#C63225]">
                    Karate Gallery · {(lightboxIndex ?? 0) + 1} / {KARATE_DATA.gallery.length}
                  </p>
                  <h3 className="mt-0.5 font-serif text-xl text-[#F1E9D8]">
                    {activePhoto.title}
                  </h3>
                </div>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={() => {
                    playSound('galleryClose');
                    setLightboxIndex(null);
                  }}
                  aria-label="Close photograph viewer"
                  className="flex h-11 w-11 items-center justify-center border border-[#F1E9D8]/20 text-[#AAA49A] hover:border-[#C63225] hover:text-[#F1E9D8]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mx-auto max-h-[62vh] overflow-hidden border border-[#F1E9D8]/10 bg-[#0D0D0D]">
                <img
                  src={activePhoto.src}
                  alt={activePhoto.alt}
                  referrerPolicy="no-referrer"
                  className="mx-auto max-h-[60vh] w-auto object-contain grayscale contrast-110"
                />
              </div>

              <p className="mt-4 text-sm text-[#AAA49A]">{activePhoto.caption}</p>

              <div className="mt-5 flex items-center justify-between border-t border-[#F1E9D8]/10 pt-4">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((prev) =>
                      prev === null
                        ? 0
                        : (prev - 1 + KARATE_DATA.gallery.length) % KARATE_DATA.gallery.length,
                    )
                  }
                  className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#F1E9D8]/20 px-4 text-xs tracking-[0.14em] uppercase text-[#F1E9D8] hover:border-[#C63225]"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((prev) =>
                      prev === null ? 0 : (prev + 1) % KARATE_DATA.gallery.length,
                    )
                  }
                  className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#F1E9D8]/20 px-4 text-xs tracking-[0.14em] uppercase text-[#F1E9D8] hover:border-[#C63225]"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Achievement & Supplied Credential Viewer Modal */}
      <AnimatePresence>
        {selectedCredential && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="credential-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[85] flex items-center justify-center bg-black/84 p-4 backdrop-blur-md"
            onClick={() => {
              playSound('galleryClose');
              setSelectedCredential(null);
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg border border-[#F1E9D8]/16 bg-[#121212] p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] tracking-[0.22em] uppercase text-[#C63225]">
                    Verified Achievement
                  </p>
                  <h3
                    id="credential-modal-title"
                    className="mt-1 font-serif text-2xl text-[#F1E9D8]"
                  >
                    {selectedCredential.title}
                  </h3>
                </div>
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={() => {
                    playSound('galleryClose');
                    setSelectedCredential(null);
                  }}
                  aria-label="Close credential details"
                  className="flex h-11 w-11 items-center justify-center border border-[#F1E9D8]/20 text-[#AAA49A] hover:border-[#C63225] hover:text-[#F1E9D8]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#AAA49A]">
                {selectedCredential.description}
              </p>

              {selectedCredential.certificateAsset ? (
                <div className="mt-5 border border-[#F1E9D8]/14 bg-[#0D0D0D] p-2">
                  <img
                    src={selectedCredential.certificateAsset}
                    alt={`${selectedCredential.title} official certificate`}
                    referrerPolicy="no-referrer"
                    className="max-h-[48vh] w-full object-contain"
                  />
                </div>
              ) : (
                <div className="mt-5 border border-[#F1E9D8]/12 bg-[#171717]/60 p-4 text-xs leading-relaxed text-[#AAA49A]">
                  <a href="#contact" onClick={() => setSelectedCredential(null)} className="underline underline-offset-4 text-[#F1E9D8]">Contact me for credential details</a>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
