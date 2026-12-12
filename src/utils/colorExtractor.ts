import { extractDominantColorFromPixels } from './storefront';

const colorCache = new Map<string, string>();

/**
 * Extracts a vivid dominant color from a same-origin image URL using an offscreen
 * 24x24 canvas. Falls back cleanly to `fallbackHex` if anything fails.
 */
export async function sampleDominantColor(
  imageUrl: string,
  fallbackHex: string
): Promise<string> {
  if (colorCache.has(imageUrl)) {
    return colorCache.get(imageUrl)!;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';

    const finish = (hex: string) => {
      colorCache.set(imageUrl, hex);
      resolve(hex);
    };

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const size = 24;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          finish(fallbackHex);
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);
        const imageData = ctx.getImageData(0, 0, size, size);
        const extracted = extractDominantColorFromPixels(imageData.data, fallbackHex);
        finish(extracted);
      } catch {
        finish(fallbackHex);
      }
    };

    img.onerror = () => finish(fallbackHex);
    img.src = imageUrl;
  });
}
