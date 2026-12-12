import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAppJsonLd,
  createWelcomeEmailPayload,
  extractDominantColorFromPixels,
  filterApps,
  groupAppsByShelf,
  hexToRgb,
  rgbaFromHex,
} from './storefront';
import {
  getAppDetailPath,
  isLegalPage,
  resolveLocationState,
  resolveRouteFromLocation,
  ROUTE_META,
} from './routes';
import { AppItem } from '../types/app';

const SAMPLE_APPS: AppItem[] = [
  {
    id: 'vortex',
    title: 'VORTEX: MULTIVERSE',
    tagline: 'Open-world multiplayer sandbox',
    description: 'Cross-platform virtual world sandbox.',
    developer: 'LabStudios',
    category: 'Games',
    genres: ['Open World', 'Sandbox'],
    shelf: 'Featured Downloads',
    rating: 4.9,
    year: 2026,
    version: 'v3.2 Update',
    size: '4.8 GB',
    quality: 'ULTRA HD 4K',
    heroImage: '/artworks/vortex-multiverse.svg',
    previewVideoUrl: '',
    dominantColor: '#ff8200',
    platforms: ['Quest', 'SteamVR', 'iOS', 'Android', 'Windows'],
    downloadUrl: '#download-vortex',
    tutorialUrl: 'https://www.youtube.com/@AppLabTutorials',
    motionTheme: 'cyber-city',
  },
  {
    id: 'gravity-draw',
    title: 'GRAVITY DRAW',
    tagline: 'Spatial 3D sculpting suite',
    description: 'Sculpt and sketch volumetric scenes in real time.',
    developer: 'Kinetix Lab',
    category: 'Utilities',
    genres: ['Design', '3D Modeling'],
    shelf: 'Featured Downloads',
    rating: 4.8,
    year: 2026,
    version: 'v2.1',
    size: '840 MB',
    quality: 'HDR 120FPS',
    heroImage: '/artworks/gravity-draw.svg',
    previewVideoUrl: '',
    dominantColor: '#6366f1',
    platforms: ['iOS', 'Android', 'Windows'],
    downloadUrl: '#download-gravity',
    tutorialUrl: 'https://www.youtube.com/@AppLabTutorials',
    isOpenSource: true,
    repoUrl: 'https://github.com/techinn-co/gravity-draw',
    motionTheme: 'studio-canvas',
  },
  {
    id: 'chrono-world',
    title: 'CHRONO WORLD',
    tagline: 'Upcoming timeline puzzle adventure',
    description: 'Locked preview experience.',
    developer: 'Aether Narrative',
    category: 'Games',
    genres: ['Adventure', 'Puzzle'],
    shelf: 'Trending Apps & Utilities',
    rating: 4.9,
    year: 2026,
    version: 'Early Preview',
    size: '5.2 GB',
    quality: 'RAYTRACED HD',
    heroImage: '/artworks/chrono-world.svg',
    previewVideoUrl: '',
    dominantColor: '#3b82f6',
    platforms: ['Quest', 'Windows'],
    downloadUrl: '#download-chrono',
    tutorialUrl: 'https://www.youtube.com/@AppLabTutorials',
    isLocked: true,
    unlockLabel: 'Unlocking Q1 2027',
    motionTheme: 'chrono-portal',
  },
];

test('hexToRgb and rgbaFromHex parse standard and shorthand hex values', () => {
  assert.deepEqual(hexToRgb('#ff8200'), { r: 255, g: 130, b: 0 });
  assert.deepEqual(hexToRgb('#f00'), { r: 255, g: 0, b: 0 });
  assert.equal(rgbaFromHex('#ff8200', 0.3), 'rgba(255, 130, 0, 0.3)');
});

test('extractDominantColorFromPixels ignores pure black/white and extracts vivid hues', () => {
  const pixels = [
    0, 0, 0, 255,
    5, 5, 5, 255,
    255, 130, 0, 255,
    255, 130, 0, 255,
  ];
  assert.equal(extractDominantColorFromPixels(pixels, '#ff8200'), '#ff8200');
});

test('extractDominantColorFromPixels returns fallback when buffer has only transparent or black pixels', () => {
  const pixels = [0, 0, 0, 255, 255, 255, 255, 0];
  assert.equal(extractDominantColorFromPixels(pixels, '#ff8200'), '#ff8200');
});

test('filterApps filters by category, platform, collectionFilter (locked/open-source), genre, and search', () => {
  assert.equal(filterApps(SAMPLE_APPS, '', 'HOME').length, 3);
  assert.equal(filterApps(SAMPLE_APPS, '', 'GAMES').length, 2);
  assert.equal(filterApps(SAMPLE_APPS, '', 'UTILITIES').length, 1);
  assert.equal(filterApps(SAMPLE_APPS, '', 'BROWSE', 'All', 'open-source').length, 1);
  assert.equal(filterApps(SAMPLE_APPS, '', 'BROWSE', 'All', 'locked').length, 1);
  assert.equal(filterApps(SAMPLE_APPS, '', 'GAMES', 'All', 'all', 'Puzzle').length, 1);
  assert.equal(filterApps(SAMPLE_APPS, 'sculpt', 'BROWSE').length, 1);
  assert.equal(filterApps(SAMPLE_APPS, '', 'BROWSE', 'SteamVR').length, 1);
  assert.equal(filterApps(SAMPLE_APPS, 'nonexistent', 'HOME').length, 0);
});

test('groupAppsByShelf splits featured and trending shelves cleanly', () => {
  const grouped = groupAppsByShelf(SAMPLE_APPS);
  assert.equal(grouped.featured.length, 2);
  assert.equal(grouped.trending.length, 1);
});

test('buildAppJsonLd generates valid Schema.org SoftwareApplication JSON', () => {
  const json = JSON.parse(buildAppJsonLd(SAMPLE_APPS[0]));
  assert.equal(json['@type'], 'SoftwareApplication');
  assert.equal(json.name, 'VORTEX: MULTIVERSE');
  assert.equal(json.offers.price, '0');
});

test('createWelcomeEmailPayload formats new-user welcome message and unsubscribe link', () => {
  const payload = createWelcomeEmailPayload({
    name: 'Alex',
    email: 'alex@example.com',
  });
  assert.equal(payload.to, 'alex@example.com');
  assert.match(payload.subject, /Techinn Co\. APP LAB/);
  assert.match(payload.body, /glad you joined/i);
  assert.match(payload.unsubscribeUrl, /alex%40example\.com/);
});

test('resolveRouteFromLocation resolves standalone AdSense pages, Browse All, app details, and techinnlabs SEO meta', () => {
  assert.equal(resolveRouteFromLocation('/'), 'home');
  assert.equal(resolveRouteFromLocation('/browse'), 'browse');
  assert.equal(resolveRouteFromLocation('/about'), 'about');
  assert.equal(resolveRouteFromLocation('/privacy-policy'), 'privacy');
  assert.equal(resolveRouteFromLocation('/terms'), 'terms');
  assert.equal(resolveRouteFromLocation('/disclaimer'), 'disclaimer');
  assert.equal(resolveRouteFromLocation('/dmca'), 'dmca');
  assert.equal(resolveRouteFromLocation('/cookie-policy'), 'cookies');
  assert.equal(resolveRouteFromLocation('/contact'), 'contact');
  assert.deepEqual(resolveLocationState('/app/vortex-multiverse'), {
    route: 'app-detail',
    appId: 'vortex-multiverse',
  });
  assert.equal(getAppDetailPath('gravity-draw'), '/app/gravity-draw');
  assert.equal(isLegalPage('about'), true);
  assert.equal(isLegalPage('browse'), false);
  assert.equal(isLegalPage('app-detail'), false);
  assert.match(ROUTE_META.about.title, /techinnlabs/);
});
