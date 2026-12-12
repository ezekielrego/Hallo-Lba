export type Platform = 'Quest' | 'SteamVR' | 'iOS' | 'Android' | 'Windows';

export type NavSection = 'HOME' | 'BROWSE' | 'GAMES' | 'UTILITIES' | 'COMMUNITY';

export type AppCategory = 'Games' | 'Utilities' | 'Community';

export type AppShelf = 'Featured Downloads' | 'Trending Apps & Utilities';

export type CollectionFilter = 'all' | 'featured' | 'trending' | 'open-source' | 'locked';

export type AuthProvider = 'google' | 'github' | 'facebook' | 'apple';

export interface UserSession {
  id: string;
  name: string;
  email: string;
  provider: AuthProvider;
  joinedAt: string;
  isNewUser: boolean;
  emailSubscribed: boolean;
}

export type MotionTheme =
  | 'cyber-city'
  | 'rhythm-pulse'
  | 'social-horizon'
  | 'neon-highway'
  | 'studio-canvas'
  | 'chrono-portal'
  | 'sky-altitude'
  | 'audio-spectrum'
  | 'void-grid'
  | 'amber-board'
  | 'spiral-cosmos'
  | 'spatial-code'
  | 'portrait-studio';

export interface AppItem {
  id: string;
  title: string;
  tagline: string;
  description: string;
  developer: string;
  category: AppCategory;
  genres: string[];
  shelf: AppShelf;
  rating: number;
  year: number;
  version: string;
  size: string;
  quality: string;
  heroImage: string;
  previewVideoUrl: string;
  dominantColor: string;
  platforms: Platform[];
  downloadUrl: string;
  tutorialUrl: string;
  isOriginal?: boolean;
  isFeaturedHero?: boolean;
  isLocked?: boolean;
  unlockLabel?: string;
  isOpenSource?: boolean;
  repoUrl?: string;
  motionTheme: MotionTheme;
  lightCardSurface?: boolean;
}
