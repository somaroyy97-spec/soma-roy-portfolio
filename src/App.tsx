import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoadingScreen } from './components/LoadingScreen';
import { Navigation } from './components/Navigation';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { StorySection } from './components/StorySection';
import { ProjectsSection } from './components/ProjectsSection';
import { EducationSection } from './components/EducationSection';
import { KarateSection } from './components/KarateSection';
import { ResumeSection } from './components/ResumeSection';
import { SkillsSection } from './components/SkillsSection';
import { ContactFooterSection } from './components/ContactFooterSection';
import { OfflineBanner } from './components/PWAControls';

import { AudioProvider, useAudio } from './context/AudioContext';
import { useActiveSection } from './hooks/useActiveSection';
import { useEnvironmentalMotion } from './hooks/useReducedMotion';
import { shouldSkipIntro, type SectionId } from './lib/navigation';

const DeveloperTerminal = lazy(() => import('./components/DeveloperTerminal').then(m => ({ default: m.DeveloperTerminal })));
const SESSION_INTRO_KEY = 'soma-roy-intro-seen';

function PortfolioShell() {
  const activeSection = useActiveSection();
  const { isReduced, toggleMotion } = useEnvironmentalMotion();
  const { syncSection, playSound } = useAudio();

  const [terminalOpen, setTerminalOpen] = useState(false);
  const [terminalLoaded, setTerminalLoaded] = useState(false);
  useEffect(() => { if (terminalOpen) setTerminalLoaded(true); }, [terminalOpen]);
  const [externalProjectId, setExternalProjectId] = useState<string | null>(null);

  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    let hasVisitedSession = false;
    try {
      hasVisitedSession = window.sessionStorage.getItem(SESSION_INTRO_KEY) === '1';
    } catch {
      hasVisitedSession = false;
    }
    const isStandalonePwa =
      Boolean(window.matchMedia?.('(display-mode: standalone)')?.matches) ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    return !shouldSkipIntro({
      search: window.location.search,
      hasVisitedSession,
      prefersReducedMotion: isReduced || Boolean(window.location.hash),
      isStandalonePwa,
    });
  });

  // Crossfade ambient audio layers smoothly as the visitor moves across sections
  useEffect(() => {
    syncSection(activeSection);
  }, [activeSection, syncSection]);

  // Keep keyboard traversal inside the active drawer or modal.
  useEffect(() => {
    const containFocus = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || event.defaultPrevented) return;
      const panel = document.querySelector<HTMLElement>('[role="dialog"][aria-modal="true"], [data-testid="loading-screen"]');
      if (!panel) return;
      const controls = Array.from(panel.querySelectorAll<HTMLElement>('button:enabled, a[href], input:enabled, [tabindex="0"]')).filter(el => el.tabIndex >= 0 && el.getClientRects().length);
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (!first || !last) return;
      if (!panel.contains(document.activeElement) || document.activeElement === (event.shiftKey ? first : last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    };
    window.addEventListener('keydown', containFocus);
    return () => window.removeEventListener('keydown', containFocus);
  }, []);

  // Global keyboard shortcut (Ctrl/Cmd + K) to toggle interactive developer terminal
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (showIntro || (!terminalOpen && document.querySelector('[role="dialog"][aria-modal="true"]'))) return;
        setTerminalOpen((prev) => {
          const next = !prev;
          playSound(next ? 'menuOpen' : 'menuClose');
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [playSound, showIntro, terminalOpen]);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    try {
      window.sessionStorage.setItem(SESSION_INTRO_KEY, '1');
    } catch {
      // ignore sessionStorage errors
    }
  }, []);

  const handleReplayIntro = useCallback(() => {
    playSound('buttonClick');
    window.scrollTo({ top: 0, behavior: 'auto' });
    setShowIntro(true);
  }, [playSound]);

  const handleToggleTerminal = useCallback(() => {
    setTerminalOpen((prev) => {
      const next = !prev;
      playSound(next ? 'menuOpen' : 'menuClose');
      return next;
    });
  }, [playSound]);

  const handleNavigateSection = useCallback(
    (section: SectionId) => {
      const target = document.getElementById(section);
      if (target) {
        target.scrollIntoView({ behavior: isReduced ? 'auto' : 'smooth', block: 'start' });
      }
    },
    [isReduced],
  );

  const handleOpenProject = useCallback((projectId: string) => {
    setExternalProjectId(projectId);
    const projectsEl = document.getElementById('projects');
    if (projectsEl) {
      projectsEl.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  }, []);

  const handleExternalProjectConsumed = useCallback(() => {
    setExternalProjectId(null);
  }, []);

  // Dynamically maintain canonical link on client navigation
  useEffect(() => {
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = canonicalUrl;
  }, []);

  return (
    <MotionConfig reducedMotion={isReduced ? 'always' : 'user'}>
      <div
        className="relative min-h-screen bg-[#0D0D0D] text-[#F1E9D8]"
        data-app-ready={showIntro ? 'loading' : 'ready'}
      >
        {/* Skip to content link for keyboard and screen-reader users */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:border focus:border-[#C63225] focus:bg-[#0D0D0D] focus:px-4 focus:py-2 focus:text-xs focus:tracking-[0.16em] focus:uppercase focus:text-[#F1E9D8]"
        >
          Skip to main content
        </a>

        <LoadingScreen
          visible={showIntro}
          isReduced={isReduced}
          onComplete={handleIntroComplete}
        />

        <Navigation
          activeSection={activeSection}
          isReduced={isReduced}
          onToggleMotion={toggleMotion}
          terminalOpen={terminalOpen}
          onToggleTerminal={handleToggleTerminal}
          onReplayIntro={handleReplayIntro}
        />

        <main id="main-content">
          <HeroSection isReduced={isReduced} heroRevealReady={!showIntro} />
          <AboutSection isReduced={isReduced} />
          <StorySection isReduced={isReduced} />
          <ProjectsSection
            isReduced={isReduced}
            externalProjectId={externalProjectId}
            onExternalProjectConsumed={handleExternalProjectConsumed}
          />
          <EducationSection isReduced={isReduced} />
          <KarateSection isReduced={isReduced} />
          <ResumeSection isReduced={isReduced} />
          <SkillsSection isReduced={isReduced} />
          <ContactFooterSection isReduced={isReduced} onToggleMotion={toggleMotion} />
        </main>

        {(terminalLoaded || terminalOpen) && <Suspense fallback={null}><DeveloperTerminal
          open={terminalOpen}
          isReduced={isReduced}
          onClose={() => setTerminalOpen(false)}
          onNavigateSection={handleNavigateSection}
          onOpenProject={handleOpenProject}
          onToggleMotion={toggleMotion}
        /></Suspense>}

        <OfflineBanner />
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AudioProvider>
        <PortfolioShell />
      </AudioProvider>
    </ErrorBoundary>
  );
}
