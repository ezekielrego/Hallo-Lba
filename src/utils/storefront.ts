import { AppItem, CollectionFilter, NavSection, Platform, UserSession } from '../types/app';

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export function hexToRgb(hex: string): RgbColor {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return { r, g, b };
    }
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return { r, g, b };
    }
  }
  return { r: 255, g: 130, b: 0 };
}

export function rgbToHex({ r, g, b }: RgbColor): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

export function rgbaFromHex(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  const clampedAlpha = Math.max(0, Math.min(1, alpha));
  return `rgba(${r}, ${g}, ${b}, ${clampedAlpha})`;
}

/**
 * Pure pixel-buffer dominant color extractor.
 * Scores saturated, non-black/non-white pixels higher so dark UI borders
 * or pure black backdrops don't wash out the artwork's true accent hue.
 */
export function extractDominantColorFromPixels(
  pixels: Uint8ClampedArray | number[],
  fallbackHex = '#ff8200'
): string {
  let rTotal = 0;
  let gTotal = 0;
  let bTotal = 0;
  let weightTotal = 0;

  for (let i = 0; i + 3 < pixels.length; i += 4) {
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    const a = pixels[i + 3];
    if (a < 128) continue;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    const saturation = max === 0 ? 0 : (max - min) / max;

    if (luminance < 0.08 || luminance > 0.94) continue;

    const weight = 0.25 + saturation * 2.5 + (1 - Math.abs(luminance - 0.5)) * 0.5;
    rTotal += r * weight;
    gTotal += g * weight;
    bTotal += b * weight;
    weightTotal += weight;
  }

  if (weightTotal === 0) {
    return fallbackHex;
  }

  return rgbToHex({
    r: rTotal / weightTotal,
    g: gTotal / weightTotal,
    b: bTotal / weightTotal,
  });
}

export function filterApps(
  apps: AppItem[],
  query: string,
  navSection: NavSection,
  platformFilter: Platform | 'All' = 'All',
  collectionFilter: CollectionFilter = 'all',
  genreFilter = ''
): AppItem[] {
  const trimmed = query.trim().toLowerCase();
  const normalizedGenre = genreFilter.trim().toLowerCase();

  return apps.filter((app) => {
    if (navSection === 'GAMES' && app.category !== 'Games') return false;
    if (navSection === 'UTILITIES' && app.category !== 'Utilities') return false;
    if (navSection === 'COMMUNITY' && app.category !== 'Community') return false;

    if (collectionFilter === 'featured' && app.shelf !== 'Featured Downloads') return false;
    if (collectionFilter === 'trending' && app.shelf !== 'Trending Apps & Utilities') return false;
    if (collectionFilter === 'open-source' && !app.isOpenSource) return false;
    if (collectionFilter === 'locked' && !app.isLocked) return false;

    if (platformFilter !== 'All' && !app.platforms.includes(platformFilter)) {
      return false;
    }

    if (
      normalizedGenre &&
      !app.genres.some((g) => g.toLowerCase().includes(normalizedGenre))
    ) {
      return false;
    }

    if (!trimmed) return true;
    const haystack = [
      app.title,
      app.tagline,
      app.description,
      app.developer,
      app.category,
      ...app.genres,
      ...app.platforms,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(trimmed);
  });
}

export function groupAppsByShelf(apps: AppItem[]): {
  featured: AppItem[];
  trending: AppItem[];
} {
  return {
    featured: apps.filter((a) => a.shelf === 'Featured Downloads'),
    trending: apps.filter((a) => a.shelf === 'Trending Apps & Utilities'),
  };
}

export function buildAppJsonLd(app: AppItem): string {
  const payload = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: app.title,
    description: app.description,
    applicationCategory: app.category === 'Games' ? 'GameApplication' : 'UtilitiesApplication',
    operatingSystem: app.platforms.join(', '),
    softwareVersion: app.version,
    author: {
      '@type': 'Organization',
      name: app.developer,
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: app.rating.toFixed(1),
      bestRating: '5',
      ratingCount: '1240',
    },
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };
  return JSON.stringify(payload);
}

export interface WelcomeEmailPayload {
  to: string;
  subject: string;
  greeting: string;
  body: string;
  unsubscribeUrl: string;
}

export function createWelcomeEmailPayload(
  user: Pick<UserSession, 'name' | 'email'>,
  companyName = 'Techinn Co.'
): WelcomeEmailPayload {
  return {
    to: user.email,
    subject: `Welcome to ${companyName} APP LAB — Glad you joined our community!`,
    greeting: `Hi ${user.name},`,
    body: `We're glad you joined the ${companyName} APP LAB community! Follow our channels below for new app drops, unlock alerts, and developer tutorials.`,
    unsubscribeUrl: `#unsubscribe?email=${encodeURIComponent(user.email)}`,
  };
}
