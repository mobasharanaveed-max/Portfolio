import { useEffect, useState } from 'react';

const decodedImages = new Set<string>();
const inFlightLoads = new Map<string, Promise<void>>();
// Keep decoded Image objects referenced so the browser retains their bitmaps across layout switches.
const retainedImages = new Map<string, HTMLImageElement>();

export function isImageDecoded(src: string): boolean {
  return decodedImages.has(src);
}

export function preloadStageImage(src: string): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.resolve();
  }
  if (decodedImages.has(src)) {
    return Promise.resolve();
  }
  const existing = inFlightLoads.get(src);
  if (existing) {
    return existing;
  }

  const promise = new Promise<void>((resolve) => {
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.decoding = 'async';

    const markReady = () => {
      decodedImages.add(src);
      retainedImages.set(src, img);
      inFlightLoads.delete(src);
      resolve();
    };

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(markReady, markReady);
      } else {
        markReady();
      }
    };

    img.onerror = () => {
      inFlightLoads.delete(src);
      resolve();
    };

    img.src = src;

    if (img.complete && img.naturalWidth > 0) {
      if (typeof img.decode === 'function') {
        img.decode().then(markReady, markReady);
      } else {
        markReady();
      }
    }
  });

  inFlightLoads.set(src, promise);
  return promise;
}

export function preloadStageImages(sources: readonly string[]): void {
  sources.forEach((src) => {
    void preloadStageImage(src);
  });
}

export function useStageImageReady(src: string): boolean {
  const [readySrc, setReadySrc] = useState<string | null>(() =>
    decodedImages.has(src) ? src : null,
  );

  useEffect(() => {
    if (decodedImages.has(src)) {
      setReadySrc(src);
      return;
    }

    let cancelled = false;
    void preloadStageImage(src).then(() => {
      if (!cancelled) {
        setReadySrc(src);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [src]);

  return readySrc === src || decodedImages.has(src);
}
