import { getAdRuntimeConfig, isValidAdSenseClient, isValidMetaPixelId } from '../config/ads';

type FbqFn = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[][];
  push?: (...args: unknown[]) => void;
  loaded?: boolean;
  version?: string;
};

declare global {
  interface Window {
    fbq?: FbqFn;
    _fbq?: FbqFn;
    adsbygoogle?: Record<string, unknown>[];
  }
}

let initializedPixelId = '';
let loadedAdSenseClient = '';

/**
 * Syncs Meta Pixel & optional Meta domain verification meta tag cleanly.
 * Never loads external Meta scripts if VITE_META_PIXEL_ID is unset or user chose essential-only cookies.
 */
export function syncMetaPixel(consentAllowed: boolean): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const { metaPixelId, metaDomainVerification } = getAdRuntimeConfig();

  if (metaDomainVerification) {
    let metaEl = document.querySelector<HTMLMetaElement>('meta[name="facebook-domain-verification"]');
    if (!metaEl) {
      metaEl = document.createElement('meta');
      metaEl.name = 'facebook-domain-verification';
      document.head.appendChild(metaEl);
    }
    metaEl.content = metaDomainVerification;
  }

  if (!consentAllowed || !isValidMetaPixelId(metaPixelId)) {
    return;
  }

  if (initializedPixelId === metaPixelId && window.fbq) {
    return;
  }

  if (!window.fbq) {
    const fbqStub: FbqFn = function (...args: unknown[]) {
      if (fbqStub.callMethod) {
        fbqStub.callMethod(...args);
      } else {
        fbqStub.queue?.push(args);
      }
    };
    fbqStub.push = fbqStub;
    fbqStub.loaded = true;
    fbqStub.version = '2.0';
    fbqStub.queue = [];
    window.fbq = fbqStub;
    if (!window._fbq) window._fbq = fbqStub;

    if (!document.querySelector('script[data-meta-pixel="true"]')) {
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://connect.facebook.net/en_US/fbevents.js';
      script.dataset.metaPixel = 'true';
      document.head.appendChild(script);
    }
  }

  window.fbq('init', metaPixelId);
  window.fbq('track', 'PageView');
  initializedPixelId = metaPixelId;
}

export function trackMetaEvent(
  eventName: 'PageView' | 'ViewContent' | 'CompleteRegistration' | 'Lead' | 'Search',
  params?: Record<string, unknown>
): void {
  if (typeof window === 'undefined' || !window.fbq || !initializedPixelId) return;
  if (params) {
    window.fbq('track', eventName, params);
  } else {
    window.fbq('track', eventName);
  }
}

/**
 * Loads Google AdSense asynchronously only when a valid client ID is configured.
 */
export function ensureAdSenseScript(clientId: string, personalizedAds: boolean): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (!isValidAdSenseClient(clientId)) return;

  const win = window as unknown as {
    adsbygoogle?: Record<string, unknown>[] & { requestNonPersonalizedAds?: number };
  };
  win.adsbygoogle = win.adsbygoogle || [];
  win.adsbygoogle.requestNonPersonalizedAds = personalizedAds ? 0 : 1;

  if (loadedAdSenseClient === clientId) return;
  if (document.querySelector('script[data-adsense-script="true"]')) {
    loadedAdSenseClient = clientId;
    return;
  }

  const script = document.createElement('script');
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
  script.dataset.adsenseScript = 'true';
  document.head.appendChild(script);
  loadedAdSenseClient = clientId;
}
