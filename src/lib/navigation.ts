export type SectionId =
  | 'home'
  | 'about'
  | 'story'
  | 'projects'
  | 'education'
  | 'karate'
  | 'resume'
  | 'skills'
  | 'contact';

export interface NavItem {
  id: SectionId;
  label: string;
  href: `#${SectionId}`;
}

export const DESKTOP_NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'story', label: 'Story', href: '#story' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'education', label: 'Education', href: '#education' },
  { id: 'karate', label: 'Karate', href: '#karate' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'contact', label: 'Contact', href: '#contact' },
  { id: 'resume', label: 'CV', href: '#resume' },
];

export const MOBILE_BOTTOM_NAV_ITEMS: {
  id: SectionId;
  label: string;
  href: `#${SectionId}`;
  icon: 'home' | 'story' | 'work' | 'skills' | 'contact';
}[] = [
  { id: 'home', label: 'Home', href: '#home', icon: 'home' },
  { id: 'story', label: 'Story', href: '#story', icon: 'story' },
  { id: 'projects', label: 'Work', href: '#projects', icon: 'work' },
  { id: 'skills', label: 'Skills', href: '#skills', icon: 'skills' },
  { id: 'contact', label: 'Contact', href: '#contact', icon: 'contact' },
];

export type LoadingStageId = 'initializing' | 'loading' | 'preparing' | 'ready';

export interface LoadingStageState {
  stage: LoadingStageId;
  label: string;
  percent: number;
  completedCount: number;
}

export const LOADING_STAGES: { id: LoadingStageId; label: string }[] = [
  { id: 'initializing', label: 'INITIALIZING' },
  { id: 'loading', label: 'LOADING ASSETS' },
  { id: 'preparing', label: 'PREPARING EXPERIENCE' },
  { id: 'ready', label: 'ALMOST THERE' },
];

/**
 * Pure state machine mapping real asset readiness ratio (0..1) and mount/ready flags
 * into deterministic loading screen stage and percentage.
 */
export function computeLoadingStage(
  loadedAssets: number,
  totalAssets: number,
  fontsReady: boolean,
): LoadingStageState {
  if (totalAssets <= 0) {
    return {
      stage: 'ready',
      label: 'ALMOST THERE',
      percent: 100,
      completedCount: 4,
    };
  }

  const clampedLoaded = Math.min(Math.max(0, loadedAssets), totalAssets);
  const assetRatio = clampedLoaded / totalAssets;
  const fontContribution = fontsReady ? 0.15 : 0;
  const rawPercent = Math.round((assetRatio * 0.85 + fontContribution) * 100);
  const percent = Math.min(100, Math.max(8, rawPercent));

  if (clampedLoaded >= totalAssets && fontsReady) {
    return {
      stage: 'ready',
      label: 'ALMOST THERE',
      percent: 100,
      completedCount: 4,
    };
  }

  if (percent >= 75) {
    return {
      stage: 'preparing',
      label: 'PREPARING EXPERIENCE',
      percent,
      completedCount: 2,
    };
  }

  if (percent >= 25) {
    return {
      stage: 'loading',
      label: 'LOADING ASSETS',
      percent,
      completedCount: 1,
    };
  }

  return {
    stage: 'initializing',
    label: 'INITIALIZING',
    percent,
    completedCount: 0,
  };
}

/**
 * Maps any active page section to the corresponding mobile bottom-bar tab
 * so scrolling through About/Education/Karate/Resume keeps a coherent active tab.
 */
export function resolveMobileBottomTab(activeSection: SectionId): SectionId {
  switch (activeSection) {
    case 'home':
    case 'about':
      return 'home';
    case 'story':
    case 'education':
    case 'karate':
      return 'story';
    case 'projects':
      return 'projects';
    case 'skills':
    case 'resume':
      return 'skills';
    case 'contact':
      return 'contact';
  }
}

export function shouldSkipIntro(params: {
  search: string;
  hasVisitedSession: boolean;
  prefersReducedMotion: boolean;
  isStandalonePwa?: boolean;
}): boolean {
  const urlParams = new URLSearchParams(params.search);
  if (urlParams.get('autostart') === '1' || urlParams.get('skipIntro') === '1') {
    return true;
  }
  if (urlParams.get('replayIntro') === '1') {
    return false;
  }
  if (params.isStandalonePwa && !params.hasVisitedSession && !params.prefersReducedMotion) {
    return false;
  }
  return params.hasVisitedSession || params.prefersReducedMotion;
}
