import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Code2,
  Compass,
  Gamepad2,
  Heart,
  Lock,
  Search,
  Sparkles,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { CollectionFilter, NavSection, UserSession } from '../types/app';
import {
  BRAND_LOGO_URL,
  SOCIAL_LINKS,
  YOUTUBE_SUBSCRIBE_URL,
} from '../data/apps';
import {
  DiscordIcon,
  InstagramIcon,
  TikTokIcon,
  XSocialIcon,
  YouTubeIcon,
} from './PlatformIcons';

interface NavbarProps {
  activeNav: NavSection;
  onSelectNavFilter: (opts: {
    nav: NavSection;
    collection?: CollectionFilter;
    genre?: string;
  }) => void;
  onBrowseAll: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  downloadCount: number;
  user: UserSession | null;
  onOpenAuth: () => void;
  onOpenLibrary: () => void;
  onOpenDonate: () => void;
}

const DROPDOWN_SECTIONS: NavSection[] = ['BROWSE', 'GAMES', 'UTILITIES', 'COMMUNITY'];

export function Navbar({
  activeNav,
  onSelectNavFilter,
  onBrowseAll,
  searchQuery,
  onSearchChange,
  downloadCount,
  user,
  onOpenAuth,
  onOpenLibrary,
  onOpenDonate,
}: NavbarProps) {
  const [openDropdown, setOpenDropdown] = useState<NavSection | null>(null);
  const [socialDropdownOpen, setSocialDropdownOpen] = useState(false);
  const navRef = useRef<HTMLDivElement | null>(null);
  const socialRef = useRef<HTMLDivElement | null>(null);
  const closeTimeoutRef = useRef<number | null>(null);
  const socialCloseTimeoutRef = useRef<number | null>(null);
  const navOpenedAtRef = useRef<{ section: NavSection | null; time: number }>({
    section: null,
    time: 0,
  });
  const socialOpenedAtRef = useRef<number>(0);

  // Close dropdowns on Escape or outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (navRef.current && !navRef.current.contains(target)) {
        setOpenDropdown(null);
      }
      if (socialRef.current && !socialRef.current.contains(target)) {
        setSocialDropdownOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setSocialDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  const openMenu = (section: NavSection) => {
    if (closeTimeoutRef.current) {
      window.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    if (openDropdown !== section) {
      navOpenedAtRef.current = { section, time: Date.now() };
    }
    setOpenDropdown(section);
  };

  const scheduleClose = () => {
    closeTimeoutRef.current = window.setTimeout(() => {
      setOpenDropdown(null);
    }, 150);
  };

  const openSocialMenu = () => {
    if (socialCloseTimeoutRef.current) {
      window.clearTimeout(socialCloseTimeoutRef.current);
      socialCloseTimeoutRef.current = null;
    }
    if (!socialDropdownOpen) {
      socialOpenedAtRef.current = Date.now();
    }
    setSocialDropdownOpen(true);
  };

  const scheduleSocialClose = () => {
    socialCloseTimeoutRef.current = window.setTimeout(() => {
      setSocialDropdownOpen(false);
    }, 150);
  };

  const handleChooseFilter = (opts: {
    nav: NavSection;
    collection?: CollectionFilter;
    genre?: string;
  }) => {
    onSelectNavFilter(opts);
    setOpenDropdown(null);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0a0a0a]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 sm:h-16 max-w-[1440px] items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 lg:px-10">
        {/* Left Zone: Brand Logo (no wordmark text in top nav) + Dropdown Nav */}
        <div ref={navRef} className="flex items-center gap-4 lg:gap-7 min-w-0">
          <button
            type="button"
            onClick={() => handleChooseFilter({ nav: 'HOME', collection: 'all', genre: '' })}
            className="flex items-center whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500"
            aria-label="Home"
          >
            <img
              src={BRAND_LOGO_URL}
              alt="Brand logo"
              className="h-7 sm:h-8 w-auto rounded-md object-contain"
            />
          </button>

          <nav aria-label="Primary categories" className="hidden lg:flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleChooseFilter({ nav: 'HOME', collection: 'all', genre: '' })}
              aria-current={activeNav === 'HOME' ? 'page' : undefined}
              className={`relative py-1.5 text-xs font-semibold tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeNav === 'HOME' ? 'text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              HOME
              {activeNav === 'HOME' && (
                <span className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-orange-500 rounded-full" />
              )}
            </button>

            {DROPDOWN_SECTIONS.map((section) => {
              const isActive = activeNav === section;
              const isOpen = openDropdown === section;

              return (
                <div
                  key={section}
                  className="relative"
                  onMouseEnter={() => openMenu(section)}
                  onMouseLeave={scheduleClose}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-haspopup="menu"
                    onClick={() => {
                      if (!isOpen) {
                        openMenu(section);
                      } else if (
                        navOpenedAtRef.current.section !== section ||
                        Date.now() - navOpenedAtRef.current.time > 350
                      ) {
                        setOpenDropdown(null);
                      }
                    }}
                    className={`relative inline-flex items-center gap-1 py-1.5 text-xs font-semibold tracking-wider transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive || isOpen ? 'text-white' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span>{section}</span>
                    <ChevronDown
                      className={`h-3 w-3 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-orange-400' : ''
                      }`}
                    />
                    {isActive && (
                      <span className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-orange-500 rounded-full" />
                    )}
                  </button>

                  {isOpen && (
                    <div
                      role="menu"
                      aria-label={`${section} menu`}
                      className="dropdown-panel absolute left-0 top-full mt-2 w-64 rounded-xl border border-white/15 bg-[#121216]/95 p-2 shadow-2xl backdrop-blur-xl"
                    >
                      {section === 'BROWSE' && (
                        <div className="space-y-0.5">
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setOpenDropdown(null);
                              onBrowseAll();
                            }}
                            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-200 hover:bg-orange-500/15 hover:text-white cursor-pointer"
                          >
                            <Compass className="h-3.5 w-3.5 text-orange-400" />
                            <span>Browse All Apps</span>
                          </button>
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => handleChooseFilter({ nav: 'BROWSE', collection: 'featured', genre: '' })}
                            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-200 hover:bg-orange-500/15 hover:text-white cursor-pointer"
                          >
                            <Sparkles className="h-3.5 w-3.5 text-orange-400" />
                            <span>Featured Downloads</span>
                          </button>
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => handleChooseFilter({ nav: 'BROWSE', collection: 'open-source', genre: '' })}
                            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-200 hover:bg-orange-500/15 hover:text-white cursor-pointer"
                          >
                            <Code2 className="h-3.5 w-3.5 text-orange-400" />
                            <span>Public Source Code Repos</span>
                          </button>
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => handleChooseFilter({ nav: 'BROWSE', collection: 'locked', genre: '' })}
                            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-zinc-200 hover:bg-orange-500/15 hover:text-white cursor-pointer"
                          >
                            <Lock className="h-3.5 w-3.5 text-orange-400" />
                            <span>Locked Drops (Get Notified)</span>
                          </button>
                        </div>
                      )}

                      {section === 'GAMES' && (
                        <div className="space-y-0.5">
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => handleChooseFilter({ nav: 'GAMES', collection: 'all', genre: '' })}
                            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold text-white hover:bg-orange-500/15 cursor-pointer"
                          >
                            <Gamepad2 className="h-3.5 w-3.5 text-orange-400" />
                            <span>All Games</span>
                          </button>
                          {['Open World', 'Rhythm', 'Racing', 'Simulation', 'Adventure'].map((genre) => (
                            <button
                              key={genre}
                              type="button"
                              role="menuitem"
                              onClick={() => handleChooseFilter({ nav: 'GAMES', collection: 'all', genre })}
                              className="flex w-full items-center rounded-lg px-3 py-1.5 pl-9 text-left text-xs text-zinc-300 hover:bg-orange-500/15 hover:text-white cursor-pointer"
                            >
                              {genre}
                            </button>
                          ))}
                        </div>
                      )}

                      {section === 'UTILITIES' && (
                        <div className="space-y-0.5">
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => handleChooseFilter({ nav: 'UTILITIES', collection: 'all', genre: '' })}
                            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold text-white hover:bg-orange-500/15 cursor-pointer"
                          >
                            <Wrench className="h-3.5 w-3.5 text-orange-400" />
                            <span>All Utilities</span>
                          </button>
                          {['3D Design', 'Audio', 'Developer Tools', 'Astronomy'].map((genre) => (
                            <button
                              key={genre}
                              type="button"
                              role="menuitem"
                              onClick={() => handleChooseFilter({ nav: 'UTILITIES', collection: 'all', genre })}
                              className="flex w-full items-center rounded-lg px-3 py-1.5 pl-9 text-left text-xs text-zinc-300 hover:bg-orange-500/15 hover:text-white cursor-pointer"
                            >
                              {genre}
                            </button>
                          ))}
                        </div>
                      )}

                      {section === 'COMMUNITY' && (
                        <div className="space-y-1">
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => handleChooseFilter({ nav: 'COMMUNITY', collection: 'all', genre: '' })}
                            className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold text-white hover:bg-orange-500/15 cursor-pointer"
                          >
                            <span>Community Apps & Hubs</span>
                            <span className="text-[10px] text-orange-400">Filter</span>
                          </button>

                          <div className="my-1 border-t border-white/10" />
                          <p className="px-3 pt-1 text-[10px] font-semibold tracking-wider uppercase text-zinc-400">
                            Social Medias
                          </p>

                          <a
                            href={SOCIAL_LINKS.youtube}
                            target="_blank"
                            rel="noopener noreferrer"
                            role="menuitem"
                            onClick={() => setOpenDropdown(null)}
                            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-1.5 text-xs text-zinc-200 hover:bg-orange-500/15 hover:text-white"
                          >
                            <YouTubeIcon className="h-3.5 w-3.5 text-orange-400" />
                            <span>YouTube Tutorials</span>
                          </a>
                          <a
                            href={SOCIAL_LINKS.discord}
                            target="_blank"
                            rel="noopener noreferrer"
                            role="menuitem"
                            onClick={() => setOpenDropdown(null)}
                            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-1.5 text-xs text-zinc-200 hover:bg-orange-500/15 hover:text-white"
                          >
                            <DiscordIcon className="h-3.5 w-3.5 text-orange-400" />
                            <span>Discord Server</span>
                          </a>
                          <a
                            href={SOCIAL_LINKS.twitter}
                            target="_blank"
                            rel="noopener noreferrer"
                            role="menuitem"
                            onClick={() => setOpenDropdown(null)}
                            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-1.5 text-xs text-zinc-200 hover:bg-orange-500/15 hover:text-white"
                          >
                            <XSocialIcon className="h-3.5 w-3.5 text-orange-400" />
                            <span>X / Twitter</span>
                          </a>
                          <a
                            href={SOCIAL_LINKS.instagram}
                            target="_blank"
                            rel="noopener noreferrer"
                            role="menuitem"
                            onClick={() => setOpenDropdown(null)}
                            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-1.5 text-xs text-zinc-200 hover:bg-orange-500/15 hover:text-white"
                          >
                            <InstagramIcon className="h-3.5 w-3.5 text-orange-400" />
                            <span>Instagram</span>
                          </a>
                          <a
                            href={SOCIAL_LINKS.tiktok}
                            target="_blank"
                            rel="noopener noreferrer"
                            role="menuitem"
                            onClick={() => setOpenDropdown(null)}
                            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-1.5 text-xs text-zinc-200 hover:bg-orange-500/15 hover:text-white"
                          >
                            <TikTokIcon className="h-3.5 w-3.5 text-orange-400" />
                            <span>TikTok</span>
                          </a>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Center Zone: Pill Search Bar (Desktop & Tablet) */}
        <div className="hidden sm:block flex-1 max-w-xs lg:max-w-sm">
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-zinc-400"
              aria-hidden="true"
            />
            <label htmlFor="applab-search" className="sr-only">
              Search apps
            </label>
            <input
              id="applab-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search apps..."
              className="h-9 w-full rounded-md border border-white/15 bg-white/[0.06] pl-10 pr-8 text-sm text-white placeholder:text-zinc-400 transition-colors focus:border-orange-500/60 focus:bg-white/[0.1] focus:outline-none"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2 rounded p-1 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Right Zone: Static Outlined Support + YouTube/Socials Dropdown + Bare User Icon */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Static Outlined Transparent Support Button */}
          <button
            type="button"
            onClick={onOpenDonate}
            aria-label="Support"
            className="inline-flex h-8 sm:h-9 items-center justify-center gap-1.5 rounded-md border border-orange-500/70 bg-transparent px-3 text-xs font-semibold text-orange-400 transition-colors hover:border-orange-400 hover:bg-orange-500/10 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
          >
            <Heart className="h-3.5 w-3.5 shrink-0 text-orange-400" aria-hidden="true" />
            <span>Support</span>
          </button>

          {/* YouTube & Social Platforms Dropdown */}
          <div
            ref={socialRef}
            className="relative"
            onMouseEnter={openSocialMenu}
            onMouseLeave={scheduleSocialClose}
          >
            <button
              type="button"
              aria-expanded={socialDropdownOpen}
              aria-haspopup="menu"
              aria-label="Follow YouTube, TikTok and social channels"
              onClick={() => {
                if (!socialDropdownOpen) {
                  openSocialMenu();
                } else if (Date.now() - socialOpenedAtRef.current > 350) {
                  setSocialDropdownOpen(false);
                }
              }}
              className="inline-flex h-8 sm:h-9 items-center gap-1.5 rounded-md bg-orange-500 px-2.5 sm:px-3 text-xs font-bold text-zinc-950 transition-colors hover:bg-orange-400 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <YouTubeIcon className="h-3.5 w-3.5 shrink-0" />
              <span className="tracking-wide uppercase">YouTube</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  socialDropdownOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {socialDropdownOpen && (
              <div
                role="menu"
                aria-label="Social platforms menu"
                className="dropdown-panel absolute right-0 top-full mt-2 w-60 rounded-xl border border-white/15 bg-[#121216]/95 p-2 shadow-2xl backdrop-blur-xl"
              >
                <p className="px-3 pb-1.5 pt-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  Follow &amp; Subscribe
                </p>
                <a
                  href={YOUTUBE_SUBSCRIBE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="menuitem"
                  onClick={() => setSocialDropdownOpen(false)}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold text-white hover:bg-orange-500/15"
                >
                  <span className="flex items-center gap-2.5">
                    <YouTubeIcon className="h-3.5 w-3.5 text-orange-400" />
                    <span>YouTube</span>
                  </span>
                  <span className="text-[10px] font-bold uppercase text-orange-400">Subscribe</span>
                </a>
                <a
                  href={SOCIAL_LINKS.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="menuitem"
                  onClick={() => setSocialDropdownOpen(false)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-zinc-200 hover:bg-orange-500/15 hover:text-white"
                >
                  <TikTokIcon className="h-3.5 w-3.5 text-orange-400" />
                  <span>TikTok</span>
                </a>
                <a
                  href={SOCIAL_LINKS.discord}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="menuitem"
                  onClick={() => setSocialDropdownOpen(false)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-zinc-200 hover:bg-orange-500/15 hover:text-white"
                >
                  <DiscordIcon className="h-3.5 w-3.5 text-orange-400" />
                  <span>Discord</span>
                </a>
                <a
                  href={SOCIAL_LINKS.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="menuitem"
                  onClick={() => setSocialDropdownOpen(false)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-zinc-200 hover:bg-orange-500/15 hover:text-white"
                >
                  <XSocialIcon className="h-3.5 w-3.5 text-orange-400" />
                  <span>X / Twitter</span>
                </a>
                <a
                  href={SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="menuitem"
                  onClick={() => setSocialDropdownOpen(false)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-zinc-200 hover:bg-orange-500/15 hover:text-white"
                >
                  <InstagramIcon className="h-3.5 w-3.5 text-orange-400" />
                  <span>Instagram</span>
                </a>
              </div>
            )}
          </div>

          {/* Bare User Icon (no border, no pill container, no Sign in label) */}
          <button
            type="button"
            onClick={user ? onOpenLibrary : onOpenAuth}
            title={
              user
                ? `${user.name} (${downloadCount} saved)`
                : 'Sign in with Google, GitHub, Facebook, or Apple'
            }
            aria-label={
              user
                ? `Open account library for ${user.name}`
                : 'Sign in with Google, GitHub, Facebook, or Apple'
            }
            className="inline-flex items-center justify-center bg-transparent border-0 p-1.5 text-zinc-200 hover:text-orange-400 transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
          >
            <User className={`h-5 w-5 ${user ? 'text-orange-400' : 'text-zinc-200'}`} />
          </button>
        </div>
      </div>

      {/* Mobile compact search + category bar */}
      <div className="flex flex-col gap-2 border-t border-white/5 px-4 py-2 lg:hidden">
        <div className="relative flex items-center sm:hidden">
          <Search
            className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-zinc-400"
            aria-hidden="true"
          />
          <label htmlFor="applab-search-mobile" className="sr-only">
            Search apps
          </label>
          <input
            id="applab-search-mobile"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search apps..."
            className="h-8 w-full rounded-md border border-white/15 bg-white/[0.06] pl-8 pr-8 text-xs text-white placeholder:text-zinc-400 focus:border-orange-500/60 focus:outline-none"
          />
          {searchQuery.length > 0 && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear mobile search"
              className="absolute right-2 rounded p-1 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <nav
          aria-label="Mobile categories"
          className="flex items-center gap-4 overflow-x-auto shelf-scroll"
        >
          {(['HOME', 'BROWSE', 'GAMES', 'UTILITIES', 'COMMUNITY'] as NavSection[]).map((item) => {
            const isActive = activeNav === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => {
                  if (item === 'BROWSE') {
                    onBrowseAll();
                  } else {
                    handleChooseFilter({ nav: item, collection: 'all', genre: '' });
                  }
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`text-[11px] font-semibold tracking-wider whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-white underline decoration-orange-500 decoration-2 underline-offset-4'
                    : 'text-zinc-400'
                }`}
              >
                {item}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
