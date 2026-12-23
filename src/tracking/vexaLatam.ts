// VexaTrack for the dedicated Crochela LATAM funnel. The Brazil funnel is not affected.
// Versioned, first-party SDK: avoids an additional cross-origin script request on mobile.
const SDK_PATH = '/vexa-latam-v3.js';
const LEGACY_SDK_URL = 'https://track.appvexa.online/vexa.js';
const PROJECT_KEY = 'vx_pk_8516a799ef3749bc9b1e18c5405fc9db';
const ENDPOINT = 'https://sbcllherthaytmkutxow.supabase.co/functions/v1/api-events';

type VexaApi = {
  init: (options: { projectKey: string; endpoint: string; consentMode: 'opt_in'; pixelMode: 'capi_only'; autoPageView: boolean; originParamStrategy: 'preserve'; country?: string }) => void;
  hasConsent: () => boolean;
  getConsentPreferences: () => { analytics: boolean; marketing: boolean };
  setConsent: (granted: boolean | { analytics: boolean; marketing: boolean }) => void;
  track: (name: string, properties?: Record<string, unknown>) => string | null;
  navigateToCheckout: (url: string, properties?: Record<string, unknown>) => string;
  decorateUrl: (url: string) => string;
  flush: () => Promise<void>;
};
type VexaWindow = Window & { VexaTrack?: VexaApi };

export function isVexaLatamRoute(): boolean {
  return typeof window !== 'undefined' && /^\/quiz-latam\/?$/.test(window.location.pathname);
}

// LATAM starts first-party measurement by default; marketing is a separate choice.
// Null is not an affirmative marketing consent and is never stored as 'yes'.
type ConsentChoice = 'yes' | 'no' | null;
let choice: ConsentChoice = null;
let permitted = false;
const NOTICE_KEY = 'crochela_latam_measurement_notice_v1';
export function hasSeenVexaLatamNotice(): boolean {
  try { return localStorage.getItem(NOTICE_KEY) === '1'; } catch { return false; }
}
export function dismissVexaLatamNotice(): void {
  try { localStorage.setItem(NOTICE_KEY, '1'); } catch { /* No persistence required to use the quiz. */ }
}
let sdk: VexaApi | undefined;
let loadPromise: Promise<VexaApi | null> | undefined;
let initialized = false;
let pageViewSent = false;
let countryPromise: Promise<string | undefined> | undefined;
function resolveCountry(): Promise<string | undefined> {
  if (!countryPromise) countryPromise = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1000);
    try {
      const result = await fetch('/api/latam/country', { cache: 'no-store', signal: controller.signal });
      if (!result.ok) return undefined;
      const data = await result.json();
      const country = typeof data?.country === 'string' ? data.country.toUpperCase() : '';
      return /^(?!XX|ZZ|EU|AP|AA|OO)[A-Z]{2}$/.test(country) ? country : undefined;
    } catch { return undefined; } finally { clearTimeout(timer); }
  })();
  return countryPromise;
}

function loadSdk(): Promise<VexaApi | null> {
  if (loadPromise) return loadPromise;
  const sdkUrl = new URL(SDK_PATH, window.location.href).href;
  // Do not initialize a second SDK or interfere with another existing installation.
  if ((window as VexaWindow).VexaTrack || Array.from(document.scripts).some(s => s.src === sdkUrl || s.src === LEGACY_SDK_URL)) {
    return Promise.resolve(null);
  }
  loadPromise = new Promise<VexaApi | null>(resolve => {
    const script = document.createElement('script');
    script.src = sdkUrl;
    script.async = true;
    script.id = 'crochela-vexatrack-latam';
    // Explicit init below is equivalent to data-project/data-endpoint and
    // prevents SDK auto-PageView from racing the existing consent UI.
    script.onload = () => resolve((window as VexaWindow).VexaTrack ?? null);
    script.onerror = () => { script.remove(); resolve(null); };
    document.head.appendChild(script);
  }).then(api => {
    if (!api) loadPromise = undefined;
    return api;
  });
  return loadPromise;
}

async function ready(): Promise<VexaApi | null> {
  if (!isVexaLatamRoute() || !permitted) return null;
  const [api, country] = await Promise.all([loadSdk(), resolveCountry()]);
  if (!api || !permitted || !isVexaLatamRoute()) return null;
  if (!initialized) {
    api.init({
      projectKey: PROJECT_KEY, endpoint: ENDPOINT,
      consentMode: 'opt_in', pixelMode: 'capi_only',
      autoPageView: false, originParamStrategy: 'preserve', country,
    });
    sdk = api;
    initialized = true;
  }
  const prefs = api.getConsentPreferences();
  // LATAM funnel operates in opt-out mode: analytics and Meta CAPI marketing stay
  // active by default so paid traffic feeds CAPI/fbclid, and stop immediately on explicit 'no'.
  const desired = { analytics: true, marketing: choice !== 'no' };
  if (prefs.analytics !== desired.analytics || prefs.marketing !== desired.marketing) api.setConsent(desired);
  if (!pageViewSent && api.track('PageView')) pageViewSent = true;
  return api;
}

export function syncVexaLatamConsent(value: ConsentChoice): void {
  if (!isVexaLatamRoute()) return;
  choice = value;
  permitted = value !== 'no';
  try {
    if (!permitted) {
      if (sdk && (sdk.getConsentPreferences().analytics || sdk.getConsentPreferences().marketing)) sdk.setConsent(false);
      return;
    }
    void ready().catch(() => {});
  } catch { /* Measurement must never block the quiz. */ }
}

export function trackVexaLatam(name: string, data: Record<string, unknown> = {}): void {
  if (!permitted || !isVexaLatamRoute()) return;
  if (name === 'PageView') { void ready().catch(() => {}); return; }
  // Only explicit, non-sensitive funnel & offer interactions; never Purchase, responses, or names.
  if (!['QuizStart', 'QuizComplete', 'QuizStep', 'ViewContent', 'OfferView', 'GiftDownload', 'ButtonClick', 'ScrollDepth'].includes(name)) return;
  const props: Record<string, unknown> = {};
  // SDK/collector allow step_number (not step). Preserve different steps even
  // when the visitor advances quickly; no quiz answers are transmitted.
  const step = data.step_number ?? data.step;
  if (name === 'QuizStep' && typeof step === 'number' && Number.isInteger(step) && step > 0 && step <= 100) props.step_number = step;
  for (const key of ['quiz_id', 'value', 'currency', 'content_type', 'content_ids', 'button_id', 'scroll_depth', 'gift_id', 'offer_id']) {
    if (Object.prototype.hasOwnProperty.call(data, key)) props[key] = data[key];
  }
  void ready().then(api => { if (api && permitted) api.track(name, props); }).catch(() => {});
}

// Preserve offer/payment parameters. On explicit opt-out ('no'), strip tracking
// identifiers before redirecting to the external checkout.
function checkoutUrlForChoice(url: string): string {
  if (!isVexaLatamRoute() || choice !== 'no') return url;
  try {
    const target = new URL(url, window.location.href);
    target.searchParams.delete('fbclid');
    for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id','campaign_id','adset_id','ad_id','placement','site_source_name']) target.searchParams.delete(key);
    for (const key of ['sck','xcod']) {
      if (/^vxt_[a-f0-9]{24}$/.test(target.searchParams.get(key) ?? '')) target.searchParams.delete(key);
    }
    return target.href;
  } catch { return url; }
}

export function vexaLatamCheckoutUrl(url: string, price?: { value: number; currency: string }): string {
  const destination = checkoutUrlForChoice(url);
  if (!isVexaLatamRoute() || !permitted || !sdk?.hasConsent()) return destination;
  try {
    // A click is NOT an initiated checkout or a purchase.
    return sdk.navigateToCheckout(destination, price ?? {});
  } catch { return destination; }
}

// Allow a bounded opportunity for measurement while keeping payment accessible.
async function within<T>(work: Promise<T>, milliseconds: number): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      work.catch(() => null),
      new Promise<null>(resolve => { timer = setTimeout(() => resolve(null), milliseconds); }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

export async function prepareVexaLatamCheckoutUrl(url: string, price?: { value: number; currency: string }): Promise<string> {
  const destination = checkoutUrlForChoice(url);
  if (!isVexaLatamRoute() || !permitted) return destination;
  const api = sdk?.hasConsent() ? sdk : await within(ready(), 400);
  if (!api || !permitted || !api.hasConsent() || !isVexaLatamRoute()) return checkoutUrlForChoice(url);
  try {
    // Queue exactly one click and send it with the normal acknowledged transport BEFORE
    // navigation. A cross-origin unload beacon can be lost while CORS is negotiating.
    // Retrying flush (not track) handles a previous in-flight batch; the SDK retains
    // the same event ID and its pagehide beacon remains a fallback.
    api.track('CheckoutClick', price ?? {});
    await within((async () => {
      await api.flush();
      if (!permitted || !api.hasConsent()) return;
      await new Promise<void>(resolve => setTimeout(resolve, 75));
      if (permitted && api.hasConsent()) await api.flush();
    })(), 650);
    return permitted && api.hasConsent() ? api.decorateUrl(destination) : checkoutUrlForChoice(url);
  } catch { return checkoutUrlForChoice(url); }
}
