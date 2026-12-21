import { FUNNEL_CONFIG } from '../config/funnel';

const ATTRIBUTION_STORAGE_KEY = 'aigrowth_attribution_params_v1';
const TRACKED_PARAMS = ['__oppref', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'] as const;

type FbqFn = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[];
  loaded?: boolean;
  version?: string;
  push?: FbqFn;
};

type OaiqFn = ((command: string, ...args: unknown[]) => void) & {
  queue?: unknown[];
};

declare global {
  interface Window {
    fbq?: FbqFn;
    _fbq?: FbqFn;
    oaiq?: OaiqFn;
  }
}

function isSafeHttpOrRelativeUrl(rawUrl: string): boolean {
  if (rawUrl.startsWith('/')) {
    return !rawUrl.startsWith('//');
  }
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function captureAttributionParams(): Record<string, string> {
  if (typeof window === 'undefined') return {};

  let stored: Record<string, string> = {};
  try {
    const raw = window.sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        stored = parsed as Record<string, string>;
      }
    }
  } catch {
    stored = {};
  }

  const searchParams = new URLSearchParams(window.location.search);
  let updated = false;

  for (const key of TRACKED_PARAMS) {
    const val = searchParams.get(key);
    if (val && val.trim().length > 0 && val.length <= 256) {
      stored[key] = val.trim();
      updated = true;
    }
  }

  if (updated) {
    try {
      window.sessionStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(stored));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }

  return stored;
}

export function getStoredOppref(): string | null {
  const params = captureAttributionParams();
  return params.__oppref ?? null;
}

export function appendAttributionParams(targetUrl: string): string {
  if (!isSafeHttpOrRelativeUrl(targetUrl)) {
    return '#';
  }
  const params = captureAttributionParams();
  const entries = Object.entries(params);
  if (entries.length === 0) return targetUrl;

  try {
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://example.gr';
    const url = new URL(targetUrl, base);
    for (const [k, v] of entries) {
      if (!url.searchParams.has(k)) {
        url.searchParams.set(k, v);
      }
    }
    return targetUrl.startsWith('/') ? `${url.pathname}${url.search}${url.hash}` : url.toString();
  } catch {
    return targetUrl;
  }
}

export function initTrackingPixels(): void {
  if (typeof window === 'undefined') return;
  captureAttributionParams();

  // 1. Meta Pixel initialization (only if real ID is configured)
  const metaId = FUNNEL_CONFIG.META_PIXEL_ID.trim();
  if (metaId && /^\d{6,20}$/.test(metaId) && !window.fbq) {
    const n: FbqFn = function (...args: unknown[]) {
      if (n.callMethod) {
        n.callMethod(...args);
      } else {
        n.queue?.push(args);
      }
    };
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [];
    window.fbq = n;
    if (!window._fbq) window._fbq = n;

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(script);

    window.fbq('init', metaId);
    window.fbq('track', 'PageView');
  }

  // 2. OpenAI Pixel ('oaiq') initialization (preserving __oppref)
  const oaiId = FUNNEL_CONFIG.OPENAI_PIXEL_ID.trim();
  if (oaiId && !window.oaiq) {
    const oaiq: OaiqFn = function (...args: unknown[]) {
      oaiq.queue?.push(args);
    };
    oaiq.queue = [];
    window.oaiq = oaiq;
    window.oaiq('init', oaiId, {
      oppref: getStoredOppref(),
    });
    window.oaiq('track', 'PageView');
  }
}

export function trackLeadConversion(details: { category: string; score: number }): void {
  if (typeof window === 'undefined') return;
  const oppref = getStoredOppref();

  if (window.fbq) {
    window.fbq('track', 'Lead', {
      content_name: 'ChatGPT Ads Blueprint | Free Edition',
      content_category: details.category,
      value: 0,
      currency: 'EUR',
    });
  }

  if (window.oaiq) {
    window.oaiq('track', 'Lead', {
      category: details.category,
      readiness_score: details.score,
      oppref,
    });
  }
}

export function trackOfferView(): void {
  if (typeof window === 'undefined') return;
  const oppref = getStoredOppref();

  if (window.fbq) {
    window.fbq('track', 'ViewContent', {
      content_name: 'ChatGPT Ads Blueprint | Pro Edition 17€',
      content_type: 'product',
      value: 17,
      currency: 'EUR',
    });
  }

  if (window.oaiq) {
    window.oaiq('track', 'ViewContent', {
      content_name: 'ChatGPT Ads Blueprint | Pro Edition 17 EUR',
      value: 17,
      currency: 'EUR',
      oppref,
    });
  }
}
