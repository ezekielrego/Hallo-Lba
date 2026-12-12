import React, { useEffect, useRef, useState } from 'react';
import { Loader2, LogOut, Mail, Trash2, X } from 'lucide-react';
import { AppItem, Platform, UserSession } from '../types/app';
import { BRAND_HANDLE } from '../data/apps';

export interface SavedDownloadRecord {
  appId: string;
  title: string;
  platform: Platform;
  version: string;
  downloadedAt: string;
}

interface PolicyModalProps {
  open: boolean;
  onClose: () => void;
  user: UserSession | null;
  onSignOut: () => void;
  onOpenAuth: () => void;
  onOpenWelcomeEmail: () => void;
  savedDownloads: SavedDownloadRecord[];
  onClearDownloads: () => void;
  notifiedAppIds: string[];
  allApps: AppItem[];
  onSelectAppFromLibrary: (app: AppItem) => void;
}

export function PolicyModal({
  open,
  onClose,
  user,
  onSignOut,
  onOpenAuth,
  onOpenWelcomeEmail,
  savedDownloads,
  onClearDownloads,
  notifiedAppIds,
  allApps,
  onSelectAppFromLibrary,
}: PolicyModalProps) {
  const [signingOut, setSigningOut] = useState(false);
  const [clearing, setClearing] = useState(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    if (!open) {
      setSigningOut(false);
      setClearing(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  if (!open) return null;

  const handleSignOutClick = () => {
    if (signingOut) return;
    setSigningOut(true);
    const id = window.setTimeout(() => {
      setSigningOut(false);
      onSignOut();
    }, 220);
    timersRef.current.push(id);
  };

  const handleClearClick = () => {
    if (clearing) return;
    setClearing(true);
    const id = window.setTimeout(() => {
      setClearing(false);
      onClearDownloads();
    }, 220);
    timersRef.current.push(id);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${BRAND_HANDLE} Account and Downloads`}
      onClick={onClose}
    >
      <div
        className="flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-white/15 bg-[#121216] text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <h2 className="text-base font-bold text-white">Account &amp; Saved Downloads</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account dialog"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="no-scrollbar overflow-y-auto p-6 text-sm leading-relaxed text-zinc-300 space-y-6">
          {/* User Session Summary */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-black/40 p-4">
            {user ? (
              <>
                <div>
                  <p className="text-base font-bold text-white">{user.name}</p>
                  <p className="text-xs text-zinc-400">
                    {user.email} · Signed in with{' '}
                    <span className="capitalize text-orange-400">{user.provider}</span>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onOpenWelcomeEmail}
                    className="inline-flex items-center gap-1.5 rounded-md border border-orange-500/40 bg-orange-500/10 px-3 py-1.5 text-xs font-semibold text-orange-300 hover:bg-orange-500/20 cursor-pointer"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Welcome Email</span>
                  </button>
                  <button
                    type="button"
                    disabled={signingOut}
                    aria-busy={signingOut}
                    onClick={handleSignOutClick}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-3 py-1.5 text-xs font-semibold text-zinc-300 hover:border-white/40 hover:text-white cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                  >
                    {signingOut ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{signingOut ? 'Signing out...' : 'Sign out'}</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div>
                  <p className="font-semibold text-white">Sign in to sync your builds</p>
                  <p className="text-xs text-zinc-400">
                    Use Google, GitHub, Facebook, or Apple—no passwords needed.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAuth();
                  }}
                  className="rounded-md bg-orange-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-orange-400 cursor-pointer"
                >
                  Sign in
                </button>
              </>
            )}
          </div>

          {/* Saved Downloads */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Saved Downloads</h3>
              {savedDownloads.length > 0 && (
                <button
                  type="button"
                  disabled={clearing}
                  aria-busy={clearing}
                  onClick={handleClearClick}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-orange-400 cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                >
                  {clearing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{clearing ? 'Clearing...' : 'Clear history'}</span>
                </button>
              )}
            </div>

            {savedDownloads.length === 0 ? (
              <p className="rounded-lg border border-white/10 bg-white/[0.02] p-5 text-center text-zinc-400">
                No downloads recorded yet. Sign in and select any unlocked app to download.
              </p>
            ) : (
              <ul className="divide-y divide-white/10 rounded-lg border border-white/10 bg-black/30">
                {savedDownloads.map((item, idx) => {
                  const matched = allApps.find((a) => a.id === item.appId);
                  return (
                    <li
                      key={`${item.appId}-${item.platform}-${idx}`}
                      className="flex items-center justify-between gap-4 px-4 py-3"
                    >
                      <div>
                        <p className="font-semibold text-white">{item.title}</p>
                        <p className="text-xs text-zinc-400">
                          {item.platform} · {item.version} · {item.downloadedAt}
                        </p>
                      </div>
                      {matched && !matched.isLocked && (
                        <button
                          type="button"
                          onClick={() => {
                            onSelectAppFromLibrary(matched);
                            onClose();
                          }}
                          className="rounded border border-white/20 px-3 py-1 text-xs font-semibold text-white hover:border-orange-500 hover:bg-orange-500 hover:text-zinc-950 transition-colors cursor-pointer"
                        >
                          View in Hero
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Unlock Notifications */}
          <div>
            <h3 className="mb-3 text-base font-bold text-white">
              Unlock Notifications ({notifiedAppIds.length})
            </h3>
            {notifiedAppIds.length === 0 ? (
              <p className="text-xs text-zinc-400">
                You have not subscribed to any locked drops yet.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {notifiedAppIds.map((id) => {
                  const app = allApps.find((a) => a.id === id);
                  if (!app) return null;
                  return (
                    <span
                      key={id}
                      className="rounded-md border border-orange-500/50 bg-transparent px-3 py-1.5 text-xs font-semibold text-orange-300"
                    >
                      {app.title} ({app.unlockLabel ?? 'Locked'})
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
