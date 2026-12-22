// VexaTrack for the dedicated Crochela LATAM funnel. The Brazil funnel is not affected.
const SDK_URL = 'https://track.appvexa.online/vexa.js';
const PROJECT_KEY = 'vx_pk_8516a799ef3749bc9b1e18c5405fc9db';
const ENDPOINT = 'https://sbcllherthaytmkutxow.supabase.co/functions/v1/api-events';

type VexaApi = {
  init: (options: { projectKey: string; endpoint: string; consentMode: 'opt_in'; pixelMode: 'capi_only'; autoPageView: boolean; originParamStrategy: 'preserve' }) => void;
  hasConsent: () => boolean;
  getConsentPreferences: () => { analytics: boolean; marketing: boolean };
  setConsent: (granted: boolean | { analytics: boolean; marketing: boolean }) => void;
  track: (name: string, properties?: Record<string, unknown>) => string | null;
  navigateToCheckout: (url: string, properties?: Record<string, unknown>) => string;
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

function loadSdk(): Promise<VexaApi | null> {
  if (loadPromise) return loadPromise;
  // Do not initialize a second SDK or interfere with another existing installation.
  if ((window as VexaWindow).VexaTrack || Array.from(document.scripts).some(s => s.src === SDK_URL)) {
    return Promise.resolve(null);
  }
  loadPromise = new Promise<VexaApi | null>(resolve => {
    const script = document.createElement('script');
    script.src = SDK_URL;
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
  const api = await loadSdk();
  if (!api || !permitted || !isVexaLatamRoute()) return null;
  if (!initialized) {
    api.init({
      projectKey: PROJECT_KEY, endpoint: ENDPOINT,
      consentMode: 'opt_in', pixelMode: 'capi_only',
      autoPageView: false, originParamStrategy: 'preserve',
    });
    sdk = api;
    initialized = true;
  }
  const prefs = api.getConsentPreferences();
  // Start analytics without granting optional marketing by default. opt_in at SDK
  // initialization prevents its generic opt_out default from enabling both purposes.
  const desired = { analytics: true, marketing: choice === 'yes' };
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
  // Only explicit, non-sensitive funnel interactions; no responses or names.
  if (!['QuizStart', 'QuizComplete', 'QuizStep', 'ViewContent'].includes(name)) return;
  const props: Record<string, unknown> = {};
  // SDK/collector allow step_number (not step). Preserve different steps even
  // when the visitor advances quickly; no quiz answers are transmitted.
  const step = data.step_number ?? data.step;
  if (name === 'QuizStep' && typeof step === 'number' && Number.isInteger(step) && step > 0 && step <= 100) props.step_number = step;
  for (const key of ['quiz_id', 'value', 'currency', 'content_type', 'content_ids']) {
    if (Object.prototype.hasOwnProperty.call(data, key)) props[key] = data[key];
  }
  void ready().then(api => { if (api && permitted) api.track(name, props); }).catch(() => {});
}

// Preserve offer/payment parameters. With no marketing permission, do not
// forward the individual Meta click identifier to the external checkout.
function checkoutUrlForChoice(url: string): string {
  if (!isVexaLatamRoute() || choice === 'yes') return url;
  try {
    const target = new URL(url, window.location.href);
    target.searchParams.delete('fbclid');
    if (choice === 'no') {
      for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id','campaign_id','adset_id','ad_id','placement','site_source_name']) target.searchParams.delete(key);
      for (const key of ['sck','xcod']) {
        if (/^vxt_[a-f0-9]{24}$/.test(target.searchParams.get(key) ?? '')) target.searchParams.delete(key);
      }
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

// Very fast clicks may happen before the SDK finishes loading. Give it a
// bounded opportunity to initialize, but never block checkout on measurement.
export async function prepareVexaLatamCheckoutUrl(url: string, price?: { value: number; currency: string }): Promise<string> {
  if (!isVexaLatamRoute() || !permitted || sdk?.hasConsent()) return vexaLatamCheckoutUrl(url, price);
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      ready().catch(() => null),
      new Promise<null>(resolve => { timer = setTimeout(() => resolve(null), 400); }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
  return vexaLatamCheckoutUrl(url, price);
}
