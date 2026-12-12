import React, { useState } from 'react';
import { Bell, BellRing, Code2, Download, Info, Lock } from 'lucide-react';
import { AppItem } from '../types/app';
import { rgbaFromHex } from '../utils/storefront';
import { getAppDetailPath } from '../utils/routes';
import { PlatformIcon } from './PlatformIcons';

interface AppCardProps {
  app: AppItem;
  isSelected: boolean;
  isNotified: boolean;
  fullWidth?: boolean;
  onSelect: (app: AppItem) => void;
  onDownload: (app: AppItem) => void;
  onToggleNotify: (app: AppItem) => void;
  onViewDetails?: (app: AppItem) => void;
}

export function AppCard({
  app,
  isSelected,
  isNotified,
  fullWidth = false,
  onSelect,
  onDownload,
  onToggleNotify,
  onViewDetails,
}: AppCardProps) {
  const [imgError, setImgError] = useState(false);

  const borderColor =
    isSelected && !app.isLocked ? app.dominantColor : 'rgba(255, 255, 255, 0.1)';
  const cardShadow =
    isSelected && !app.isLocked
      ? `0 0 28px -6px ${rgbaFromHex(app.dominantColor, 0.55)}`
      : undefined;

  const previewContent = (
    <>
      {!imgError ? (
        <img
          src={app.heroImage}
          alt={app.isLocked ? 'Locked project preview' : `${app.title} artwork`}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          onError={() => setImgError(true)}
          className={`h-full w-full object-cover transition-transform duration-300 ease-out ${
            app.isLocked
              ? 'blur-md scale-110 opacity-35 saturate-50'
              : 'group-hover:scale-105'
          }`}
        />
      ) : (
        <div
          className={`h-full w-full ${app.isLocked ? 'blur-md opacity-40' : ''}`}
          style={{
            background: `linear-gradient(135deg, ${rgbaFromHex(app.dominantColor, 0.4)}, #111115)`,
          }}
        />
      )}

      {/* Scrim for crisp title legibility */}
      <div
        className={`absolute inset-0 ${
          app.lightCardSurface && !app.isLocked
            ? 'bg-gradient-to-t from-black/75 via-transparent to-black/10'
            : 'bg-gradient-to-t from-black/85 via-black/25 to-black/15'
        }`}
      />

      {/* Card Title & Platforms (completely blurred on locked cards) */}
      <div
        className={`absolute inset-x-3 bottom-2.5 ${
          app.isLocked ? 'blur-[6px] opacity-30 select-none' : ''
        }`}
      >
        <h3 className="font-display text-[19px] font-extrabold uppercase tracking-wide leading-none text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] truncate">
          {app.title}
        </h3>
        <div className="mt-1 flex items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-[11px] text-zinc-300 truncate">
            <span>{app.category}</span>
            {app.isOpenSource && (
              <Code2
                className="h-3 w-3 text-orange-400 shrink-0"
                aria-label="Open source repository available"
              />
            )}
          </p>
          <div className="flex items-center gap-1.5 text-white/90 shrink-0">
            {app.platforms.slice(0, 4).map((platform) => (
              <span key={platform} title={platform}>
                <PlatformIcon platform={platform} className="h-3.5 w-3.5 drop-shadow" />
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Complete Card Blur + Lock Shield when Locked */}
      {app.isLocked && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/55 backdrop-blur-md">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-orange-500/70 bg-transparent text-orange-400">
            <Lock className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="mt-2 text-[10px] font-bold tracking-[0.18em] uppercase text-orange-300">
            {app.unlockLabel ?? 'Locked'}
          </span>
        </div>
      )}
    </>
  );

  return (
    <article
      data-testid={`app-card-${app.id}`}
      data-selected={isSelected && !app.isLocked ? 'true' : 'false'}
      data-locked={app.isLocked ? 'true' : 'false'}
      style={{
        borderColor,
        boxShadow: cardShadow,
      }}
      className={`group flex flex-col overflow-hidden rounded-lg border bg-[#121215] transition-all duration-200 ease-out ${
        fullWidth ? 'w-full' : 'w-[235px] sm:w-[250px] shrink-0'
      } ${
        app.isLocked
          ? ''
          : isSelected
            ? 'ring-1 ring-orange-400/60 hover:scale-[1.025]'
            : 'hover:border-white/30 hover:scale-[1.025]'
      }`}
    >
      {/* Non-clickable blurred surface for locked cards; clickable preview for unlocked cards */}
      {app.isLocked ? (
        <div
          aria-label={`${app.title} is locked`}
          className="relative aspect-[16/9.5] w-full overflow-hidden text-left pointer-events-none select-none"
        >
          {previewContent}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => onSelect(app)}
          aria-pressed={isSelected}
          aria-label={`Preview ${app.title} in hero stage`}
          className="relative aspect-[16/9.5] w-full overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-orange-400"
        >
          {previewContent}
        </button>
      )}

      {/* Card Footer CTA: Outlined Transparent Notify button for Locked cards, Download for Unlocked */}
      <div className="flex items-center justify-between gap-2 border-t border-white/[0.08] bg-[#141418] p-2.5">
        {app.isLocked ? (
          <button
            type="button"
            onClick={() => onToggleNotify(app)}
            aria-label={
              isNotified
                ? `Subscribed to unlock alert for ${app.title}`
                : `Get notified when ${app.title} unlocks`
            }
            className={`flex h-8 w-full items-center justify-center gap-1.5 rounded border bg-transparent px-3 text-[11px] font-bold tracking-wider uppercase transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 ${
              isNotified
                ? 'border-orange-400 text-orange-300 hover:bg-orange-500/10'
                : 'border-orange-500/70 text-orange-400 hover:border-orange-400 hover:bg-orange-500/10'
            }`}
          >
            {isNotified ? (
              <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Bell className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isNotified ? 'NOTIFIED' : 'GET NOTIFIED'}</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => onDownload(app)}
              aria-label={`Download ${app.title}`}
              className="flex h-8 flex-1 items-center justify-center gap-1.5 rounded border border-white/10 bg-white/[0.06] px-2.5 text-[11px] font-bold tracking-wider uppercase text-zinc-100 transition-colors hover:border-orange-500 hover:bg-orange-500 hover:text-zinc-950 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
            >
              <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>DOWNLOAD</span>
            </button>
            <a
              href={getAppDetailPath(app.id)}
              onClick={(e) => {
                if (onViewDetails) {
                  e.preventDefault();
                  onViewDetails(app);
                }
              }}
              aria-label={`View details for ${app.title}`}
              className="inline-flex h-8 shrink-0 items-center justify-center gap-1 rounded border border-white/15 bg-transparent px-2.5 text-[11px] font-semibold text-zinc-300 transition-colors hover:border-orange-400 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
            >
              <Info className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
              <span>Details</span>
            </a>
          </>
        )}
      </div>
    </article>
  );
}
