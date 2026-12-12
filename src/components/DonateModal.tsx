import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Heart, Loader2, X } from 'lucide-react';
import { BRAND_LOGO_URL, COMPANY_NAME } from '../data/apps';

interface DonateModalProps {
  open: boolean;
  onClose: () => void;
}

const PRESET_AMOUNTS = [1, 5, 10, 25];

export function DonateModal({ open, onClose }: DonateModalProps) {
  const [amount, setAmount] = useState<number>(5);
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pledged, setPledged] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;
    setPledged(false);
    setIsSubmitting(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, isSubmitting]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  if (!open) return null;

  const handleSupport = () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    timerRef.current = window.setTimeout(() => {
      setIsSubmitting(false);
      setPledged(true);
    }, 320);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="donate-modal-title"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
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
              <h2 id="donate-modal-title" className="text-lg font-bold text-white">
                Support {COMPANY_NAME} APP LAB
              </h2>
              <p className="text-xs text-orange-400 font-medium">
                A dollar goes a long way
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Close donate dialog"
            className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer disabled:opacity-40"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-sm text-zinc-300 leading-relaxed">
          Your contribution helps keep cross-platform builds free, funds open-source tooling, and
          supports weekly tutorial videos.
        </p>

        <div className="mt-5 grid grid-cols-4 gap-2">
          {PRESET_AMOUNTS.map((val) => {
            const active = amount === val;
            return (
              <button
                key={val}
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setAmount(val);
                  setPledged(false);
                }}
                className={`h-10 rounded-lg border font-mono-tech text-sm font-bold cursor-pointer disabled:opacity-60 ${
                  active
                    ? 'border-orange-500 bg-orange-500 text-zinc-950'
                    : 'border-white/15 bg-white/[0.04] text-zinc-200 hover:border-orange-400/60'
                }`}
              >
                ${val}
              </button>
            );
          })}
        </div>

        <div className="mt-4">
          <label htmlFor="donate-note" className="mb-1.5 block text-xs font-medium text-zinc-400">
            Optional note for the team
          </label>
          <input
            id="donate-note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Keep building awesome VR & open-source tools!"
            className="h-9 w-full rounded-lg border border-white/15 bg-black/40 px-3 text-sm text-white placeholder:text-zinc-500 focus:border-orange-500 focus:outline-none"
          />
        </div>

        {pledged ? (
          <div className="mt-5 flex items-center gap-3 rounded-lg border border-orange-500/40 bg-orange-500/10 p-3.5 text-xs text-orange-200">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-orange-400" />
            <div>
              <p className="font-semibold text-white">Thank you for your ${amount} pledge!</p>
              <p className="text-zinc-300">
                Payment checkout hook ready for production Stripe / PayPal launch integration.
              </p>
            </div>
          </div>
        ) : null}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            className="h-10 rounded-lg border border-white/15 px-4 text-xs font-semibold text-zinc-300 hover:text-white cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            onClick={handleSupport}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-orange-500 px-5 text-xs font-bold tracking-wider uppercase text-zinc-950 hover:bg-orange-400 cursor-pointer disabled:opacity-75 disabled:cursor-wait"
          >
            {isSubmitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Heart className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isSubmitting ? `Processing $${amount}...` : `Support with $${amount}`}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
