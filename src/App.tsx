/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Mail, X } from 'lucide-react';
import { APPS_CATALOG, BRAND_HANDLE } from './data/apps';
import {
  AppItem,
  AuthProvider,
  CollectionFilter,
  NavSection,
  Platform,
  UserSession,
} from './types/app';
import {
  buildAppJsonLd,
  filterApps,
  groupAppsByShelf,
  rgbaFromHex,
} from './utils/storefront';
import {
  getAppDetailPath,
  isLegalPage,
  PageRoute,
  resolveLocationState,
  ROUTE_META,
} from './utils/routes';
import { sampleDominantColor } from './utils/colorExtractor';
import { Navbar } from './components/Navbar';
import { HeroStage } from './components/HeroStage';
import { AppShelf } from './components/AppShelf';
import { AdSlot } from './components/AdSlot';
import { BrowseAllPage } from './components/BrowseAllPage';
import { AppDetailsPage } from './components/AppDetailsPage';
import { LegalPageView } from './components/LegalPageView';
import { DownloadModal } from './components/DownloadModal';
import { PolicyModal, SavedDownloadRecord } from './components/PolicyModal';
import { AuthModal, AuthReason } from './components/AuthModal';
import { DonateModal } from './components/DonateModal';
import { WelcomeEmailModal } from './components/WelcomeEmailModal';
import { CookieBanner } from './components/CookieBanner';
import { Footer } from './components/Footer';

const STORAGE_DOWNLOADS = 'applab_saved_downloads_v1';
const STORAGE_USER = 'applab_user_session_v1';
const STORAGE_NOTIFIED = 'applab_notified_apps_v1';
const STORAGE_COOKIES = 'applab_cookie_consent_v1';

type PendingAuthAction =
  | { type: 'download'; app: AppItem; platform?: Platform }
  | { type: 'repo'; app: AppItem }
  | { type: 'notify'; app: AppItem }
  | { type: 'signin' };

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function updateMetaTag(selector: string, attrName: string, attrVal: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrVal);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export default function App() {
  const initialLocation =
    typeof window !== 'undefined'
      ? resolveLocationState(window.location.pathname, window.location.hash)
      : { route: 'home' as PageRoute };

  const [currentRoute, setCurrentRoute] = useState<PageRoute>(initialLocation.route);
  const initialMatchedApp =
    (initialLocation.appId
      ? APPS_CATALOG.find((item) => item.id.toLowerCase() === initialLocation.appId?.toLowerCase())
      : undefined) ?? APPS_CATALOG[0];

  const [selectedApp, setSelectedApp] = useState<AppItem>(initialMatchedApp);
  const [activeColor, setActiveColor] = useState<string>(initialMatchedApp.dominantColor);
  const [activeNav, setActiveNav] = useState<NavSection>('HOME');
  const [collectionFilter, setCollectionFilter] = useState<CollectionFilter>('all');
  const [genreFilter, setGenreFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [platformFilter, setPlatformFilter] = useState<Platform | 'All'>('All');

  const [user, setUser] = useState<UserSession | null>(() =>
    readJsonStorage<UserSession | null>(STORAGE_USER, null)
  );
  const [savedDownloads, setSavedDownloads] = useState<SavedDownloadRecord[]>(() =>
    readJsonStorage<SavedDownloadRecord[]>(STORAGE_DOWNLOADS, [])
  );
  const [notifiedAppIds, setNotifiedAppIds] = useState<string[]>(() =>
    readJsonStorage<string[]>(STORAGE_NOTIFIED, [])
  );
  const [cookieConsent, setCookieConsent] = useState<'unset' | 'all' | 'essential'>(() =>
    readJsonStorage<'unset' | 'all' | 'essential'>(STORAGE_COOKIES, 'unset')
  );

  const [downloadTarget, setDownloadTarget] = useState<{
    app: AppItem;
    platform?: Platform;
  } | null>(null);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [authModalState, setAuthModalState] = useState<{
    open: boolean;
    reason: AuthReason;
    pending: PendingAuthAction | null;
  }>({ open: false, reason: 'signin', pending: null });
  const [donateOpen, setDonateOpen] = useState(false);
  const [welcomeEmailOpen, setWelcomeEmailOpen] = useState(false);
  const [welcomeToastVisible, setWelcomeToastVisible] = useState(false);

  const navigateTo = useCallback((route: PageRoute) => {
    setCurrentRoute(route);
    const targetPath = ROUTE_META[route].path;
    if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
      window.history.pushState({ route }, '', targetPath);
    }
    if (typeof window !== 'undefined') {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    }
  }, []);

  const navigateToAppDetails = useCallback((app: AppItem) => {
    if (app.isLocked) return;
    setSelectedApp(app);
    setCurrentRoute('app-detail');
    const targetPath = getAppDetailPath(app.id);
    if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
      window.history.pushState({ route: 'app-detail', appId: app.id }, '', targetPath);
    }
    if (typeof window !== 'undefined') {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    }
  }, []);

  // Sync browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      const loc = resolveLocationState(window.location.pathname, window.location.hash);
      setCurrentRoute(loc.route);
      if (loc.route === 'app-detail' && loc.appId) {
        const matched = APPS_CATALOG.find(
          (item) => item.id.toLowerCase() === loc.appId?.toLowerCase()
        );
        if (matched) setSelectedApp(matched);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Extract dominant color via offscreen Canvas whenever selectedApp changes
  useEffect(() => {
    let cancelled = false;
    setActiveColor(selectedApp.dominantColor);

    sampleDominantColor(selectedApp.heroImage, selectedApp.dominantColor).then((sampled) => {
      if (!cancelled && sampled) {
        setActiveColor(sampled);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [selectedApp]);

  // Dynamic SEO title, meta descriptions, canonical URL & Schema.org JSON-LD per route / app
  useEffect(() => {
    const routeMeta = ROUTE_META[currentRoute];
    const isAppView = currentRoute === 'home' || currentRoute === 'app-detail';
    const pageTitle =
      currentRoute === 'app-detail'
        ? `${selectedApp.title} – Download, Specs & Tutorials | ${BRAND_HANDLE}`
        : currentRoute === 'home'
          ? `${selectedApp.title} | ${BRAND_HANDLE} APP LAB`
          : routeMeta.title;
    const pageDesc = isAppView ? selectedApp.description : routeMeta.description;

    document.title = pageTitle;
    updateMetaTag('meta[name="description"]', 'name', 'description', pageDesc);
    updateMetaTag('meta[property="og:title"]', 'property', 'og:title', pageTitle);
    updateMetaTag('meta[property="og:description"]', 'property', 'og:description', pageDesc);
    updateMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', pageTitle);
    updateMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', pageDesc);

    const routePath =
      currentRoute === 'app-detail' ? getAppDetailPath(selectedApp.id) : routeMeta.path;
    const canonicalUrl = `${window.location.origin}${routePath}`;
    let canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.rel = 'canonical';
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.href = canonicalUrl;

    let scriptEl = document.getElementById('dynamic-app-jsonld') as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = 'dynamic-app-jsonld';
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }

    if (isAppView) {
      scriptEl.textContent = buildAppJsonLd(selectedApp);
    } else {
      scriptEl.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': currentRoute === 'browse' ? 'CollectionPage' : 'WebPage',
        name: routeMeta.title,
        description: routeMeta.description,
        url: canonicalUrl,
        publisher: {
          '@type': 'Organization',
          name: BRAND_HANDLE,
        },
      });
    }
  }, [currentRoute, selectedApp]);

  // Persist user session, downloads, notifications, and cookie preferences
  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(STORAGE_USER, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_USER);
      }
    } catch {
      // Ignore storage errors
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DOWNLOADS, JSON.stringify(savedDownloads));
    } catch {
      // Ignore storage errors
    }
  }, [savedDownloads]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_NOTIFIED, JSON.stringify(notifiedAppIds));
    } catch {
      // Ignore storage errors
    }
  }, [notifiedAppIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_COOKIES, JSON.stringify(cookieConsent));
    } catch {
      // Ignore storage errors
    }
  }, [cookieConsent]);

  const heroSlides = useMemo(
    () => APPS_CATALOG.filter((app) => app.isFeaturedHero && !app.isLocked),
    []
  );

  const filteredApps = useMemo(
    () =>
      filterApps(
        APPS_CATALOG,
        searchQuery,
        activeNav,
        platformFilter,
        collectionFilter,
        genreFilter
      ),
    [searchQuery, activeNav, platformFilter, collectionFilter, genreFilter]
  );

  const { featured, trending } = useMemo(
    () => groupAppsByShelf(filteredApps),
    [filteredApps]
  );

  const handleSelectNavFilter = ({
    nav,
    collection = 'all',
    genre = '',
  }: {
    nav: NavSection;
    collection?: CollectionFilter;
    genre?: string;
  }) => {
    setActiveNav(nav);
    setCollectionFilter(collection);
    setGenreFilter(genre);

    if (currentRoute !== 'home' && currentRoute !== 'browse') {
      navigateTo('home');
    }

    if (nav === 'HOME' && collection === 'all' && !genre) {
      setPlatformFilter('All');
      setSearchQuery('');
      navigateTo('home');
      return;
    }

    const matching = filterApps(
      APPS_CATALOG,
      searchQuery,
      nav,
      platformFilter,
      collection,
      genre
    );
    const firstUnlocked = matching.find((a) => !a.isLocked);
    if (firstUnlocked && !matching.some((a) => a.id === selectedApp.id && !a.isLocked)) {
      setSelectedApp(firstUnlocked);
    }
  };

  const handleSelectApp = (app: AppItem) => {
    if (app.isLocked) return;
    setSelectedApp(app);
    if (currentRoute !== 'home') {
      navigateTo('home');
    } else if (window.scrollY > 20) {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    }
  };

  const handleOpenDownload = (app: AppItem, platform?: Platform) => {
    if (app.isLocked) {
      handleToggleNotify(app);
      return;
    }
    setSelectedApp(app);
    setDownloadTarget({ app, platform });
  };

  const handleOpenRepo = (app: AppItem) => {
    if (!app.repoUrl || app.isLocked) return;
    if (!user) {
      setSelectedApp(app);
      setDownloadTarget({ app });
      return;
    }
    window.open(app.repoUrl, '_blank', 'noopener,noreferrer');
  };

  const handleToggleNotify = (app: AppItem) => {
    if (!user) {
      setAuthModalState({
        open: true,
        reason: 'notify',
        pending: { type: 'notify', app },
      });
      return;
    }
    setNotifiedAppIds((prev) =>
      prev.includes(app.id) ? prev.filter((id) => id !== app.id) : [...prev, app.id]
    );
  };

  const handleSocialLogin = (provider: AuthProvider) => {
    const providerLabel = provider.charAt(0).toUpperCase() + provider.slice(1);
    const newSession: UserSession = {
      id: `${provider}-${Date.now()}`,
      name: `${providerLabel} Member`,
      email: `member.${provider}@techinn.co`,
      provider,
      joinedAt: new Date().toISOString(),
      isNewUser: true,
      emailSubscribed: true,
    };
    setUser(newSession);
    setWelcomeToastVisible(true);

    const pending = authModalState.pending;
    setAuthModalState({ open: false, reason: 'signin', pending: null });

    if (pending?.type === 'download') {
      setDownloadTarget({ app: pending.app, platform: pending.platform });
    } else if (pending?.type === 'repo' && pending.app.repoUrl) {
      setDownloadTarget({ app: pending.app });
    } else if (pending?.type === 'notify') {
      setNotifiedAppIds((prev) =>
        prev.includes(pending.app.id) ? prev : [...prev, pending.app.id]
      );
    }
  };

  const handleConfirmDownload = (app: AppItem, platform: Platform) => {
    const entry: SavedDownloadRecord = {
      appId: app.id,
      title: app.title,
      platform,
      version: app.version,
      downloadedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    setSavedDownloads((prev) => {
      const filtered = prev.filter(
        (item) => !(item.appId === app.id && item.platform === platform)
      );
      return [entry, ...filtered].slice(0, 20);
    });
  };

  const isFiltered =
    activeNav !== 'HOME' ||
    searchQuery.trim().length > 0 ||
    platformFilter !== 'All' ||
    collectionFilter !== 'all' ||
    genreFilter !== '';

  const resetFilters = () => {
    setActiveNav('HOME');
    setSearchQuery('');
    setPlatformFilter('All');
    setCollectionFilter('all');
    setGenreFilter('');
  };

  const pendingAppTitle =
    authModalState.pending && 'app' in authModalState.pending
      ? authModalState.pending.app.title
      : undefined;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col">
      <Navbar
        activeNav={currentRoute === 'browse' ? 'BROWSE' : activeNav}
        onSelectNavFilter={handleSelectNavFilter}
        onBrowseAll={() => navigateTo('browse')}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          if (isLegalPage(currentRoute) || currentRoute === 'app-detail') {
            navigateTo('browse');
          }
        }}
        downloadCount={savedDownloads.length}
        user={user}
        onOpenAuth={() =>
          setAuthModalState({ open: true, reason: 'signin', pending: { type: 'signin' } })
        }
        onOpenLibrary={() => setAccountModalOpen(true)}
        onOpenDonate={() => setDonateOpen(true)}
      />

      {/* Non-blocking New User Welcome Email Banner Toast */}
      {welcomeToastVisible && user && (
        <div
          role="status"
          className="border-b border-orange-500/30 bg-orange-500/10 px-4 py-2.5 text-xs text-orange-100"
        >
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 sm:px-2 lg:px-6">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-orange-400 shrink-0" aria-hidden="true" />
              <span>
                Welcome to {BRAND_HANDLE} APP LAB, <strong>{user.name}</strong>! A welcome email was
                queued for <span className="font-mono-tech">{user.email}</span>.
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setWelcomeEmailOpen(true);
                  setWelcomeToastVisible(false);
                }}
                className="font-bold text-orange-300 underline underline-offset-4 hover:text-white cursor-pointer"
              >
                Preview Welcome Email
              </button>
              <button
                type="button"
                onClick={() => setWelcomeToastVisible(false)}
                aria-label="Dismiss welcome email notice"
                className="rounded p-1 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 bg-[#0a0a0a]">
        {isLegalPage(currentRoute) ? (
          <LegalPageView
            page={currentRoute}
            onNavigate={navigateTo}
            adCookiesAllowed={cookieConsent !== 'essential'}
            onToggleAdCookies={(allowed) => setCookieConsent(allowed ? 'all' : 'essential')}
          />
        ) : currentRoute === 'app-detail' ? (
          <AppDetailsPage
            app={selectedApp}
            activeColor={activeColor}
            allApps={APPS_CATALOG}
            user={user}
            isNotified={notifiedAppIds.includes(selectedApp.id)}
            notifiedAppIds={notifiedAppIds}
            onOpenDownload={handleOpenDownload}
            onToggleNotify={handleToggleNotify}
            onOpenRepo={handleOpenRepo}
            onViewAppDetails={navigateToAppDetails}
            onBrowseAll={() => navigateTo('browse')}
            onBackHome={() => navigateTo('home')}
          />
        ) : currentRoute === 'browse' ? (
          <BrowseAllPage
            apps={filteredApps}
            allAppsCount={APPS_CATALOG.length}
            selectedAppId={selectedApp.id}
            notifiedAppIds={notifiedAppIds}
            activeNav={activeNav}
            collectionFilter={collectionFilter}
            platformFilter={platformFilter}
            searchQuery={searchQuery}
            onChangeNav={(nav) => {
              setActiveNav(nav);
              setGenreFilter('');
            }}
            onChangeCollection={setCollectionFilter}
            onChangePlatform={setPlatformFilter}
            onResetFilters={resetFilters}
            onSelectApp={handleSelectApp}
            onDownloadApp={(app) => handleOpenDownload(app)}
            onToggleNotify={handleToggleNotify}
            onViewDetails={navigateToAppDetails}
            onBackHome={() => navigateTo('home')}
          />
        ) : (
          <>
            {/* Top Hero Stage with Dynamic Dominant-Color Ambient Glow */}
            <HeroStage
              app={selectedApp}
              activeColor={activeColor}
              heroApps={heroSlides}
              isNotified={notifiedAppIds.includes(selectedApp.id)}
              onSelectApp={handleSelectApp}
              onOpenDownload={handleOpenDownload}
              onToggleNotify={handleToggleNotify}
              onOpenRepo={handleOpenRepo}
              onViewDetails={navigateToAppDetails}
            />

            {/* Ambient Dominant-Color Fade Transition into Pure Dark Shelves */}
            <div
              id="catalog-shelves"
              className="relative transition-colors duration-500 ease-out"
              style={{
                background: `linear-gradient(180deg, ${rgbaFromHex(activeColor, 0.14)} 0%, rgba(10,10,10,0.92) 220px, #0a0a0a 420px)`,
              }}
            >
              {/* Active Filter / Search Status Bar */}
              {isFiltered && (
                <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 pt-5 sm:px-6 lg:px-10">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-300">
                    <span>
                      Showing{' '}
                      <strong className="font-mono-tech text-white">{filteredApps.length}</strong>{' '}
                      {filteredApps.length === 1 ? 'app' : 'apps'}
                    </span>
                    {activeNav !== 'HOME' && (
                      <span className="text-zinc-400">· Category: {activeNav}</span>
                    )}
                    {collectionFilter !== 'all' && (
                      <span className="text-zinc-400">· Filter: {collectionFilter}</span>
                    )}
                    {genreFilter && <span className="text-zinc-400">· {genreFilter}</span>}
                    {searchQuery.trim() && (
                      <span className="text-zinc-400">
                        · Search: &ldquo;{searchQuery.trim()}&rdquo;
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {(['All', 'Quest', 'SteamVR', 'iOS', 'Android', 'Windows'] as const).map(
                      (plat) => (
                        <button
                          key={plat}
                          type="button"
                          onClick={() => setPlatformFilter(plat)}
                          className={`rounded px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                            platformFilter === plat
                              ? 'bg-orange-500 text-zinc-950'
                              : 'border border-white/15 text-zinc-300 hover:border-white/35 hover:text-white'
                          }`}
                        >
                          {plat}
                        </button>
                      )
                    )}

                    <button
                      type="button"
                      onClick={resetFilters}
                      className="ml-1 text-xs font-semibold text-orange-400 hover:text-orange-300 cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              )}

              {/* Empty Search State */}
              {filteredApps.length === 0 ? (
                <div className="mx-auto max-w-[1440px] px-4 py-16 text-center sm:px-6 lg:px-10">
                  <p className="text-base font-semibold text-white">
                    No apps matched &ldquo;{searchQuery || genreFilter || activeNav}&rdquo;
                  </p>
                  <p className="mt-1 text-sm text-zinc-400">
                    Try another keyword or reset your active category and platform filters.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-4 inline-flex h-9 items-center rounded-md bg-orange-500 px-4 text-xs font-bold uppercase tracking-wider text-zinc-950 hover:bg-orange-400 cursor-pointer"
                  >
                    Show All Apps
                  </button>
                </div>
              ) : (
                <div className="pt-1 pb-4">
                  <AppShelf
                    id="featured-downloads"
                    title="Featured Downloads"
                    apps={featured}
                    selectedAppId={selectedApp.id}
                    notifiedAppIds={notifiedAppIds}
                    onSelectApp={handleSelectApp}
                    onDownloadApp={(app) => handleOpenDownload(app)}
                    onToggleNotify={handleToggleNotify}
                    onViewDetails={navigateToAppDetails}
                    onBrowseAll={() => {
                      resetFilters();
                      navigateTo('browse');
                    }}
                  />

                  {/* CLS-safe AdSense Banner cleanly separated between shelves */}
                  <AdSlot slotId="applab-mid-leaderboard" />

                  <AppShelf
                    id="trending-apps"
                    title="Trending Apps & Utilities"
                    apps={trending}
                    selectedAppId={selectedApp.id}
                    notifiedAppIds={notifiedAppIds}
                    onSelectApp={handleSelectApp}
                    onDownloadApp={(app) => handleOpenDownload(app)}
                    onToggleNotify={handleToggleNotify}
                    onViewDetails={navigateToAppDetails}
                    onBrowseAll={() => {
                      resetFilters();
                      navigateTo('browse');
                    }}
                  />
                </div>
              )}
            </div>
          </>
        )}
      </main>

      <Footer
        onSelectNav={(nav) => handleSelectNavFilter({ nav, collection: 'all', genre: '' })}
        onNavigateRoute={navigateTo}
      />

      <DownloadModal
        key={downloadTarget?.app.id ?? 'download-modal-closed'}
        app={downloadTarget?.app ?? null}
        initialPlatform={downloadTarget?.platform}
        user={user}
        onClose={() => setDownloadTarget(null)}
        onConfirmDownload={handleConfirmDownload}
        onLoginProvider={handleSocialLogin}
      />

      <AuthModal
        open={authModalState.open}
        reason={authModalState.reason}
        appTitle={pendingAppTitle}
        onClose={() => setAuthModalState({ open: false, reason: 'signin', pending: null })}
        onSelectProvider={handleSocialLogin}
      />

      <DonateModal open={donateOpen} onClose={() => setDonateOpen(false)} />

      <WelcomeEmailModal
        open={welcomeEmailOpen}
        user={user}
        onClose={() => setWelcomeEmailOpen(false)}
        onToggleEmailSubscription={(subscribed) => {
          setUser((prev) => (prev ? { ...prev, emailSubscribed: subscribed } : null));
        }}
      />

      <PolicyModal
        open={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        user={user}
        onSignOut={() => {
          setUser(null);
          setWelcomeToastVisible(false);
        }}
        onOpenAuth={() =>
          setAuthModalState({ open: true, reason: 'signin', pending: { type: 'signin' } })
        }
        onOpenWelcomeEmail={() => {
          setAccountModalOpen(false);
          setWelcomeEmailOpen(true);
        }}
        savedDownloads={savedDownloads}
        onClearDownloads={() => setSavedDownloads([])}
        notifiedAppIds={notifiedAppIds}
        allApps={APPS_CATALOG}
        onSelectAppFromLibrary={handleSelectApp}
      />

      <CookieBanner
        visible={cookieConsent === 'unset'}
        onAcceptAll={() => setCookieConsent('all')}
        onEssentialOnly={() => setCookieConsent('essential')}
        onOpenCookiePolicy={() => navigateTo('cookies')}
      />
    </div>
  );
}
