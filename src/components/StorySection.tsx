import React from 'react';
import { motion } from 'motion/react';
import { SITE_PROFILE } from '../data/profile';
import { MEDIA_ASSETS } from '../data/media';
import { EditorialImage } from './EditorialImage';
import { VolumetricFogCanvas } from './VolumetricFogCanvas';
import { ScrollTextReveal } from './TextReveal';
import { useAudio } from '../context/AudioContext';

interface StorySectionProps {
  isReduced: boolean;
}

export const StorySection: React.FC<StorySectionProps> = ({ isReduced }) => {
  const { playSound } = useAudio();
  return (
    <section
      id="story"
      aria-labelledby="story-heading"
      className="relative overflow-hidden border-t border-[#F1E9D8]/10 bg-[#0D0D0D] pt-20 pb-0 md:pt-28"
    >
      <div className="mx-auto max-w-[1240px] px-5 md:px-10">
        {/* Section Header */}
        <ScrollTextReveal isReduced={isReduced}>
          <p className="font-mono text-xs tracking-[0.26em] tabular-nums text-[#AAA49A]">
            02 / 08
          </p>
          <div className="mt-2 flex items-center gap-5">
            <h2
              id="story-heading"
              className="font-serif text-3xl font-bold tracking-[0.04em] uppercase text-[#F1E9D8] md:text-5xl"
            >
              MY STORY
            </h2>
            <span aria-hidden="true" className="h-[1.5px] w-16 bg-[#C63225] md:w-24" />
          </div>
        </ScrollTextReveal>

        <div className="mt-10 grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Left: Monochrome Side-Profile Portrait + Narrative */}
          <div className="lg:col-span-5">
            <motion.div
              initial={isReduced ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="relative overflow-hidden border border-[#F1E9D8]/10 bg-[#121212]"
            >
              <EditorialImage
                src={MEDIA_ASSETS.storyPortrait.src}
                alt={MEDIA_ASSETS.storyPortrait.alt}
                className="aspect-[16/11] w-full"
                imgClassName="object-top"
                fallbackTitle="From the Dojo to the Dev Lab"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0D0D0D] to-transparent"
              />
            </motion.div>

            <ScrollTextReveal isReduced={isReduced} delay={0.04}>
              <h3 className="mt-6 font-serif text-3xl leading-[1.15] italic text-[#F1E9D8] md:text-4xl">
                {SITE_PROFILE.storyHeading}
              </h3>
            </ScrollTextReveal>

            <div className="mt-5 space-y-4 text-sm leading-[1.8] text-[#AAA49A] md:text-base">
              {SITE_PROFILE.storyLead.map((paragraph, i) => (
                <ScrollTextReveal key={i} isReduced={isReduced} delay={0.08 + i * 0.06}>
                  <p>{paragraph}</p>
                </ScrollTextReveal>
              ))}
            </div>
          </div>

          {/* Right: 3-Chapter Animated Editorial Timeline (01 Karate, 02 Academics, 03 Development) */}
          <div className="relative lg:col-span-7 lg:pl-6">
            <div className="relative pl-8 sm:pl-10">
              {/* Vertical vermilion timeline track */}
              <motion.span
                aria-hidden="true"
                initial={isReduced ? false : { scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                className="absolute top-3 bottom-3 left-[7px] w-[1px] origin-top bg-gradient-to-b from-[#C63225] via-[#C63225]/60 to-[#F1E9D8]/15"
              />

              <ol className="space-y-6">
                {SITE_PROFILE.storyChapters.map((chapter) => (
                  <li key={chapter.number}>
                    <ScrollTextReveal isReduced={isReduced}>
                      <div
                        onMouseEnter={() => playSound('storyChapter')}
                        className="relative border border-[#F1E9D8]/12 bg-[#171717]/65 p-6 transition-colors duration-200 hover:border-[#C63225]/45"
                      >
                        {/* Timeline Node */}
                        <span
                          aria-hidden="true"
                          className="absolute top-7 -left-[33px] flex h-4 w-4 items-center justify-center rounded-full border border-[#C63225] bg-[#0D0D0D] sm:-left-[41px]"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-[#C63225]" />
                        </span>

                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h4 className="font-serif text-xl font-semibold text-[#F1E9D8] md:text-2xl">
                            <span className="mr-3 font-mono text-xs tracking-[0.2em] tabular-nums text-[#C63225]">
                              {chapter.number} —
                            </span>
                            {chapter.title}
                          </h4>
                        </div>

                        <p className="mt-2 text-sm font-medium text-[#F1E9D8]/90">
                          {chapter.summary}
                        </p>
                        <p className="mt-2.5 text-sm leading-relaxed text-[#AAA49A]">
                          {chapter.detail}
                        </p>
                      </div>
                    </ScrollTextReveal>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>

      {/* Layered Monochrome Torii & Mount Fuji Atmospheric Transition Band */}
      <div className="relative mt-16 h-44 w-full overflow-hidden border-t border-[#F1E9D8]/10 sm:h-56 md:mt-24 md:h-72">
        <img
          src={MEDIA_ASSETS.storyToriiFuji.src}
          alt={MEDIA_ASSETS.storyToriiFuji.alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center opacity-75"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0D0D0D] via-transparent to-[#0D0D0D]"
        />
        <VolumetricFogCanvas preset="story" isReduced={isReduced} className="z-[2]" />
      </div>
    </section>
  );
};
