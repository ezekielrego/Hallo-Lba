import React, { useEffect } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import { AuthProvider } from '../types/app';
import { BRAND_LOGO_URL, COMPANY_NAME } from '../data/apps';
import {
  AppleIcon,
  FacebookIcon,
  GitHubIcon,
  GoogleIcon,
} from './PlatformIcons';

export type AuthReason = 'download' | 'repo' | 'notify' | 'signin';

interface AuthModalProps {
  open: boolean;
  reason: AuthReason;
  appTitle?: string;
  onClose: () => void;
  onSelectProvider: (provider: AuthProvider) => void;
}

const PROVIDERS: {
  id: AuthProvider;
  label: string;
  className: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'google',
    label: 'Continue with Google',
    className:
      'bg-white text-zinc-950 hover:bg-zinc-100 border-white',
    icon: <GoogleIcon className="h-4 w-4 shrink-0" />,
  },
  {
    id: 'github',
    label: 'Continue with GitHub',
    className:
      'bg-[#1b1f23] text-white hover:bg-[#24292e] border-white/15',
    icon: <GitHubIcon className="h-4 w-4 shrink-0" />,
  },
  {
    id: 'facebook',
    label: 'Continue with Facebook',
    className:
      'bg-[#1877F2] text-white hover:bg-[#166fe5] border-[#1877F2]',
    icon: <FacebookIcon className="h-4 w-4 shrink-0" />,
  },
  {
    id: 'apple',
    label: 'Continue with Apple',
    className:
      'bg-black text-white hover:bg-zinc-900 border-white/25',
    icon: <AppleIcon className="h-4 w-4 shrink-0" />,
  },
];

function getHeadingCopy(reason: AuthReason, appTitle?: string) {
  switch (reason) {
    case 'download':
      return {
        title: 'Login to Download',
        subtitle: appTitle
          ? `Sign in with a social provider to download ${appTitle} and track your verified builds.`
          : 'Sign in with a social provider to unlock instant app downloads.',
      };
    case 'repo':
      return {
        title: 'Login to Open Public Repo',
        subtitle: appTitle
          ? `Sign in to open the public source code repository for ${appTitle}.`
          : 'Sign in with a social provider to open the public source repository.',
      };
    case 'notify':
      return {
        title: 'Login to Get Unlock Alerts',
        subtitle: appTitle
          ? `Sign in so we can notify you as soon as ${appTitle} unlocks.`
          : 'Sign in to receive unlock notifications when locked drops go live.',
      };
    default:
      return {
        title: `Sign in to ${COMPANY_NAME} APP LAB`,
        subtitle:
          'One-tap social sign-in—no passwords or manual forms required.',
      };
  }
}

export function AuthModal({
  open,
  reason,
  appTitle,
  onClose,
  onSelectProvider,
}: AuthModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const { title, subtitle } = getHeadingCopy(reason, appTitle);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-xl border border-white/15 bg-[#121216] p-6 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={BRAND_LOGO_URL}
              alt={`${COMPANY_NAME} logo`}
              className="h-9 w-auto rounded-md object-contain"
            />
            <div>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-orange-400">
                <Lock className="h-3 w-3" aria-hidden="true" />
                <span>Social Access Only</span>
              </div>
              <h2 id="auth-modal-title" className="text-lg font-bold text-white">
                {title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close login dialog"
            className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-zinc-300">{subtitle}</p>

        {/* Social-Only OAuth Buttons (No Email / Password forms) */}
        <div className="mt-5 space-y-2.5">
          {PROVIDERS.map((provider) => (
            <button
              key={provider.id}
              type="button"
              onClick={() => onSelectProvider(provider.id)}
              className={`flex h-11 w-full items-center justify-center gap-3 rounded-lg border px-4 text-sm font-semibold transition-transform duration-150 active:scale-[0.99] cursor-pointer ${provider.className}`}
            >
              {provider.icon}
              <span>{provider.label}</span>
            </button>
          ))}
        </div>

        <div className="mt-5 flex items-start gap-2 rounded-lg border border-white/10 bg-black/40 p-3 text-xs text-zinc-400">
          <ShieldCheck className="h-4 w-4 shrink-0 text-orange-400 mt-0.5" aria-hidden="true" />
          <span>
            Passwordless social authentication only. New members receive a welcome email with update
            preferences and instant one-click unsubscribe.
          </span>
        </div>
      </div>
    </div>
  );
}
