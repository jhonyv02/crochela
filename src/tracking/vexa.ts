// Staging-only integration. No script, cookies or events before explicit
// consent. Vexa analytics are independent from Crochela's existing Meta tags.
import { isHotmartCheckout, safeVexaCheckoutUrl } from './vexaCheckout';

type Event = 'PageView' | 'QuizStart' | 'QuizComplete' | 'OfferView';
type Choice = 'yes' | 'no' | null;
type SDK = {
  init(options: Record<string, unknown>): void;
  setConsent(preferences: { analytics: boolean; marketing: boolean }): void;
  revokeConsent(): void;
  track(name: string, properties: Record<string, unknown>): void;
  navigateToCheckout(url: string, properties: Record<string, unknown>): string;
};
const consentKey = 'crochela_vexatrack_consent_v1';
const sdkUrl = 'https://track.appvexa.online/vexa.js';
const quiz = { quiz_id: 'quiz_principal' };
const offer = { offer_id: 'latam_790' };
const key = import.meta.env.VITE_VEXATRACK_PROJECT_KEY?.trim() ?? '';
const endpoint = import.meta.env.VITE_VEXATRACK_ENDPOINT?.trim() ?? '';
const configured = import.meta.env.VITE_VEXATRACK_ENABLED === 'true' &&
  /^vx_pk_[a-z0-9]+$/.test(key) &&
  /^https:\/\/[a-z0-9]{20}\.supabase\.co\/functions\/v1\/api-events$/.test(endpoint);
let choiceOverride: Choice = null;
let active = false;
let sdk: SDK | null = null;
let loaded: SDK | null = null;
let loading = false;
let granted = false;
let viewed = false;
let pending: Event[] = [];

export function vexaConfigured() { return configured; }
export function vexaConsent(): Choice {
  if (choiceOverride !== null) return choiceOverride;
  try {
    const value = localStorage.getItem(consentKey);
    return value === 'yes' || value === 'no' ? value : null;
  } catch { return null; }
}
function quizRoute() {
  return typeof window !== 'undefined' &&
    (location.hostname === 'crochela.appvexa.online' || location.hostname === 'localhost') &&
    /^\/quiz(?:-latam)?\/?$/.test(location.pathname);
}
function canTrack() {
  return configured && active && quizRoute() && vexaConsent() === 'yes';
}
function properties(event: Event): Record<string, unknown> {
  if (event === 'PageView') return { path: '/quiz' };
  return event === 'OfferView' ? offer : quiz;
}
function send(event: Event) {
  try { sdk?.track(event, properties(event)); } catch { /* Tracking cannot break sales. */ }
}
function enable() {
  if (!canTrack() || !loaded) return;
  try {
    if (!sdk) {
      loaded.init({ projectKey: key, endpoint, consentMode: 'opt_in', pixelMode: 'capi_only',
        autoPageView: false, autoDecorateCheckoutLinks: false, checkoutDomains: [],
        originParamStrategy: 'preserve' });
      sdk = loaded;
    }
    if (!granted) {
      sdk.setConsent({ analytics: true, marketing: false });
      granted = true;
    }
    if (!viewed) { viewed = true; send('PageView'); }
    const queued = pending;
    pending = [];
    for (const event of queued) send(event);
  } catch { pending = []; }
}
function loadSDK() {
  if (loading || !canTrack()) return;
  if (loaded) { enable(); return; }
  // Do not initialize an unknown/pre-existing global or a duplicate script.
  const browser = window as Window & { VexaTrack?: SDK };
  if (browser.VexaTrack || document.querySelector('script[data-crochela-vexa]')) return;
  loading = true;
  try {
    const script = document.createElement('script');
    script.async = true;
    script.src = sdkUrl;
    script.dataset.crochelaVexa = 'true';
    script.onload = () => {
      loading = false;
      loaded = browser.VexaTrack ?? null;
      enable(); // Re-check consent: it may have been revoked while loading.
    };
    script.onerror = () => { loading = false; pending = []; script.remove(); };
    document.head.appendChild(script);
  } catch { loading = false; pending = []; }
}

export function syncVexa(eligible: boolean, marketingRefused: boolean) {
  active = configured && eligible && quizRoute();
  if (marketingRefused) {
    if (configured) setVexaConsent('no');
    return;
  }
  if (!active) { viewed = false; pending = []; return; }
  if (canTrack()) loadSDK();
}
export function setVexaConsent(value: 'yes' | 'no') {
  if (!configured) return;
  choiceOverride = value;
  try { localStorage.setItem(consentKey, value); } catch { /* Session-memory fallback. */ }
  if (value === 'no') {
    pending = [];
    viewed = false;
    if (granted) {
      try { sdk?.revokeConsent(); } catch { /* Refusal still blocks application events. */ }
    }
    granted = false;
  } else if (canTrack()) loadSDK();
}

export function trackVexa(event: Exclude<Event, 'PageView'>) {
  if (!canTrack()) return;
  if (sdk && granted) send(event);
  else if (pending.length < 10) { pending.push(event); loadSDK(); }
}

// Only decorate a confirmed direct Hotmart URL. The original Cakto or
// server redirect remains available when metadata/SDK is unavailable.
export function vexaCheckout(original: string): string {
  if (!canTrack() || !sdk || !granted || !isHotmartCheckout(original)) return original;
  try {
    return safeVexaCheckoutUrl(original, sdk.navigateToCheckout(original, {
      ...offer, value: 7.90, currency: 'USD',
    }));
  } catch { return original; }
}
