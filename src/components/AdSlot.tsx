import React, { useEffect, useMemo } from 'react';
import { ExternalLink, Megaphone, Sparkles } from 'lucide-react';
import { getAdRuntimeConfig, resolveAdSlotContent } from '../config/ads';
import { ensureAdSenseScript } from '../utils/adScripts';

interface AdSlotProps {
  slotId: string;
  label?: string;
  personalizedAds?: boolean;
  className?: string;
}

/**
 * Policy-compliant, zero-footprint ad container:
 * - Supports Google AdSense, Meta Ads placements, Creator Sponsors, and First-Party ("Ours") promos
 * - Returns `null` (renders NO container, NO spacing, NO border) when nothing is configured/active
 * - CLS-safe minimum height when active and spaced generously away from Download CTAs
 */
export function AdSlot({
  slotId,
  label,
  personalizedAds = true,
  className = 'my-6',
}: AdSlotProps) {
  const config = getAdRuntimeConfig();
  const resolved = useMemo(() => resolveAdSlotContent(slotId, config), [slotId, config]);

  useEffect(() => {
    if (!resolved || resolved.type !== 'adsense') return;
    ensureAdSenseScript(resolved.clientId, personalizedAds);
    try {
      const adsbygoogle = (window.adsbygoogle = window.adsbygoogle || []);
      adsbygoogle.push({});
    } catch {
      // AdSense script not yet initialized or blocked by browser extension
    }
  }, [resolved, personalizedAds]);

  // If no AdSense, Meta Ad, Creator Sponsor, or House ("Ours") ad is active, render NOTHING
  if (!resolved) {
    return null;
  }

  const displayLabel = label ?? resolved.label;

  return (
    <aside
      aria-label={displayLabel}
      data-ad-slot={slotId}
      data-ad-source={resolved.type}
      className={`mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 ${className}`}
    >
      <div className="flex min-h-[96px] flex-col items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.02] px-4 py-3 text-center">
        <span className="mb-1.5 text-[10px] font-semibold tracking-[0.2em] uppercase text-zinc-500">
          {displayLabel}
        </span>

        {resolved.type === 'adsense' && (
          <ins
            className="adsbygoogle block w-full"
            style={{ display: 'block', minHeight: '64px' }}
            data-ad-client={resolved.clientId}
            data-ad-slot={resolved.adSlot}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
        )}

        {resolved.type === 'meta-ad' && (
          <div
            data-meta-placement={resolved.placement.placementId}
            className="flex flex-wrap items-center justify-center gap-3 text-xs text-zinc-300"
          >
            {resolved.placement.title && resolved.placement.targetUrl ? (
              <a
                href={resolved.placement.targetUrl}
                target="_blank"
                rel="noopener noreferrer sponsored"
                className="inline-flex items-center gap-2 font-medium text-zinc-100 hover:text-orange-400 transition-colors"
              >
                <Megaphone className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
                <span>{resolved.placement.title}</span>
                {resolved.placement.ctaLabel && (
                  <span className="rounded border border-orange-500/50 px-2 py-0.5 text-[11px] font-bold text-orange-400">
                    {resolved.placement.ctaLabel}
                  </span>
                )}
              </a>
            ) : (
              <div
                id={`meta-ad-${resolved.placement.placementId}`}
                className="min-h-[60px] w-full flex items-center justify-center text-zinc-400"
                data-placement-id={resolved.placement.placementId}
              />
            )}
          </div>
        )}

        {(resolved.type === 'creator' || resolved.type === 'ours') && (
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-zinc-300">
            <span className="inline-flex items-center gap-1.5 font-medium text-white">
              <Sparkles className="h-3.5 w-3.5 text-orange-400 shrink-0" aria-hidden="true" />
              <span>{resolved.entry.headline}</span>
            </span>
            {resolved.entry.description && (
              <span className="text-zinc-400">{resolved.entry.description}</span>
            )}
            <a
              href={resolved.entry.targetUrl}
              target="_blank"
              rel={
                resolved.type === 'creator'
                  ? 'noopener noreferrer sponsored'
                  : 'noopener noreferrer'
              }
              className="inline-flex items-center gap-1 rounded border border-orange-500/60 px-2.5 py-1 text-[11px] font-bold text-orange-400 hover:border-orange-400 hover:bg-orange-500/10 transition-colors"
            >
              <span>{resolved.entry.ctaLabel}</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        )}
      </div>
    </aside>
  );
}
