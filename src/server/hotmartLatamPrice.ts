import type { LatamPriceQuote } from '../latamPrice.ts';

// The current Mexico campaign was checked directly in Hotmart on Dec 22.
// The USD conversion is not a fixed quote: stop publishing it after one day.
const VERIFIED_AT = '2026-12-22T03:37:27.352Z';
const VERIFIED_USD_OFFER = 'oasikcdk';
const CROCHELA_PATH = '/F109002305X';
const MEXICO_FIXED_CHECKOUT_URL = ''; // Filled only after verifying a fixed MXN offer.
const MEXICO_PRICE_BASE = 16700;
const MEXICO_TAX = 2672;
function hotmartUrl(raw: string | undefined): URL | null {
  try {
    const url = new URL(raw ?? '');
    return url.origin === 'https://pay.hotmart.com' && url.pathname.replace(/\/$/,'') === CROCHELA_PATH &&
      !url.username && !url.password && !url.hash && /^[a-zA-Z0-9]{5,30}$/.test(url.searchParams.get('off') ?? '') ? url : null;
  } catch { return null; }
}
function makeQuote(kind: LatamPriceQuote['kind']): LatamPriceQuote {
  return {country:'MX',currency:'MXN',baseCents:MEXICO_PRICE_BASE,taxCents:MEXICO_TAX,
    totalCents:MEXICO_PRICE_BASE+MEXICO_TAX,kind,verifiedAt:VERIFIED_AT};
}
// Never accept a URL supplied by the client. The Mexico offer is a specific,
// verified Hotmart offer on the original Crochela product.
export function mexicoFixedOffer(env: NodeJS.ProcessEnv): { url: URL; code: string; quote: LatamPriceQuote } | null {
  if (env.LATAM_CHECKOUT_PROVIDER !== 'hotmart' || env.HOTMART_PRODUCT_ID !== '9288174') return null;
  const configured = env.HOTMART_MX_CHECKOUT_URL?.trim();
  // Optional operator override requires a verified matching base and total.
  if (configured && (env.HOTMART_MX_BASE_CENTS !== String(MEXICO_PRICE_BASE) || env.HOTMART_MX_TOTAL_CENTS !== String(MEXICO_PRICE_BASE + MEXICO_TAX))) return null;
  const url = hotmartUrl(configured || MEXICO_FIXED_CHECKOUT_URL);
  const code = url?.searchParams.get('off');
  if (!url || !code || code === VERIFIED_USD_OFFER) return null;
  return {url,code,quote:makeQuote('fixed')};
}
export function verifiedConvertedMexicoQuote(checkout: URL, now = Date.now()): LatamPriceQuote | null {
  if (checkout.origin !== 'https://pay.hotmart.com' || checkout.pathname.replace(/\/$/,'') !== CROCHELA_PATH ||
    checkout.searchParams.get('off') !== VERIFIED_USD_OFFER || checkout.searchParams.has('offDiscount') ||
    now < Date.parse(VERIFIED_AT) || now - Date.parse(VERIFIED_AT) > 24*60*60*1000) return null;
  return makeQuote('verified');
}
