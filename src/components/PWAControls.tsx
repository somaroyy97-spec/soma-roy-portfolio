import React, { useEffect, useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useAudio } from '../context/AudioContext';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { playSound } = useAudio();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGuide]);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    playSound('pwaInstall');
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex min-h-[40px] items-center gap-2 border border-[#F1E9D8]/20 bg-[#171717]/80 text-[#F1E9D8] transition-all duration-200 hover:border-[#C63225]/70 hover:bg-[#C63225]/15 whitespace-nowrap shrink-0 ${
          compact ? 'px-3 py-1.5 text-[11px] tracking-[0.14em] uppercase' : 'px-4 py-2 text-xs tracking-[0.16em] uppercase'
        }`}
        aria-label={isInstallable ? 'Install Soma Roy Portfolio App' : 'Install App Guidance'}
      >
        {isIOS ? <Smartphone className="h-3.5 w-3.5 text-[#C63225]" /> : <Download className="h-3.5 w-3.5 text-[#C63225]" />}
        <span>{isInstallable ? 'Install App' : isIOS ? 'Install on iOS' : 'Install PWA'}</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="relative w-full max-w-md border border-[#F1E9D8]/15 bg-[#121212] p-6 text-left shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] tracking-[0.22em] uppercase text-[#C63225]">
                  Installable Portfolio
                </p>
                <h3
                  id="pwa-install-guide-title"
                  className="mt-1 font-serif text-xl text-[#F1E9D8]"
                >
                  {isIOS ? 'Add to Home Screen on iOS' : 'Install Soma Roy App'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close installation guide"
                className="flex h-10 w-10 items-center justify-center border border-[#F1E9D8]/15 text-[#AAA49A] transition-colors hover:border-[#F1E9D8]/40 hover:text-[#F1E9D8]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#AAA49A]">
                <li>
                  1. Open this portfolio in <strong className="text-[#F1E9D8]">Safari</strong> and tap the{' '}
                  <strong className="text-[#F1E9D8]">Share</strong> icon in the toolbar.
                </li>
                <li>
                  2. Scroll down and select{' '}
                  <strong className="text-[#F1E9D8]">Add to Home Screen</strong>.
                </li>
                <li>
                  3. Tap <strong className="text-[#F1E9D8]">Add</strong> to launch Soma Roy in standalone mode with offline support.
                </li>
              </ol>
            ) : (
              <p className="mt-4 text-sm leading-relaxed text-[#AAA49A]">
                This portfolio is an installable Progressive Web App. Use your browser&apos;s address-bar install icon or menu (<strong className="text-[#F1E9D8]">Install Soma Roy</strong>) to save it to your home screen for standalone offline access.
              </p>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full border border-[#F1E9D8]/25 bg-[#171717] py-2.5 text-xs tracking-[0.18em] uppercase text-[#F1E9D8] transition-colors hover:border-[#C63225]"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineBanner: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-24 left-4 z-[80] flex items-center gap-2.5 border border-[#C63225]/50 bg-[#171717]/95 px-4 py-2.5 text-xs text-[#F1E9D8] shadow-xl backdrop-blur-md md:bottom-6"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#C63225]" />
      <span>Offline mode — curated portfolio remains available; external live links require internet.</span>
    </div>
  );
};
