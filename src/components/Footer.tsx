import React from 'react';
import { NavSection } from '../types/app';
import {
  BRAND_HANDLE,
  BRAND_LOGO_URL,
  COMPANY_NAME,
  YOUTUBE_CHANNEL_URL,
} from '../data/apps';
import { LegalPageId, PageRoute, ROUTE_META } from '../utils/routes';

interface FooterProps {
  onSelectNav: (nav: NavSection) => void;
  onNavigateRoute: (route: PageRoute) => void;
}

const LEGAL_LINKS: { id: LegalPageId; label: string }[] = [
  { id: 'about', label: 'About Us' },
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'terms', label: 'Terms' },
  { id: 'disclaimer', label: 'Disclaimer' },
  { id: 'dmca', label: 'DMCA' },
  { id: 'cookies', label: 'Cookie Policy' },
  { id: 'contact', label: 'Contact Us' },
];

export function Footer({ onSelectNav, onNavigateRoute }: FooterProps) {
  return (
    <footer className="mt-10 border-t border-white/10 bg-[#070709] py-10 text-xs text-zinc-400">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-10">
        <div className="max-w-md space-y-2.5">
          <div className="flex items-center gap-2.5">
            <img
              src={BRAND_LOGO_URL}
              alt={`${BRAND_HANDLE} logo`}
              className="h-7 w-auto rounded object-contain"
            />
            <span className="font-display text-xl font-extrabold tracking-tight text-orange-500">
              {BRAND_HANDLE}
            </span>
            <span className="text-zinc-500">· APP LAB by {COMPANY_NAME}</span>
          </div>
          <p className="leading-relaxed text-zinc-400">
            Curated VR worlds, indie games, and open-source desktop & mobile utilities with direct
            builds and step-by-step creator tutorials.
          </p>
        </div>

        <nav aria-label="Footer navigation and legal links" className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
          <a
            href={ROUTE_META.browse.path}
            onClick={(e) => {
              e.preventDefault();
              onNavigateRoute('browse');
            }}
            className="hover:text-orange-400 transition-colors"
          >
            Browse All
          </a>
          <button
            type="button"
            onClick={() => onSelectNav('GAMES')}
            className="hover:text-orange-400 transition-colors cursor-pointer"
          >
            Games
          </button>
          <button
            type="button"
            onClick={() => onSelectNav('UTILITIES')}
            className="hover:text-orange-400 transition-colors cursor-pointer"
          >
            Utilities
          </button>
          <a
            href={YOUTUBE_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-orange-400 transition-colors"
          >
            YouTube Tutorials
          </a>
          {LEGAL_LINKS.map((link) => (
            <a
              key={link.id}
              href={ROUTE_META[link.id].path}
              onClick={(e) => {
                e.preventDefault();
                onNavigateRoute(link.id);
              }}
              className="hover:text-orange-400 transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <p className="text-zinc-500">© 2026 {BRAND_HANDLE} · {COMPANY_NAME} All rights reserved.</p>
      </div>
    </footer>
  );
}
