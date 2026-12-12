import React from 'react';
import { ArrowLeft, Compass } from 'lucide-react';
import { AppItem, CollectionFilter, NavSection, Platform } from '../types/app';
import { BRAND_HANDLE } from '../data/apps';
import { AppCard } from './AppCard';

interface BrowseAllPageProps {
  apps: AppItem[];
  allAppsCount: number;
  selectedAppId: string;
  notifiedAppIds: string[];
  activeNav: NavSection;
  collectionFilter: CollectionFilter;
  platformFilter: Platform | 'All';
  searchQuery: string;
  onChangeNav: (nav: NavSection) => void;
  onChangeCollection: (collection: CollectionFilter) => void;
  onChangePlatform: (platform: Platform | 'All') => void;
  onResetFilters: () => void;
  onSelectApp: (app: AppItem) => void;
  onDownloadApp: (app: AppItem) => void;
  onToggleNotify: (app: AppItem) => void;
  onViewDetails: (app: AppItem) => void;
  onBackHome: () => void;
}

export function BrowseAllPage({
  apps,
  allAppsCount,
  selectedAppId,
  notifiedAppIds,
  activeNav,
  collectionFilter,
  platformFilter,
  searchQuery,
  onChangeNav,
  onChangeCollection,
  onChangePlatform,
  onResetFilters,
  onSelectApp,
  onDownloadApp,
  onToggleNotify,
  onViewDetails,
  onBackHome,
}: BrowseAllPageProps) {
  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10">
      {/* Breadcrumb & Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <nav aria-label="Breadcrumb" className="mb-2 flex items-center gap-2 text-xs text-zinc-400">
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
            <span className="text-zinc-200">Browse All</span>
          </nav>

          <div className="flex items-center gap-2.5">
            <Compass className="h-6 w-6 text-orange-500" aria-hidden="true" />
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white">
              Browse All Releases
            </h1>
          </div>
          <p className="mt-1.5 text-sm text-zinc-400">
            Showing <span className="font-mono-tech font-semibold text-white">{apps.length}</span> of{' '}
            <span className="font-mono-tech text-zinc-300">{allAppsCount}</span> verified apps on{' '}
            <span className="text-orange-400 font-medium">{BRAND_HANDLE}</span>
            {searchQuery.trim() ? ` matching "${searchQuery.trim()}"` : ''}.
          </p>
        </div>

        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex h-9 items-center gap-2 rounded-md border border-white/15 bg-transparent px-4 text-xs font-semibold text-zinc-200 hover:border-orange-400 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Storefront</span>
        </button>
      </div>

      {/* Category, Collection, and Platform Filters */}
      <div className="mt-6 flex flex-col gap-3 rounded-xl border border-white/10 bg-[#121216] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { nav: 'BROWSE', label: 'All Categories' },
                { nav: 'GAMES', label: 'Games' },
                { nav: 'UTILITIES', label: 'Utilities' },
                { nav: 'COMMUNITY', label: 'Community' },
              ] as { nav: NavSection; label: string }[]
            ).map((item) => {
              const active =
                activeNav === item.nav || (item.nav === 'BROWSE' && activeNav === 'HOME');
              return (
                <button
                  key={item.nav}
                  type="button"
                  onClick={() => onChangeNav(item.nav)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-orange-500 text-zinc-950'
                      : 'border border-white/15 bg-transparent text-zinc-300 hover:border-white/35 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'All Releases' },
                { id: 'open-source', label: 'Open Source' },
                { id: 'locked', label: 'Locked Drops' },
              ] as { id: CollectionFilter; label: string }[]
            ).map((col) => (
              <button
                key={col.id}
                type="button"
                onClick={() => onChangeCollection(col.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  collectionFilter === col.id
                    ? 'border border-orange-500 bg-orange-500/15 text-orange-300'
                    : 'border border-white/15 bg-transparent text-zinc-300 hover:border-white/35 hover:text-white'
                }`}
              >
                {col.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Platform:
            </span>
            {(['All', 'Quest', 'SteamVR', 'iOS', 'Android', 'Windows'] as const).map((plat) => (
              <button
                key={plat}
                type="button"
                onClick={() => onChangePlatform(plat)}
                className={`rounded px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                  platformFilter === plat
                    ? 'bg-orange-500 text-zinc-950'
                    : 'border border-white/15 bg-transparent text-zinc-300 hover:border-white/35 hover:text-white'
                }`}
              >
                {plat}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onResetFilters}
            className="text-xs font-semibold text-orange-400 hover:text-orange-300 cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Responsive Full Catalog Grid */}
      {apps.length === 0 ? (
        <div className="mt-8 rounded-xl border border-white/10 bg-[#121216] p-12 text-center">
          <p className="text-base font-semibold text-white">No matching apps found</p>
          <p className="mt-1 text-sm text-zinc-400">
            Clear your search or platform filter to browse all {allAppsCount} listings.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 inline-flex h-9 items-center rounded-md bg-orange-500 px-4 text-xs font-bold uppercase tracking-wider text-zinc-950 hover:bg-orange-400 cursor-pointer"
          >
            Show All Apps
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {apps.map((app) => (
            <AppCard
              key={app.id}
              app={app}
              fullWidth
              isSelected={app.id === selectedAppId}
              isNotified={notifiedAppIds.includes(app.id)}
              onSelect={(chosen) => {
                onSelectApp(chosen);
                onViewDetails(chosen);
              }}
              onDownload={onDownloadApp}
              onToggleNotify={onToggleNotify}
              onViewDetails={onViewDetails}
            />
          ))}
        </div>
      )}
    </div>
  );
}
