import { language } from './i18n.ts';
import { normalizePriceCountry } from './latamPrice.ts';

export const INTERNATIONAL_PRICE_CENTS = 790;
export const INTERNATIONAL_PRICE_LABEL = 'US$ '+(INTERNATIONAL_PRICE_CENTS/100).toFixed(2).replace('.',',');
export type PaymentMarket = 'br' | 'international';

export function countryMarket(country: unknown): PaymentMarket | null {
  if (typeof country !== 'string') return null;
  const code = country.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code) || ['XX','ZZ','EU','AP','AA','OO','T1'].includes(code)) return null;
  return code === 'BR' ? 'br' : 'international';
}

export function resolvePaymentMarket(campaignCountry: unknown, campaignMarket: unknown, savedMarket: unknown, detectedCountry: unknown, localeHint: unknown = null): PaymentMarket {
  const parse = (value: unknown) => value === 'br' || value === 'international' ? value : null;
  return countryMarket(campaignCountry) ?? parse(campaignMarket) ?? parse(savedMarket) ?? countryMarket(detectedCountry) ?? (localeHint === 'es' ? 'international' : 'br');
}

const STORAGE_KEY = 'crochela:payment-market-v2';
let campaignCountry: string | null = null;
let campaignMarket: string | null = null;
let stored: string | null = null;
if (typeof window !== 'undefined') {
  const params = new URLSearchParams(window.location.search);
  const dedicatedLatamQuiz = /^\/quiz-latam\/?$/.test(window.location.pathname);
  campaignCountry = dedicatedLatamQuiz ? null : params.get('country');
  campaignMarket = dedicatedLatamQuiz ? 'international' : params.get('market');
  try { stored = window.sessionStorage.getItem(STORAGE_KEY); } catch {}
}
export let paymentMarket: PaymentMarket = resolvePaymentMarket(campaignCountry, campaignMarket, stored, null, language);
export let detectedPaymentCountry: string | null = null;
export let marketKnown = Boolean(countryMarket(campaignCountry) || campaignMarket === 'br' || campaignMarket === 'international' || stored === 'br' || stored === 'international');
function saveMarket(value: PaymentMarket) {
  try { window.sessionStorage.setItem(STORAGE_KEY, value); } catch {}
}
if (typeof window !== 'undefined' && marketKnown) saveMarket(paymentMarket);

// Only payment routing uses this lookup. No translation or external geolocation API.
// If the hosting proxy does not expose a country or the request fails, keep the
// locale-based fallback and offer an explicit payment-country correction at checkout.
let ready: Promise<void> | undefined;
export function initializePaymentMarket(): Promise<void> {
  if (ready) return ready;
  if (marketKnown || typeof window === 'undefined') return Promise.resolve();
  ready = new Promise<void>(resolve => {
    const controller = new AbortController();
    let finished = false;
    const finish = () => { if (!finished) { finished = true; clearTimeout(timer); resolve(); } };
    const timer = window.setTimeout(() => { controller.abort(); finish(); }, 700);
    try {
      fetch('/api/payment-market', {cache:'no-store',signal:controller.signal})
        .then(async response => response.ok ? response.json() : null)
        .then(data => {
          if (finished) return;
          const detected = countryMarket(data?.country);
          if (detected) { detectedPaymentCountry = data.country.trim().toUpperCase(); paymentMarket = detected; marketKnown = true; saveMarket(detected); }
        }).catch(() => {}).finally(finish);
    } catch { finish(); }
  });
  return ready;
}

// Redirect through the server's validated checkout URL, without rendering an intermediate payment page.
export function internationalCheckoutHref(configuredUrl?: string | null): string {
  const params = new URLSearchParams(window.location.search);
  const fallback = new URL('/api/cakto/redirect', window.location.origin);
  let target = fallback;
  if (configuredUrl) {
    try {
      const url = new URL(configuredUrl);
      if (url.origin === 'https://pay.cakto.com.br' && !url.username && !url.password && url.pathname.length > 1) {
        target = url;
      }
    } catch { /* Use the existing server redirect if the configured URL is unavailable. */ }
  }
  for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid']) {
    const value = params.get(key);
    if (value && value.length <= 500) target.searchParams.set(key, value);
  }
  return target === fallback ? target.pathname + target.search : target.href;
}
export function quizInternationalCheckoutHref(offer?: { provider: 'hotmart' | 'cakto'; url: string | null } | null, country?: string | null): string {
  const params = new URLSearchParams(window.location.search);
  const fallback = new URL('/api/latam/redirect', window.location.origin);
  const priceCountry = normalizePriceCountry(country);
  if (priceCountry) fallback.searchParams.set('country',priceCountry);
  let target = fallback;
  if (offer?.url) {
    try {
      const url = new URL(offer.url);
      const valid = offer.provider === 'hotmart'
        ? url.origin === 'https://pay.hotmart.com' && /^\/[A-Z]\d+[A-Z]\/?$/.test(url.pathname) && !url.hash
        : url.origin === 'https://pay.cakto.com.br' && url.pathname.length > 1;
      if (valid && !url.username && !url.password) target = url;
    } catch { /* The server redirect stays available. */ }
  }
  for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id','campaign_id','adset_id','ad_id','placement','site_source_name','fbclid','sck','xcod']) {
    if ((key === 'sck' || key === 'xcod') && target.searchParams.has(key)) continue;
    const value = params.get(key);
    if (value && value.length <= 500) target.searchParams.set(key, value);
  }
  return target === fallback ? target.pathname + target.search : target.href;
}
export function marketCheckoutHref(market: PaymentMarket): string {
  const target = new URL(window.location.href);
  target.pathname = '/checkout';
  target.searchParams.delete('country');
  target.searchParams.set('market',market);
  target.searchParams.delete('plan');
  return target.pathname + target.search;
}
