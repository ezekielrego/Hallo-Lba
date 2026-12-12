import React, { useEffect, useRef, useState } from 'react';
import { BellOff, CheckCircle2, Loader2, Mail, X } from 'lucide-react';
import { UserSession } from '../types/app';
import {
  BRAND_LOGO_URL,
  COMPANY_ADDRESS,
  COMPANY_NAME,
  SOCIAL_LINKS,
  SUPPORT_EMAIL,
} from '../data/apps';
import { createWelcomeEmailPayload } from '../utils/storefront';
import {
  DiscordIcon,
  InstagramIcon,
  TikTokIcon,
  XSocialIcon,
  YouTubeIcon,
} from './PlatformIcons';

interface WelcomeEmailModalProps {
  open: boolean;
  user: UserSession | null;
  onClose: () => void;
  onToggleEmailSubscription: (subscribed: boolean) => void;
}

export function WelcomeEmailModal({
  open,
  user,
  onClose,
  onToggleEmailSubscription,
}: WelcomeEmailModalProps) {
  const [updatingSub, setUpdatingSub] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) {
      setUpdatingSub(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  if (!open || !user) return null;

  const email = createWelcomeEmailPayload(user, COMPANY_NAME);

  const handleToggleSub = () => {
    if (updatingSub) return;
    setUpdatingSub(true);
    timerRef.current = window.setTimeout(() => {
      setUpdatingSub(false);
      onToggleEmailSubscription(!user.emailSubscribed);
    }, 220);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-email-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-white/15 bg-[#121216] text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Meta Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-black/40 px-5 py-3">
          <div className="flex items-center gap-2 text-xs text-zinc-300">
            <Mail className="h-4 w-4 text-orange-400" aria-hidden="true" />
            <span id="welcome-email-title" className="font-semibold text-white">
              Welcome Email Preview (Backend Launch Placeholder)
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close welcome email preview"
            className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Rendered Email Card */}
        <div className="no-scrollbar overflow-y-auto p-5 sm:p-6">
          <div className="mb-3 rounded-lg border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs text-zinc-400 space-y-1">
            <p>
              <strong className="text-zinc-200">To:</strong> {email.to}
            </p>
            <p>
              <strong className="text-zinc-200">Subject:</strong> {email.subject}
            </p>
          </div>

          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0b0b0e] p-6">
            {/* Brand Header inside Email */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <img
                  src={BRAND_LOGO_URL}
                  alt={`${COMPANY_NAME} logo`}
                  className="h-8 w-auto rounded object-contain"
                />
                <div>
                  <p className="font-display text-lg font-extrabold tracking-wide text-orange-500 leading-none">
                    techinnlabs · APP LAB
                  </p>
                  <p className="text-[11px] text-zinc-400">{COMPANY_NAME}</p>
                </div>
              </div>
              <span className="text-[11px] font-medium text-zinc-500">Community Welcome</span>
            </div>

            {/* Welcome Body */}
            <div className="mt-5 space-y-3 text-sm leading-relaxed text-zinc-200">
              <p className="font-semibold text-white">{email.greeting}</p>
              <p>{email.body}</p>
              <p className="text-zinc-400">
                Your account is active via{' '}
                <span className="capitalize text-orange-400 font-medium">{user.provider}</span>.
                You can now download verified builds, inspect open-source repositories, and turn on
                unlock alerts for upcoming projects.
              </p>
            </div>

            {/* Follow Buttons for Updates */}
            <div className="mt-6 rounded-lg border border-white/10 bg-white/[0.03] p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Follow Us for Updates & Tutorials
              </p>
              <div className="flex flex-wrap gap-2">
                <a
                  href={SOCIAL_LINKS.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md bg-orange-500 px-3 py-1.5 text-xs font-bold text-zinc-950 hover:bg-orange-400"
                >
                  <YouTubeIcon className="h-3.5 w-3.5" />
                  <span>YouTube</span>
                </a>
                <a
                  href={SOCIAL_LINKS.discord}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-black/50 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-orange-400"
                >
                  <DiscordIcon className="h-3.5 w-3.5 text-orange-400" />
                  <span>Discord</span>
                </a>
                <a
                  href={SOCIAL_LINKS.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-black/50 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-orange-400"
                >
                  <XSocialIcon className="h-3.5 w-3.5 text-orange-400" />
                  <span>X</span>
                </a>
                <a
                  href={SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-black/50 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-orange-400"
                >
                  <InstagramIcon className="h-3.5 w-3.5 text-orange-400" />
                  <span>Instagram</span>
                </a>
                <a
                  href={SOCIAL_LINKS.tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-black/50 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-orange-400"
                >
                  <TikTokIcon className="h-3.5 w-3.5 text-orange-400" />
                  <span>TikTok</span>
                </a>
              </div>
            </div>

            {/* Unsubscribe & Anti-Spam Footer */}
            <div className="mt-6 border-t border-white/10 pt-4 text-[11px] text-zinc-400 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  {user.emailSubscribed ? (
                    <span className="inline-flex items-center gap-1 text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Subscribed to community release alerts</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-zinc-400">
                      <BellOff className="h-3.5 w-3.5" />
                      <span>Unsubscribed from marketing & update emails</span>
                    </span>
                  )}
                </span>

                <button
                  type="button"
                  disabled={updatingSub}
                  aria-busy={updatingSub}
                  onClick={handleToggleSub}
                  className="inline-flex items-center gap-1.5 font-semibold text-orange-400 underline underline-offset-4 hover:text-orange-300 cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                >
                  {updatingSub && <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />}
                  <span>
                    {updatingSub
                      ? 'Updating...'
                      : user.emailSubscribed
                        ? 'Unsubscribe from emails'
                        : 'Re-subscribe'}
                  </span>
                </button>
              </div>

              <p className="text-zinc-500">
                Sent by {COMPANY_NAME} · {COMPANY_ADDRESS} · Questions? {SUPPORT_EMAIL}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
