import React, { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';

interface CookieBannerProps {
  visible: boolean;
  onAcceptAll: () => void;
  onEssentialOnly: () => void;
  onOpenCookiePolicy: () => void;
}

export function CookieBanner({
  visible,
  onAcceptAll,
  onEssentialOnly,
  onOpenCookiePolicy,
}: CookieBannerProps) {
  const [savingChoice, setSavingChoice] = useState<'all' | 'essential' | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  if (!visible) return null;

  const handleChoose = (choice: 'all' | 'essential') => {
    if (savingChoice) return;
    setSavingChoice(choice);
    timerRef.current = window.setTimeout(() => {
      setSavingChoice(null);
      if (choice === 'all') {
        onAcceptAll();
      } else {
        onEssentialOnly();
      }
    }, 180);
  };

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="fixed bottom-3 left-3 right-3 z-40 mx-auto max-w-4xl rounded-xl border border-white/15 bg-[#121216]/95 px-4 py-3 shadow-2xl backdrop-blur-md"
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-relaxed text-zinc-300">
          We use essential browser storage and AdSense cookies to keep techinnlabs APP LAB free.{' '}
          <a
            href="/cookie-policy"
            onClick={(e) => {
              e.preventDefault();
              onOpenCookiePolicy();
            }}
            className="font-semibold text-orange-400 underline underline-offset-4 hover:text-orange-300"
          >
            Cookie Policy
          </a>
        </p>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={savingChoice !== null}
            aria-busy={savingChoice === 'essential'}
            onClick={() => handleChoose('essential')}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/20 px-3 text-[11px] font-semibold text-zinc-200 hover:border-white/40 hover:text-white cursor-pointer disabled:opacity-65 disabled:cursor-wait"
          >
            {savingChoice === 'essential' && (
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
            )}
            <span>{savingChoice === 'essential' ? 'Saving...' : 'Essential Only'}</span>
          </button>
          <button
            type="button"
            disabled={savingChoice !== null}
            aria-busy={savingChoice === 'all'}
            onClick={() => handleChoose('all')}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-orange-500 px-3.5 text-[11px] font-bold text-zinc-950 hover:bg-orange-400 cursor-pointer disabled:opacity-75 disabled:cursor-wait"
          >
            {savingChoice === 'all' && (
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
            )}
            <span>{savingChoice === 'all' ? 'Saving...' : 'Accept All'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
