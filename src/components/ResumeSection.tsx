import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, Download, Eye, X, ExternalLink } from 'lucide-react';
import { SOCIAL_LINKS } from '../data/social';
import { RESUME_CONFIG } from '../data/resume';
import { ScrollTextReveal } from './TextReveal';
import { useAudio } from '../context/AudioContext';

interface ResumeSectionProps {
  isReduced: boolean;
}

export const ResumeSection: React.FC<ResumeSectionProps> = ({ isReduced }) => {
  const { playSound } = useAudio();
  const [pdfAvailable, setPdfAvailable] = useState<boolean>(false);
  const [checked, setChecked] = useState<boolean>(false);
  const [viewerOpen, setViewerOpen] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    const checkResumeAsset = async () => {
      try {
        const res = await fetch(RESUME_CONFIG.statusEndpoint, {
          headers: { Accept: 'application/json' },
        });
        if (res.ok) {
          const data = (await res.json()) as { available?: boolean };
          if (active) setPdfAvailable(Boolean(data.available));
        } else {
          // Static hosting fallback (e.g. direct Vercel static asset check)
          const head = await fetch(RESUME_CONFIG.assetPath, { method: 'HEAD' });
          const contentType = head.headers.get('content-type') || '';
          if (active) setPdfAvailable(head.ok && contentType.includes('pdf'));
        }
      } catch {
        if (active) setPdfAvailable(false);
      } finally {
        if (active) setChecked(true);
      }
    };

    checkResumeAsset();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!viewerOpen) return;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setViewerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [viewerOpen]);

  return (
    <section
      id="resume"
      aria-labelledby="resume-heading"
      className="relative border-t border-[#F1E9D8]/10 bg-[#0D0D0D] py-20 md:py-24"
    >
      <div className="mx-auto max-w-[1240px] px-5 md:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Header & Actions */}
          <div className="lg:col-span-5">
            <ScrollTextReveal isReduced={isReduced}>
              <p className="font-mono text-xs tracking-[0.26em] tabular-nums text-[#AAA49A]">
                06 / 08
              </p>
              <div className="mt-2 flex items-center gap-5">
                <h2
                  id="resume-heading"
                  className="font-serif text-3xl font-bold tracking-[0.04em] uppercase text-[#F1E9D8] md:text-5xl"
                >
                  RESUME / CV
                </h2>
                <span aria-hidden="true" className="h-[1.5px] w-14 bg-[#C63225]" />
              </div>
            </ScrollTextReveal>

            <ScrollTextReveal isReduced={isReduced} delay={0.07}>
              <p className="mt-4 text-sm leading-relaxed text-[#AAA49A] md:text-base">
                {RESUME_CONFIG.subtitle}
              </p>
            </ScrollTextReveal>

            {/* Graceful CV actions: Download & PDF Preview only appear when the authentic PDF is supplied */}
            <ScrollTextReveal isReduced={isReduced} delay={0.12} className="mt-7 flex flex-wrap items-center gap-3">
              {pdfAvailable ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      playSound('cvView');
                      setViewerOpen(true);
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 border border-[#C63225] bg-[#C63225]/20 px-5 py-2.5 text-xs tracking-[0.18em] uppercase text-[#F1E9D8] transition-colors hover:bg-[#C63225]/35"
                  >
                    <Eye className="h-4 w-4" />
                    <span>View Resume</span>
                  </button>
                  <a
                    href={RESUME_CONFIG.assetPath}
                    download={RESUME_CONFIG.fileName}
                    onClick={() => playSound('cvDownload')}
                    className="inline-flex min-h-[44px] items-center gap-2 border border-[#F1E9D8]/30 bg-[#171717] px-5 py-2.5 text-xs tracking-[0.18em] uppercase text-[#F1E9D8] transition-colors hover:border-[#C63225]"
                  >
                    <Download className="h-4 w-4 text-[#C63225]" />
                    <span>Download CV</span>
                  </a>
                </>
              ) : (
                checked && (
                  <a
                    href={SOCIAL_LINKS.email.address
                      ? 'mailto:' + SOCIAL_LINKS.email.address + '?subject=CV%20request%20for%20Soma%20Roy'
                      : '#contact'}
                    className="inline-flex min-h-12 items-center gap-3 border border-[#F1E9D8]/45 px-5 py-3 text-sm text-[#F1E9D8] transition-colors hover:border-[#ed5946]"
                  >
                    <FileText className="h-4 w-4 text-[#ed5946]" />
                    <span>Request my CV</span>
                  </a>
                )
              )}
            </ScrollTextReveal>
          </div>

          {/* Right: Structured Editorial Summary Grid */}
          <div className="lg:col-span-7">
            <dl className="divide-y divide-[#F1E9D8]/12 border-y border-[#F1E9D8]/12">
              {RESUME_CONFIG.summaryPoints.map((row) => (
                <ScrollTextReveal key={row.label} isReduced={isReduced}>
                  <div className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:gap-6">
                    <dt className="text-xs font-medium tracking-[0.18em] uppercase text-[#C63225] sm:col-span-4">
                      {row.label}
                    </dt>
                    <dd className="text-sm leading-relaxed text-[#F1E9D8]/88 sm:col-span-8">
                      {row.value}
                    </dd>
                  </div>
                </ScrollTextReveal>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* Accessible PDF Preview Modal with Native Fallback */}
      <AnimatePresence>
        {viewerOpen && pdfAvailable && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="resume-viewer-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[85] flex items-center justify-center bg-black/86 p-3 backdrop-blur-md sm:p-6"
            onClick={() => {
              playSound('galleryClose');
              setViewerOpen(false);
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex h-[88vh] w-full max-w-4xl flex-col border border-[#F1E9D8]/16 bg-[#121212]"
            >
              <div className="flex items-center justify-between gap-4 border-b border-[#F1E9D8]/12 px-5 py-4">
                <div>
                  <p className="text-[11px] tracking-[0.22em] uppercase text-[#C63225]">
                    Document Preview
                  </p>
                  <h3 id="resume-viewer-title" className="font-serif text-lg text-[#F1E9D8]">
                    Soma Roy — Curriculum Vitae
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={RESUME_CONFIG.assetPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => playSound('cvView')}
                    className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#F1E9D8]/25 px-3 text-xs tracking-[0.14em] uppercase text-[#F1E9D8] hover:border-[#C63225]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Open PDF</span>
                  </a>
                  <a
                    href={RESUME_CONFIG.assetPath}
                    download={RESUME_CONFIG.fileName}
                    onClick={() => playSound('cvDownload')}
                    className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#C63225] bg-[#C63225]/20 px-3 text-xs tracking-[0.14em] uppercase text-[#F1E9D8]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Download</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      playSound('galleryClose');
                      setViewerOpen(false);
                    }}
                    aria-label="Close resume viewer"
                    className="flex h-10 w-10 items-center justify-center border border-[#F1E9D8]/20 text-[#AAA49A] hover:border-[#C63225] hover:text-[#F1E9D8]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="relative flex-1 bg-[#0D0D0D]">
                <object
                  data={RESUME_CONFIG.assetPath}
                  type="application/pdf"
                  className="h-full w-full"
                  aria-label="Soma Roy Curriculum Vitae PDF"
                >
                  <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                    <p className="text-sm text-[#AAA49A]">
                      Your mobile browser does not render inline PDFs directly.
                    </p>
                    <a
                      href={RESUME_CONFIG.assetPath}
                      download={RESUME_CONFIG.fileName}
                      className="mt-4 inline-flex items-center gap-2 border border-[#C63225] bg-[#C63225]/20 px-5 py-2.5 text-xs tracking-[0.16em] uppercase text-[#F1E9D8]"
                    >
                      <Download className="h-4 w-4" />
                      <span>Download Soma Roy CV (PDF)</span>
                    </a>
                  </div>
                </object>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
