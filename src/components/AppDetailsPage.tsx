import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BellRing,
  CheckCircle2,
  Code2,
  Download,
  ExternalLink,
  HardDrive,
  Layers,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { AppItem, Platform, UserSession } from '../types/app';
import { BRAND_HANDLE } from '../data/apps';
import { rgbaFromHex } from '../utils/storefront';
import { getAppDetailPath } from '../utils/routes';
import { PlatformIcon, YouTubeIcon } from './PlatformIcons';
import { AdSlot } from './AdSlot';
import { AppCard } from './AppCard';

interface AppDetailsPageProps {
  app: AppItem;
  activeColor: string;
  allApps: AppItem[];
  user: UserSession | null;
  isNotified: boolean;
  notifiedAppIds: string[];
  onOpenDownload: (app: AppItem, platform?: Platform) => void;
  onToggleNotify: (app: AppItem) => void;
  onOpenRepo: (app: AppItem) => void;
  onViewAppDetails: (app: AppItem) => void;
  onBrowseAll: () => void;
  onBackHome: () => void;
}

export function AppDetailsPage({
  app,
  activeColor,
  allApps,
  user,
  isNotified,
  notifiedAppIds,
  onOpenDownload,
  onToggleNotify,
  onOpenRepo,
  onViewAppDetails,
  onBrowseAll,
  onBackHome,
}: AppDetailsPageProps) {
  const [imgError, setImgError] = useState(false);
  const [notifyLoading, setNotifyLoading] = useState(false);
  const notifyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (notifyTimerRef.current !== null) window.clearTimeout(notifyTimerRef.current);
    };
  }, []);

  const handleNotifyClick = () => {
    if (notifyLoading) return;
    setNotifyLoading(true);
    notifyTimerRef.current = window.setTimeout(() => {
      setNotifyLoading(false);
      onToggleNotify(app);
    }, 200);
  };

  const relatedApps = allApps
    .filter((item) => item.id !== app.id && !item.isLocked)
    .sort((a, b) => {
      const aMatch = a.category === app.category ? 1 : 0;
      const bMatch = b.category === app.category ? 1 : 0;
      return bMatch - aMatch;
    })
    .slice(0, 4);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Top Ambient Hero Banner for the Software */}
      <section
        aria-label={`${app.title} software overview`}
        className="relative isolate overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-all duration-500 ease-out"
          style={{
            background: `
              radial-gradient(ellipse 80% 75% at 64% 38%, ${rgbaFromHex(activeColor, 0.34)} 0%, ${rgbaFromHex(activeColor, 0.12)} 52%, rgba(10,10,10,0) 85%),
              linear-gradient(180deg, ${rgbaFromHex(activeColor, 0.14)} 0%, rgba(10,10,10,0.82) 82%, #0a0a0a 100%)
            `,
          }}
        />

        {/* Feathered Right Artwork with Zero Vertical Dividing Seam */}
        <div className="hero-media-mask-x pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[70%]">
          <div className="hero-media-mask-y relative h-full w-full">
            {!imgError ? (
              <img
                src={app.heroImage}
                alt={`${app.title} preview banner`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className={`h-full w-full object-cover object-center ${
                  app.isLocked ? 'blur-md opacity-40 saturate-50' : ''
                }`}
              />
            ) : (
              <div
                className="h-full w-full"
                style={{
                  background: `radial-gradient(circle at 60% 45%, ${activeColor}55, transparent 75%)`,
                }}
              />
            )}
          </div>
        </div>

        <div className="pointer-events-none absolute inset-0 bg-[#0a0a0a]/60 lg:hidden" />
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(10,10,10,0.82) 0%, rgba(10,10,10,0.5) 36%, rgba(10,10,10,0.12) 60%, rgba(10,10,10,0) 78%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/65 to-transparent"
        />

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 pt-6 pb-10 sm:px-6 lg:px-10 lg:pt-8 lg:pb-12">
          {/* Breadcrumb & Back Action */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onBackHome();
                }}
                className="hover:text-orange-400 transition-colors"
              >
                Home
              </a>
              <span aria-hidden="true">/</span>
              <a
                href="/browse"
                onClick={(e) => {
                  e.preventDefault();
                  onBrowseAll();
                }}
                className="hover:text-orange-400 transition-colors"
              >
                Browse All
              </a>
              <span aria-hidden="true">/</span>
              <span className="text-zinc-200 font-medium">{app.title}</span>
            </nav>

            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/15 bg-black/50 px-3 text-xs font-semibold text-zinc-200 backdrop-blur-sm hover:border-orange-400 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Storefront</span>
            </button>
          </div>

          <div className="max-w-2xl">
            <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-bold tracking-[0.18em] uppercase">
              <span className="text-orange-500">APP LAB</span>
              <span className="text-zinc-300">{app.category}</span>
              {app.isOriginal && (
                <>
                  <span aria-hidden="true" className="text-zinc-500">·</span>
                  <span className="text-zinc-200">Original Release</span>
                </>
              )}
              {app.isLocked && (
                <span className="inline-flex items-center gap-1 text-orange-300">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  <span>{app.unlockLabel ?? 'Locked Drop'}</span>
                </span>
              )}
            </div>

            <h1 className="font-display text-4xl sm:text-6xl font-extrabold uppercase tracking-tight leading-[0.95] text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.65)]">
              {app.title}
            </h1>

            <p className="mt-2.5 text-base sm:text-lg font-medium text-orange-300/95">
              {app.tagline}
            </p>

            {/* Rating + Metadata */}
            <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm text-zinc-200">
              <div
                className="flex items-center gap-0.5 text-orange-500"
                aria-label={`Rated ${app.rating} out of 5 stars`}
              >
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star
                    key={idx}
                    className={`h-3.5 w-3.5 ${
                      idx < Math.round(app.rating)
                        ? 'fill-orange-500 text-orange-500'
                        : 'text-zinc-600'
                    }`}
                  />
                ))}
                <span className="ml-1.5 font-mono-tech text-xs text-white">{app.rating.toFixed(1)}</span>
              </div>
              <span aria-hidden="true" className="text-zinc-500">·</span>
              <span className="font-mono-tech">{app.year}</span>
              <span aria-hidden="true" className="text-zinc-500">·</span>
              <span>{app.version}</span>
              <span aria-hidden="true" className="text-zinc-500">·</span>
              <span className="font-mono-tech">{app.size}</span>
              {app.isOpenSource && (
                <>
                  <span aria-hidden="true" className="text-zinc-500">·</span>
                  <span className="text-orange-400 font-semibold">Open Source</span>
                </>
              )}
            </div>

            <p className="mt-4 text-sm sm:text-base leading-relaxed text-zinc-200">
              {app.description}
            </p>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {app.isLocked ? (
                <button
                  type="button"
                  disabled={notifyLoading}
                  aria-busy={notifyLoading}
                  onClick={handleNotifyClick}
                  className={`inline-flex h-11 items-center gap-2 rounded-md border bg-transparent px-6 text-sm font-bold tracking-wide transition-colors cursor-pointer disabled:opacity-70 disabled:cursor-wait ${
                    isNotified
                      ? 'border-orange-400 text-orange-300 hover:bg-orange-500/10'
                      : 'border-orange-500/70 text-orange-400 hover:border-orange-400 hover:bg-orange-500/10'
                  }`}
                >
                  {notifyLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : isNotified ? (
                    <BellRing className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Bell className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>
                    {notifyLoading
                      ? 'Updating...'
                      : isNotified
                        ? 'NOTIFIED WHEN UNLOCKED'
                        : 'GET NOTIFIED'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenDownload(app)}
                  className="inline-flex h-11 items-center gap-2 rounded-md bg-orange-500 px-6 text-sm font-bold tracking-wide text-zinc-950 transition-colors hover:bg-orange-400 cursor-pointer"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>DOWNLOAD FREE</span>
                </button>
              )}

              <a
                href={app.tutorialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-press inline-flex h-11 items-center gap-2 rounded-md border border-white/35 bg-black/45 px-5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:border-orange-500 hover:bg-orange-500/20"
              >
                <YouTubeIcon className="h-4 w-4 text-orange-500" />
                <span>Tutorials on YouTube</span>
              </a>

              {app.isOpenSource && app.repoUrl && !app.isLocked && (
                <button
                  type="button"
                  onClick={() => onOpenRepo(app)}
                  className="inline-flex h-11 items-center gap-2 rounded-md border border-orange-500/45 bg-black/45 px-4 text-sm font-semibold text-orange-300 backdrop-blur-sm transition-colors hover:border-orange-400 hover:bg-orange-500/15 cursor-pointer"
                >
                  <Code2 className="h-4 w-4" aria-hidden="true" />
                  <span>{user ? 'Open Public Repo' : 'Public Repo (Login)'}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Details Content & Sticky Technical Specification Column */}
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left 8 Columns: Overview, Platform Builds, Release Notes */}
          <div className="lg:col-span-8 space-y-8">
            <section className="rounded-xl border border-white/10 bg-[#121216] p-6">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-400">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>About {app.title}</span>
              </div>
              <h2 className="mt-2 text-xl font-bold text-white">Software Overview &amp; Capabilities</h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                {app.description} Distributed through {BRAND_HANDLE} APP LAB by{' '}
                <strong className="text-white">{app.developer}</strong>, this release is curated
                for reliable cross-device performance, clean installer packaging, and companion
                video walkthroughs on our YouTube tutorial channel.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-white/10 bg-black/35 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    Genres &amp; Focus
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-white">
                    {app.genres.join(' · ')}
                  </p>
                </div>
                <div className="rounded-lg border border-white/10 bg-black/35 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    Package Format
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-white">
                    {app.quality} · {app.size}
                  </p>
                </div>
              </div>
            </section>

            {/* Supported Platform Download Matrix */}
            <section className="rounded-xl border border-white/10 bg-[#121216] p-6">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-400">
                <Layers className="h-4 w-4" aria-hidden="true" />
                <span>Supported Platforms</span>
              </div>
              <h2 className="mt-2 text-xl font-bold text-white">
                {app.isLocked ? 'Planned Release Targets' : 'Select Platform to Download'}
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                {app.isLocked
                  ? 'This release is currently locked ahead of public launch. Subscribe below to be alerted on release.'
                  : 'Choose your target operating system or headset below to open the verified installer.'}
              </p>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                {app.platforms.map((platform) => (
                  <button
                    key={platform}
                    type="button"
                    onClick={() =>
                      app.isLocked ? onToggleNotify(app) : onOpenDownload(app, platform)
                    }
                    className="flex items-center justify-between gap-3 rounded-lg border border-white/15 bg-black/40 px-4 py-3.5 text-left transition-colors hover:border-orange-500 hover:bg-orange-500/10 cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <PlatformIcon platform={platform} className="h-5 w-5 text-orange-400 shrink-0" />
                      <div>
                        <p className="text-sm font-bold text-white">{platform}</p>
                        <p className="text-[11px] text-zinc-400">{app.version}</p>
                      </div>
                    </div>
                    {app.isLocked ? (
                      <Lock className="h-4 w-4 text-zinc-500 shrink-0" aria-hidden="true" />
                    ) : (
                      <Download className="h-4 w-4 text-zinc-300 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                ))}
              </div>
            </section>

            {/* Release Verification & Notes */}
            <section className="rounded-xl border border-white/10 bg-[#121216] p-6">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-400">
                <HardDrive className="h-4 w-4" aria-hidden="true" />
                <span>Release Notes &amp; Integrity</span>
              </div>
              <h2 className="mt-2 text-xl font-bold text-white">
                Build {app.version} ({app.year})
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm text-zinc-300">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>
                    Scanned and checksum-verified installer package curated by {BRAND_HANDLE}.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>
                    Includes full setup tutorial coverage for {app.platforms.join(', ')}.
                  </span>
                </li>
                {app.isOpenSource && (
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-orange-400 shrink-0" aria-hidden="true" />
                    <span>
                      Public source repository available for code inspection and community forks after sign-in.
                    </span>
                  </li>
                )}
              </ul>
            </section>
          </div>

          {/* Right 4 Columns: Technical Specs Card */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-xl border border-white/10 bg-[#121216] p-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-white">
                Technical Specifications
              </h2>

              <dl className="mt-4 divide-y divide-white/10 text-sm">
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-zinc-400">Developer</dt>
                  <dd className="font-medium text-white">{app.developer}</dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-zinc-400">Category</dt>
                  <dd className="font-medium text-white">{app.category}</dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-zinc-400">Version</dt>
                  <dd className="font-mono-tech font-medium text-white">{app.version}</dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-zinc-400">Package Size</dt>
                  <dd className="font-mono-tech font-medium text-white">{app.size}</dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-zinc-400">Output Spec</dt>
                  <dd className="font-mono-tech font-medium text-white">{app.quality}</dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-zinc-400">Release Year</dt>
                  <dd className="font-mono-tech font-medium text-white">{app.year}</dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-zinc-400">Distribution</dt>
                  <dd className="font-medium text-orange-400">
                    {app.isOpenSource ? 'Free & Open Source' : 'Freeware'}
                  </dd>
                </div>
              </dl>

              <div className="mt-5 rounded-lg border border-orange-500/25 bg-orange-500/[0.06] p-3.5 text-xs text-zinc-300">
                <div className="flex items-center gap-2 font-semibold text-orange-300">
                  <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Clean Build Guarantee</span>
                </div>
                <p className="mt-1 leading-relaxed text-zinc-400">
                  Permalink:{' '}
                  <span className="font-mono-tech text-zinc-200">{getAppDetailPath(app.id)}</span>
                </p>
              </div>
            </div>
          </aside>
        </div>

        {/* Cleanly separated Ad Slot (renders nothing if unconfigured) */}
        <AdSlot slotId="applab-details-mid" className="mt-8" />

        {/* Related Software */}
        {relatedApps.length > 0 && (
          <section aria-labelledby="related-apps-heading" className="mt-10 border-t border-white/10 pt-8">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 id="related-apps-heading" className="text-lg font-bold text-white">
                More {app.category} &amp; Featured Releases
              </h2>
              <a
                href="/browse"
                onClick={(e) => {
                  e.preventDefault();
                  onBrowseAll();
                }}
                className="text-xs font-semibold text-orange-400 hover:text-orange-300 transition-colors"
              >
                Browse All Releases
              </a>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {relatedApps.map((rel) => (
                <AppCard
                  key={rel.id}
                  app={rel}
                  fullWidth
                  isSelected={false}
                  isNotified={notifiedAppIds.includes(rel.id)}
                  onSelect={onViewAppDetails}
                  onViewDetails={onViewAppDetails}
                  onDownload={(item) => onOpenDownload(item)}
                  onToggleNotify={onToggleNotify}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
