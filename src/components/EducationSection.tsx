import React from 'react';
import { motion } from 'motion/react';
import { GraduationCap } from 'lucide-react';
import { EDUCATION_RECORDS } from '../data/education';
import { EditorialImage } from './EditorialImage';
import { ScrollTextReveal } from './TextReveal';

interface EducationSectionProps {
  isReduced: boolean;
}

export const EducationSection: React.FC<EducationSectionProps> = ({ isReduced }) => {
  return (
    <section
      id="education"
      aria-labelledby="education-heading"
      className="relative border-t border-[#F1E9D8]/10 bg-[#0D0D0D] py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1240px] px-5 md:px-10">
        <ScrollTextReveal isReduced={isReduced}>
          <p className="font-mono text-xs tracking-[0.26em] tabular-nums text-[#AAA49A]">
            04 / 08
          </p>
          <div className="mt-2 flex items-center gap-5">
            <h2
              id="education-heading"
              className="font-serif text-3xl font-bold tracking-[0.04em] uppercase text-[#F1E9D8] md:text-5xl"
            >
              EDUCATION
            </h2>
            <span aria-hidden="true" className="h-[1.5px] w-16 bg-[#C63225] md:w-24" />
          </div>
        </ScrollTextReveal>

        <div className="mt-12 space-y-10">
          {EDUCATION_RECORDS.map((record) => (
            <article
              key={record.id}
              className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12"
            >
              {/* Left: Authentic Brainware University Campus Photograph */}
              <motion.div
                initial={isReduced ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-5"
              >
                <div className="h-full border border-[#F1E9D8]/12 bg-[#171717]">
                  <EditorialImage
                    src={record.image.src}
                    alt={record.image.alt}
                    className="h-full min-h-[240px] w-full"
                    imgClassName="grayscale contrast-110 transition-transform duration-700 hover:scale-[1.03]"
                    fallbackTitle={record.institution}
                  />
                </div>
              </motion.div>

              {/* Right: Animated Academic Timeline Detail */}
              <div className="relative flex flex-col justify-center pl-8 sm:pl-10 lg:col-span-7">
                <motion.span
                  aria-hidden="true"
                  initial={isReduced ? false : { scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute top-2 bottom-2 left-[7px] w-[1px] origin-top bg-gradient-to-b from-[#C63225] via-[#C63225]/55 to-transparent"
                />

                {/* Active Node */}
                <span
                  aria-hidden="true"
                  className="absolute top-2 left-0 flex h-4 w-4 items-center justify-center rounded-full border border-[#C63225] bg-[#0D0D0D]"
                >
                  <span className="h-2 w-2 rounded-full bg-[#C63225]" />
                </span>

                <ScrollTextReveal isReduced={isReduced}>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tracking-[0.2em] uppercase text-[#AAA49A]">
                    <span className="font-mono tabular-nums text-[#F1E9D8]">{record.timeframe}</span>
                    <span aria-hidden="true" className="text-[#C63225]">·</span>
                    <span className="text-[#C63225]">{record.status}</span>
                  </div>

                  <h3 className="mt-3 font-serif text-2xl font-bold text-[#F1E9D8] md:text-3xl">
                    {record.shortDegree}
                  </h3>

                  <p className="mt-1.5 text-base font-medium text-[#F1E9D8]/85">
                    {record.institution} ({record.institutionCode})
                  </p>
                </ScrollTextReveal>

                <ScrollTextReveal isReduced={isReduced} delay={0.07}>
                  <div className="mt-6 flex items-start gap-4 border border-[#F1E9D8]/12 bg-[#171717]/65 p-5">
                    <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-[#C63225]" />
                    <p className="text-sm leading-[1.75] text-[#AAA49A]">{record.focus}</p>
                  </div>
                </ScrollTextReveal>

                <ScrollTextReveal isReduced={isReduced} delay={0.12}>
                  <ul className="mt-5 space-y-2.5 border-t border-[#F1E9D8]/10 pt-5 text-sm text-[#AAA49A]">
                    {record.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1 w-4 shrink-0 bg-[#C63225]/80"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </ScrollTextReveal>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
