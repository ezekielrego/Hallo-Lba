import React from 'react';
import { YOUTUBE_CHANNEL_URL } from '../data/apps';

interface AdSlotProps {
  slotId: string;
  label?: string;
}

/**
 * Policy-compliant, CLS-safe Google AdSense container:
 * - Fixed minimum height prevents layout shift (CLS = 0)
 * - Clearly labeled as Advertisement / Sponsored to avoid deceptive click traps
 * - Spaced generously away from Download CTAs
 */
export function AdSlot({ slotId, label = 'Advertisement' }: AdSlotProps) {
  return (
    <aside
      aria-label={label}
      data-ad-slot={slotId}
      className="mx-auto my-6 max-w-[1440px] px-4 sm:px-6 lg:px-10"
    >
      <div className="flex min-h-[96px] flex-col items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.02] px-4 py-3 text-center">
        <span className="mb-1.5 text-[10px] font-semibold tracking-[0.2em] uppercase text-zinc-500">
          {label}
        </span>

        {/* Google AdSense responsive unit hook — replace data-ad-client & data-ad-slot for production */}
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-zinc-400">
          <span>
            Creator Sponsor Slot · Learn VR & Cross-Platform App Development on{' '}
            <a
              href={YOUTUBE_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-zinc-200 underline decoration-orange-500/60 underline-offset-4 hover:text-white"
            >
              APP LAB Tutorials
            </a>
          </span>
        </div>
      </div>
    </aside>
  );
}
