// Checkout amounts manually confirmed by the merchant on 2026-12-21.
// Display hints only: the checkout provider controls taxes, currency, installments and the actual charge.
export const LATAM_COUNTRIES = [
  ['AR', 'Argentina'], ['BO', 'Bolivia'], ['CL', 'Chile'], ['CO', 'Colombia'],
  ['CR', 'Costa Rica'], ['CU', 'Cuba'], ['EC', 'Ecuador'], ['SV', 'El Salvador'],
  ['GT', 'Guatemala'], ['HN', 'Honduras'], ['MX', 'México'], ['NI', 'Nicaragua'],
  ['PA', 'Panamá'], ['PY', 'Paraguay'], ['PE', 'Perú'], ['PR', 'Puerto Rico'],
  ['DO', 'República Dominicana'], ['UY', 'Uruguay'], ['VE', 'Venezuela'],
] as const;

export type LatamCountry = (typeof LATAM_COUNTRIES)[number][0];
export type LatamCountrySelection = LatamCountry | 'OTHER' | '';
export type LocalOfferPrice = {
  label: string;
  currency: string;
  taxNote?: string;
  installments?: string;
  feesUrl?: string;
};

const LOCAL_PRICES: Partial<Record<LatamCountry, LocalOfferPrice>> = {
  MX: { label: 'MXN $193.72', currency: 'MXN', taxNote: 'IVA incluido (MXN $26.72)' },
  CO: { label: 'COP $28.712', currency: 'COP', installments: 'Hasta 12 cuotas de $2.392 con tarjeta de crédito, si están disponibles.' },
  AR: { label: 'ARS $15.227,00', currency: 'ARS', taxNote: 'Más las tarifas correspondientes.', feesUrl: 'https://help.hotmart.com/es/article/360051146712' },
  PE: { label: 'S/ 29.00', currency: 'PEN', installments: 'Hasta 9 cuotas de S/ 3.22 con tarjeta de crédito, si están disponibles.' },
  CL: { label: 'CLP $9.963', currency: 'CLP', taxNote: 'IVA incluido (CLP $1.591)', installments: 'Hasta 12 cuotas de $830 con tarjeta de crédito, si están disponibles.' },
  EC: { label: 'US$ 7,90', currency: 'USD' },
  BO: { label: 'Bs 99,00', currency: 'BOB' },
  PY: { label: 'Gs. 52.182', currency: 'PYG' },
};

const BASE_PRICE: LocalOfferPrice = { label: 'US$ 7,90', currency: 'USD' };
const VALID_COUNTRIES = new Set<string>(LATAM_COUNTRIES.map(([code]) => code));

export function latamCountrySelection(country: unknown): LatamCountrySelection {
  if (typeof country !== 'string') return '';
  const normalized = country.trim().toUpperCase();
  if (VALID_COUNTRIES.has(normalized)) return normalized as LatamCountry;
  if (normalized === 'OTHER') return 'OTHER';
  if (/^[A-Z]{2}$/.test(normalized) && !['XX', 'ZZ', 'EU', 'AP', 'AA', 'OO'].includes(normalized)) return 'OTHER';
  return '';
}

export function latamCountryFromLocales(locales: readonly string[]): LatamCountrySelection {
  for (const locale of locales) {
    try {
      const region = new Intl.Locale(locale).region;
      const selection = latamCountrySelection(region);
      // A browser language is a weak fallback. Prefer a LATAM region if present,
      // without guessing a country from Spanish alone or es-419.
      if (selection && selection !== 'OTHER') return selection;
    } catch { /* Invalid language tags are ignored. */ }
  }
  return '';
}

export function getLatamOfferPrice(country: LatamCountrySelection, provider?: 'hotmart' | 'cakto') {
  const local = provider === 'hotmart' && country && country !== 'OTHER' ? LOCAL_PRICES[country] : undefined;
  return { ...(local || BASE_PRICE), localized: Boolean(local) };
}
