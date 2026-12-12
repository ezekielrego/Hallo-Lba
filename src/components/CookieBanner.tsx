import React from 'react';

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
  if (!visible) return null;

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
            onClick={onEssentialOnly}
            className="h-8 rounded-md border border-white/20 px-3 text-[11px] font-semibold text-zinc-200 hover:border-white/40 hover:text-white cursor-pointer"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={onAcceptAll}
            className="h-8 rounded-md bg-orange-500 px-3.5 text-[11px] font-bold text-zinc-950 hover:bg-orange-400 cursor-pointer"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
