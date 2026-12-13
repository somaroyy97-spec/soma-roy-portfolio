import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ExternalLink, Github, Monitor, CheckCircle2 } from 'lucide-react';
import type { CuratedProject } from '../data/projects';
import { formatShortDate } from '../lib/github';
import { EditorialImage } from './EditorialImage';

interface ProjectCaseStudyModalProps {
  project: CuratedProject | null;
  onClose: () => void;
  isReduced: boolean;
}

export const ProjectCaseStudyModal: React.FC<ProjectCaseStudyModalProps> = ({
  project,
  onClose,
  isReduced,
}) => {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const [activeShot, setActiveShot] = useState(0);

  useEffect(() => {
    setActiveShot(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  const updatedLabel = formatShortDate(project?.updatedAt);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: isReduced ? 0.1 : 0.22 }}
          className="fixed inset-0 z-[85] flex items-center justify-center bg-black/82 p-3 backdrop-blur-md sm:p-6"
          onClick={onClose}
        >
          <motion.article
            initial={isReduced ? false : { opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={isReduced ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto border border-[#F1E9D8]/16 bg-[#121212] text-[#F1E9D8] shadow-2xl"
          >
            {/* Sticky Modal Header */}
            <div className="sticky top-0 z-20 flex items-start justify-between gap-4 border-b border-[#F1E9D8]/12 bg-[#121212]/95 px-6 py-5 backdrop-blur-md">
              <div>
                <p className="text-[11px] tracking-[0.26em] uppercase text-[#C63225]">
                  Case Study
                </p>
                <h3
                  id="case-study-title"
                  className="mt-1 font-serif text-2xl font-bold tracking-wide text-[#F1E9D8] sm:text-3xl"
                >
                  {project.name}{' '}
                  <span className="font-normal text-[#AAA49A]">— {project.subtitle}</span>
                </h3>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label={`Close ${project.name} case study`}
                className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#F1E9D8]/20 text-[#AAA49A] transition-colors hover:border-[#C63225] hover:text-[#F1E9D8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="space-y-8 p-6 sm:p-8">
              {/* Responsive Screenshot Gallery */}
              <div>
                <div className="border border-[#F1E9D8]/12 bg-[#0D0D0D]">
                  <EditorialImage
                    src={project.screenshots[activeShot]?.src || project.thumbnail}
                    alt={project.screenshots[activeShot]?.alt || project.name}
                    className="aspect-[16/10] w-full"
                    imgClassName="object-contain"
                    fallbackTitle={project.name}
                  />
                </div>
                {project.screenshots[activeShot]?.caption && (
                  <p className="mt-2.5 text-xs text-[#AAA49A]">
                    {project.screenshots[activeShot].caption}
                  </p>
                )}
                {project.screenshots.length > 1 && (
                  <div className="mt-3 flex gap-2">
                    {project.screenshots.map((shot, idx) => (
                      <button
                        key={shot.src}
                        type="button"
                        aria-pressed={idx === activeShot}
                        onClick={() => setActiveShot(idx)}
                        className={`border px-3 py-1.5 text-xs ${
                          idx === activeShot
                            ? 'border-[#C63225] text-[#F1E9D8]'
                            : 'border-[#F1E9D8]/15 text-[#AAA49A]'
                        }`}
                      >
                        View {idx + 1}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Bar & Verified Metadata */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-y border-[#F1E9D8]/12 py-4">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#AAA49A]">
                  {project.stack.map((tech, idx) => (
                    <React.Fragment key={tech}>
                      {idx > 0 && <span aria-hidden="true">·</span>}
                      <span className="text-[#F1E9D8]/90">{tech}</span>
                    </React.Fragment>
                  ))}
                  {typeof project.stars === 'number' && project.stars > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{project.stars} stars</span>
                    </>
                  )}
                  {updatedLabel && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Updated {updatedLabel}</span>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-2 border border-[#C63225] bg-[#C63225]/20 px-4 py-2 text-xs tracking-[0.16em] uppercase text-[#F1E9D8] transition-colors hover:bg-[#C63225]/35"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Live App</span>
                  </a>
                  {project.secondaryLiveUrl && (
                    <a
                      href={project.secondaryLiveUrl.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-2 border border-[#F1E9D8]/25 px-4 py-2 text-xs tracking-[0.16em] uppercase text-[#F1E9D8] transition-colors hover:border-[#C63225]"
                    >
                      <Monitor className="h-3.5 w-3.5 text-[#C63225]" />
                      <span>{project.secondaryLiveUrl.label}</span>
                    </a>
                  )}
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-2 border border-[#F1E9D8]/25 px-4 py-2 text-xs tracking-[0.16em] uppercase text-[#F1E9D8] transition-colors hover:border-[#F1E9D8]/60"
                  >
                    <Github className="h-3.5 w-3.5" />
                    <span>Repository</span>
                  </a>
                </div>
              </div>

              {/* Overview & Problem Statement */}
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                <div>
                  <h4 className="font-serif text-lg font-semibold text-[#F1E9D8]">Overview</h4>
                  <p className="mt-2.5 text-sm leading-[1.8] text-[#AAA49A]">
                    {project.overview}
                  </p>
                </div>
                <div>
                  <h4 className="font-serif text-lg font-semibold text-[#F1E9D8]">
                    Problem Statement
                  </h4>
                  <p className="mt-2.5 text-sm leading-[1.8] text-[#AAA49A]">
                    {project.problemStatement}
                  </p>
                </div>
              </div>

              {/* Technical Architecture */}
              <div className="border-t border-[#F1E9D8]/10 pt-6">
                <h4 className="font-serif text-lg font-semibold text-[#F1E9D8]">
                  Technical Architecture
                </h4>
                <p className="mt-2.5 text-sm leading-[1.8] text-[#AAA49A]">
                  {project.technicalArchitecture}
                </p>
              </div>

              {/* Core Features */}
              <div className="border-t border-[#F1E9D8]/10 pt-6">
                <h4 className="font-serif text-lg font-semibold text-[#F1E9D8]">
                  Key Capabilities
                </h4>
                <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {project.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[#AAA49A]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C63225]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
