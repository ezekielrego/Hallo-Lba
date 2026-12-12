import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  BellRing,
  ChevronLeft,
  ChevronRight,
  Code2,
  Download,
  Info,
  Loader2,
  Lock,
  Star,
} from 'lucide-react';
import { AppItem, Platform } from '../types/app';
import { rgbaFromHex } from '../utils/storefront';
import { getAppDetailPath } from '../utils/routes';
import { HeroMedia } from './HeroMedia';
import { PlatformIcon, YouTubeIcon } from './PlatformIcons';

interface HeroStageProps {
  app: AppItem;
  activeColor: string;
  heroApps: AppItem[];
  isNotified: boolean;
  onSelectApp: (app: AppItem) => void;
  onOpenDownload: (app: AppItem, initialPlatform?: Platform) => void;
  onToggleNotify: (app: AppItem) => void;
  onOpenRepo: (app: AppItem) => void;
  onViewDetails: (app: AppItem) => void;
}

export function HeroStage({
  app,
  activeColor,
  heroApps,
  isNotified,
  onSelectApp,
  onOpenDownload,
  onToggleNotify,
  onOpenRepo,
  onViewDetails,
}: HeroStageProps) {
  const [notifyLoading, setNotifyLoading] = useState(false);
  const timerRef = useRef<number | null>(null);
  const currentIndex = heroApps.findIndex((item) => item.id === app.id);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleNotifyClick = () => {
    if (notifyLoading) return;
    setNotifyLoading(true);
    timerRef.current = window.setTimeout(() => {
      setNotifyLoading(false);
      onToggleNotify(app);
    }, 200);
  };

  const cycleHero = (delta: number) => {
    if (heroApps.length === 0) return;
    const base = currentIndex >= 0 ? currentIndex : 0;
    const nextIndex = (base + delta + heroApps.length) % heroApps.length;
    onSelectApp(heroApps[nextIndex]);
  };

  return (
    <section
      aria-label={`Featured application: ${app.title}`}
      className="relative isolate overflow-hidden"
    >
      {/* Dynamic Dominant-Color Ambient Gradient Fade into #0a0a0a */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-500 ease-out"
        style={{
          background: `
            radial-gradient(ellipse 80% 75% at 62% 40%, ${rgbaFromHex(activeColor, 0.36)} 0%, ${rgbaFromHex(activeColor, 0.14)} 52%, rgba(10,10,10,0) 85%),
            linear-gradient(180deg, ${rgbaFromHex(activeColor, 0.14)} 0%, rgba(10,10,10,0.78) 82%, #0a0a0a 100%)
          `,
        }}
      />

      {/* Right/Background Media Layer */}
      <HeroMedia app={app} activeColor={activeColor} />

      {/* Foreground Content Container */}
      <div className="relative z-10 mx-auto max-w-[1440px] px-4 pt-7 pb-8 sm:px-6 sm:pt-10 sm:pb-10 lg:px-10 lg:pt-11 lg:pb-11">
        <div key={app.id} className="max-w-2xl transition-opacity duration-300 ease-out">
          {/* Top Kicker */}
          <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs font-bold tracking-[0.18em] uppercase">
            <span className="text-orange-500">APP LAB</span>
            <span className="text-zinc-300">
              {app.isOriginal ? 'ORIGINAL' : app.category}
            </span>
            {app.isLocked && (
              <span className="inline-flex items-center gap-1 text-orange-300">
                <Lock className="h-3 w-3" aria-hidden="true" />
                <span>{app.unlockLabel ?? 'Locked Drop'}</span>
              </span>
            )}
          </div>

          {/* Primary Headline */}
          <h1 className="font-display text-5xl sm:text-6xl lg:text-[68px] font-extrabold uppercase tracking-tight leading-[0.94] text-white text-balance drop-shadow-[0_2px_18px_rgba(0,0,0,0.65)]">
            {app.title}
          </h1>

          {/* Clean Rating, Year & Version Metadata (no clutter chips) */}
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm text-zinc-200">
            <div
              className="flex items-center gap-0.5 text-orange-500"
              aria-label={`Rated ${app.rating} out of 5 stars`}
            >
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star
                  key={idx}
                  className={`h-3.5 w-3.5 ${
                    idx < Math.round(app.rating) ? 'fill-orange-500 text-orange-500' : 'text-zinc-600'
                  }`}
                />
              ))}
            </div>

            <span className="font-mono-tech font-medium text-zinc-200">{app.year}</span>
            <span aria-hidden="true" className="text-zinc-500">·</span>
            <span className="text-zinc-200">{app.version}</span>
            {app.isOpenSource && (
              <>
                <span aria-hidden="true" className="text-zinc-500">·</span>
                <span className="text-orange-400 font-medium">Open Source</span>
              </>
            )}
          </div>

          {/* Description */}
          <p className="mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-zinc-200">
            {app.description}
          </p>

          {/* Developer & Genres */}
          <p className="mt-2.5 text-xs sm:text-sm text-zinc-400">
            Developed by <span className="text-zinc-200 font-medium">{app.developer}</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>{app.genres.join(', ')}</span>
          </p>

          {/* Action Buttons */}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {app.isLocked ? (
              <button
                type="button"
                disabled={notifyLoading}
                aria-busy={notifyLoading}
                onClick={handleNotifyClick}
                className={`inline-flex h-10 sm:h-11 items-center gap-2 rounded-md border bg-transparent px-6 text-sm font-bold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-70 disabled:cursor-wait focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 ${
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
                className="inline-flex h-10 sm:h-11 items-center gap-2 rounded-md bg-white px-6 text-sm font-bold tracking-wide text-zinc-950 transition-transform duration-150 hover:bg-zinc-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>DOWNLOAD FREE</span>
              </button>
            )}

            <a
              href={getAppDetailPath(app.id)}
              onClick={(e) => {
                e.preventDefault();
                onViewDetails(app);
              }}
              className="btn-press inline-flex h-10 sm:h-11 items-center gap-2 rounded-md border border-white/35 bg-black/45 px-5 text-sm font-semibold text-white backdrop-blur-sm transition-colors duration-150 hover:border-orange-500 hover:bg-orange-500/20 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
            >
              <Info className="h-4 w-4 text-orange-400" aria-hidden="true" />
              <span>View Details</span>
            </a>

            <a
              href={app.tutorialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-press inline-flex h-10 sm:h-11 items-center gap-2 rounded-md border border-white/35 bg-black/45 px-5 text-sm font-semibold text-white backdrop-blur-sm transition-colors duration-150 hover:border-orange-500 hover:bg-orange-500/20 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
            >
              <YouTubeIcon className="h-4 w-4 text-orange-500" />
              <span>Tutorials on YouTube</span>
            </a>

            {app.isOpenSource && app.repoUrl && (
              <button
                type="button"
                onClick={() => onOpenRepo(app)}
                className="inline-flex h-10 sm:h-11 items-center gap-2 rounded-md border border-orange-500/45 bg-black/45 px-4 text-sm font-semibold text-orange-300 backdrop-blur-sm transition-colors duration-150 hover:border-orange-400 hover:bg-orange-500/15 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Code2 className="h-4 w-4" aria-hidden="true" />
                <span>Public Repo</span>
              </button>
            )}
          </div>

          {/* Available On Platforms */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[11px] font-semibold tracking-wider uppercase text-zinc-400">
              Available on:
            </span>
            {app.platforms.map((platform) => (
              <button
                key={platform}
                type="button"
                onClick={() =>
                  app.isLocked ? onToggleNotify(app) : onOpenDownload(app, platform)
                }
                aria-label={
                  app.isLocked
                    ? `Get notified for ${app.title} on ${platform}`
                    : `Download ${app.title} for ${platform}`
                }
                className="inline-flex items-center gap-1.5 rounded border border-white/15 bg-black/45 px-2.5 py-1 text-xs font-medium text-zinc-200 transition-colors hover:border-orange-400/60 hover:bg-white/10 cursor-pointer whitespace-nowrap shrink-0"
              >
                <PlatformIcon platform={platform} className="h-3.5 w-3.5 text-zinc-300" />
                <span>{platform}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Hero Slide Switcher */}
        {heroApps.length > 1 && (
          <div className="mt-6 flex items-center gap-2">
            <button
              type="button"
              onClick={() => cycleHero(-1)}
              aria-label="Previous featured app"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/50 text-zinc-200 hover:border-orange-400 hover:text-white cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Featured slides">
              {heroApps.map((slide) => {
                const selected = slide.id === app.id;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-label={`Select ${slide.title}`}
                    onClick={() => onSelectApp(slide)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      selected ? 'w-7 bg-orange-500' : 'w-2.5 bg-white/30 hover:bg-white/60'
                    }`}
                  />
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => cycleHero(1)}
              aria-label="Next featured app"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/50 text-zinc-200 hover:border-orange-400 hover:text-white cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
