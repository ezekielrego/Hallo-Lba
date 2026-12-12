import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Code2,
  Compass,
  Gamepad2,
  Heart,
  Home,
  Lock,
  Menu,
  Search,
  Sparkles,
  User,
  Users,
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

const EXPANDABLE_SECTIONS: NavSection[] = ['BROWSE', 'GAMES', 'UTILITIES', 'COMMUNITY'];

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
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTabSubmenu, setActiveTabSubmenu] = useState<NavSection | null>(null);
  const [socialDropdownOpen, setSocialDropdownOpen] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const socialRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const socialCloseTimeoutRef = useRef<number | null>(null);
  const socialOpenedAtRef = useRef<number>(0);

  // Close toggled menu & social dropdown on Escape or outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (headerRef.current && !headerRef.current.contains(target)) {
        setMenuOpen(false);
        setActiveTabSubmenu(null);
      }
      if (socialRef.current && !socialRef.current.contains(target)) {
        setSocialDropdownOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setActiveTabSubmenu(null);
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

  // Focus search input smoothly when menu toggle opens
  useEffect(() => {
    if (menuOpen) {
      const id = window.setTimeout(() => {
        searchInputRef.current?.focus();
      }, 40);
      return () => window.clearTimeout(id);
    }
  }, [menuOpen]);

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
    setActiveTabSubmenu(null);
    setMenuOpen(false);
  };

  const hasActiveFilterOrSearch = activeNav !== 'HOME' || searchQuery.trim().length > 0;

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-white/10 bg-[#0a0a0a]/95 backdrop-blur-md"
    >
      {/* Clean Single-Row Top Bar (Search & Tabs collapsed inside Menu line toggle by default) */}
      <div className="mx-auto flex h-14 sm:h-16 max-w-[1440px] items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 lg:px-10">
        {/* Brand Logo (always anchored far-left) */}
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

        {/* Menu Line Toggle: far-right hamburger on mobile for clean spacing, beside logo on sm+ */}
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="applab-menu-drawer"
          aria-label={menuOpen ? 'Close navigation and search menu' : 'Open navigation and search menu'}
          onClick={() => {
            setMenuOpen((prev) => {
              const next = !prev;
              if (!next) setActiveTabSubmenu(null);
              return next;
            });
          }}
          className={`relative order-last sm:order-none sm:mr-auto inline-flex h-8 w-8 sm:h-9 sm:w-auto items-center justify-center gap-2 rounded-md border sm:px-3 text-xs font-semibold tracking-wider uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 ${
            menuOpen
              ? 'border-orange-500/80 bg-orange-500/10 text-white'
              : 'border-transparent sm:border-white/15 bg-transparent text-zinc-200 hover:border-orange-400/70 hover:text-white'
          }`}
        >
          {menuOpen ? (
            <X className="h-5 w-5 sm:h-4 sm:w-4 text-orange-400" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5 sm:h-4 sm:w-4 text-zinc-200" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">Menu</span>
          {hasActiveFilterOrSearch && !menuOpen && (
            <span
              aria-hidden="true"
              className="absolute top-1 right-1 sm:static h-1.5 w-1.5 rounded-full bg-orange-500"
              title="Active search or category filter"
            />
          )}
        </button>

        {/* Right Actions Cluster: Static Outlined Support + YouTube/Socials Dropdown + Bare User Icon */}
        <div className="ml-auto sm:ml-0 flex items-center gap-1.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenDonate}
            aria-label="Support"
            className="inline-flex h-8 sm:h-9 items-center justify-center gap-1 sm:gap-1.5 rounded-md border border-orange-500/70 bg-transparent px-2 sm:px-3 text-[11px] sm:text-xs font-semibold text-orange-400 transition-colors hover:border-orange-400 hover:bg-orange-500/10 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
          >
            <Heart className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0 text-orange-400" aria-hidden="true" />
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
              className="inline-flex h-8 sm:h-9 items-center gap-1 sm:gap-1.5 rounded-md bg-orange-500 px-2 sm:px-3 text-[11px] sm:text-xs font-bold text-zinc-950 transition-colors hover:bg-orange-400 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <YouTubeIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
              <span className="tracking-wide uppercase">YouTube</span>
              <ChevronDown
                className={`h-3 w-3 sm:h-3.5 sm:w-3.5 transition-transform duration-200 ${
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

          {/* Bare User Icon */}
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
            className="inline-flex items-center justify-center bg-transparent border-0 p-1 sm:p-1.5 text-zinc-200 hover:text-orange-400 transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
          >
            <User className={`h-5 w-5 ${user ? 'text-orange-400' : 'text-zinc-200'}`} />
          </button>
        </div>
      </div>

      {/* Collapsible Menu Line Drawer: Search Bar + Category Tabs & Submenus (Hidden by default) */}
      {menuOpen && (
        <div
          id="applab-menu-drawer"
          className="dropdown-panel max-h-[calc(100dvh-3.75rem)] overflow-y-auto no-scrollbar border-t border-white/10 bg-[#0d0d11]/98 backdrop-blur-xl"
        >
          <div className="mx-auto max-w-[1440px] px-3 py-3 sm:px-6 lg:px-10 space-y-3">
            <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
              {/* Search Bar inside Menu Toggle */}
              <div className="relative flex items-center w-full lg:max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3.5 h-4 w-4 text-zinc-400"
                  aria-hidden="true"
                />
                <label htmlFor="applab-search" className="sr-only">
                  Search apps
                </label>
                <input
                  ref={searchInputRef}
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

              {/* Category Tabs inside Menu Toggle */}
              <nav aria-label="Primary categories" className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => handleChooseFilter({ nav: 'HOME', collection: 'all', genre: '' })}
                  aria-current={activeNav === 'HOME' ? 'page' : undefined}
                  className={`inline-flex h-8 sm:h-9 items-center gap-1.5 rounded-md px-2.5 sm:px-3 text-[11px] sm:text-xs font-semibold tracking-wider uppercase transition-colors cursor-pointer ${
                    activeNav === 'HOME'
                      ? 'bg-orange-500 text-zinc-950'
                      : 'border border-white/15 text-zinc-300 hover:border-white/35 hover:text-white'
                  }`}
                >
                  <Home className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>HOME</span>
                </button>

                {EXPANDABLE_SECTIONS.map((section) => {
                  const isActive = activeNav === section;
                  const isSubmenuOpen = activeTabSubmenu === section;
                  return (
                    <button
                      key={section}
                      type="button"
                      aria-expanded={isSubmenuOpen}
                      onClick={() =>
                        setActiveTabSubmenu((prev) => (prev === section ? null : section))
                      }
                      className={`inline-flex h-8 sm:h-9 items-center gap-1 sm:gap-1.5 rounded-md px-2.5 sm:px-3 text-[11px] sm:text-xs font-semibold tracking-wider uppercase transition-colors cursor-pointer ${
                        isActive || isSubmenuOpen
                          ? 'border border-orange-500/80 bg-orange-500/15 text-white'
                          : 'border border-white/15 text-zinc-300 hover:border-white/35 hover:text-white'
                      }`}
                    >
                      <span>{section}</span>
                      <ChevronDown
                        className={`h-3 w-3 sm:h-3.5 sm:w-3.5 transition-transform duration-200 ${
                          isSubmenuOpen ? 'rotate-180 text-orange-400' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Active Tab Submenu Panel inside Menu Toggle */}
            {activeTabSubmenu && (
              <div
                role="menu"
                aria-label={`${activeTabSubmenu} options`}
                className="dropdown-panel flex flex-wrap items-center gap-2 rounded-lg border border-white/10 bg-black/45 p-2.5"
              >
                {activeTabSubmenu === 'BROWSE' && (
                  <>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setActiveTabSubmenu(null);
                        setMenuOpen(false);
                        onBrowseAll();
                      }}
                      className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-orange-500/60 hover:text-white cursor-pointer"
                    >
                      <Compass className="h-3.5 w-3.5 text-orange-400" />
                      <span>Browse All Apps</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() =>
                        handleChooseFilter({ nav: 'BROWSE', collection: 'featured', genre: '' })
                      }
                      className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-orange-500/60 hover:text-white cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-orange-400" />
                      <span>Featured Downloads</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() =>
                        handleChooseFilter({ nav: 'BROWSE', collection: 'open-source', genre: '' })
                      }
                      className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-orange-500/60 hover:text-white cursor-pointer"
                    >
                      <Code2 className="h-3.5 w-3.5 text-orange-400" />
                      <span>Public Source Code Repos</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() =>
                        handleChooseFilter({ nav: 'BROWSE', collection: 'locked', genre: '' })
                      }
                      className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:border-orange-500/60 hover:text-white cursor-pointer"
                    >
                      <Lock className="h-3.5 w-3.5 text-orange-400" />
                      <span>Locked Drops (Get Notified)</span>
                    </button>
                  </>
                )}

                {activeTabSubmenu === 'GAMES' && (
                  <>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() =>
                        handleChooseFilter({ nav: 'GAMES', collection: 'all', genre: '' })
                      }
                      className="inline-flex items-center gap-2 rounded-md border border-orange-500/50 bg-orange-500/15 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Gamepad2 className="h-3.5 w-3.5 text-orange-400" />
                      <span>All Games</span>
                    </button>
                    {['Open World', 'Rhythm', 'Racing', 'Simulation', 'Adventure'].map((genre) => (
                      <button
                        key={genre}
                        type="button"
                        role="menuitem"
                        onClick={() =>
                          handleChooseFilter({ nav: 'GAMES', collection: 'all', genre })
                        }
                        className="inline-flex items-center rounded-md border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-300 hover:border-orange-500/60 hover:text-white cursor-pointer"
                      >
                        {genre}
                      </button>
                    ))}
                  </>
                )}

                {activeTabSubmenu === 'UTILITIES' && (
                  <>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() =>
                        handleChooseFilter({ nav: 'UTILITIES', collection: 'all', genre: '' })
                      }
                      className="inline-flex items-center gap-2 rounded-md border border-orange-500/50 bg-orange-500/15 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Wrench className="h-3.5 w-3.5 text-orange-400" />
                      <span>All Utilities</span>
                    </button>
                    {['3D Design', 'Audio', 'Developer Tools', 'Astronomy'].map((genre) => (
                      <button
                        key={genre}
                        type="button"
                        role="menuitem"
                        onClick={() =>
                          handleChooseFilter({ nav: 'UTILITIES', collection: 'all', genre })
                        }
                        className="inline-flex items-center rounded-md border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-300 hover:border-orange-500/60 hover:text-white cursor-pointer"
                      >
                        {genre}
                      </button>
                    ))}
                  </>
                )}

                {activeTabSubmenu === 'COMMUNITY' && (
                  <>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() =>
                        handleChooseFilter({ nav: 'COMMUNITY', collection: 'all', genre: '' })
                      }
                      className="inline-flex items-center gap-2 rounded-md border border-orange-500/50 bg-orange-500/15 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Users className="h-3.5 w-3.5 text-orange-400" />
                      <span>Community Apps</span>
                    </button>
                    <a
                      href={SOCIAL_LINKS.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-200 hover:border-orange-500/60 hover:text-white"
                    >
                      <YouTubeIcon className="h-3.5 w-3.5 text-orange-400" />
                      <span>YouTube Tutorials</span>
                    </a>
                    <a
                      href={SOCIAL_LINKS.discord}
                      target="_blank"
                      rel="noopener noreferrer"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-200 hover:border-orange-500/60 hover:text-white"
                    >
                      <DiscordIcon className="h-3.5 w-3.5 text-orange-400" />
                      <span>Discord</span>
                    </a>
                    <a
                      href={SOCIAL_LINKS.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-200 hover:border-orange-500/60 hover:text-white"
                    >
                      <XSocialIcon className="h-3.5 w-3.5 text-orange-400" />
                      <span>X / Twitter</span>
                    </a>
                    <a
                      href={SOCIAL_LINKS.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-200 hover:border-orange-500/60 hover:text-white"
                    >
                      <InstagramIcon className="h-3.5 w-3.5 text-orange-400" />
                      <span>Instagram</span>
                    </a>
                    <a
                      href={SOCIAL_LINKS.tiktok}
                      target="_blank"
                      rel="noopener noreferrer"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-200 hover:border-orange-500/60 hover:text-white"
                    >
                      <TikTokIcon className="h-3.5 w-3.5 text-orange-400" />
                      <span>TikTok</span>
                    </a>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
