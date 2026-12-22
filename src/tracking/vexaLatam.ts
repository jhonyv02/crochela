// VexaTrack for the dedicated Crochela LATAM funnel. The Brazil funnel is not affected.
const SDK_URL = 'https://track.appvexa.online/vexa.js';
const PROJECT_KEY = 'vx_pk_8516a799ef3749bc9b1e18c5405fc9db';
const ENDPOINT = 'https://sbcllherthaytmkutxow.supabase.co/functions/v1/api-events';

type VexaApi = {
  init: (options: { projectKey: string; endpoint: string; consentMode: 'opt_in'; pixelMode: 'capi_only'; autoPageView: boolean; originParamStrategy: 'preserve' }) => void;
  hasConsent: () => boolean;
  getConsentPreferences: () => { analytics: boolean; marketing: boolean };
  setConsent: (granted: boolean) => void;
  track: (name: string, properties?: Record<string, unknown>) => string | null;
  navigateToCheckout: (url: string, properties?: Record<string, unknown>) => string;
};
type VexaWindow = Window & { VexaTrack?: VexaApi };

export function isVexaLatamRoute(): boolean {
  return typeof window !== 'undefined' && /^\/quiz-latam\/?$/.test(window.location.pathname);
}

let permitted = false;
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
  if (!prefs.analytics || !prefs.marketing) api.setConsent(true);
  if (!pageViewSent && api.track('PageView')) pageViewSent = true;
  return api;
}

export function syncVexaLatamConsent(allowed: boolean): void {
  if (!isVexaLatamRoute()) return;
  permitted = allowed;
  try {
    if (!allowed) {
      if (sdk?.hasConsent()) sdk.setConsent(false);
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
  for (const key of ['quiz_id', 'step', 'value', 'currency', 'content_type', 'content_ids']) {
    if (Object.prototype.hasOwnProperty.call(data, key)) props[key] = data[key];
  }
  void ready().then(api => { if (api && permitted) api.track(name, props); }).catch(() => {});
}

export function vexaLatamCheckoutUrl(url: string, price?: { value: number; currency: string }): string {
  if (!isVexaLatamRoute() || !permitted || !sdk?.hasConsent()) return url;
  try {
    // A click is NOT an initiated checkout or a purchase.
    return sdk.navigateToCheckout(url, price ?? {});
  } catch { return url; }
}
