import { useCallback, useEffect, useState } from 'react';

const MOTION_STORAGE_KEY = 'soma-roy-motion-preference';

export function useEnvironmentalMotion() {
  const [systemReduced, setSystemReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [userReduced, setUserReduced] = useState<boolean | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const saved = window.localStorage.getItem(MOTION_STORAGE_KEY);
      if (saved === 'reduced') return true;
      if (saved === 'full') return false;
    } catch {
      // ignore storage errors in private browsing
    }
    return null;
  });

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setSystemReduced(e.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const isReduced = userReduced !== null ? userReduced : systemReduced;

  useEffect(() => {
    document.documentElement.dataset.motion = isReduced ? 'reduced' : 'full';
  }, [isReduced]);

  const toggleMotion = useCallback(() => {
    setUserReduced((prev) => {
      const current = prev !== null ? prev : systemReduced;
      const next = !current;
      try {
        window.localStorage.setItem(MOTION_STORAGE_KEY, next ? 'reduced' : 'full');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, [systemReduced]);

  return {
    isReduced,
    systemReduced,
    toggleMotion,
  };
}
