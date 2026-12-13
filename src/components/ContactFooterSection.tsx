import React, { useState } from 'react';
import {
  Linkedin,
  Github,
  Mail,
  FileText,
  Copy,
  Check,
  ArrowUpRight,
  Wind,
} from 'lucide-react';
import { SITE_PROFILE } from '../data/profile';
import { SOCIAL_LINKS } from '../data/social';
import { MEDIA_ASSETS } from '../data/media';
import { DESKTOP_NAV_ITEMS } from '../lib/navigation';
import { AtmosphereCanvas } from './AtmosphereCanvas';
import { VolumetricFogCanvas } from './VolumetricFogCanvas';
import { ScrollTextReveal } from './TextReveal';
import { PWAInstallButton } from './PWAControls';
import { useAudio } from '../context/AudioContext';

interface ContactFooterSectionProps {
  isReduced: boolean;
  onToggleMotion: () => void;
}

/**
 * Official-silhouette Linktree emblem inheriting currentColor to match the
 * obsidian, warm ivory, and vermilion editorial palette.
 */
const LinktreeIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path d="M13.5108 5.85343L17.5158 1.73642L19.8404 4.11701L15.6393 8.12199H21.5488V11.4268H15.6113L19.8404 15.5345L17.5158 17.8684L11.7744 12.099L6.03299 17.8684L3.70842 15.5438L7.93745 11.4361H2V8.12199H7.90944L3.70842 4.11701L6.03299 1.73642L10.038 5.85343V0H13.5108V5.85343ZM10.038 16.16H13.5108V24.0019H10.038V16.16Z" />
  </svg>
);

export const ContactFooterSection: React.FC<ContactFooterSectionProps> = ({
  isReduced,
  onToggleMotion,
}) => {
  const { playSound } = useAudio();
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);

  const handleCopyEmail = async () => {
    if (!SOCIAL_LINKS.email.address) return;
    setCopyFailed(false);
    try {
      await navigator.clipboard.writeText(SOCIAL_LINKS.email.address);
      playSound('emailCopy');
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopyFailed(true);
      playSound('error');
    }
  };

  const scrollToSection = (href: string) => {
    playSound('navSelect');
    const id = href.replace('#', '');
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: isReduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <>
      {/* 08 / 08 CONTACT SECTION */}
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="relative border-t border-[#F1E9D8]/10 bg-[#0D0D0D] py-20 md:py-28"
      >
        <div className="mx-auto max-w-[1240px] px-5 md:px-10">
          <ScrollTextReveal isReduced={isReduced}>
            <p className="font-mono text-xs tracking-[0.26em] tabular-nums text-[#AAA49A]">
              08 / 08
            </p>
            <div className="mt-2 flex items-center gap-5">
              <h2
                id="contact-heading"
                className="font-serif text-3xl font-bold tracking-[0.04em] uppercase text-[#F1E9D8] md:text-5xl"
              >
                CONTACT
              </h2>
              <span aria-hidden="true" className="h-[1.5px] w-16 bg-[#C63225] md:w-24" />
            </div>
          </ScrollTextReveal>

          <ScrollTextReveal isReduced={isReduced} delay={0.07}>
            <p className="mt-5 font-serif text-2xl italic text-[#F1E9D8] md:text-4xl">
              {SITE_PROFILE.contactHeading}
            </p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#AAA49A] md:text-base">
              {SITE_PROFILE.contactSubheading}
            </p>
          </ScrollTextReveal>

          {/* Direct Contact Channels matching Reference #1 Contact Column */}
          <div className="mt-10 divide-y divide-[#F1E9D8]/12 border-y border-[#F1E9D8]/12">
            {/* Email Row with Copy Action */}
            {SOCIAL_LINKS.email.address && (
              <ScrollTextReveal isReduced={isReduced}>
                <div className="group flex flex-wrap items-center justify-between gap-4 py-5">
                  <a
                    href={`mailto:${SOCIAL_LINKS.email.address}`}
                    className="flex min-h-[44px] items-center gap-4 text-left transition-colors hover:text-[#C63225]"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#C63225]/35 bg-[#171717] text-[#C63225] transition-transform duration-200 group-hover:scale-110 group-hover:border-[#C63225]">
                      <Mail className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block text-xs tracking-[0.16em] uppercase text-[#AAA49A]">
                        Email
                      </span>
                      <span className="mt-0.5 block text-base font-medium text-[#F1E9D8]">
                        {SOCIAL_LINKS.email.address}
                      </span>
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy Soma Roy email address"
                    className="inline-flex min-h-[42px] items-center gap-2 border border-[#F1E9D8]/20 bg-[#171717] px-4 py-2 text-xs tracking-[0.16em] uppercase text-[#F1E9D8] transition-colors hover:border-[#C63225]"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#C63225]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-[#AAA49A]" />
                        <span aria-live="polite">{copyFailed ? 'Select email to copy' : 'Copy Email'}</span>
                      </>
                    )}
                  </button>
                </div>
              </ScrollTextReveal>
            )}

            {/* LinkedIn Row */}
            <ScrollTextReveal isReduced={isReduced} delay={0.04}>
              <div className="group flex flex-wrap items-center justify-between gap-4 py-5">
                <a
                  href={SOCIAL_LINKS.linkedin.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[44px] flex-1 items-center justify-between gap-4"
                >
                  <span className="flex items-center gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#C63225]/35 bg-[#171717] text-[#C63225] transition-transform duration-200 group-hover:scale-110 group-hover:border-[#C63225]">
                      <Linkedin className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block text-xs tracking-[0.16em] uppercase text-[#AAA49A]">
                        LinkedIn
                      </span>
                      <span className="mt-0.5 block text-base font-medium text-[#F1E9D8]">
                        {SOCIAL_LINKS.linkedin.handle}
                      </span>
                    </span>
                  </span>
                  <ArrowUpRight className="h-5 w-5 text-[#AAA49A] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C63225]" />
                </a>
              </div>
            </ScrollTextReveal>

            {/* GitHub Row */}
            <ScrollTextReveal isReduced={isReduced} delay={0.08}>
              <div className="group flex flex-wrap items-center justify-between gap-4 py-5">
                <a
                  href={SOCIAL_LINKS.github.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[44px] flex-1 items-center justify-between gap-4"
                >
                  <span className="flex items-center gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#C63225]/35 bg-[#171717] text-[#C63225] transition-transform duration-200 group-hover:scale-110 group-hover:border-[#C63225]">
                      <Github className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block text-xs tracking-[0.16em] uppercase text-[#AAA49A]">
                        GitHub
                      </span>
                      <span className="mt-0.5 block text-base font-medium text-[#F1E9D8]">
                        {SOCIAL_LINKS.github.handle}
                      </span>
                    </span>
                  </span>
                  <ArrowUpRight className="h-5 w-5 text-[#AAA49A] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C63225]" />
                </a>
              </div>
            </ScrollTextReveal>

            {/* Linktree Row */}
            {SOCIAL_LINKS.linktree.url && (
              <ScrollTextReveal isReduced={isReduced} delay={0.12}>
                <div className="group flex flex-wrap items-center justify-between gap-4 py-5">
                  <a
                    href={SOCIAL_LINKS.linktree.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onMouseEnter={() => playSound('socialHover')}
                    onClick={() => playSound('socialClick')}
                    className="flex min-h-[44px] flex-1 items-center justify-between gap-4"
                  >
                    <span className="flex items-center gap-4">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#C63225]/35 bg-[#171717] text-[#C63225] transition-transform duration-200 group-hover:scale-110 group-hover:border-[#C63225]">
                        <LinktreeIcon className="h-5 w-5" />
                      </span>
                      <span>
                        <span className="block text-xs tracking-[0.16em] uppercase text-[#AAA49A]">
                          Linktree
                        </span>
                        <span className="mt-0.5 block text-base font-medium text-[#F1E9D8]">
                          {SOCIAL_LINKS.linktree.handle}
                        </span>
                      </span>
                    </span>
                    <ArrowUpRight className="h-5 w-5 text-[#AAA49A] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C63225]" />
                  </a>
                </div>
              </ScrollTextReveal>
            )}
          </div>

          {/* 5-Icon Quick Action Bar: LinkedIn, GitHub, Linktree, Email, CV */}
          <ScrollTextReveal isReduced={isReduced} delay={0.08} className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={SOCIAL_LINKS.linkedin.url}
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={() => playSound('socialHover')}
              onClick={() => playSound('socialClick')}
              title="LinkedIn Profile"
              aria-label="Open Soma Roy LinkedIn profile"
              className="group inline-flex min-h-[44px] items-center gap-2.5 border border-[#F1E9D8]/20 bg-[#171717] px-4 py-2 text-xs tracking-[0.16em] uppercase text-[#F1E9D8] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C63225] hover:shadow-[0_8px_24px_rgba(198,50,37,0.2)]"
            >
              <Linkedin className="h-4 w-4 text-[#C63225] transition-transform group-hover:scale-110" />
              <span>LinkedIn</span>
            </a>

            <a
              href={SOCIAL_LINKS.github.url}
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={() => playSound('socialHover')}
              onClick={() => playSound('socialClick')}
              title="GitHub Profile"
              aria-label="Open Soma Roy GitHub profile"
              className="group inline-flex min-h-[44px] items-center gap-2.5 border border-[#F1E9D8]/20 bg-[#171717] px-4 py-2 text-xs tracking-[0.16em] uppercase text-[#F1E9D8] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C63225] hover:shadow-[0_8px_24px_rgba(198,50,37,0.2)]"
            >
              <Github className="h-4 w-4 text-[#C63225] transition-transform group-hover:scale-110" />
              <span>GitHub</span>
            </a>

            {SOCIAL_LINKS.linktree.url && (
              <a
                href={SOCIAL_LINKS.linktree.url}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => playSound('socialHover')}
                onClick={() => playSound('socialClick')}
                title="Linktree Hub"
                aria-label="Open Soma Roy Linktree"
                className="group inline-flex min-h-[44px] items-center gap-2.5 border border-[#F1E9D8]/20 bg-[#171717] px-4 py-2 text-xs tracking-[0.16em] uppercase text-[#F1E9D8] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C63225]"
              >
                <LinktreeIcon className="h-4 w-4 text-[#C63225] transition-transform group-hover:scale-110" />
                <span>Linktree</span>
              </a>
            )}

            {SOCIAL_LINKS.email.address && (
              <a
                href={`mailto:${SOCIAL_LINKS.email.address}`}
                onMouseEnter={() => playSound('socialHover')}
                onClick={() => playSound('socialClick')}
                title={`Email ${SOCIAL_LINKS.email.address}`}
                aria-label="Send email to Soma Roy"
                className="group inline-flex min-h-[44px] items-center gap-2.5 border border-[#F1E9D8]/20 bg-[#171717] px-4 py-2 text-xs tracking-[0.16em] uppercase text-[#F1E9D8] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C63225]"
              >
                <Mail className="h-4 w-4 text-[#C63225] transition-transform group-hover:scale-110" />
                <span>Email</span>
              </a>
            )}

            <button
              type="button"
              onMouseEnter={() => playSound('socialHover')}
              onClick={() => scrollToSection('#resume')}
              title="Jump to Curriculum Vitae"
              aria-label="View Resume and CV section"
              className="group inline-flex min-h-[44px] items-center gap-2.5 border border-[#F1E9D8]/20 bg-[#171717] px-4 py-2 text-xs tracking-[0.16em] uppercase text-[#F1E9D8] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C63225]"
            >
              <FileText className="h-4 w-4 text-[#C63225] transition-transform group-hover:scale-110" />
              <span>CV</span>
            </button>
          </ScrollTextReveal>
        </div>
      </section>

      {/* CINEMATIC FOOTER (Mt. Fuji, Glowing Vermilion Sun, Crimson Blossoms & Petals — matches Reference #1) */}
      <footer className="relative overflow-hidden border-t border-[#F1E9D8]/12 bg-[#0D0D0D] pb-safe-nav lg:pb-12">
        {/* Top Atmospheric Mount Fuji + Red Sun + Blossoms Canvas */}
        <div className="relative h-56 w-full overflow-hidden sm:h-72 md:h-80">
          {/* Glowing sun aura */}
          <div
            aria-hidden="true"
            className="animate-sun-breathe pointer-events-none absolute top-[18%] left-1/2 h-44 w-44 -translate-x-1/2 rounded-full bg-[#C63225]/35 blur-3xl sm:h-56 sm:w-56"
          />

          <img
            src={MEDIA_ASSETS.footerFujiSun.src}
            alt={MEDIA_ASSETS.footerFujiSun.alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center opacity-90"
          />

          {/* Seamless top/bottom dark vignette & volumetric drifting mountain mist */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0D0D0D] via-transparent to-[#0D0D0D]"
          />
          <VolumetricFogCanvas preset="footer" isReduced={isReduced} className="z-[2]" />

          {/* Subtle falling crimson petals */}
          <AtmosphereCanvas palette="crimson" density={14} isReduced={isReduced} className="z-[3]" />
        </div>

        {/* Footer Content */}
        <div className="relative z-10 mx-auto max-w-[1240px] px-5 pt-4 md:px-10">
          <ScrollTextReveal
            isReduced={isReduced}
            className="flex flex-col justify-between gap-8 border-b border-[#F1E9D8]/12 pb-8 md:flex-row md:items-end"
          >
            <div>
              <p className="font-serif text-2xl tracking-[0.26em] uppercase text-[#F1E9D8]">
                {SITE_PROFILE.brand}
                <span className="text-[#C63225]">.</span>
              </p>
              <p className="mt-2 text-xs tracking-[0.26em] uppercase text-[#AAA49A]">
                {SITE_PROFILE.philosophy} · {SITE_PROFILE.signature}
              </p>
            </div>

            {/* Quick Navigation */}
            <nav aria-label="Footer quick links" className="flex flex-wrap gap-x-6 gap-y-2.5">
              {DESKTOP_NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.href);
                  }}
                  className="text-xs tracking-[0.14em] uppercase text-[#AAA49A] transition-colors hover:text-[#F1E9D8]"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </ScrollTextReveal>

          {/* Bottom Row: Social Icons, PWA Install, Motion Toggle, Signature */}
          <ScrollTextReveal
            isReduced={isReduced}
            delay={0.06}
            className="flex flex-col items-center justify-between gap-6 pt-8 md:flex-row"
          >
            {/* Consistent 5-Icon Social Strip */}
            <div className="flex items-center gap-3">
              <a
                href={SOCIAL_LINKS.linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => playSound('socialHover')}
                onClick={() => playSound('socialClick')}
                aria-label="LinkedIn"
                title="LinkedIn"
                className="flex h-11 w-11 items-center justify-center border border-[#F1E9D8]/18 bg-[#171717] text-[#F1E9D8] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C63225] hover:text-[#C63225]"
              >
                <Linkedin className="h-4 w-4" />
              </a>
              <a
                href={SOCIAL_LINKS.github.url}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => playSound('socialHover')}
                onClick={() => playSound('socialClick')}
                aria-label="GitHub"
                title="GitHub"
                className="flex h-11 w-11 items-center justify-center border border-[#F1E9D8]/18 bg-[#171717] text-[#F1E9D8] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C63225] hover:text-[#C63225]"
              >
                <Github className="h-4 w-4" />
              </a>
              {SOCIAL_LINKS.linktree.url && (
                <a
                  href={SOCIAL_LINKS.linktree.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => playSound('socialHover')}
                  onClick={() => playSound('socialClick')}
                  aria-label="Linktree"
                  title="Linktree"
                  className="flex h-11 w-11 items-center justify-center border border-[#F1E9D8]/18 bg-[#171717] text-[#F1E9D8] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C63225] hover:text-[#C63225]"
                >
                  <LinktreeIcon className="h-4 w-4" />
                </a>
              )}
              {SOCIAL_LINKS.email.address && (
                <a
                  href={`mailto:${SOCIAL_LINKS.email.address}`}
                  onMouseEnter={() => playSound('socialHover')}
                  onClick={() => playSound('socialClick')}
                  aria-label="Email"
                  title="Email"
                  className="flex h-11 w-11 items-center justify-center border border-[#F1E9D8]/18 bg-[#171717] text-[#F1E9D8] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C63225] hover:text-[#C63225]"
                >
                  <Mail className="h-4 w-4" />
                </a>
              )}
              <button
                type="button"
                onMouseEnter={() => playSound('socialHover')}
                onClick={() => scrollToSection('#resume')}
                aria-label="Resume and CV"
                title="Resume / CV"
                className="flex h-11 w-11 items-center justify-center border border-[#F1E9D8]/18 bg-[#171717] text-[#F1E9D8] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C63225] hover:text-[#C63225]"
              >
                <FileText className="h-4 w-4" />
              </button>
            </div>

            {/* Utility Controls: Install PWA + Motion Preference */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <PWAInstallButton compact />
              <button
                type="button"
                onClick={() => {
                  playSound('buttonClick');
                  onToggleMotion();
                }}
                aria-pressed={!isReduced}
                className="inline-flex min-h-[40px] items-center gap-2 border border-[#F1E9D8]/18 bg-[#171717] px-3 py-1.5 text-[11px] tracking-[0.14em] uppercase text-[#AAA49A] transition-colors hover:border-[#C63225] hover:text-[#F1E9D8]"
              >
                <Wind className="h-3.5 w-3.5 text-[#C63225]" />
                <span>{isReduced ? 'Enable Motion' : 'Reduce Motion'}</span>
              </button>
            </div>

            <p className="max-w-lg text-center text-[11px] leading-relaxed text-[#AAA49A]">
              <a className="underline underline-offset-2" href="https://commons.wikimedia.org/wiki/File:Brainware-university.jpg" target="_blank" rel="noreferrer">Campus photo by Partha J S</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer" className="underline underline-offset-2">CC BY-SA 4.0</a> · Shown in grayscale<br />
              Portraits and karate scenes are AI illustrations.
            </p>
            <p className="font-serif text-sm italic text-[#F1E9D8]/85">
              {SITE_PROFILE.footerSignature}
            </p>
          </ScrollTextReveal>
        </div>
      </footer>
    </>
  );
};
