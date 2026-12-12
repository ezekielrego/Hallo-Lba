export type AdSourceType = 'adsense' | 'meta-ad' | 'creator' | 'ours';

export interface CreatorAdEntry {
  id: string;
  creatorName: string;
  headline: string;
  description?: string;
  ctaLabel: string;
  targetUrl: string;
  slotIds?: string[];
  active: boolean;
}

export interface HouseAdEntry {
  id: string;
  headline: string;
  description?: string;
  ctaLabel: string;
  targetUrl: string;
  slotIds?: string[];
  active: boolean;
}

export interface MetaAdPlacement {
  placementId: string;
  title?: string;
  description?: string;
  ctaLabel?: string;
  targetUrl?: string;
  label?: string;
}

export interface AdRuntimeConfig {
  metaPixelId?: string;
  metaDomainVerification?: string;
  adsenseClient?: string;
  adsenseSlots?: Record<string, string>;
  metaAdPlacements?: Record<string, MetaAdPlacement | string>;
  creatorAds?: CreatorAdEntry[];
  ourAds?: HouseAdEntry[];
}

export type ResolvedAdUnit =
  | {
      type: 'creator';
      label: string;
      entry: CreatorAdEntry;
    }
  | {
      type: 'ours';
      label: string;
      entry: HouseAdEntry;
    }
  | {
      type: 'meta-ad';
      label: string;
      placement: MetaAdPlacement;
    }
  | {
      type: 'adsense';
      label: string;
      clientId: string;
      adSlot: string;
    };

/**
 * Add active creator sponsor banners here when you have creator campaigns to display.
 * Keep empty ([]) when none are running so no empty containers are rendered.
 */
export const CREATOR_ADS: CreatorAdEntry[] = [];

/**
 * Add active first-party ("ours") promos here when you want to feature internal campaigns.
 * Keep empty ([]) when none are running so no empty containers are rendered.
 */
export const OUR_ADS: HouseAdEntry[] = [];

declare global {
  interface Window {
    __APPLAB_ADS__?: AdRuntimeConfig;
  }
}

export function isValidMetaPixelId(value?: string): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  if (!/^\d{8,22}$/.test(trimmed)) return false;
  return !/^0+$/.test(trimmed);
}

export function isValidAdSenseClient(value?: string): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  if (!/^ca-pub-\d{10,20}$/.test(trimmed)) return false;
  return trimmed !== 'ca-pub-0000000000000000' && !/^ca-pub-0+$/.test(trimmed);
}

export function isValidAdSlotCode(value?: string): value is string {
  if (!value) return false;
  const trimmed = value.trim();
  return trimmed.length >= 4 && !/^0+$/.test(trimmed);
}

function readViteEnv(key: string): string {
  try {
    const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
    return env?.[key]?.trim() ?? '';
  } catch {
    return '';
  }
}

export function getAdRuntimeConfig(): AdRuntimeConfig {
  const runtimeOverride =
    typeof window !== 'undefined' && window.__APPLAB_ADS__ ? window.__APPLAB_ADS__ : {};

  const envMetaPixelId = readViteEnv('VITE_META_PIXEL_ID');
  const envMetaDomainVerification = readViteEnv('VITE_META_DOMAIN_VERIFICATION');
  const envAdSenseClient = readViteEnv('VITE_ADSENSE_CLIENT');
  const envAdSenseHome = readViteEnv('VITE_ADSENSE_SLOT_HOME');
  const envAdSenseDetails = readViteEnv('VITE_ADSENSE_SLOT_DETAILS');
  const envMetaHome = readViteEnv('VITE_META_AD_PLACEMENT_HOME');
  const envMetaDetails = readViteEnv('VITE_META_AD_PLACEMENT_DETAILS');

  return {
    metaPixelId: runtimeOverride.metaPixelId ?? envMetaPixelId,
    metaDomainVerification: runtimeOverride.metaDomainVerification ?? envMetaDomainVerification,
    adsenseClient: runtimeOverride.adsenseClient ?? envAdSenseClient,
    adsenseSlots: {
      ...(envAdSenseHome ? { 'applab-mid-leaderboard': envAdSenseHome } : {}),
      ...(envAdSenseDetails ? { 'applab-details-mid': envAdSenseDetails } : {}),
      ...(runtimeOverride.adsenseSlots ?? {}),
    },
    metaAdPlacements: {
      ...(envMetaHome ? { 'applab-mid-leaderboard': envMetaHome } : {}),
      ...(envMetaDetails ? { 'applab-details-mid': envMetaDetails } : {}),
      ...(runtimeOverride.metaAdPlacements ?? {}),
    },
    creatorAds: runtimeOverride.creatorAds ?? CREATOR_ADS,
    ourAds: runtimeOverride.ourAds ?? OUR_ADS,
  };
}

function matchesSlot(slotIds: string[] | undefined, targetSlotId: string): boolean {
  if (!slotIds || slotIds.length === 0) return true;
  return slotIds.includes(targetSlotId);
}

/**
 * Resolves the active ad/sponsor payload for a given slot ID.
 * Returns `null` when no active creator sponsor, first-party house ad, Meta Ad placement,
 * or AdSense unit is configured — ensuring zero empty containers are rendered.
 */
export function resolveAdSlotContent(
  slotId: string,
  config: AdRuntimeConfig = getAdRuntimeConfig()
): ResolvedAdUnit | null {
  const creator = (config.creatorAds ?? []).find(
    (item) =>
      item.active &&
      item.headline.trim().length > 0 &&
      item.targetUrl.trim().length > 0 &&
      matchesSlot(item.slotIds, slotId)
  );
  if (creator) {
    return {
      type: 'creator',
      label: `Sponsored · ${creator.creatorName}`,
      entry: creator,
    };
  }

  const ours = (config.ourAds ?? []).find(
    (item) =>
      item.active &&
      item.headline.trim().length > 0 &&
      item.targetUrl.trim().length > 0 &&
      matchesSlot(item.slotIds, slotId)
  );
  if (ours) {
    return {
      type: 'ours',
      label: 'Featured · techinnlabs',
      entry: ours,
    };
  }

  const rawMetaPlacement = config.metaAdPlacements?.[slotId];
  if (rawMetaPlacement) {
    const placement: MetaAdPlacement =
      typeof rawMetaPlacement === 'string'
        ? { placementId: rawMetaPlacement }
        : rawMetaPlacement;
    if (isValidAdSlotCode(placement.placementId)) {
      return {
        type: 'meta-ad',
        label: placement.label?.trim() || 'Sponsored · Meta Ads',
        placement,
      };
    }
  }

  const adSenseSlot = config.adsenseSlots?.[slotId];
  if (isValidAdSenseClient(config.adsenseClient) && isValidAdSlotCode(adSenseSlot)) {
    return {
      type: 'adsense',
      label: 'Advertisement',
      clientId: config.adsenseClient.trim(),
      adSlot: adSenseSlot.trim(),
    };
  }

  return null;
}
