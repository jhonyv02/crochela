// Locale selection uses the visitor's browser, not IP or a paid translation API.
// Campaign links can override it with ?lang=es or ?lang=pt. No personal data is sent.
export const SPANISH_MARKETS = ['MX', 'CO', 'CL', 'PE', 'AR', 'EC', 'UY', 'ES'] as const;
export type CrochelaLanguage = 'pt' | 'es';
export function resolveLanguage(preferred: string | null, stored: string | null, browserLanguages: readonly string[]): CrochelaLanguage {
  const parse = (value: string | null | undefined): CrochelaLanguage | null => {
    const base = value?.toLowerCase().split(/[-_]/)[0];
    return base === 'es' || base === 'pt' ? base : null;
  };
  return parse(preferred) ?? parse(stored) ?? browserLanguages.map(parse).find(Boolean) ?? 'pt';
}
function currentLanguage(): CrochelaLanguage {
  if (typeof window === 'undefined') return 'pt';
  const path = window.location.pathname.replace(/\/+$/, '');
  const appRoute = path === '/app' || path === '/login';
  const explicit = new URLSearchParams(window.location.search).get('lang');
  const requested = path === '/quiz-latam' ? 'es' : explicit;
  let stored: string | null = null;
  let appPreference: string | null = null;
  try { stored = window.sessionStorage.getItem('crochela:language'); } catch {}
  if (appRoute) {
    try { appPreference = window.localStorage.getItem('crochela:app-language'); } catch {}
  }
  const selected = resolveLanguage(requested, appPreference ?? stored, navigator.languages?.length ? navigator.languages : [navigator.language]);
  if (requested && /^(es|pt)([-_][a-z]{2})?$/i.test(requested)) {
    try { window.sessionStorage.setItem('crochela:language', selected); } catch {}
    if (appRoute && explicit) {
      try { window.localStorage.setItem('crochela:app-language', selected); } catch {}
    }
  }
  return selected;
}
export const language = currentLanguage();
export function tr(pt: string, es: string): string { return language === 'es' ? es : pt; }
export function applyDocumentLanguage(): void {
  if (typeof document !== 'undefined') document.documentElement.lang = language === 'es' ? 'es' : 'pt-BR';
}
