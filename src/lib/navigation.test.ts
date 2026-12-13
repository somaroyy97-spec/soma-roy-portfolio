import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeLoadingStage,
  resolveMobileBottomTab,
  shouldSkipIntro,
  DESKTOP_NAV_ITEMS,
  MOBILE_BOTTOM_NAV_ITEMS,
  LOADING_STAGES,
} from './navigation';

test('computeLoadingStage progresses deterministically across all 4 required states', () => {
  assert.deepEqual(
    LOADING_STAGES.map((m) => m.label),
    ['INITIALIZING', 'LOADING ASSETS', 'PREPARING EXPERIENCE', 'ALMOST THERE'],
  );

  const s0 = computeLoadingStage(0, 4, false);
  assert.equal(s0.stage, 'initializing');
  assert.equal(s0.completedCount, 0);

  const s1 = computeLoadingStage(2, 4, false);
  assert.equal(s1.stage, 'loading');
  assert.equal(s1.completedCount, 1);

  const s2 = computeLoadingStage(4, 4, false);
  assert.equal(s2.stage, 'preparing');
  assert.equal(s2.completedCount, 2);

  const s3 = computeLoadingStage(4, 4, true);
  assert.equal(s3.stage, 'ready');
  assert.equal(s3.percent, 100);
  assert.equal(s3.completedCount, 4);
});

test('shouldSkipIntro respects autostart, skipIntro, repeat visits, reduced motion, standalone PWA, and replayIntro override', () => {
  assert.equal(
    shouldSkipIntro({ search: '?autostart=1', hasVisitedSession: false, prefersReducedMotion: false }),
    true,
  );
  assert.equal(
    shouldSkipIntro({ search: '?skipIntro=1', hasVisitedSession: false, prefersReducedMotion: false }),
    true,
  );
  assert.equal(
    shouldSkipIntro({ search: '', hasVisitedSession: true, prefersReducedMotion: false }),
    true,
  );
  assert.equal(
    shouldSkipIntro({ search: '', hasVisitedSession: false, prefersReducedMotion: true }),
    true,
  );
  assert.equal(
    shouldSkipIntro({ search: '', hasVisitedSession: false, prefersReducedMotion: false, isStandalonePwa: true }),
    false,
  );
  assert.equal(
    shouldSkipIntro({ search: '?replayIntro=1', hasVisitedSession: true, prefersReducedMotion: true, isStandalonePwa: true }),
    false,
  );
  assert.equal(
    shouldSkipIntro({ search: '', hasVisitedSession: false, prefersReducedMotion: false }),
    false,
  );
});

test('desktop and mobile navigation destinations match specification', () => {
  assert.deepEqual(
    DESKTOP_NAV_ITEMS.map((i) => i.label),
    ['Home', 'About', 'Story', 'Projects', 'Education', 'Karate', 'Skills', 'Contact', 'CV'],
  );
  assert.deepEqual(
    MOBILE_BOTTOM_NAV_ITEMS.map((i) => i.label),
    ['Home', 'Story', 'Work', 'Skills', 'Contact'],
  );
  assert.equal(resolveMobileBottomTab('karate'), 'story');
  assert.equal(resolveMobileBottomTab('about'), 'home');
  assert.equal(resolveMobileBottomTab('contact'), 'contact');
});
