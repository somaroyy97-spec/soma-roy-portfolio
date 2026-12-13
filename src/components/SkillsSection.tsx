import React, { useEffect, useRef, useState } from 'react';
import {
  SKILL_CATEGORIES,
  TECHNICAL_SKILLS,
  type SkillCategoryId,
} from '../data/skills';
import { SkillIcon } from './SkillIcons';
import { ScrollTextReveal } from './TextReveal';
import { useAudio } from '../context/AudioContext';

interface SkillsSectionProps {
  isReduced: boolean;
}

export const SkillsSection: React.FC<SkillsSectionProps> = ({ isReduced }) => {
  const { playSound } = useAudio();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<'all' | SkillCategoryId>('all');

  // Pause floating icon animations automatically when section is outside viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const visibleCategories =
    selectedCategory === 'all'
      ? SKILL_CATEGORIES
      : SKILL_CATEGORIES.filter((c) => c.id === selectedCategory);

  return (
    <section
      id="skills"
      ref={sectionRef}
      aria-labelledby="skills-heading"
      className={`relative border-t border-[#F1E9D8]/10 bg-[#0D0D0D] py-20 md:py-28 ${
        !inView ? 'paused-motion' : ''
      }`}
    >
      <div className="mx-auto max-w-[1240px] px-5 md:px-10">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <ScrollTextReveal isReduced={isReduced}>
              <p className="font-mono text-xs tracking-[0.26em] tabular-nums text-[#AAA49A]">
                07 / 08
              </p>
              <div className="mt-2 flex items-center gap-5">
                <h2
                  id="skills-heading"
                  className="font-serif text-3xl font-bold tracking-[0.04em] uppercase text-[#F1E9D8] md:text-5xl"
                >
                  TECHNICAL SKILLS
                </h2>
                <span aria-hidden="true" className="h-[1.5px] w-16 bg-[#C63225] md:w-24" />
              </div>
            </ScrollTextReveal>
            <ScrollTextReveal isReduced={isReduced} delay={0.07}>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#AAA49A] md:text-base">
                Tools, languages, and workflows used to build reliable, practical web applications.
              </p>
            </ScrollTextReveal>
          </div>

          {/* Interactive Category Filter Control */}
          <ScrollTextReveal isReduced={isReduced} delay={0.1}>
            <div
              role="group"
              aria-label="Filter technical skills by category"
              className="flex flex-wrap gap-1.5"
            >
              <button
                type="button"
                onClick={() => {
                  playSound('buttonClick');
                  setSelectedCategory('all');
                }}
                aria-pressed={selectedCategory === 'all'}
                className={`min-h-[38px] border px-3.5 py-1.5 text-[11px] tracking-[0.14em] uppercase transition-colors whitespace-nowrap ${
                  selectedCategory === 'all'
                    ? 'border-[#C63225] bg-[#C63225]/15 text-[#F1E9D8]'
                    : 'border-[#F1E9D8]/15 bg-[#141414]/80 text-[#AAA49A] hover:border-[#F1E9D8]/35 hover:text-[#F1E9D8]'
                }`}
              >
                All
              </button>
              {SKILL_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    playSound('buttonClick');
                    setSelectedCategory(cat.id);
                  }}
                  aria-pressed={selectedCategory === cat.id}
                  className={`min-h-[38px] border px-3.5 py-1.5 text-[11px] tracking-[0.14em] uppercase transition-colors whitespace-nowrap ${
                    selectedCategory === cat.id
                      ? 'border-[#C63225] bg-[#C63225]/15 text-[#F1E9D8]'
                      : 'border-[#F1E9D8]/15 bg-[#141414]/80 text-[#AAA49A] hover:border-[#F1E9D8]/35 hover:text-[#F1E9D8]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </ScrollTextReveal>
        </div>

        {/* Categorized Obsidian, Ivory & Vermilion Editorial Skill Grid */}
        <div className="mt-12 space-y-10">
          {visibleCategories.map((category) => {
            const categorySkills = TECHNICAL_SKILLS.filter((s) => s.category === category.id);

            return (
              <div key={category.id} className="border-t border-[#F1E9D8]/10 pt-6">
                <ScrollTextReveal isReduced={isReduced}>
                  <div className="flex items-center gap-3">
                    <span aria-hidden="true" className="h-[1px] w-5 bg-[#C63225]/80" />
                    <h3 className="text-xs font-medium tracking-[0.24em] uppercase text-[#AAA49A]">
                      {category.label}
                    </h3>
                  </div>
                </ScrollTextReveal>

                <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {categorySkills.map((skill, idx) => (
                    <li key={skill.id}>
                      <ScrollTextReveal isReduced={isReduced} delay={(idx % 5) * 0.04}>
                        <div
                          tabIndex={0}
                          onMouseEnter={() => playSound('skillPop')}
                          onFocus={() => playSound('skillPop')}
                          aria-label={`${skill.name} — ${category.label}`}
                          className="animate-skill-float group relative flex flex-col items-center justify-center border border-[#F1E9D8]/12 bg-[#141414]/90 px-4 py-5 text-center shadow-[0_8px_24px_rgba(0,0,0,0.4)] transition-all duration-200 hover:-translate-y-1 hover:border-[#C63225]/65 hover:bg-[#171717] hover:shadow-[0_14px_30px_rgba(0,0,0,0.55),0_0_24px_rgba(198,50,37,0.18)] focus-visible:-translate-y-1 focus-visible:border-[#C63225] focus-visible:bg-[#171717]"
                          style={{
                            animationDelay: `${(idx % 5) * 0.45}s`,
                          }}
                        >
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-0 left-0 h-2 w-2 border-t border-l border-[#C63225]/45 transition-colors duration-200 group-hover:border-[#C63225]"
                          />
                          <span className="flex h-12 w-12 items-center justify-center border border-[#C63225]/32 bg-[#0D0D0D] text-[#C63225] transition-all duration-200 group-hover:scale-110 group-hover:border-[#C63225] group-hover:bg-[#C63225]/12 group-hover:text-[#F1E9D8] group-hover:shadow-[0_0_20px_rgba(198,50,37,0.3)]">
                            <SkillIcon icon={skill.icon} className="h-7 w-7" />
                          </span>
                          <span className="mt-3.5 text-xs font-medium tracking-[0.06em] text-[#F1E9D8]/92 transition-colors duration-200 group-hover:text-[#F1E9D8]">
                            {skill.name}
                          </span>
                        </div>
                      </ScrollTextReveal>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
