export type PageRoute =
  | 'home'
  | 'browse'
  | 'app-detail'
  | 'about'
  | 'privacy'
  | 'terms'
  | 'disclaimer'
  | 'dmca'
  | 'cookies'
  | 'contact';

export type LegalPageId = Exclude<PageRoute, 'home' | 'browse' | 'app-detail'>;

export interface RouteSeoMeta {
  route: PageRoute;
  path: string;
  title: string;
  description: string;
}

export const ROUTE_META: Record<PageRoute, RouteSeoMeta> = {
  home: {
    route: 'home',
    path: '/',
    title: 'techinnlabs | APP LAB – VR, Mobile & PC Apps',
    description:
      'Discover and download verified VR worlds, indie games, and open-source utilities across Quest, SteamVR, iOS, Android, and Windows on techinnlabs.',
  },
  browse: {
    route: 'browse',
    path: '/browse',
    title: 'Browse All Apps & Releases | techinnlabs',
    description:
      'Browse the complete techinnlabs catalog of verified VR games, desktop utilities, community hubs, and open-source repositories.',
  },
  'app-detail': {
    route: 'app-detail',
    path: '/app',
    title: 'Software Details & Download Specifications | techinnlabs',
    description:
      'Inspect full software specifications, supported platforms, version notes, source repositories, and setup tutorials on techinnlabs.',
  },
  about: {
    route: 'about',
    path: '/about',
    title: 'About Us – Editorial Standards & Publisher Info | techinnlabs',
    description:
      'Learn about techinnlabs (Techinn Co.), our independent app curation standards, open-source initiatives, and creator tutorial mission.',
  },
  privacy: {
    route: 'privacy',
    path: '/privacy-policy',
    title: 'Privacy Policy & AdSense Data Practices | techinnlabs',
    description:
      'Read the techinnlabs Privacy Policy covering social sign-in, Google AdSense advertising cookies, GDPR/CCPA user rights, and opt-out controls.',
  },
  terms: {
    route: 'terms',
    path: '/terms',
    title: 'Terms of Service & Software Licensing | techinnlabs',
    description:
      'Review the techinnlabs Terms of Service governing software downloads, open-source repositories, user accounts, and platform usage.',
  },
  disclaimer: {
    route: 'disclaimer',
    path: '/disclaimer',
    title: 'Disclaimer & Advertising Disclosure | techinnlabs',
    description:
      'Read the techinnlabs software compatibility disclaimer and transparent Google AdSense advertising and sponsorship disclosure.',
  },
  dmca: {
    route: 'dmca',
    path: '/dmca',
    title: 'DMCA & Copyright Takedown Policy | techinnlabs',
    description:
      'Submit copyright infringement notices or counter-notifications under the DMCA to techinnlabs designated compliance agent.',
  },
  cookies: {
    route: 'cookies',
    path: '/cookie-policy',
    title: 'Cookie Policy & Advertising Preferences | techinnlabs',
    description:
      'Understand essential browser storage and Google AdSense cookies used on techinnlabs, and customize your ad cookie consent settings.',
  },
  contact: {
    route: 'contact',
    path: '/contact',
    title: 'Contact Us – Support, App Submissions & Ads | techinnlabs',
    description:
      'Contact techinnlabs for app support, open-source submissions, privacy requests, DMCA inquiries, or partnership questions.',
  },
};

const PATH_TO_ROUTE: Record<string, PageRoute> = {
  '/': 'home',
  '/index.html': 'home',
  '/browse': 'browse',
  '/about': 'about',
  '/about-us': 'about',
  '/privacy': 'privacy',
  '/privacy-policy': 'privacy',
  '/terms': 'terms',
  '/terms-of-service': 'terms',
  '/disclaimer': 'disclaimer',
  '/dmca': 'dmca',
  '/cookies': 'cookies',
  '/cookie-policy': 'cookies',
  '/contact': 'contact',
  '/contact-us': 'contact',
};

export function getAppDetailPath(appId: string): string {
  return `/app/${encodeURIComponent(appId)}`;
}

export function resolveLocationState(
  pathname: string,
  hash = ''
): { route: PageRoute; appId?: string } {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const appPathMatch = cleanPath.match(/^\/app\/([^/]+)$/i);
  if (appPathMatch) {
    return { route: 'app-detail', appId: decodeURIComponent(appPathMatch[1]) };
  }

  if (PATH_TO_ROUTE[cleanPath.toLowerCase()]) {
    return { route: PATH_TO_ROUTE[cleanPath.toLowerCase()] };
  }

  const cleanHash = hash.replace(/^#\/?/, '');
  const appHashMatch = cleanHash.match(/^app\/([^/]+)$/i);
  if (appHashMatch) {
    return { route: 'app-detail', appId: decodeURIComponent(appHashMatch[1]) };
  }

  if (cleanHash && PATH_TO_ROUTE[`/${cleanHash.toLowerCase()}`]) {
    return { route: PATH_TO_ROUTE[`/${cleanHash.toLowerCase()}`] };
  }

  return { route: 'home' };
}

export function resolveRouteFromLocation(pathname: string, hash = ''): PageRoute {
  return resolveLocationState(pathname, hash).route;
}

export function isLegalPage(route: PageRoute): route is LegalPageId {
  return route !== 'home' && route !== 'browse' && route !== 'app-detail';
}
