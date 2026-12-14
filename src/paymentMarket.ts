export type PaymentMarket = 'br' | 'international';

export function countryMarket(country: unknown): PaymentMarket | null {
  if (typeof country !== 'string') return null;
  const code = country.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code) || ['XX','ZZ','EU','AP','AA','OO','T1'].includes(code)) return null;
  return code === 'BR' ? 'br' : 'international';
}

export function resolvePaymentMarket(campaignCountry: unknown, campaignMarket: unknown, savedMarket: unknown, detectedCountry: unknown): PaymentMarket {
  const parse = (value: unknown) => value === 'br' || value === 'international' ? value : null;
  return countryMarket(campaignCountry) ?? parse(campaignMarket) ?? parse(savedMarket) ?? countryMarket(detectedCountry) ?? 'br';
}

const STORAGE_KEY = 'crochela:payment-market';
let campaignCountry: string | null = null;
let campaignMarket: string | null = null;
let stored: string | null = null;
if (typeof window !== 'undefined') {
  const params = new URLSearchParams(window.location.search);
  campaignCountry = params.get('country');
  campaignMarket = params.get('market');
  try { stored = window.sessionStorage.getItem(STORAGE_KEY); } catch {}
}
export let paymentMarket: PaymentMarket = resolvePaymentMarket(campaignCountry, campaignMarket, stored, null);
export let marketKnown = Boolean(countryMarket(campaignCountry) || campaignMarket === 'br' || campaignMarket === 'international' || stored === 'br' || stored === 'international');
function saveMarket(value: PaymentMarket) {
  try { window.sessionStorage.setItem(STORAGE_KEY, value); } catch {}
}
if (typeof window !== 'undefined' && marketKnown) saveMarket(paymentMarket);

// Only payment routing uses this lookup. No translation or external geolocation API.
// If the hosting proxy does not expose a country or the request fails, keep the
// Brazilian default and offer an explicit payment-country correction at checkout.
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
          if (detected) { paymentMarket = detected; marketKnown = true; saveMarket(detected); }
        }).catch(() => {}).finally(finish);
    } catch { finish(); }
  });
  return ready;
}

export function marketCheckoutHref(market: PaymentMarket): string {
  const target = new URL(window.location.href);
  target.pathname = '/checkout';
  target.searchParams.delete('country');
  target.searchParams.set('market',market);
  target.searchParams.delete('plan');
  return target.pathname + target.search;
}
