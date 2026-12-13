import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Github,
  Monitor,
  RefreshCw,
  Star,
} from 'lucide-react';
import { CURATED_PROJECTS, type CuratedProject } from '../data/projects';
import { SOCIAL_LINKS } from '../data/social';
import {
  formatShortDate,
  mergeCuratedProjectsWithMeta,
  paginateItems,
  type GitHubSyncResponse,
} from '../lib/github';
import { EditorialImage } from './EditorialImage';
import { ProjectCaseStudyModal } from './ProjectCaseStudyModal';
import { ScrollTextReveal } from './TextReveal';
import { useAudio } from '../context/AudioContext';

interface ProjectsSectionProps {
  isReduced: boolean;
  externalProjectId?: string | null;
  onExternalProjectConsumed?: () => void;
}

const GITHUB_PAGE_SIZE = 4;

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  isReduced,
  externalProjectId,
  onExternalProjectConsumed,
}) => {
  const { playSound } = useAudio();
  const [selectedProject, setSelectedProject] = useState<CuratedProject | null>(null);
  const [githubData, setGithubData] = useState<GitHubSyncResponse | null>(null);
  const [loadingRepos, setLoadingRepos] = useState<boolean>(true);
  const [page, setPage] = useState<number>(1);

  const fetchGitHubSync = useCallback(
    async (forceRefresh = false) => {
      setLoadingRepos(true);
      try {
        const url = forceRefresh ? '/api/github/repos?refresh=1' : '/api/github/repos';
        const response = await fetch(url, {
          signal: AbortSignal.timeout(6500),
          headers: { Accept: 'application/json' },
        });
        if (!response.ok) {
          throw new Error(`Sync status ${response.status}`);
        }
        const payload = (await response.json()) as GitHubSyncResponse;
        setPage(1);
        setGithubData((previous) =>
          payload.source === 'fallback' && previous && previous.source !== 'fallback'
            ? { ...previous, source: 'cache' }
            : payload,
        );
        if (forceRefresh) {
          playSound(payload.source === 'fallback' ? 'error' : 'success');
        }
      } catch {
        setGithubData((previous) =>
          previous && previous.source !== 'fallback'
            ? { ...previous, source: 'cache' }
            : {
                source: 'fallback',
                username: SOCIAL_LINKS.github.username,
                fetchedAt: new Date().toISOString(),
                error: 'GitHub API is currently unreachable; displaying verified curated projects.',
                curatedMeta: {},
                discoveredRepos: [],
              },
        );
        if (forceRefresh) {
          playSound('error');
        }
      } finally {
        setLoadingRepos(false);
      }
    },
    [playSound],
  );

  useEffect(() => {
    fetchGitHubSync(false);
  }, [fetchGitHubSync]);

  // Allow Developer Terminal (`open <project>`) to open a case study directly
  useEffect(() => {
    if (!externalProjectId) return;
    const match = CURATED_PROJECTS.find((p) => p.id === externalProjectId);
    if (match) {
      playSound('caseStudyOpen');
      setSelectedProject(match);
    }
    onExternalProjectConsumed?.();
  }, [externalProjectId, onExternalProjectConsumed, playSound]);

  const featuredProjects = mergeCuratedProjectsWithMeta(
    CURATED_PROJECTS,
    githubData?.curatedMeta,
  );

  const discovered = githubData?.discoveredRepos ?? [];
  const paginated = paginateItems(discovered, page, GITHUB_PAGE_SIZE);

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative border-t border-[#F1E9D8]/10 bg-[#0D0D0D] py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1240px] px-5 md:px-10">
        {/* Editorial Section Heading */}
        <ScrollTextReveal isReduced={isReduced}>
          <p className="font-mono text-xs tracking-[0.26em] tabular-nums text-[#AAA49A]">
            03 / 08
          </p>
          <div className="mt-2 flex items-center gap-5">
            <h2
              id="projects-heading"
              className="font-serif text-3xl font-bold tracking-[0.04em] uppercase text-[#F1E9D8] md:text-5xl"
            >
              PROJECTS
            </h2>
            <span aria-hidden="true" className="h-[1.5px] w-16 bg-[#C63225] md:w-24" />
          </div>
        </ScrollTextReveal>
        <ScrollTextReveal isReduced={isReduced} delay={0.07}>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#AAA49A] md:text-base">
            Real-world, discipline-driven software built to solve concrete academic, technical,
            and tournament officiating challenges.
          </p>
        </ScrollTextReveal>

        {/* 3 Curated Flagship Case Study Showcases */}
        <div className="mt-12 space-y-12 md:space-y-16">
          {featuredProjects.map((project, index) => {
            const updated = formatShortDate(project.updatedAt);
            const reverseDesktop = index % 2 === 1;

            return (
              <article
                key={project.id}
                className="grid grid-cols-1 items-center gap-8 border-t border-[#F1E9D8]/12 pt-10 lg:grid-cols-12 lg:gap-12"
              >
                {/* Project Screenshot Frame with depth hover */}
                <motion.div
                  initial={isReduced ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  className={`lg:col-span-6 ${reverseDesktop ? 'lg:order-2' : 'lg:order-1'}`}
                >
                  <button
                    type="button"
                    onMouseEnter={() => playSound('projectCard')}
                    onClick={() => {
                      playSound('caseStudyOpen');
                      setSelectedProject(project);
                    }}
                    aria-label={`Open ${project.name} case study and screenshot gallery`}
                    className="group relative block w-full overflow-hidden border border-[#F1E9D8]/14 bg-[#171717] text-left transition-all duration-300 hover:border-[#C63225]/60 hover:shadow-[0_24px_56px_rgba(0,0,0,0.65)]"
                  >
                    <EditorialImage
                      src={project.thumbnail}
                      alt={`${project.name} — ${project.subtitle} application preview`}
                      className="aspect-[16/10] w-full bg-[#101010]"
                      imgClassName="transition-opacity duration-300 group-hover:opacity-95"
                      fallbackTitle={project.name}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0D0D]/75 via-transparent to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-40"
                    />
                    <span className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 border border-[#F1E9D8]/30 bg-[#0D0D0D]/80 px-3 py-1.5 text-[11px] tracking-[0.16em] uppercase text-[#F1E9D8] backdrop-blur-md transition-colors group-hover:border-[#C63225]">
                      <BookOpen className="h-3.5 w-3.5 text-[#C63225]" />
                      <span>Case Study</span>
                    </span>
                  </button>
                </motion.div>

                {/* Editorial Details Column */}
                <div
                  className={`lg:col-span-6 ${reverseDesktop ? 'lg:order-1' : 'lg:order-2'}`}
                >
                  <ScrollTextReveal isReduced={isReduced}>
                    <p className="font-mono text-xs tracking-[0.22em] tabular-nums text-[#C63225]">
                      FEATURED 0{index + 1}
                    </p>
                    <h3 className="mt-2 font-serif text-3xl font-bold tracking-wide text-[#F1E9D8] md:text-4xl">
                      {project.name}
                    </h3>
                    <p className="mt-1 font-serif text-base italic text-[#F1E9D8]/75">
                      {project.subtitle}
                    </p>
                  </ScrollTextReveal>

                  <ScrollTextReveal isReduced={isReduced} delay={0.07}>
                    <p className="mt-4 text-sm leading-[1.8] text-[#AAA49A] md:text-base">
                      {project.shortDescription}
                    </p>

                    {/* Clean unboxed metadata (zero pill clutter) */}
                    <div className="mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#AAA49A]">
                      {project.stack.map((tech, tIdx) => (
                        <React.Fragment key={tech}>
                          {tIdx > 0 && <span aria-hidden="true" className="text-[#C63225]">·</span>}
                          <span className="text-[#F1E9D8]/85">{tech}</span>
                        </React.Fragment>
                      ))}
                      {typeof project.stars === 'number' && project.stars > 0 && (
                        <>
                          <span aria-hidden="true" className="text-[#C63225]">·</span>
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                            <Star className="h-3 w-3 text-[#C63225]" />
                            {project.stars}
                          </span>
                        </>
                      )}
                      {updated && (
                        <>
                          <span aria-hidden="true" className="text-[#C63225]">·</span>
                          <span>Updated {updated}</span>
                        </>
                      )}
                    </div>
                  </ScrollTextReveal>

                  {/* Verified Links + Case Study Trigger */}
                  <ScrollTextReveal isReduced={isReduced} delay={0.12} className="mt-7 flex flex-wrap items-center gap-3">
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => playSound('buttonClick')}
                      className="inline-flex min-h-[42px] items-center gap-2 border border-[#F1E9D8]/35 bg-[#171717] px-4 py-2 text-xs tracking-[0.16em] uppercase text-[#F1E9D8] transition-all duration-200 hover:border-[#C63225] hover:bg-[#C63225]/20 whitespace-nowrap"
                    >
                      <span>Live App</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#C63225]" />
                    </a>

                    {project.secondaryLiveUrl && (
                      <a
                        href={project.secondaryLiveUrl.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => playSound('buttonClick')}
                        className="inline-flex min-h-[42px] items-center gap-2 border border-[#F1E9D8]/20 px-4 py-2 text-xs tracking-[0.16em] uppercase text-[#F1E9D8]/90 transition-colors hover:border-[#C63225] hover:text-[#F1E9D8] whitespace-nowrap"
                      >
                        <Monitor className="h-3.5 w-3.5 text-[#C63225]" />
                        <span>{project.secondaryLiveUrl.label}</span>
                      </a>
                    )}

                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => playSound('buttonClick')}
                      className="inline-flex min-h-[42px] items-center gap-2 border border-[#F1E9D8]/20 px-4 py-2 text-xs tracking-[0.16em] uppercase text-[#AAA49A] transition-colors hover:border-[#F1E9D8]/50 hover:text-[#F1E9D8] whitespace-nowrap"
                    >
                      <Github className="h-3.5 w-3.5" />
                      <span>GitHub</span>
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        playSound('caseStudyOpen');
                        setSelectedProject(project);
                      }}
                      className="inline-flex min-h-[42px] items-center gap-2 px-3 py-2 text-xs tracking-[0.16em] uppercase text-[#C63225] underline-offset-4 transition-colors hover:text-[#F1E9D8] hover:underline whitespace-nowrap"
                    >
                      Read Case Study
                    </button>
                  </ScrollTextReveal>
                </div>
              </article>
            );
          })}
        </div>

        {/* Automatic GitHub Integration: Latest from GitHub */}
        <div
          id="latest-github"
          className="mt-20 border-t border-[#F1E9D8]/12 pt-12"
        >
          <ScrollTextReveal isReduced={isReduced} className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] tracking-[0.26em] uppercase text-[#C63225]">
                Open source
              </p>
              <h3 className="mt-1.5 font-serif text-2xl font-semibold text-[#F1E9D8] md:text-3xl">
                Latest from GitHub
              </h3>
              <p className="mt-1.5 text-sm text-[#AAA49A]">
                Public repositories by{' '}
                <a
                  href={SOCIAL_LINKS.github.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#F1E9D8] underline decoration-[#C63225]/60 underline-offset-4 hover:text-[#C63225]"
                >
                  @{SOCIAL_LINKS.github.username}
                </a>
                .
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  playSound('buttonClick');
                  fetchGitHubSync(true);
                }}
                disabled={loadingRepos}
                className="inline-flex min-h-[40px] items-center gap-2 border border-[#F1E9D8]/20 bg-[#171717] px-3.5 py-2 text-xs tracking-[0.14em] uppercase text-[#F1E9D8] transition-colors hover:border-[#C63225] disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingRepos ? 'animate-spin text-[#C63225]' : ''}`} />
                <span>{loadingRepos ? 'Checking…' : 'Refresh'}</span>
              </button>
              <a
                href={SOCIAL_LINKS.github.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-2 border border-[#F1E9D8]/20 px-4 py-2 text-xs tracking-[0.14em] uppercase text-[#AAA49A] transition-colors hover:border-[#F1E9D8]/50 hover:text-[#F1E9D8]"
              >
                <span>View Profile</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </ScrollTextReveal>

          {/* Loading Skeleton */}
          {loadingRepos && (
            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2" aria-busy="true">
              {[0, 1].map((n) => (
                <div
                  key={n}
                  className="h-32 border border-[#F1E9D8]/10 bg-[#171717]/60 p-5"
                >
                  <div className="h-4 w-40 bg-[#F1E9D8]/10" />
                  <div className="mt-3 h-3 w-full bg-[#F1E9D8]/8" />
                  <div className="mt-2 h-3 w-2/3 bg-[#F1E9D8]/8" />
                </div>
              ))}
            </div>
          )}

          {/* Discovered Public Repos */}
          {!loadingRepos && paginated.items.length > 0 && (
            <>
              <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
                {paginated.items.map((repo, rIdx) => {
                  const updated = formatShortDate(repo.updatedAt);
                  return (
                    <ScrollTextReveal key={repo.id} isReduced={isReduced} delay={(rIdx % 2) * 0.05}>
                      <article
                        onMouseEnter={() => playSound('projectCard')}
                        className="flex h-full flex-col justify-between border border-[#F1E9D8]/12 bg-[#171717]/55 p-5 transition-colors hover:border-[#C63225]/50"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3">
                            <h4 className="font-serif text-lg font-semibold text-[#F1E9D8]">
                              {repo.displayName}
                            </h4>
                            {repo.stars > 0 && (
                              <span className="inline-flex items-center gap-1 font-mono text-xs tabular-nums text-[#AAA49A]">
                                <Star className="h-3.5 w-3.5 text-[#C63225]" />
                                {repo.stars}
                              </span>
                            )}
                          </div>
                          {repo.description && (
                            <p className="mt-2 text-sm leading-relaxed text-[#AAA49A]">
                              {repo.description}
                            </p>
                          )}
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F1E9D8]/8 pt-3.5 text-xs text-[#AAA49A]">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            {repo.language && <span className="text-[#F1E9D8]/85">{repo.language}</span>}
                            {repo.language && updated && <span aria-hidden="true">·</span>}
                            {updated && <span>Updated {updated}</span>}
                          </div>

                          <div className="flex items-center gap-4">
                            {repo.homepageUrl && (
                              <a
                                href={repo.homepageUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[#C63225] hover:text-[#F1E9D8]"
                              >
                                <span>Live</span>
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </a>
                            )}
                            <a
                              href={repo.repoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[#F1E9D8]/85 hover:text-[#C63225]"
                            >
                              <Github className="h-3.5 w-3.5" />
                              <span>Source</span>
                            </a>
                          </div>
                        </div>
                      </article>
                    </ScrollTextReveal>
                  );
                })}
              </div>

              {paginated.totalPages > 1 && (
                <div className="mt-6 flex items-center justify-between border-t border-[#F1E9D8]/10 pt-4 text-xs text-[#AAA49A]">
                  <span className="font-mono tabular-nums">
                    Page {paginated.page} of {paginated.totalPages} ({paginated.totalItems} repositories)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!paginated.hasPrev}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="inline-flex min-h-[38px] items-center gap-1 border border-[#F1E9D8]/20 px-3 text-[#F1E9D8] transition-colors hover:border-[#C63225] disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span>Prev</span>
                    </button>
                    <button
                      type="button"
                      disabled={!paginated.hasNext}
                      onClick={() => setPage((p) => p + 1)}
                      className="inline-flex min-h-[38px] items-center gap-1 border border-[#F1E9D8]/20 px-3 text-[#F1E9D8] transition-colors hover:border-[#C63225] disabled:opacity-40"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Honest Empty or Offline/Rate-Limit Fallback Notice (never invents fake repos) */}
          {!loadingRepos && paginated.items.length === 0 && (
            <div role="status" className="mt-6 border border-[#F1E9D8]/12 bg-[#171717]/40 px-5 py-4 text-sm text-[#AAA49A]">
              {githubData?.source === 'fallback'
                ? 'Live updates are unavailable. Browse the projects above or open my GitHub profile.'
                : 'You’re up to date. My latest projects are featured above.'}
            </div>
          )}
        </div>
      </div>

      {/* Dedicated Case Study Modal */}
      <ProjectCaseStudyModal
        project={selectedProject}
        onClose={() => {
          playSound('galleryClose');
          setSelectedProject(null);
        }}
        isReduced={isReduced}
      />
    </section>
  );
};
