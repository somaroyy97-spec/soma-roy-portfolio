import fs from 'node:fs';
import { createServer as createHttpServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { CURATED_PROJECTS } from './src/data/projects.ts';
import { SOCIAL_LINKS } from './src/data/social.ts';
import {
  createFallbackGitHubResponse,
  partitionCuratedAndDiscovered,
  type GitHubSyncResponse,
} from './src/lib/github.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const GITHUB_USERNAME = SOCIAL_LINKS.github.username;
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

// Self-unregistering worker served in dev preview so any previously cached PWA
// service worker is immediately purged instead of serving stale asset hashes.
const DEV_SW_KILL_SWITCH = `self.addEventListener('install', () => {
  self.skipWaiting();
});
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
    } catch {}
    try {
      await self.registration.unregister();
    } catch {}
    try {
      const clients = await self.clients.matchAll({ type: 'window' });
      clients.forEach((client) => {
        if ('navigate' in client) client.navigate(client.url);
      });
    } catch {}
  })());
});
`;

function resolvePort(): number {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--port' && args[i + 1]) {
      const parsed = Number(args[i + 1]);
      if (Number.isInteger(parsed) && parsed > 0) return parsed;
    } else if (arg.startsWith('--port=')) {
      const parsed = Number(arg.slice('--port='.length));
      if (Number.isInteger(parsed) && parsed > 0) return parsed;
    }
  }
  const envPort = Number(process.env.PORT);
  if (Number.isInteger(envPort) && envPort > 0) return envPort;
  return 3000;
}

let cachedGitHub: { data: GitHubSyncResponse; expiresAt: number } | null = null;
let lastKnownGood: GitHubSyncResponse | null = null;

async function fetchGitHubReposServer(forceRefresh = false): Promise<GitHubSyncResponse> {
  const now = Date.now();
  if (!forceRefresh && cachedGitHub && now < cachedGitHub.expiresAt) {
    return { ...cachedGitHub.data, source: 'cache' };
  }

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'soma-roy-portfolio',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  // Optional GITHUB_TOKEN remains exclusively server-side
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5500);

    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}/repos?sort=updated&per_page=30&type=owner`,
      {
        headers,
        signal: controller.signal,
      },
    );
    clearTimeout(timeout);

    if (response.status === 403 || response.status === 429) {
      if (lastKnownGood) {
        return { ...lastKnownGood, source: 'cache', rateLimited: true };
      }
      return createFallbackGitHubResponse(
        GITHUB_USERNAME,
        'GitHub API rate limit reached; showing curated projects.',
        true,
      );
    }

    if (!response.ok) {
      if (lastKnownGood) {
        return { ...lastKnownGood, source: 'cache' };
      }
      return createFallbackGitHubResponse(
        GITHUB_USERNAME,
        `GitHub responded with status ${response.status}.`,
      );
    }

    const raw = (await response.json()) as unknown;
    if (!Array.isArray(raw)) {
      throw new Error('Unexpected GitHub API payload');
    }

    const { curatedMeta, discoveredRepos } = partitionCuratedAndDiscovered(
      raw,
      CURATED_PROJECTS,
    );

    const payload: GitHubSyncResponse = {
      source: 'live',
      username: GITHUB_USERNAME,
      fetchedAt: new Date().toISOString(),
      curatedMeta,
      discoveredRepos,
    };

    cachedGitHub = { data: payload, expiresAt: now + CACHE_TTL_MS };
    lastKnownGood = payload;
    return payload;
  } catch {
    if (lastKnownGood) {
      return { ...lastKnownGood, source: 'cache' };
    }
    return createFallbackGitHubResponse(
      GITHUB_USERNAME,
      'Unable to reach GitHub API; displaying verified curated projects.',
    );
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  const httpServer = createHttpServer(app);
  const isProd = process.env.NODE_ENV === 'production';

  // Baseline security headers (iframe-safe for preview environments)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.get('/api/github/repos', async (req, res) => {
    const forceRefresh = req.query.refresh === '1' &&
      (!cachedGitHub || Date.now() >= cachedGitHub.expiresAt - CACHE_TTL_MS + 60_000);
    const data = await fetchGitHubReposServer(forceRefresh);
    res.setHeader(
      'Cache-Control',
      data.source === 'fallback'
        ? 'no-store'
        : 'public, s-maxage=300, stale-while-revalidate=600',
    );
    res.json(data);
  });

  app.get('/api/resume-status', (_req, res) => {
    const candidates = [
      path.resolve(__dirname, 'public/resume/soma-roy-cv.pdf'),
      path.resolve(__dirname, 'dist/resume/soma-roy-cv.pdf'),
    ];
    const available = candidates.some((p) => {
      try {
        return fs.existsSync(p) && fs.statSync(p).size > 0;
      } catch {
        return false;
      }
    });
    res.setHeader('Cache-Control', 'no-cache');
    res.json({ available, path: '/resume/soma-roy-cv.pdf' });
  });

  if (!isProd) {
    // Purge any stale PWA service worker in preview browsers instead of letting
    // SPA fallback serve HTML for /sw.js or old hashed chunks.
    app.get(['/sw.js', '/dev-sw.js', '/registerSW.js'], (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.send(DEV_SW_KILL_SWITCH);
    });

    app.use((req, res, next) => {
      if (
        req.method === 'GET' &&
        !req.path.startsWith('/api/') &&
        !path.extname(req.path)
      ) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      }
      next();
    });

    const disableHmr = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const assetsDir = path.join(distDir, 'assets');
    app.use(
      '/assets',
      express.static(assetsDir, {
        index: false,
        maxAge: '1y',
        immutable: true,
      }),
    );
    app.use(
      express.static(distDir, {
        index: false,
        setHeaders: (res, filePath) => {
          const base = path.basename(filePath);
          if (base === 'sw.js' || base === 'registerSW.js' || base === 'manifest.webmanifest') {
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
          }
        },
      }),
    );
    app.get('*', (req, res) => {
      // Never return HTML for missing static assets, scripts, or API paths.
      if (
        req.path.startsWith('/api/') ||
        req.path.startsWith('/assets/') ||
        path.extname(req.path) !== ''
      ) {
        res.status(404).end();
        return;
      }
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = resolvePort();
  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Soma Roy portfolio running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
