import { checkoutAttribution } from './tracking/browser';

export const INTERNATIONAL_PRICE_CENTS = 790;
export const INTERNATIONAL_PRICE_LABEL = 'US$ 7.90';
export const CAKTO_CHECKOUT_URL = 'https://pay.cakto.com.br/3dbdkos_1461820';

// Browser locale is a market hint, not a verified location. Campaigns can
// explicitly set ?market=international or ?market=br without adding flags.
function resolveMarket(): boolean {
  if (typeof window === 'undefined') return false;
  const requested = new URLSearchParams(window.location.search).get('market');
  if (requested === 'international' || requested === 'br') {
    try { sessionStorage.setItem('crochela:market', requested); } catch {}
    return requested === 'international';
  }
  try {
    const stored = sessionStorage.getItem('crochela:market');
    if (stored === 'international' || stored === 'br') return stored === 'international';
  } catch {}
  const locale = navigator.language || 'pt-BR';
  const region = locale.split(/[-_]/).find((part, index) => index > 0 && /^[a-z]{2}$/i.test(part));
  return region ? region.toUpperCase() !== 'BR' : !/^pt$/i.test(locale);
}

export const isInternationalMarket = resolveMarket();
export function caktoCheckoutHref(): string {
  const url = new URL(CAKTO_CHECKOUT_URL);
  const attribution = checkoutAttribution();
  for (const [key, value] of Object.entries(attribution?.utm ?? {})) {
    if (/^utm_(source|medium|campaign|term|content|id)$/.test(key) && value) {
      url.searchParams.set(key, value);
    }
  }
  return url.toString();
}
