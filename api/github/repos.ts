import type { IncomingMessage, ServerResponse } from 'node:http';
import { CURATED_PROJECTS } from '../../src/data/projects.js';
import { SOCIAL_LINKS } from '../../src/data/social.js';
import {
  createFallbackGitHubResponse,
  partitionCuratedAndDiscovered,
  type GitHubSyncResponse,
} from '../../src/lib/github.js';

const GITHUB_USERNAME = SOCIAL_LINKS.github.username;

/**
 * Vercel Serverless Function for automatic GitHub repository sync.
 * Keeps optional GITHUB_TOKEN strictly server-side and returns cached JSON.
 */
export default async function handler(
  _req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'soma-roy-portfolio-vercel',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let payload: GitHubSyncResponse;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5500);
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}/repos?sort=updated&per_page=30&type=owner`,
      { headers, signal: controller.signal },
    );
    clearTimeout(timer);

    if (response.status === 403 || response.status === 429) {
      payload = createFallbackGitHubResponse(
        GITHUB_USERNAME,
        'GitHub API rate limit reached.',
        true,
      );
    } else if (!response.ok) {
      payload = createFallbackGitHubResponse(
        GITHUB_USERNAME,
        `GitHub responded with status ${response.status}.`,
      );
    } else {
      const raw = (await response.json()) as unknown;
      const { curatedMeta, discoveredRepos } = partitionCuratedAndDiscovered(
        Array.isArray(raw) ? raw : [],
        CURATED_PROJECTS,
      );
      payload = {
        source: 'live',
        username: GITHUB_USERNAME,
        fetchedAt: new Date().toISOString(),
        curatedMeta,
        discoveredRepos,
      };
    }
  } catch {
    payload = createFallbackGitHubResponse(
      GITHUB_USERNAME,
      'Unable to reach GitHub API.',
    );
  }

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader(
    'Cache-Control',
    payload.source === 'fallback'
      ? 'no-store'
      : 'public, s-maxage=600, stale-while-revalidate=1200',
  );
  res.end(JSON.stringify(payload));
}
