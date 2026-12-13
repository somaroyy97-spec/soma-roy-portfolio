import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Menu,
  X,
  Home,
  BookOpen,
  Briefcase,
  Cpu,
  Mail,
  Wind,
  Terminal,
  RotateCcw,
} from 'lucide-react';
import {
  DESKTOP_NAV_ITEMS,
  MOBILE_BOTTOM_NAV_ITEMS,
  resolveMobileBottomTab,
  type SectionId,
} from '../lib/navigation';
import { SITE_PROFILE } from '../data/profile';
import { useAudio } from '../context/AudioContext';
import { AudioController, MobileAudioSettingsPanel } from './AudioController';

interface NavigationProps {
  activeSection: SectionId;
  isReduced: boolean;
  onToggleMotion: () => void;
  terminalOpen: boolean;
  onToggleTerminal: () => void;
  onReplayIntro?: () => void;
}

const SakuraMark: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <g fill="#C63225">
      <path d="M16 3C18.5 7 18.8 11.2 16 14C13.2 11.2 13.5 7 16 3Z" />
      <path d="M28.4 12C24.5 14.8 20.4 15.6 17.5 13.6C19.6 10.6 24 9.5 28.4 12Z" />
      <path d="M23.7 26.5C20.2 23.6 18.1 20 19.2 16.7C22.6 17.6 24.9 21.6 23.7 26.5Z" />
      <path d="M8.3 26.5C7.1 21.6 9.4 17.6 12.8 16.7C13.9 20 11.8 23.6 8.3 26.5Z" />
      <path d="M3.6 12C8 9.5 12.4 10.6 14.5 13.6C11.6 15.6 7.5 14.8 3.6 12Z" />
    </g>
    <circle cx="16" cy="15.4" r="2" fill="#0D0D0D" />
  </svg>
);

const MobileIcon: React.FC<{ name: 'home' | 'story' | 'work' | 'skills' | 'contact' }> = ({
  name,
}) => {
  const cls = 'h-4 w-4';
  switch (name) {
    case 'home':
      return <Home className={cls} />;
    case 'story':
      return <BookOpen className={cls} />;
    case 'work':
      return <Briefcase className={cls} />;
    case 'skills':
      return <Cpu className={cls} />;
    case 'contact':
      return <Mail className={cls} />;
  }
};

export const Navigation: React.FC<NavigationProps> = ({
  activeSection,
  isReduced,
  onToggleMotion,
  terminalOpen,
  onToggleTerminal,
  onReplayIntro,
}) => {
  const { playSound } = useAudio();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const openButtonRef = useRef<HTMLButtonElement | null>(null);
  const prevSectionRef = useRef<SectionId>(activeSection);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Play subtle magnification chime when active nav pill transitions between sections
  useEffect(() => {
    if (prevSectionRef.current !== activeSection) {
      prevSectionRef.current = activeSection;
      playSound('navMagnify');
    }
  }, [activeSection, playSound]);

  useEffect(() => {
    if (!menuOpen) return;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        playSound('menuClose');
        setMenuOpen(false);
        openButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen, playSound]);

  const activeMobileTab = resolveMobileBottomTab(activeSection);

  const handleNavClick = (href: string, source: 'desktop' | 'mobile' = 'desktop') => {
    playSound(source === 'mobile' ? 'mobileNav' : 'navSelect');
    setMenuOpen(false);
    if (window.location.hash !== href) window.history.pushState(null, '', href);
    const id = href.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: isReduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <>
      {/* Top Floating Header & Desktop Liquid-Glass Navigation Capsule */}
      <header
        className={`fixed top-0 right-0 left-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'border-b border-white/10 bg-[#0d0d0d]/90 backdrop-blur-xl py-2.5'
            : 'py-4 md:py-5'
        }`}
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-5 md:px-10">
          {/* Brand Lockup matching Reference #3 (Sakura mark | SOMA ROY) */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#home');
            }}
            className="group flex items-center gap-3 whitespace-nowrap shrink-0"
            aria-label="Soma Roy — Return to top"
          >
            <SakuraMark className="h-5 w-5 transition-transform duration-300 group-hover:rotate-12 md:h-6 md:w-6" />
            <span aria-hidden="true" className="hidden h-7 w-[1px] bg-[#F1E9D8]/20 sm:block" />
            <span className="flex flex-col leading-none">
              <span className="font-serif text-base tracking-[0.26em] uppercase text-[#F1E9D8] md:text-lg">
                {SITE_PROFILE.brand}
                <span className="text-[#C63225]">.</span>
              </span>
              <span className="mt-1 hidden text-[9px] tracking-[0.26em] uppercase text-[#AAA49A] sm:block">
                {SITE_PROFILE.identityLine}
              </span>
            </span>
          </a>

          {/* Desktop Floating Liquid-Glass Capsule Navigation */}
          <nav
            aria-label="Primary portfolio navigation"
            className="liquid-glass hidden items-center gap-0.5 rounded-full px-2 py-1.5 min-[1220px]:flex"
          >
            {DESKTOP_NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onMouseEnter={() => playSound('navHover')}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.href, 'desktop');
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative flex min-h-[36px] items-center rounded-full px-3 py-1.5 text-[11px] tracking-[0.14em] uppercase transition-all duration-200 whitespace-nowrap shrink-0 min-[1370px]:px-3.5 min-[1370px]:tracking-[0.16em] ${
                    isActive
                      ? 'scale-[1.06] font-medium text-[#F1E9D8] [text-shadow:0_0_16px_rgba(198,50,37,0.7)]'
                      : 'text-[#AAA49A] hover:text-[#F1E9D8]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="desktop-nav-active-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full border border-[#C63225]/50 bg-gradient-to-b from-[#C63225]/25 to-[#8C201A]/15 shadow-[0_0_20px_rgba(198,50,37,0.3)]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute right-3 bottom-1 left-3 h-[1.5px] bg-[#C63225]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Right Utility: Audio Controller + Developer Terminal + Motion + Mobile Hamburger */}
          <div className="flex items-center gap-1.5 shrink-0 sm:gap-2">
            <AudioController isReduced={isReduced} />

            <button
              type="button"
              onClick={onToggleTerminal}
              aria-pressed={terminalOpen}
              title="Developer Terminal (Ctrl+K)"
              aria-label="Toggle developer terminal"
              className={`liquid-glass flex h-10 w-10 items-center justify-center rounded-full transition-colors shrink-0 ${
                terminalOpen
                  ? 'border-[#C63225]/65 text-[#C63225] shadow-[0_0_18px_rgba(198,50,37,0.28)]'
                  : 'text-[#AAA49A] hover:border-[#C63225]/50 hover:text-[#F1E9D8]'
              }`}
            >
              <Terminal className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                playSound('buttonClick');
                onToggleMotion();
              }}
              aria-pressed={!isReduced}
              title={isReduced ? 'Enable atmospheric motion' : 'Pause atmospheric motion'}
              aria-label={isReduced ? 'Enable atmospheric motion' : 'Pause atmospheric motion'}
              className={`liquid-glass hidden h-10 w-10 items-center justify-center rounded-full transition-colors shrink-0 sm:flex ${
                isReduced
                  ? 'text-[#AAA49A] hover:text-[#F1E9D8]'
                  : 'text-[#F1E9D8] hover:border-[#C63225]/50'
              }`}
            >
              <Wind className={`h-3.5 w-3.5 ${isReduced ? 'text-[#AAA49A]' : 'text-[#C63225]'}`} />
            </button>

            <button
              ref={openButtonRef}
              type="button"
              onClick={() => {
                playSound('menuOpen');
                setMenuOpen(true);
              }}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              className="liquid-glass flex h-10 w-10 items-center justify-center rounded-full text-[#F1E9D8] transition-colors hover:border-[#C63225]/60 min-[1220px]:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen Animated Hamburger Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: isReduced ? 0.1 : 0.25 }}
            className="fixed inset-0 z-[75] flex flex-col justify-between overflow-y-auto overscroll-contain bg-[#0D0D0D]/96 px-5 pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#F1E9D8]/10 pb-4">
              <span className="font-serif text-lg tracking-[0.26em] uppercase text-[#F1E9D8]">
                {SITE_PROFILE.brand}
                <span className="text-[#C63225]">.</span>
              </span>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => {
                  playSound('menuClose');
                  setMenuOpen(false);
                  openButtonRef.current?.focus();
                }}
                aria-label="Close navigation menu"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#F1E9D8]/20 text-[#F1E9D8] transition-colors hover:border-[#C63225]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav
              aria-label="Full navigation drawer"
              className="my-auto grid shrink-0 grid-cols-2 gap-x-5 gap-y-0.5 px-1 py-3 [@media(min-height:840px)]:grid-cols-1"
            >
              {DESKTOP_NAV_ITEMS.map((item, idx) => {
                const isActive = activeSection === item.id;
                return (
                  <motion.a
                    key={item.id}
                    href={item.href}
                    initial={isReduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: isReduced ? 0 : idx * 0.015, duration: 0.16 }}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.href, 'mobile');
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex min-h-[44px] items-center justify-between border-b border-[#F1E9D8]/8 py-2 transition-colors ${
                      isActive ? 'text-[#F1E9D8]' : 'text-[#AAA49A] hover:text-[#F1E9D8]'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="font-mono text-xs tabular-nums text-[#C63225]">
                        0{idx + 1}
                      </span>
                      <span className="font-serif text-base tracking-wide sm:text-xl">{item.label}</span>
                    </span>
                    {isActive && (
                      <span className="h-1.5 w-2 bg-[#C63225]" aria-hidden="true" />
                    )}
                  </motion.a>
                );
              })}
            </nav>

            <div className="space-y-3 border-t border-[#F1E9D8]/10 pt-3">
              <MobileAudioSettingsPanel isReduced={isReduced} />
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs tracking-[0.16em] uppercase text-[#AAA49A]">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onToggleTerminal();
                  }}
                  className="inline-flex min-h-[40px] items-center gap-2 border border-[#F1E9D8]/20 bg-[#141414] px-3 text-[11px] text-[#F1E9D8] transition-colors hover:border-[#C63225]"
                >
                  <Terminal className="h-3.5 w-3.5 text-[#C63225]" />
                  <span>Terminal</span>
                </button>
                {onReplayIntro && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onReplayIntro();
                    }}
                    className="inline-flex min-h-[40px] items-center gap-2 border border-[#F1E9D8]/20 bg-[#141414] px-3 text-[11px] text-[#F1E9D8] transition-colors hover:border-[#C63225]"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-[#C63225]" />
                    <span>Replay Intro</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    playSound('buttonClick');
                    onToggleMotion();
                  }}
                  className="min-h-[40px] border border-[#F1E9D8]/20 px-3 text-[11px] text-[#F1E9D8]"
                >
                  {isReduced ? 'Motion: Off' : 'Motion: On'}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Fixed Bottom Liquid-Glass Navigation Capsule (compact height <= 10% viewport, >=44px tap targets) */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed right-3 bottom-3 left-3 z-50 min-[1220px]:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="liquid-glass mx-auto grid max-w-md grid-cols-5 items-center rounded-full px-1.5 py-1">
          {MOBILE_BOTTOM_NAV_ITEMS.map((item) => {
            const isActive = activeMobileTab === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.href, 'mobile');
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1 text-[10px] tracking-[0.06em] transition-all duration-200 ${
                  isActive
                    ? 'scale-[1.06] font-medium text-[#F1E9D8]'
                    : 'text-[#AAA49A] hover:text-[#F1E9D8]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="mobile-nav-active-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full border border-[#C63225]/50 bg-[#C63225]/22 shadow-[0_0_16px_rgba(198,50,37,0.35)]"
                  />
                )}
                <span className={`relative z-10 ${isActive ? 'text-[#C63225]' : ''}`}>
                  <MobileIcon name={item.icon} />
                </span>
                <span className="relative z-10 whitespace-nowrap">{item.label}</span>
              </a>
            );
          })}
        </div>
      </nav>
    </>
  );
};
