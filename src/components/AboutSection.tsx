import React from 'react';
import { motion } from 'motion/react';
import {
  GraduationCap,
  Code2,
  Award,
  Trophy,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { SITE_PROFILE, type IdentityHighlight } from '../data/profile';
import { MEDIA_ASSETS } from '../data/media';
import { EditorialImage } from './EditorialImage';
import { ScrollTextReveal } from './TextReveal';
import { useAudio } from '../context/AudioContext';

interface AboutSectionProps {
  isReduced: boolean;
}

const HighlightIcon: React.FC<{ icon: IdentityHighlight['icon'] }> = ({ icon }) => {
  const cls = 'h-5 w-5 text-[#C63225] transition-transform duration-300 group-hover:scale-110';
  switch (icon) {
    case 'education':
      return <GraduationCap className={cls} />;
    case 'code':
      return <Code2 className={cls} />;
    case 'belt':
      return <ShieldCheck className={cls} />;
    case 'medal':
      return <Award className={cls} />;
    case 'trophy':
      return <Trophy className={cls} />;
    case 'judge':
      return <Scale className={cls} />;
  }
};

export const AboutSection: React.FC<AboutSectionProps> = ({ isReduced }) => {
  const { playSound } = useAudio();
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative border-t border-[#F1E9D8]/10 bg-[#0D0D0D] py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1240px] px-5 md:px-10">
        {/* Editorial Section Number + Heading */}
        <ScrollTextReveal isReduced={isReduced}>
          <p className="font-mono text-xs tracking-[0.26em] tabular-nums text-[#AAA49A]">
            01 / 08
          </p>
          <div className="mt-2 flex items-center gap-5">
            <h2
              id="about-heading"
              className="font-serif text-3xl font-bold tracking-[0.04em] uppercase text-[#F1E9D8] md:text-5xl"
            >
              ABOUT
            </h2>
            <span aria-hidden="true" className="h-[1.5px] w-16 bg-[#C63225] md:w-24" />
          </div>
        </ScrollTextReveal>

        <div className="mt-10 grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Left Column: Editorial Bio + 6-Item Hairline Grid (matches Reference #1) */}
          <div className="lg:col-span-7">
            <ScrollTextReveal isReduced={isReduced} delay={0.07}>
              <p className="max-w-2xl text-base leading-[1.75] text-[#F1E9D8]/88 md:text-lg">
                {SITE_PROFILE.aboutIntro}
              </p>
            </ScrollTextReveal>

            {/* Hairline Editorial Grid — no generic colorful cards */}
            <div className="mt-10 grid grid-cols-1 border-t border-l border-[#F1E9D8]/12 sm:grid-cols-2">
              {SITE_PROFILE.aboutHighlights.map((item, idx) => (
                <ScrollTextReveal
                  key={item.id}
                  isReduced={isReduced}
                  delay={(idx % 2) * 0.05}
                  className="border-r border-b border-[#F1E9D8]/12 bg-[#0D0D0D]"
                >
                  <div
                    tabIndex={0}
                    onMouseEnter={() => playSound('buttonHover')}
                    onFocus={() => playSound('buttonHover')}
                    className="group relative h-full p-5 transition-colors duration-200 hover:bg-[#171717]/80 focus-visible:bg-[#171717]"
                  >
                    <div className="flex items-start gap-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#C63225]/30 bg-[#171717] transition-all duration-200 group-hover:scale-105 group-hover:border-[#C63225] group-hover:shadow-[0_0_20px_rgba(198,50,37,0.3)] group-focus-visible:scale-105 group-focus-visible:border-[#C63225]">
                        <HighlightIcon icon={item.icon} />
                      </span>
                      <div>
                        <h3 className="text-sm font-semibold tracking-wide text-[#F1E9D8]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#AAA49A]">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                  </div>
                </ScrollTextReveal>
              ))}
            </div>
          </div>

          {/* Right Column: Monochrome Brainware University Editorial Photograph */}
          <motion.div
            initial={isReduced ? false : { opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <figure className="relative border border-[#F1E9D8]/12 bg-[#171717]">
              <EditorialImage
                src={MEDIA_ASSETS.brainwareCampus.src}
                alt={MEDIA_ASSETS.brainwareCampus.alt}
                className="aspect-[4/3] w-full"
                imgClassName="grayscale contrast-110 transition-transform duration-700 hover:scale-[1.03]"
                fallbackTitle="Brainware University"
              />
              <ScrollTextReveal
                as="figcaption"
                isReduced={isReduced}
                delay={0.06}
                className="flex items-center justify-between border-t border-[#F1E9D8]/10 px-4 py-3 text-xs text-[#AAA49A]"
              >
                <span className="tracking-[0.14em] uppercase text-[#F1E9D8]/85">
                  Brainware University
                </span>
                <span>BCA · 2025 – 2028</span>
              </ScrollTextReveal>
            </figure>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
