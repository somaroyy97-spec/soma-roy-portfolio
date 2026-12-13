import test from 'node:test';
import assert from 'node:assert/strict';
import { CURATED_PROJECTS } from '../data/projects';
import {
  filterRelevantRepos,
  partitionCuratedAndDiscovered,
  mergeCuratedProjectsWithMeta,
  paginateItems,
  isValidHttpUrl,
  formatRepoDisplayName,
} from './github';

const sampleRawRepos = [
  {
    id: 1,
    name: 'dojo-interactive-learning-lab',
    full_name: 'somaroyy97-spec/dojo-interactive-learning-lab',
    description: 'Raw GitHub description that must NOT overwrite curated copy',
    html_url: 'https://github.com/somaroyy97-spec/dojo-interactive-learning-lab',
    homepage: 'https://dojo-interactive-learning-lab.vercel.app',
    language: 'TypeScript',
    stargazers_count: 14,
    topics: ['react', 'pwa', 'education'],
    updated_at: '2026-05-01T10:00:00Z',
    archived: false,
    fork: false,
    size: 512,
  },
  {
    id: 2,
    name: 'ai-notes-assistant',
    full_name: 'somaroyy97-spec/ai-notes-assistant',
    description: 'Structured study notes helper',
    html_url: 'https://github.com/somaroyy97-spec/ai-notes-assistant',
    homepage: 'https://ai-notes.example.app',
    language: 'TypeScript',
    stargazers_count: 5,
    topics: ['automation', 'notes'],
    updated_at: '2026-06-15T12:00:00Z',
    archived: false,
    fork: false,
    size: 240,
  },
  {
    id: 3,
    name: 'old-archived-experiment',
    full_name: 'somaroyy97-spec/old-archived-experiment',
    description: 'Archived repo',
    html_url: 'https://github.com/somaroyy97-spec/old-archived-experiment',
    homepage: null,
    language: 'JavaScript',
    stargazers_count: 1,
    updated_at: '2026-07-01T12:00:00Z',
    archived: true,
    fork: false,
    size: 100,
  },
  {
    id: 4,
    name: 'forked-library',
    full_name: 'somaroyy97-spec/forked-library',
    description: 'A fork',
    html_url: 'https://github.com/somaroyy97-spec/forked-library',
    homepage: null,
    language: 'TypeScript',
    stargazers_count: 0,
    updated_at: '2026-07-02T12:00:00Z',
    archived: false,
    fork: true,
    size: 120,
  },
  {
    id: 5,
    name: 'empty-repo',
    full_name: 'somaroyy97-spec/empty-repo',
    description: null,
    html_url: 'https://github.com/somaroyy97-spec/empty-repo',
    homepage: null,
    language: null,
    stargazers_count: 0,
    updated_at: '2026-07-03T12:00:00Z',
    archived: false,
    fork: false,
    size: 0,
  },
  {
    id: 6,
    name: 'somaroyy97-spec',
    full_name: 'somaroyy97-spec/somaroyy97-spec',
    description: 'Profile README repo',
    html_url: 'https://github.com/somaroyy97-spec/somaroyy97-spec',
    homepage: null,
    language: null,
    stargazers_count: 0,
    updated_at: '2026-07-04T12:00:00Z',
    archived: false,
    fork: false,
    size: 12,
  },
  {
    // Malformed entry should be safely ignored
    id: 'bad',
    name: '',
  },
];

test('filterRelevantRepos excludes archived, forked, empty, profile, and invalid repos', () => {
  const filtered = filterRelevantRepos(sampleRawRepos);
  assert.equal(filtered.length, 2);
  assert.equal(filtered[0].name, 'ai-notes-assistant'); // sorted newest first
  assert.equal(filtered[1].name, 'dojo-interactive-learning-lab');
});

test('partitionCuratedAndDiscovered deduplicates curated repos and preserves metadata', () => {
  const { curatedMeta, discoveredRepos } = partitionCuratedAndDiscovered(
    sampleRawRepos,
    CURATED_PROJECTS,
  );

  assert.equal(discoveredRepos.length, 1);
  assert.equal(discoveredRepos[0].name, 'ai-notes-assistant');
  assert.equal(discoveredRepos[0].displayName, 'Ai Notes Assistant');

  assert.ok(curatedMeta['dojo-interactive-learning-lab']);
  assert.equal(curatedMeta['dojo-interactive-learning-lab'].stars, 14);
});

test('mergeCuratedProjectsWithMeta adds GitHub stats without overwriting curated case studies', () => {
  const { curatedMeta } = partitionCuratedAndDiscovered(sampleRawRepos, CURATED_PROJECTS);
  const merged = mergeCuratedProjectsWithMeta(CURATED_PROJECTS, curatedMeta);

  const dojo = merged.find((p) => p.id === 'dojo');
  assert.ok(dojo);
  assert.equal(dojo.name, 'DOJO');
  assert.equal(dojo.subtitle, 'The Interactive Learning Lab');
  assert.match(dojo.shortDescription, /Interactive academic learning platform/);
  assert.equal(dojo.stars, 14);
  assert.equal(dojo.language, 'TypeScript');
});

test('paginateItems clamps page numbers and computes navigation bounds accurately', () => {
  const items = [1, 2, 3, 4, 5, 6, 7];
  const p1 = paginateItems(items, 1, 3);
  assert.deepEqual(p1.items, [1, 2, 3]);
  assert.equal(p1.totalPages, 3);
  assert.equal(p1.hasPrev, false);
  assert.equal(p1.hasNext, true);

  const p3 = paginateItems(items, 99, 3);
  assert.equal(p3.page, 3);
  assert.deepEqual(p3.items, [7]);
  assert.equal(p3.hasPrev, true);
  assert.equal(p3.hasNext, false);
});

test('URL validation rejects javascript: and malformed protocols', () => {
  assert.equal(isValidHttpUrl('https://github.com/somaroyy97-spec'), true);
  assert.equal(isValidHttpUrl('javascript:alert(1)'), false);
  assert.equal(isValidHttpUrl('not a url'), false);
  assert.equal(formatRepoDisplayName('kumite_scoreboard-v2'), 'Kumite Scoreboard V2');
});
