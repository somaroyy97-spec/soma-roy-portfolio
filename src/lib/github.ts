import type { CuratedProject } from '../data/projects';

export interface GitHubRepoRaw {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count?: number;
  topics?: string[];
  updated_at: string;
  pushed_at?: string;
  archived: boolean;
  fork: boolean;
  disabled?: boolean;
  size: number;
  private?: boolean;
}

export interface NormalizedGitHubRepo {
  id: number;
  name: string;
  displayName: string;
  description: string | null;
  repoUrl: string;
  homepageUrl: string | null;
  language: string | null;
  stars: number;
  topics: string[];
  updatedAt: string;
  readmeExcerpt?: string | null;
}

export interface GitHubSyncResponse {
  source: 'live' | 'cache' | 'fallback';
  username: string;
  fetchedAt: string;
  rateLimited?: boolean;
  error?: string;
  curatedMeta: Record<
    string,
    {
      stars: number;
      language: string | null;
      updatedAt: string;
      topics: string[];
      homepageUrl: string | null;
    }
  >;
  discoveredRepos: NormalizedGitHubRepo[];
}

const IGNORED_REPO_NAMES = new Set([
  '.github',
  'somaroyy97-spec',
  'config',
  'dotfiles',
  'test',
  'scratch',
  'demo-temp',
]);

export function isValidHttpUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function formatRepoDisplayName(name: string): string {
  return name
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

/**
 * Validates raw GitHub API repo payload fields strictly.
 */
export function isValidGitHubRepoRaw(input: unknown): input is GitHubRepoRaw {
  if (!input || typeof input !== 'object') return false;
  const rec = input as Record<string, unknown>;
  return (
    typeof rec.id === 'number' &&
    typeof rec.name === 'string' &&
    rec.name.trim().length > 0 &&
    typeof rec.html_url === 'string' &&
    isValidHttpUrl(rec.html_url) &&
    typeof rec.updated_at === 'string' &&
    typeof rec.stargazers_count === 'number' &&
    typeof rec.archived === 'boolean' &&
    typeof rec.fork === 'boolean' &&
    typeof rec.size === 'number'
  );
}

/**
 * Filters out archived, forked, empty, private, disabled, or profile/config repos.
 */
export function filterRelevantRepos(rawRepos: unknown[]): GitHubRepoRaw[] {
  const valid: GitHubRepoRaw[] = [];
  for (const item of rawRepos) {
    if (!isValidGitHubRepoRaw(item)) continue;
    if (item.archived || item.fork || item.disabled || item.private) continue;
    if (item.size <= 0) continue;
    if (IGNORED_REPO_NAMES.has(item.name.toLowerCase())) continue;
    valid.push(item);
  }
  return valid.sort(
    (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
  );
}

export function normalizeGitHubRepo(repo: GitHubRepoRaw): NormalizedGitHubRepo {
  const cleanHomepage =
    repo.homepage && isValidHttpUrl(repo.homepage) ? repo.homepage.trim() : null;
  const cleanTopics = Array.isArray(repo.topics)
    ? repo.topics.filter((t): t is string => typeof t === 'string' && t.trim().length > 0).slice(0, 6)
    : [];

  return {
    id: repo.id,
    name: repo.name,
    displayName: formatRepoDisplayName(repo.name),
    description: repo.description?.trim() ? repo.description.trim() : null,
    repoUrl: repo.html_url,
    homepageUrl: cleanHomepage,
    language: repo.language || null,
    stars: Math.max(0, repo.stargazers_count),
    topics: cleanTopics,
    updatedAt: repo.updated_at,
  };
}

/**
 * Splits fetched GitHub repositories into:
 * 1) metadata patches for curated projects (never overwriting curated titles/case studies)
 * 2) newly discovered public repositories excluding curated projects (no duplicates).
 */
export function partitionCuratedAndDiscovered(
  rawRepos: unknown[],
  curatedProjects: CuratedProject[],
): {
  curatedMeta: GitHubSyncResponse['curatedMeta'];
  discoveredRepos: NormalizedGitHubRepo[];
} {
  const relevant = filterRelevantRepos(rawRepos);
  const curatedNames = new Set(curatedProjects.map((p) => p.repoName.toLowerCase()));

  const curatedMeta: GitHubSyncResponse['curatedMeta'] = {};
  const discoveredRepos: NormalizedGitHubRepo[] = [];

  for (const raw of relevant) {
    const normalized = normalizeGitHubRepo(raw);
    const key = raw.name.toLowerCase();
    if (curatedNames.has(key)) {
      curatedMeta[key] = {
        stars: normalized.stars,
        language: normalized.language,
        updatedAt: normalized.updatedAt,
        topics: normalized.topics,
        homepageUrl: normalized.homepageUrl,
      };
    } else {
      discoveredRepos.push(normalized);
    }
  }

  return { curatedMeta, discoveredRepos };
}

/**
 * Merges live GitHub metadata into curated projects without overwriting curated case study content.
 */
export function mergeCuratedProjectsWithMeta(
  curatedProjects: CuratedProject[],
  curatedMeta: GitHubSyncResponse['curatedMeta'] | undefined,
): CuratedProject[] {
  if (!curatedMeta) return curatedProjects;
  return curatedProjects.map((project) => {
    const meta = curatedMeta[project.repoName.toLowerCase()];
    if (!meta) return project;
    return {
      ...project,
      stars: meta.stars,
      language: meta.language,
      updatedAt: meta.updatedAt,
      topics: meta.topics.length > 0 ? meta.topics : project.topics,
    };
  });
}

export function paginateItems<T>(
  items: T[],
  page: number,
  pageSize: number,
): {
  items: T[];
  page: number;
  totalPages: number;
  totalItems: number;
  hasPrev: boolean;
  hasNext: boolean;
} {
  const safeSize = Math.max(1, pageSize);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * safeSize;

  return {
    items: items.slice(start, start + safeSize),
    page: safePage,
    totalPages,
    totalItems,
    hasPrev: safePage > 1,
    hasNext: safePage < totalPages,
  };
}

export function createFallbackGitHubResponse(
  username: string,
  reason?: string,
  rateLimited = false,
): GitHubSyncResponse {
  return {
    source: 'fallback',
    username,
    fetchedAt: new Date().toISOString(),
    rateLimited,
    error: reason,
    curatedMeta: {},
    discoveredRepos: [],
  };
}

export function formatShortDate(isoDate: string | undefined): string | null {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
}
