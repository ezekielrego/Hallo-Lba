import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  Download,
  ExternalLink,
  Loader2,
  Lock,
  ShieldCheck,
  X,
} from 'lucide-react';
import { AppItem, AuthProvider, Platform, UserSession } from '../types/app';
import {
  AppleIcon,
  FacebookIcon,
  GitHubIcon,
  GoogleIcon,
  PlatformIcon,
  YouTubeIcon,
} from './PlatformIcons';

interface DownloadModalProps {
  app: AppItem | null;
  initialPlatform?: Platform;
  user: UserSession | null;
  onClose: () => void;
  onConfirmDownload: (app: AppItem, platform: Platform) => void;
  onLoginProvider: (provider: AuthProvider) => void;
}

const LOGIN_PROVIDERS: {
  id: AuthProvider;
  label: string;
  className: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'google',
    label: 'Google',
    className: 'bg-white text-zinc-950 hover:bg-zinc-100 border-white',
    icon: <GoogleIcon className="h-4 w-4 shrink-0" />,
  },
  {
    id: 'github',
    label: 'GitHub',
    className: 'bg-[#1b1f23] text-white hover:bg-[#24292e] border-white/15',
    icon: <GitHubIcon className="h-4 w-4 shrink-0" />,
  },
  {
    id: 'facebook',
    label: 'Facebook',
    className: 'bg-[#1877F2] text-white hover:bg-[#166fe5] border-[#1877F2]',
    icon: <FacebookIcon className="h-4 w-4 shrink-0" />,
  },
  {
    id: 'apple',
    label: 'Apple',
    className: 'bg-black text-white hover:bg-zinc-900 border-white/25',
    icon: <AppleIcon className="h-4 w-4 shrink-0" />,
  },
];

export function DownloadModal({
  app,
  initialPlatform,
  user,
  onClose,
  onConfirmDownload,
  onLoginProvider,
}: DownloadModalProps) {
  const resolveDefaultPlatform = () => {
    if (!app) return 'Windows';
    if (initialPlatform && app.platforms.includes(initialPlatform)) {
      return initialPlatform;
    }
    return app.platforms[0];
  };

  const [selectedPlatform, setSelectedPlatform] = useState<Platform>(resolveDefaultPlatform);
  const [started, setStarted] = useState(false);
  const [isPreparingDownload, setIsPreparingDownload] = useState(false);
  const [loadingProvider, setLoadingProvider] = useState<AuthProvider | null>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    if (!app) return;
    setStarted(false);
    setIsPreparingDownload(false);
    setLoadingProvider(null);
    if (initialPlatform && app.platforms.includes(initialPlatform)) {
      setSelectedPlatform(initialPlatform);
    } else {
      setSelectedPlatform(app.platforms[0]);
    }
  }, [app, initialPlatform]);

  useEffect(() => {
    if (!app) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [app, onClose]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  if (!app) return null;

  const handleDownload = () => {
    if (!user || isPreparingDownload) return;
    setIsPreparingDownload(true);
    const id = window.setTimeout(() => {
      setIsPreparingDownload(false);
      setStarted(true);
      onConfirmDownload(app, selectedPlatform);
    }, 320);
    timersRef.current.push(id);
  };

  const handleProviderLogin = (providerId: AuthProvider) => {
    if (loadingProvider) return;
    setLoadingProvider(providerId);
    const id = window.setTimeout(() => {
      setLoadingProvider(null);
      onLoginProvider(providerId);
    }, 260);
    timersRef.current.push(id);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-modal-title"
      onClick={onClose}
    >
      <div
        className="no-scrollbar max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-xl border border-white/15 bg-[#121216] text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Banner */}
        <div className="relative h-36 w-full overflow-hidden border-b border-white/10">
          <img
            src={app.heroImage}
            alt={`${app.title} banner`}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#121216] via-[#121216]/60 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close download modal"
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-zinc-200 hover:bg-black hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="absolute bottom-3 left-5 right-5">
            <p className="text-[11px] font-semibold tracking-wider uppercase text-zinc-300">
              {app.developer} · {app.version}
            </p>
            <h2
              id="download-modal-title"
              className="font-display text-3xl font-extrabold uppercase tracking-tight text-white"
            >
              {app.title}
            </h2>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6">
          <p className="text-sm text-zinc-300 leading-relaxed">{app.tagline}</p>

          {/* Platform Download Options (always visible) */}
          <div className="mt-5">
            <p className="mb-2 text-xs font-semibold tracking-wider uppercase text-zinc-400">
              Select target platform
            </p>
            <div className="flex flex-wrap gap-2">
              {app.platforms.map((platform) => {
                const active = selectedPlatform === platform;
                return (
                  <button
                    key={platform}
                    type="button"
                    disabled={isPreparingDownload}
                    onClick={() => {
                      setSelectedPlatform(platform);
                      setStarted(false);
                    }}
                    className={`inline-flex items-center gap-2 rounded-md border px-3 py-2 text-xs font-semibold cursor-pointer disabled:opacity-60 ${
                      active
                        ? 'border-orange-500 bg-orange-500 text-zinc-950'
                        : 'border-white/15 bg-white/[0.04] text-zinc-200 hover:border-white/35'
                    }`}
                  >
                    <PlatformIcon platform={platform} className="h-3.5 w-3.5" />
                    <span>{platform}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Package Verification */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-black/40 px-4 py-3 text-xs text-zinc-300">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-orange-400" aria-hidden="true" />
              <span>Verified Clean Installer ({selectedPlatform})</span>
            </div>
            <span className="font-mono-tech text-zinc-200">{app.version}</span>
          </div>

          {/* Public Source Code Repository Access */}
          {app.isOpenSource && app.repoUrl && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-orange-500/25 bg-orange-500/[0.06] px-4 py-3 text-xs">
              <div className="flex items-center gap-2 text-zinc-200">
                <Code2 className="h-4 w-4 text-orange-400 shrink-0" aria-hidden="true" />
                <span>Public Source Code Available</span>
              </div>

              {user ? (
                <a
                  href={app.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-press inline-flex items-center gap-1.5 font-semibold text-orange-300 hover:text-orange-200 underline underline-offset-4"
                >
                  <span>Open Public Repo</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  className="inline-flex items-center gap-1.5 font-semibold text-zinc-500 cursor-not-allowed"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>Open Public Repo (Login required)</span>
                </button>
              )}
            </div>
          )}

          {/* Inline Social Login Gate when signed out */}
          {!user ? (
            <div className="mt-4 rounded-xl border border-orange-500/35 bg-black/50 p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-400">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Login to Download</span>
              </div>
              <p className="mt-1 text-xs text-zinc-300">
                Sign in with a social account to unlock the{' '}
                <strong className="text-white">{selectedPlatform}</strong> download
                {app.isOpenSource ? ' and public source repo' : ''}. You&apos;ll stay right here so
                the download button becomes clickable immediately.
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {LOGIN_PROVIDERS.map((provider) => {
                  const isLoading = loadingProvider === provider.id;
                  return (
                    <button
                      key={provider.id}
                      type="button"
                      disabled={loadingProvider !== null}
                      aria-busy={isLoading}
                      onClick={() => handleProviderLogin(provider.id)}
                      aria-label={`Continue with ${provider.label}`}
                      className={`flex h-9 items-center justify-center gap-2 rounded-md border px-3 text-xs font-semibold cursor-pointer disabled:opacity-65 disabled:cursor-wait ${provider.className}`}
                    >
                      {isLoading ? (
                        <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
                      ) : (
                        provider.icon
                      )}
                      <span>{isLoading ? 'Signing in...' : provider.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="mt-4 flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-black/35 px-3.5 py-2 text-xs text-zinc-300">
              <span>
                Signed in as <strong className="text-white">{user.name}</strong>
              </span>
              <span className="text-emerald-400 font-semibold">Downloads Unlocked</span>
            </div>
          )}

          {started && user && (
            <div className="mt-4 flex items-center gap-3 rounded-lg border border-orange-500/40 bg-orange-500/10 px-4 py-3 text-sm text-orange-100">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-orange-400" aria-hidden="true" />
              <div>
                <p className="font-semibold">
                  Download started for {app.title} ({selectedPlatform})
                </p>
                <p className="text-xs text-zinc-300">
                  Saved to {user.name}&apos;s downloads library.
                </p>
              </div>
            </div>
          )}

          {/* Footer Controls: Setup Tutorial + Download Button */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <a
              href={app.tutorialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-press inline-flex h-10 items-center gap-2 rounded-md border border-white/25 px-4 text-xs font-semibold text-white hover:border-orange-500 hover:bg-orange-500/15"
            >
              <YouTubeIcon className="h-4 w-4 text-orange-500" />
              <span>Setup Tutorial</span>
            </a>

            <button
              key={user ? 'unlocked-download' : 'locked-download'}
              type="button"
              disabled={!user || isPreparingDownload}
              aria-busy={isPreparingDownload}
              onClick={handleDownload}
              aria-disabled={!user || isPreparingDownload}
              className={`inline-flex h-10 items-center gap-2 rounded-md px-5 text-xs font-bold tracking-wider uppercase ${
                user
                  ? isPreparingDownload
                    ? 'bg-orange-400 text-zinc-950 cursor-wait opacity-85'
                    : 'bg-orange-500 text-zinc-950 hover:bg-orange-400 cursor-pointer'
                  : 'border border-white/15 bg-white/[0.06] text-zinc-500 cursor-not-allowed'
              }`}
            >
              {!user ? (
                <Lock className="h-4 w-4" aria-hidden="true" />
              ) : isPreparingDownload ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {!user
                  ? `Download for ${selectedPlatform}`
                  : isPreparingDownload
                    ? `Preparing ${selectedPlatform}...`
                    : started
                      ? 'Download Again'
                      : `Download for ${selectedPlatform}`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
