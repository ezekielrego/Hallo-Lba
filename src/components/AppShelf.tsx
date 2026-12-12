import React, { useRef } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-react';
import { AppItem } from '../types/app';
import { AppCard } from './AppCard';

interface AppShelfProps {
  id: string;
  title: string;
  apps: AppItem[];
  selectedAppId: string;
  notifiedAppIds: string[];
  onSelectApp: (app: AppItem) => void;
  onDownloadApp: (app: AppItem) => void;
  onToggleNotify: (app: AppItem) => void;
  onViewDetails: (app: AppItem) => void;
  onBrowseAll: () => void;
}

export function AppShelf({
  id,
  title,
  apps,
  selectedAppId,
  notifiedAppIds,
  onSelectApp,
  onDownloadApp,
  onToggleNotify,
  onViewDetails,
  onBrowseAll,
}: AppShelfProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);

  if (apps.length === 0) return null;

  const scrollByAmount = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 520, behavior: 'smooth' });
  };

  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="shelf-section py-4 sm:py-5">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="mb-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2
              id={`${id}-heading`}
              className="text-base sm:text-lg font-bold tracking-tight text-white"
            >
              {title}
            </h2>
            <a
              href="/browse"
              onClick={(e) => {
                e.preventDefault();
                onBrowseAll();
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-orange-400 hover:text-orange-300 transition-colors"
            >
              <span>Browse All</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollByAmount(-1)}
              aria-label={`Scroll ${title} left`}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-zinc-300 transition-colors hover:border-orange-400 hover:text-white cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount(1)}
              aria-label={`Scroll ${title} right`}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-zinc-300 transition-colors hover:border-orange-400 hover:text-white cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          className="shelf-scroll flex items-stretch gap-3.5 overflow-x-auto pb-3 pt-1"
        >
          {apps.map((app) => (
            <AppCard
              key={app.id}
              app={app}
              isSelected={app.id === selectedAppId}
              isNotified={notifiedAppIds.includes(app.id)}
              onSelect={onSelectApp}
              onDownload={onDownloadApp}
              onToggleNotify={onToggleNotify}
              onViewDetails={onViewDetails}
            />
          ))}

          {/* End-of-row Browse All Card */}
          <a
            href="/browse"
            onClick={(e) => {
              e.preventDefault();
              onBrowseAll();
            }}
            aria-label={`Browse all ${title}`}
            className="group flex w-[180px] sm:w-[200px] shrink-0 flex-col items-center justify-center gap-3 rounded-lg border border-white/10 bg-[#121215]/80 p-5 text-center transition-all duration-200 hover:border-orange-500/70 hover:bg-[#17171c]"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-orange-500/60 bg-transparent text-orange-400 transition-transform duration-200 group-hover:scale-110">
              <LayoutGrid className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">Browse All</p>
              <p className="mt-0.5 text-[11px] text-zinc-400">View full catalog</p>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
}
